import { type NextRequest, NextResponse } from "next/server"
import { createPaymentPreference, createSubscription } from "@/lib/mercadopago"
import { getPool, getAuthUser } from "@/lib/db"

export async function POST(request: NextRequest) {
  try {
    if (!process.env.MERCADOPAGO_ACCESS_TOKEN) {
      return NextResponse.json({ error: "Sistema de pagamentos não configurado. Entre em contato com o suporte." }, { status: 503 })
    }

    const user = await getAuthUser(request)
    if (!user) return NextResponse.json({ error: "Não autenticado" }, { status: 401 })

    const db = getPool()
    const profileRes = await db.query("SELECT * FROM profiles WHERE id = $1", [user.id])
    const profile = profileRes.rows[0]
    if (!profile) return NextResponse.json({ error: "Perfil não encontrado" }, { status: 404 })

    const body = await request.json()
    const { planType, billingCycle } = body

    const appUrl = process.env.NEXT_PUBLIC_APP_URL || "https://qrflow.com.br"

    if (billingCycle === "monthly") {
      const planDetails = getPlanDetails(planType)
      if (!planDetails) return NextResponse.json({ error: "Plano inválido" }, { status: 400 })

      const preApproval = await createSubscription({
        reason: `QR Flow - Plano ${planDetails.name} (Mensal)`,
        auto_recurring: {
          frequency: 1,
          frequency_type: "months",
          transaction_amount: planDetails.price,
          currency_id: "BRL",
        },
        payer_email: profile.email,
        back_url: `${appUrl}/dashboard`,
        external_reference: JSON.stringify({ userId: user.id, planType, billingCycle: "monthly" }),
      })
      return NextResponse.json({ type: "subscription", init_point: preApproval.init_point, id: preApproval.id })
    }

    const items = buildItems(planType, billingCycle)
    if (!items) return NextResponse.json({ error: "Plano inválido" }, { status: 400 })

    const preference = await createPaymentPreference({
      items,
      payer: { name: profile.full_name || "", email: profile.email },
      back_urls: {
        success: `${appUrl}/dashboard?payment=success`,
        failure: `${appUrl}/precos?payment=failed`,
        pending: `${appUrl}/dashboard?payment=pending`,
      },
      auto_return: "approved",
      external_reference: JSON.stringify({ userId: user.id, planType, billingCycle }),
      notification_url: `${appUrl}/api/webhooks/mercadopago`,
    })

    return NextResponse.json({ type: "preference", init_point: preference.init_point, id: preference.id })
  } catch (error: any) {
    console.error("Mercadopago error:", error)
    return NextResponse.json({ error: error.message || "Erro ao processar pagamento" }, { status: 500 })
  }
}

function getPlanDetails(planType: string) {
  const plans: Record<string, { name: string; price: number }> = {
    start: { name: "Start", price: 29 },
    avancado: { name: "Avançado", price: 79 },
    master_hub: { name: "Master Hub", price: 199 },
  }
  return plans[planType] || null
}

function buildItems(planType: string, billingCycle: string) {
  const plans: Record<string, { name: string; annual: number; monthly: number }> = {
    start: { name: "Start", annual: 278, monthly: 29 },
    avancado: { name: "Avançado", annual: 758, monthly: 79 },
    master_hub: { name: "Master Hub", annual: 1908, monthly: 199 },
  }
  const plan = plans[planType]
  if (!plan) return null
  const price = billingCycle === "annual" ? plan.annual : plan.monthly
  return [{ id: planType, title: `QR Flow - Plano ${plan.name}`, quantity: 1, unit_price: price, currency_id: "BRL" }]
}
