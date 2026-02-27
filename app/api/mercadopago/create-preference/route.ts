import { type NextRequest, NextResponse } from "next/server"
import { createPaymentPreference, createSubscription } from "@/lib/mercadopago"
import { createServerClient } from "@/lib/supabase/server"

export async function POST(request: NextRequest) {
  try {
    if (!process.env.MERCADOPAGO_ACCESS_TOKEN) {
      return NextResponse.json(
        { error: "Sistema de pagamentos não configurado. Entre em contato com o suporte." },
        { status: 503 }
      )
    }

    const supabase = await createServerClient()

    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser()

    if (authError || !user) {
      return NextResponse.json({ error: "Não autenticado" }, { status: 401 })
    }

    const { data: profile, error: profileError } = await supabase
      .from("profiles")
      .select("full_name")
      .eq("id", user.id)
      .single()

    if (profileError || !profile) {
      return NextResponse.json({ error: "Perfil não encontrado" }, { status: 404 })
    }

    const body = await request.json()
    const { planType, billingCycle, useSubscription } = body

    if (!planType || !billingCycle) {
      return NextResponse.json({ error: "Dados inválidos" }, { status: 400 })
    }

    const validPlans = ["start", "avancado", "master_hub"]
    const validCycles = ["monthly", "yearly"]

    if (!validPlans.includes(planType) || !validCycles.includes(billingCycle)) {
      return NextResponse.json({ error: "Plano ou ciclo inválido" }, { status: 400 })
    }

    const paymentData = {
      planType: planType as any,
      billingCycle: billingCycle as any,
      userId: user.id,
      organizationId: user.id,
      userEmail: user.email!,
      userName: profile.full_name || "",
    }

    if (billingCycle === "monthly") {
      const subscription = await createSubscription(paymentData)
      return NextResponse.json({
        subscriptionId: subscription.id,
        initPoint: subscription.init_point,
        type: "subscription",
      })
    }

    const preference = await createPaymentPreference(paymentData)
    return NextResponse.json({
      preferenceId: preference.id,
      initPoint: preference.init_point,
      type: "preference",
    })
  } catch (error: any) {
    console.error("[QRFlow] Erro na API create-preference:", error)
    const message = error?.message?.includes("MERCADOPAGO_ACCESS_TOKEN")
      ? "Sistema de pagamentos não configurado."
      : "Erro ao criar preferência de pagamento"
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
