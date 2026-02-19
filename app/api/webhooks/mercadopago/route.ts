import { type NextRequest, NextResponse } from "next/server"
import { createClient } from "@supabase/supabase-js"
import { getPaymentStatus } from "@/lib/mercadopago"

function getSupabaseAdmin() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY
  if (!url || !key) {
    throw new Error("Supabase environment variables not configured")
  }
  return createClient(url, key)
}

export async function POST(request: NextRequest) {
  try {
    const supabase = getSupabaseAdmin()
    const body = await request.json()

    console.log("[v0] Webhook Mercado Pago recebido:", body)

    // Mercado Pago envia notificações de diferentes tipos
    if (body.type === "payment") {
      const paymentId = body.data.id

      // Buscar detalhes do pagamento
      const payment = await getPaymentStatus(paymentId)

      console.log("[v0] Status do pagamento:", payment.status)

      if (payment.status === "approved") {
        const metadata = payment.metadata
        const userId = metadata.user_id
        const planType = metadata.plan_type
        const billingCycle = metadata.billing_cycle

        if (!userId || !planType || !billingCycle) {
          console.error("[v0] Metadata incompleta no pagamento:", metadata)
          return NextResponse.json({ error: "Metadata inválida" }, { status: 400 })
        }

        const validPlans = ["start", "avancado", "master_hub"]
        if (!validPlans.includes(planType)) {
          console.error("[v0] Plano inválido:", planType)
          return NextResponse.json({ error: "Plano inválido" }, { status: 400 })
        }

        const now = new Date()
        const expirationDate = new Date(now)

        if (billingCycle === "monthly") {
          expirationDate.setMonth(expirationDate.getMonth() + 1)
        } else {
          expirationDate.setFullYear(expirationDate.getFullYear() + 1)
        }

        const { error: updateError } = await supabase
          .from("profiles")
          .update({
            subscription: planType,
            subscription_start_date: now.toISOString(),
            subscription_end_date: expirationDate.toISOString(),
          })
          .eq("id", userId)

        if (updateError) {
          console.error("[v0] Erro ao atualizar perfil:", updateError)
          throw updateError
        }

        console.log("[v0] Assinatura ativada com sucesso para usuário:", userId, "plano:", planType)
      } else if (payment.status === "rejected") {
        console.log("[v0] Pagamento rejeitado para:", payment.metadata?.user_id)
      }
    }

    return NextResponse.json({ received: true })
  } catch (error) {
    console.error("[v0] Erro no webhook:", error)
    return NextResponse.json({ error: "Erro ao processar webhook" }, { status: 500 })
  }
}
