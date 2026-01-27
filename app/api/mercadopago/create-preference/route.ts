import { type NextRequest, NextResponse } from "next/server"
import { createPaymentPreference } from "@/lib/mercadopago"
import { createServerClient } from "@/lib/supabase/server"

export async function POST(request: NextRequest) {
  try {
    const supabase = await createServerClient()

    // Verificar autenticação
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser()

    if (authError || !user) {
      return NextResponse.json({ error: "Não autenticado" }, { status: 401 })
    }

    // Buscar perfil do usuário
    const { data: profile, error: profileError } = await supabase
      .from("profiles")
      .select("full_name, organization_id")
      .eq("id", user.id)
      .single()

    if (profileError || !profile) {
      return NextResponse.json({ error: "Perfil não encontrado" }, { status: 404 })
    }

    const body = await request.json()
    const { planType, billingCycle } = body

    if (!planType || !billingCycle) {
      return NextResponse.json({ error: "Dados inválidos" }, { status: 400 })
    }

    // Criar preferência no Mercado Pago
    const preference = await createPaymentPreference({
      planType,
      billingCycle,
      userId: user.id,
      organizationId: profile.organization_id,
      userEmail: user.email!,
      userName: profile.full_name,
    })

    return NextResponse.json({
      preferenceId: preference.id,
      initPoint: preference.init_point,
    })
  } catch (error) {
    console.error("[v0] Erro na API create-preference:", error)
    return NextResponse.json({ error: "Erro ao criar preferência de pagamento" }, { status: 500 })
  }
}
