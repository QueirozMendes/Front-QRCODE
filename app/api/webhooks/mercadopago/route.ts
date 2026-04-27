import { type NextRequest, NextResponse } from "next/server"
import crypto from "crypto"
import { getPaymentStatus, getSubscriptionStatus, PLAN_NAMES, PLAN_PRICES, type PlanType, type BillingCycle } from "@/lib/mercadopago"
import { getPool } from "@/lib/db"
import { sendSubscriptionContractEmail } from "@/lib/gmail"

let migrationDone = false

/**
 * Verifies MercadoPago webhook signature (x-signature header) against the secret.
 * Returns true if no secret is configured (degrades gracefully) — set
 * MERCADOPAGO_WEBHOOK_SECRET in env to enforce verification.
 * Spec: https://www.mercadopago.com.br/developers/en/docs/your-integrations/notifications/webhooks#bookmark_validate_origin_of_notification
 */
function verifyMercadoPagoSignature(request: NextRequest, dataId: string | undefined): boolean {
  const secret = process.env.MERCADOPAGO_WEBHOOK_SECRET
  if (!secret) return true // not configured -> skip (backward compatible)

  const signatureHeader = request.headers.get("x-signature") || ""
  const requestId = request.headers.get("x-request-id") || ""
  if (!signatureHeader || !requestId || !dataId) return false

  // x-signature format: "ts=TIMESTAMP,v1=HASH"
  const parts = Object.fromEntries(
    signatureHeader.split(",").map((kv) => {
      const [k, v] = kv.split("=").map((s) => s.trim())
      return [k, v]
    })
  ) as Record<string, string>

  const ts = parts.ts
  const v1 = parts.v1
  if (!ts || !v1) return false

  const manifest = `id:${dataId};request-id:${requestId};ts:${ts};`
  const expected = crypto.createHmac("sha256", secret).update(manifest).digest("hex")

  try {
    return crypto.timingSafeEqual(Buffer.from(expected, "hex"), Buffer.from(v1, "hex"))
  } catch {
    return false
  }
}

async function ensureContractColumn(db: any) {
  if (migrationDone) return
  try {
    await db.query(`ALTER TABLE profiles ADD COLUMN IF NOT EXISTS contract_sent_at TIMESTAMP`)
    await db.query(`ALTER TABLE profiles ADD COLUMN IF NOT EXISTS contract_number TEXT`)
    migrationDone = true
  } catch {
    migrationDone = true
  }
}

function generateContractNumber(): string {
  const date = new Date()
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, "0")
  const day = String(date.getDate()).padStart(2, "0")
  const random = Math.random().toString(36).substring(2, 8).toUpperCase()
  return `QRF-${year}${month}${day}-${random}`
}

function formatDateBR(date: Date): string {
  return date.toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit", year: "numeric" })
}

async function sendContractIfNeeded(
  db: any,
  userId: string,
  planType: PlanType,
  billingCycle: BillingCycle,
  paymentId: string | null
) {
  try {
    await ensureContractColumn(db)

    const contractNumber = generateContractNumber()

    const claimRes = await db.query(
      `UPDATE profiles
         SET contract_sent_at = now(),
             contract_number = $1
       WHERE id = $2
         AND contract_sent_at IS NULL
       RETURNING id, email, full_name, phone, cpf, contract_number`,
      [contractNumber, userId]
    )

    if (claimRes.rowCount === 0) {
      console.log("[webhook] Contract already sent or profile missing for user:", userId)
      return
    }

    const profile = claimRes.rows[0]
    const planName = PLAN_NAMES[planType] || planType
    const price = PLAN_PRICES[planType]?.[billingCycle] ?? 0
    const startDate = new Date()
    const endDate = new Date()
    if (billingCycle === "yearly") {
      endDate.setFullYear(endDate.getFullYear() + 1)
    } else {
      endDate.setMonth(endDate.getMonth() + 1)
    }

    try {
      await sendSubscriptionContractEmail({
        to: profile.email,
        userName: profile.full_name || profile.email.split("@")[0],
        userEmail: profile.email,
        userPhone: profile.phone,
        userCpf: profile.cpf,
        planName,
        planType,
        billingCycle,
        price,
        contractNumber: profile.contract_number,
        startDate: formatDateBR(startDate),
        endDate: formatDateBR(endDate),
        paymentId,
      })

      console.log(`[webhook] Contract sent successfully to ${profile.email} (${profile.contract_number})`)
    } catch (sendErr: any) {
      // Email send failed AFTER claiming the slot — release the claim so retries can resend.
      console.error("[webhook] Contract email send failed, releasing claim:", sendErr?.message || sendErr)
      await db.query(
        `UPDATE profiles SET contract_sent_at = NULL, contract_number = NULL WHERE id = $1`,
        [userId]
      )
      throw sendErr
    }
  } catch (err: any) {
    console.error("[webhook] Error sending contract email:", err?.message || err)
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { type, data } = body

    if (!data?.id) return NextResponse.json({ received: true })

    if (!verifyMercadoPagoSignature(request, String(data.id))) {
      console.warn("[webhook] Invalid MercadoPago signature, rejecting")
      return NextResponse.json({ error: "invalid signature" }, { status: 401 })
    }

    const db = getPool()

    if (type === "payment") {
      const payment = await getPaymentStatus(data.id)
      if (!payment) return NextResponse.json({ received: true })

      let externalRef: any = {}
      try { externalRef = payment.external_reference ? JSON.parse(payment.external_reference) : {} } catch {}
      const userId = externalRef.userId
      const planType = externalRef.planType as PlanType | undefined
      const billingCycle = (externalRef.billingCycle || "yearly") as BillingCycle

      if (payment.status === "approved" && userId && planType) {
        const planEnd = new Date()
        if (billingCycle === "yearly") {
          planEnd.setFullYear(planEnd.getFullYear() + 1)
        } else {
          planEnd.setMonth(planEnd.getMonth() + 1)
        }

        await db.query(
          `UPDATE profiles SET subscription = $1, subscription_status = 'active',
           subscription_ends_at = $2, updated_at = now() WHERE id = $3`,
          [planType, planEnd.toISOString(), userId]
        )

        await sendContractIfNeeded(db, userId, planType, billingCycle, String(data.id))
      }
    }

    if (type === "preapproval" || type === "subscription_preapproval") {
      const subscription = await getSubscriptionStatus(data.id)
      if (!subscription) return NextResponse.json({ received: true })

      let externalRef: any = {}
      try { externalRef = subscription.external_reference ? JSON.parse(subscription.external_reference) : {} } catch {}
      const userId = externalRef.userId
      const planType = externalRef.planType as PlanType | undefined

      if (userId && planType) {
        let subscriptionStatus = "inactive"
        if (subscription.status === "authorized") subscriptionStatus = "active"
        else if (subscription.status === "paused") subscriptionStatus = "paused"
        else if (subscription.status === "cancelled") subscriptionStatus = "cancelled"

        await db.query(
          `UPDATE profiles SET subscription = $1, subscription_status = $2, updated_at = now() WHERE id = $3`,
          [subscriptionStatus === "active" ? planType : "free", subscriptionStatus, userId]
        )

        if (subscriptionStatus === "active") {
          await sendContractIfNeeded(db, userId, planType, "monthly", String(data.id))
        }
      }
    }

    return NextResponse.json({ received: true })
  } catch (error: any) {
    console.error("Webhook error:", error)
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}

export async function GET() {
  return NextResponse.json({ status: "ok" })
}
