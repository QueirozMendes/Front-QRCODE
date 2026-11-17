import { type NextRequest, NextResponse } from "next/server"
import { timingSafeEqual } from "crypto"
import { getPool } from "@/lib/db"
import { claimEventOnceStrict } from "@/lib/mercadopago-events"
import { activatePlan, cancelIfEntitledBy, sendContractIfNeeded } from "@/lib/subscription-activation"
import { getAsaasPayment } from "@/lib/asaas"
import { queueAsaasContract } from "@/lib/asaas-contract-outbox"
import type { PlanType, BillingCycle } from "@/lib/mercadopago"

import { queueAsaasFiscal, wakeAsaasInvoice } from "@/lib/asaas-fiscal"

const VALID_PLANS = ["start", "avancado", "master_hub"]

const ACTIVATION_EVENTS = new Set(["PAYMENT_RECEIVED", "PAYMENT_CONFIRMED"])
const CANCELLATION_EVENTS = new Set(["PAYMENT_REFUNDED", "PAYMENT_CHARGEBACK_REQUESTED"])

// Statuses fetched from the Asaas API (source of truth — never trust the webhook payload).
const PAID_STATUSES = new Set(["RECEIVED", "CONFIRMED", "RECEIVED_IN_CASH"])
const REVERSED_STATUSES = new Set(["REFUNDED", "REFUND_REQUESTED", "REFUND_IN_PROGRESS", "CHARGEBACK_REQUESTED", "CHARGEBACK_DISPUTE", "AWAITING_CHARGEBACK_REVERSAL"])

function tokenMatches(received: string | null, expected: string): boolean {
  if (!received) return false
  const a = Buffer.from(received)
  const b = Buffer.from(expected)
  if (a.length !== b.length) return false
  return timingSafeEqual(a, b)
}

function parseReference(raw: string | null | undefined): {
  userId: string
  planType: PlanType
  billingCycle: BillingCycle
} | null {
  if (!raw) return null
  try {
    const ref = JSON.parse(raw)
    if (!ref?.userId || !VALID_PLANS.includes(ref?.planType)) return null
    return {
      userId: String(ref.userId),
      planType: ref.planType as PlanType,
      billingCycle: ref.billingCycle === "yearly" ? "yearly" : "monthly",
    }
  } catch {
    return null
  }
}

async function releaseClaim(eventType: string, eventId: string) {
  try {
    const db = getPool()
    await db.query(`DELETE FROM mercadopago_events WHERE event_type = $1 AND event_id = $2`, [
      eventType,
      eventId,
    ])
  } catch (err: any) {
    console.error("[asaas-webhook] Failed to release claim:", err?.message || err)
  }
}

export async function POST(request: NextRequest) {
  try {
    // Fail closed in every environment. Sandbox callbacks must be authenticated too.
    const expectedToken = process.env.ASAAS_WEBHOOK_TOKEN
    if (!expectedToken) {
      console.error("[asaas-webhook] Webhook token is not configured")
      return NextResponse.json({ error: "Webhook not configured" }, { status: 503 })
    }
    if (!tokenMatches(request.headers.get("asaas-access-token"), expectedToken)) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const body = await request.json().catch(() => null)
    const event: string | undefined = body?.event
    if (typeof event === "string" && event.startsWith("INVOICE_")) {
      if (typeof body?.invoice?.id !== "string") return NextResponse.json({ error: "Invalid invoice" }, { status: 400 })
      await wakeAsaasInvoice(getPool(), body.invoice.id)
      return NextResponse.json({ received: true })
    }
    const paymentId = body?.payment?.id ? String(body.payment.id) : null

    if (!event || !paymentId) {
      return NextResponse.json({ received: true })
    }
    if (!ACTIVATION_EVENTS.has(event) && !CANCELLATION_EVENTS.has(event)) {
      return NextResponse.json({ received: true })
    }

    // Verify against the Asaas API BEFORE claiming — the webhook payload is untrusted.
    const payment = await getAsaasPayment(paymentId)
    if (payment?.id !== paymentId) throw new Error("Asaas payment identity mismatch")
    const ref = parseReference(payment?.externalReference)
    if (!ref) {
      console.error("[asaas-webhook] Missing/invalid externalReference on payment:", paymentId)
      return NextResponse.json({ received: true })
    }

    const status = String(payment?.status || "")
    const db = getPool()

    if (ACTIVATION_EVENTS.has(event)) {
      if (!PAID_STATUSES.has(status)) {
        console.log(`[asaas-webhook] Ignoring ${event} — fetched status is ${status} (payment ${paymentId})`)
        return NextResponse.json({ received: true })
      }
      // Persist fiscal work BEFORE the entitlement dedupe check, including duplicate events.
      // Failure returns 500; replay never requires reopening an activation claim.
      await queueAsaasFiscal(db, payment, ref.userId)
      // One activation per payment, regardless of which event (RECEIVED/CONFIRMED) arrives first.
      const claimType = "asaas_payment_activated"
      // Strict claim: if the dedupe table is unavailable this THROWS → 500 → Asaas retries.
      const claimed = await claimEventOnceStrict(claimType, paymentId, ref.userId, body)
      if (!claimed) {
        return NextResponse.json({ received: true, duplicate: true })
      }
      let activated = false
      try {
        await activatePlan(db, ref.userId, ref.planType, ref.billingCycle, `asaas:${paymentId}`)
        activated = true
        const contractOk = await sendContractIfNeeded(db, ref.userId, ref.planType, ref.billingCycle, paymentId)
        if (!contractOk) {
          // The payment was already applied. Do NOT release its dedupe claim:
          // a retried webhook could apply the same payment again.
          // Contract delivery must be retried independently of activation.
          // Optional sandbox-only persistence. Never let an outbox failure
          // reopen an already-applied payment event.
          if (
            process.env.ASAAS_ENVIRONMENT === "sandbox" &&
            process.env.ASAAS_CONTRACT_OUTBOX_ENABLED === "true"
          ) {
            try {
              await queueAsaasContract(db, {
                paymentId,
                userId: ref.userId,
                planType: ref.planType,
                billingCycle: ref.billingCycle,
              })
            } catch (queueError) {
              console.error("[asaas-webhook] Failed to record pending contract:", queueError)
            }
          }
          console.error("[asaas-webhook] Contract delivery pending for payment:", paymentId)
          return NextResponse.json({ received: true, contractPending: true })
        }
        console.log(`[asaas-webhook] Plan ${ref.planType} (${ref.billingCycle}) activated for user ${ref.userId}`)
      } catch (err) {
        // Only release when activation has not succeeded. After activation,
        // reconciliation is safer than replaying a financial entitlement.
        if (!activated) await releaseClaim(claimType, paymentId)
        throw err
      }
    } else {
      // Cancellation: only act if the fetched payment status confirms the reversal.
      if (!REVERSED_STATUSES.has(status)) {
        console.log(`[asaas-webhook] Ignoring ${event} — fetched status is ${status} (payment ${paymentId})`)
        return NextResponse.json({ received: true })
      }
      const claimType = "asaas_payment_reversed"
      const claimed = await claimEventOnceStrict(claimType, paymentId, ref.userId, body)
      if (!claimed) {
        return NextResponse.json({ received: true, duplicate: true })
      }
      try {
        // Only cancels if THIS payment is the one currently entitling the profile —
        // a refund of an old payment never cancels a newer/renewed subscription.
        const cancelled = await cancelIfEntitledBy(db, ref.userId, `asaas:${paymentId}`)
        console.log(
          cancelled
            ? `[asaas-webhook] Subscription cancelled for user ${ref.userId} (${event}, status ${status})`
            : `[asaas-webhook] Reversal of non-entitling payment ${paymentId} ignored for user ${ref.userId}`
        )
      } catch (err) {
        await releaseClaim(claimType, paymentId)
        throw err
      }
    }

    return NextResponse.json({ received: true })
  } catch (error: any) {
    console.error("[asaas-webhook] Error:", error?.message || error)
    // 500 makes Asaas retry the delivery.
    return NextResponse.json({ error: "Internal error" }, { status: 500 })
  }
}

export async function GET() {
  return NextResponse.json({ status: "ok", service: "asaas-webhook" })
}
