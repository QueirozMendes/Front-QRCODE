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
        // Pagamento aprovado - atualizar organização
        const metadata = payment.metadata
        const organizationId = metadata.organization_id
        const planType = metadata.plan_type
        const billingCycle = metadata.billing_cycle

        // Calcular data de expiração
        const now = new Date()
        const expirationDate = new Date(now)

        if (billingCycle === "monthly") {
          expirationDate.setMonth(expirationDate.getMonth() + 1)
        } else {
          expirationDate.setFullYear(expirationDate.getFullYear() + 1)
        }

        // Atualizar organização no banco de dados
        const { error: updateError } = await supabase
          .from("organizations")
          .update({
            subscription_plan: planType,
            subscription_status: "active",
            subscription_start_date: now.toISOString(),
            subscription_end_date: expirationDate.toISOString(),
            billing_cycle: billingCycle,
            mercadopago_payment_id: paymentId,
            updated_at: now.toISOString(),
          })
          .eq("id", organizationId)

        if (updateError) {
          console.error("[v0] Erro ao atualizar organização:", updateError)
          throw updateError
        }

        // Criar notificação para o usuário
        const { error: notifError } = await supabase.from("notifications").insert({
          user_id: metadata.user_id,
          title: "Pagamento Aprovado!",
          message: `Seu pagamento foi aprovado e o plano ${planType} está ativo.`,
          type: "payment",
          link: "/dashboard/assinaturas",
          read: false,
        })

        if (notifError) {
          console.error("[v0] Erro ao criar notificação:", notifError)
        }

        console.log("[v0] Assinatura ativada com sucesso para organização:", organizationId)
      } else if (payment.status === "rejected") {
        // Pagamento rejeitado - notificar usuário
        const metadata = payment.metadata

        const { error: notifError } = await supabase.from("notifications").insert({
          user_id: metadata.user_id,
          title: "Pagamento Rejeitado",
          message: "Seu pagamento foi rejeitado. Por favor, tente novamente ou entre em contato com o suporte.",
          type: "payment",
          link: "/dashboard/assinaturas",
          read: false,
        })

        if (notifError) {
          console.error("[v0] Erro ao criar notificação:", notifError)
        }
      }
    }

    return NextResponse.json({ received: true })
  } catch (error) {
    console.error("[v0] Erro no webhook:", error)
    return NextResponse.json({ error: "Erro ao processar webhook" }, { status: 500 })
  }
}
