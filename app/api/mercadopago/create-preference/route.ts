import { type NextRequest, NextResponse } from "next/server"
import { createPaymentPreference, createSubscription, PLAN_PRICES, PLAN_NAMES, type PlanType, type BillingCycle } from "@/lib/mercadopago"
import { getPool, getAuthUser } from "@/lib/db"

const VALID_PLANS: PlanType[] = ["start", "avancado", "master_hub"]
const VALID_CYCLES: BillingCycle[] = ["monthly", "yearly"]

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

    if (!VALID_PLANS.includes(planType)) {
      return NextResponse.json({ error: "Plano inválido. Escolha: start, avancado ou master_hub." }, { status: 400 })
    }

    if (!VALID_CYCLES.includes(billingCycle)) {
      return NextResponse.json({ error: "Ciclo de cobrança inválido. Escolha: monthly ou yearly." }, { status: 400 })
    }

    const preferenceData = {
      planType: planType as PlanType,
      billingCycle: billingCycle as BillingCycle,
      userId: user.id,
      organizationId: user.id,
      userEmail: profile.email,
      userName: profile.full_name || profile.email,
    }

    if (billingCycle === "monthly") {
      const preApproval = await createSubscription(preferenceData)
      return NextResponse.json({
        type: "subscription",
        initPoint: preApproval.init_point,
        id: preApproval.id,
      })
    }

    const preference = await createPaymentPreference(preferenceData)
    return NextResponse.json({
      type: "preference",
      initPoint: preference.init_point,
      id: preference.id,
    })
  } catch (error: any) {
    console.error("[QRFlow] Mercadopago error:", error)
    return NextResponse.json({ error: error.message || "Erro ao processar pagamento" }, { status: 500 })
  }
}
