import { MercadoPagoConfig, Preference, Payment, PreApproval } from "mercadopago"

function getMercadoPagoClient() {
  const accessToken = process.env.MERCADOPAGO_ACCESS_TOKEN
  if (!accessToken) {
    throw new Error("MERCADOPAGO_ACCESS_TOKEN not configured")
  }
  return new MercadoPagoConfig({
    accessToken,
    options: { timeout: 5000 },
  })
}

function getPreferenceClient() {
  return new Preference(getMercadoPagoClient())
}

function getPaymentClient() {
  return new Payment(getMercadoPagoClient())
}

function getPreApprovalClient() {
  return new PreApproval(getMercadoPagoClient())
}

export type PlanType = "start" | "avancado" | "master_hub"
export type BillingCycle = "monthly" | "yearly"

export interface CreatePreferenceData {
  planType: PlanType
  billingCycle: BillingCycle
  userId: string
  organizationId: string
  userEmail: string
  userName: string
}

export const PLAN_PRICES = {
  start: {
    monthly: 29.0,
    yearly: 290.0,
  },
  avancado: {
    monthly: 79.0,
    yearly: 790.0,
  },
  master_hub: {
    monthly: 199.0,
    yearly: 1990.0,
  },
}

export const PLAN_NAMES = {
  start: "Start",
  avancado: "Avançado",
  master_hub: "Master Hub",
}

export async function createSubscription(data: CreatePreferenceData) {
  const monthlyPrice = PLAN_PRICES[data.planType].monthly
  const planName = PLAN_NAMES[data.planType]
  const appUrl = process.env.NEXT_PUBLIC_APP_URL || "https://qrflow.com.br"

  try {
    const preApproval = await getPreApprovalClient().create({
      body: {
        reason: `QR Flow - Plano ${planName} (Mensal)`,
        auto_recurring: {
          frequency: 1,
          frequency_type: "months" as any,
          transaction_amount: monthlyPrice,
          currency_id: "BRL",
        },
        payer_email: data.userEmail,
        back_url: `${appUrl}/dashboard/assinaturas?subscription=success`,
        external_reference: JSON.stringify({
          user_id: data.userId,
          organization_id: data.organizationId,
          plan_type: data.planType,
          billing_cycle: "monthly",
        }),
        status: "pending",
      },
    })

    return preApproval
  } catch (error) {
    console.error("[QRFlow] Erro ao criar assinatura MercadoPago:", error)
    throw error
  }
}

export async function createPaymentPreference(data: CreatePreferenceData) {
  const price = PLAN_PRICES[data.planType][data.billingCycle]
  const planName = PLAN_NAMES[data.planType]
  const cycle = data.billingCycle === "monthly" ? "Mensal" : "Anual"
  const appUrl = process.env.NEXT_PUBLIC_APP_URL || "https://qrflow.com.br"

  try {
    const preference = await getPreferenceClient().create({
      body: {
        items: [
          {
            id: `${data.planType}_${data.billingCycle}`,
            title: `QR Flow - Plano ${planName} (${cycle})`,
            description: `Assinatura ${cycle.toLowerCase()} do plano ${planName}`,
            quantity: 1,
            unit_price: price,
            currency_id: "BRL",
          },
        ],
        payer: {
          email: data.userEmail,
          name: data.userName,
        },
        back_urls: {
          success: `${appUrl}/dashboard/assinaturas?payment=success`,
          failure: `${appUrl}/dashboard/assinaturas?payment=failure`,
          pending: `${appUrl}/dashboard/assinaturas?payment=pending`,
        },
        auto_return: "approved",
        notification_url: `${appUrl}/api/webhooks/mercadopago`,
        metadata: {
          user_id: data.userId,
          organization_id: data.organizationId,
          plan_type: data.planType,
          billing_cycle: data.billingCycle,
        },
        statement_descriptor: "QR Flow",
        external_reference: `${data.userId}_${data.planType}_${Date.now()}`,
      },
    })

    return preference
  } catch (error) {
    console.error("[QRFlow] Erro ao criar preferência MercadoPago:", error)
    throw error
  }
}

export async function getPaymentStatus(paymentId: string) {
  try {
    const payment = await getPaymentClient().get({ id: paymentId })
    return payment
  } catch (error) {
    console.error("[QRFlow] Erro ao buscar pagamento:", error)
    throw error
  }
}

export async function getSubscriptionStatus(subscriptionId: string) {
  try {
    const subscription = await getPreApprovalClient().get({ id: subscriptionId })
    return subscription
  } catch (error) {
    console.error("[QRFlow] Erro ao buscar assinatura:", error)
    throw error
  }
}
