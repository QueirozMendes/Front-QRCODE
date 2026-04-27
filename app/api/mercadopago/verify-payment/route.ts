import { type NextRequest, NextResponse } from "next/server"
import { getPool, getAuthUser } from "@/lib/db"
import { MercadoPagoConfig, Payment, PreApproval } from "mercadopago"
import { PLAN_NAMES, PLAN_PRICES, type PlanType, type BillingCycle } from "@/lib/mercadopago"
import { sendSubscriptionContractEmail } from "@/lib/gmail"

/**
 * Manual fallback for cases when the MercadoPago webhook is delayed or fails.
 * Searches MercadoPago for recent approved payments / authorized preapprovals
 * tied to the authenticated user (via external_reference) and reconciles the
 * local profile (subscription, status, ends_at). Returns the updated state.
 *
 * Idempotent: re-running on already-active accounts is a no-op (uses
 * contract_sent_at guard for email; UPDATE just refreshes ends_at to latest).
 */
export async function POST(request: NextRequest) {
  try {
    const user = await getAuthUser(request)
    if (!user) return NextResponse.json({ error: "Não autenticado" }, { status: 401 })

    const accessToken = process.env.MERCADOPAGO_ACCESS_TOKEN
    if (!accessToken) {
      return NextResponse.json({ error: "Sistema de pagamentos não configurado." }, { status: 503 })
    }

    const db = getPool()
    const profileRes = await db.query(
      "SELECT id, email, full_name, phone, cpf, subscription, subscription_status, subscription_ends_at, contract_sent_at, contract_number FROM profiles WHERE id = $1",
      [user.id]
    )
    const profile = profileRes.rows[0]
    if (!profile) return NextResponse.json({ error: "Perfil não encontrado" }, { status: 404 })

    const mp = new MercadoPagoConfig({ accessToken, options: { timeout: 8000 } })
    const paymentClient = new Payment(mp)
    const preapprovalClient = new PreApproval(mp)

    const findings: { source: string; status: string; planType?: PlanType; billingCycle?: BillingCycle }[] = []

    // 1) Look for the most recent approved payment with an external_reference containing this user.
    // Filter by payer email so we don't scan global recent payments — this scales to production volume.
    try {
      const search: any = await paymentClient.search({
        options: {
          sort: "date_created",
          criteria: "desc",
          limit: 30,
          "payer.email": profile.email,
        },
      })
      const results: any[] = search?.results || []
      for (const p of results) {
        if (!p?.external_reference) continue
        let ref: any = {}
        try { ref = JSON.parse(p.external_reference) } catch { continue }
        if (ref.userId !== user.id) continue
        findings.push({
          source: `payment:${p.id}`,
          status: p.status,
          planType: ref.planType,
          billingCycle: ref.billingCycle || "yearly",
        })
        if (p.status === "approved" && ref.planType) {
          await applyApproval(db, profile, ref.planType, ref.billingCycle || "yearly", String(p.id))
          return NextResponse.json({
            ok: true,
            reconciled: true,
            via: "payment",
            paymentId: p.id,
            planType: ref.planType,
            billingCycle: ref.billingCycle || "yearly",
          })
        }
      }
    } catch (err: any) {
      console.warn("[verify-payment] payment search failed:", err?.message || err)
    }

    // 2) Look for an authorized preapproval (monthly recurring) for this user
    try {
      const search: any = await preapprovalClient.search({
        options: { payer_email: profile.email, status: "authorized" },
      })
      const results: any[] = search?.results || []
      for (const s of results) {
        if (!s?.external_reference) continue
        let ref: any = {}
        try { ref = JSON.parse(s.external_reference) } catch { continue }
        if (ref.userId !== user.id) continue
        findings.push({ source: `preapproval:${s.id}`, status: s.status, planType: ref.planType, billingCycle: "monthly" })
        if (s.status === "authorized" && ref.planType) {
          await applyApproval(db, profile, ref.planType, "monthly", String(s.id))
          return NextResponse.json({
            ok: true,
            reconciled: true,
            via: "preapproval",
            preapprovalId: s.id,
            planType: ref.planType,
            billingCycle: "monthly",
          })
        }
      }
    } catch (err: any) {
      console.warn("[verify-payment] preapproval search failed:", err?.message || err)
    }

    return NextResponse.json({
      ok: true,
      reconciled: false,
      message: "Nenhum pagamento aprovado encontrado para sua conta no Mercado Pago.",
      currentSubscription: profile.subscription,
      currentStatus: profile.subscription_status,
      findings,
    })
  } catch (error: any) {
    console.error("[verify-payment] error:", error)
    return NextResponse.json({ error: error.message || "Erro ao verificar pagamento" }, { status: 500 })
  }
}

async function applyApproval(
  db: any,
  profile: any,
  planType: PlanType,
  billingCycle: BillingCycle,
  paymentRef: string
) {
  const planEnd = new Date()
  if (billingCycle === "yearly") planEnd.setFullYear(planEnd.getFullYear() + 1)
  else planEnd.setMonth(planEnd.getMonth() + 1)

  await db.query(
    `UPDATE profiles SET subscription = $1, subscription_status = 'active',
     subscription_ends_at = $2, updated_at = now() WHERE id = $3`,
    [planType, planEnd.toISOString(), profile.id]
  )

  // Send contract once (atomic claim)
  try {
    await db.query(`ALTER TABLE profiles ADD COLUMN IF NOT EXISTS contract_sent_at TIMESTAMP`)
    await db.query(`ALTER TABLE profiles ADD COLUMN IF NOT EXISTS contract_number TEXT`)
  } catch {}

  const contractNumber = `QRF-${new Date().getFullYear()}${String(new Date().getMonth() + 1).padStart(2, "0")}${String(new Date().getDate()).padStart(2, "0")}-${Math.random().toString(36).substring(2, 8).toUpperCase()}`

  const claim = await db.query(
    `UPDATE profiles SET contract_sent_at = now(), contract_number = $1
     WHERE id = $2 AND contract_sent_at IS NULL
     RETURNING contract_number`,
    [contractNumber, profile.id]
  )

  if (claim.rowCount > 0) {
    const planName = PLAN_NAMES[planType] || planType
    const price = PLAN_PRICES[planType]?.[billingCycle] ?? 0
    const startDate = new Date()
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
        contractNumber: claim.rows[0].contract_number,
        startDate: startDate.toLocaleDateString("pt-BR"),
        endDate: planEnd.toLocaleDateString("pt-BR"),
        paymentId: paymentRef,
      })
    } catch (err: any) {
      console.error("[verify-payment] contract email failed, releasing claim:", err?.message || err)
      await db.query(
        `UPDATE profiles SET contract_sent_at = NULL, contract_number = NULL WHERE id = $1`,
        [profile.id]
      )
    }
  }
}
