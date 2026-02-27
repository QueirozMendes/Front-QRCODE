import { type NextRequest, NextResponse } from "next/server"
import { createClient } from "@supabase/supabase-js"
import { getPaymentStatus, getSubscriptionStatus } from "@/lib/mercadopago"

function getSupabaseAdmin() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY
  if (!url || !key) {
    throw new Error("Supabase environment variables not configured")
  }
  return createClient(url, key)
}

async function activateSubscription(
  supabase: any,
  userId: string,
  planType: string,
  billingCycle: string,
  paymentId?: string
) {
  const validPlans = ["start", "avancado", "master_hub"]
  if (!validPlans.includes(planType)) {
    console.error("[QRFlow] Plano inválido:", planType)
    return false
  }

  const now = new Date()
  const expirationDate = new Date(now)

  if (billingCycle === "monthly") {
    expirationDate.setMonth(expirationDate.getMonth() + 1)
  } else {
    expirationDate.setFullYear(expirationDate.getFullYear() + 1)
  }

  const updateData: any = {
    subscription: planType,
    subscription_start_date: now.toISOString(),
    subscription_end_date: expirationDate.toISOString(),
    updated_at: now.toISOString(),
  }

  if (paymentId) {
    updateData.last_payment_id = paymentId
  }

  const { error: updateError } = await supabase
    .from("profiles")
    .update(updateData)
    .eq("id", userId)

  if (updateError) {
    console.error("[QRFlow] Erro ao atualizar perfil:", updateError)
    return false
  }

  console.log("[QRFlow] Assinatura ativada - Usuário:", userId, "Plano:", planType, "Até:", expirationDate.toISOString())
  return true
}

export async function POST(request: NextRequest) {
  try {
    const supabase = getSupabaseAdmin()
    const body = await request.json()

    console.log("[QRFlow] Webhook MercadoPago recebido:", JSON.stringify(body))

    if (body.type === "payment") {
      const paymentId = body.data.id

      const payment = await getPaymentStatus(paymentId)

      console.log("[QRFlow] Status do pagamento:", payment.status)

      if (payment.status === "approved") {
        const metadata = payment.metadata || {}
        const userId = metadata.user_id
        const planType = metadata.plan_type
        const billingCycle = metadata.billing_cycle || "monthly"

        if (!userId || !planType) {
          console.error("[QRFlow] Metadata incompleta no pagamento:", metadata)
          return NextResponse.json({ error: "Metadata inválida" }, { status: 400 })
        }

        const success = await activateSubscription(supabase, userId, planType, billingCycle, String(paymentId))
        if (!success) {
          return NextResponse.json({ error: "Erro ao ativar assinatura" }, { status: 500 })
        }
      } else if (payment.status === "rejected") {
        console.log("[QRFlow] Pagamento rejeitado para:", payment.metadata?.user_id)
      }
    }

    if (body.type === "subscription_preapproval" || body.type === "subscription_authorized_payment") {
      const preapprovalId = body.data.id

      try {
        const subscription = await getSubscriptionStatus(preapprovalId)

        console.log("[QRFlow] Status da assinatura:", subscription.status)

        if (subscription.status === "authorized") {
          let refData: any = {}
          try {
            refData = JSON.parse(subscription.external_reference || "{}")
          } catch {
            console.error("[QRFlow] Erro ao parsear external_reference:", subscription.external_reference)
          }

          const userId = refData.user_id
          const planType = refData.plan_type
          const billingCycle = refData.billing_cycle || "monthly"

          if (userId && planType) {
            await activateSubscription(supabase, userId, planType, billingCycle, String(preapprovalId))
          }
        }
      } catch (subError) {
        console.error("[QRFlow] Erro ao processar assinatura:", subError)
      }
    }

    return NextResponse.json({ received: true })
  } catch (error) {
    console.error("[QRFlow] Erro no webhook:", error)
    return NextResponse.json({ error: "Erro ao processar webhook" }, { status: 500 })
  }
}
