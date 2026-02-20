import { MercadoPagoConfig, Preference, Payment } from "mercadopago"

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

// Tipos para o sistema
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

// Preços dos planos
export const PLAN_PRICES = {
  start: {
    monthly: 49.9,
    yearly: 499.0, // ~17% desconto
  },
  avancado: {
    monthly: 99.9,
    yearly: 999.0, // ~17% desconto
  },
  master_hub: {
    monthly: 199.9,
    yearly: 1999.0, // ~17% desconto
  },
}

export const PLAN_NAMES = {
  start: "Start",
  avancado: "Avançado",
  master_hub: "Master Hub",
}

// Criar preferência de pagamento
export async function createPaymentPreference(data: CreatePreferenceData) {
  const price = PLAN_PRICES[data.planType][data.billingCycle]
  const planName = PLAN_NAMES[data.planType]
  const cycle = data.billingCycle === "monthly" ? "Mensal" : "Anual"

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
          success: `${process.env.NEXT_PUBLIC_APP_URL}/dashboard?payment=success`,
          failure: `${process.env.NEXT_PUBLIC_APP_URL}/dashboard/assinaturas?payment=failure`,
          pending: `${process.env.NEXT_PUBLIC_APP_URL}/dashboard?payment=pending`,
        },
        auto_return: "approved",
        notification_url: `${process.env.NEXT_PUBLIC_APP_URL}/api/webhooks/mercadopago`,
        metadata: {
          user_id: data.userId,
          organization_id: data.organizationId,
          plan_type: data.planType,
          billing_cycle: data.billingCycle,
        },
        statement_descriptor: "QR Flow",
        external_reference: `${data.organizationId}_${Date.now()}`,
      },
    })

    return preference
  } catch (error) {
    console.error("[v0] Erro ao criar preferência Mercado Pago:", error)
    throw error
  }
}

// Verificar status do pagamento
export async function getPaymentStatus(paymentId: string) {
  try {
    const payment = await getPaymentClient().get({ id: paymentId })
    return payment
  } catch (error) {
    console.error("[v0] Erro ao buscar pagamento:", error)
    throw error
  }
}
