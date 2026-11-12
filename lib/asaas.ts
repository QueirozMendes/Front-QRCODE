import { PLAN_PRICES, PLAN_NAMES, type PlanType, type BillingCycle } from "@/lib/mercadopago"

function asaasBaseUrl(): string {
  if (process.env.ASAAS_ENVIRONMENT === "sandbox") return "https://api-sandbox.asaas.com/v3"
  if (process.env.ASAAS_ENVIRONMENT === "production") return "https://api.asaas.com/v3"
  throw new Error("ASAAS_ENVIRONMENT must explicitly be sandbox or production")
}

export type AsaasBillingMethod = "pix" | "boleto" | "cartao"

const BILLING_TYPE_MAP: Record<AsaasBillingMethod, string> = {
  pix: "PIX",
  boleto: "BOLETO",
  cartao: "CREDIT_CARD",
}

export async function asaasRequest(path: string, options: { method?: string; body?: any } = {}) {
  const apiKey = process.env.ASAAS_API_KEY
  if (!apiKey) {
    throw new Error("ASAAS_API_KEY not configured")
  }

  const res = await fetch(`${asaasBaseUrl()}${path}`, {
    method: options.method || "GET",
    cache: "no-store",
    signal: AbortSignal.timeout(30000),
    headers: {
      "Content-Type": "application/json",
      "User-Agent": "QRFlow/1.0",
      access_token: apiKey,
    },
    body: options.body ? JSON.stringify(options.body) : undefined,
  })

  const data = await res.json().catch(() => ({}))
  if (!res.ok) {
    const message =
      data?.errors?.[0]?.description || data?.message || `Asaas API error (${res.status})`
    throw new Error(message)
  }
  return data
}

export async function findOrCreateCustomer(params: {
  name: string
  email: string
  cpfCnpj: string
  phone?: string | null
}) {
  const existing = await asaasRequest(
    `/customers?email=${encodeURIComponent(params.email)}&limit=1`
  )
  if (existing?.data?.[0]?.id) {
    return existing.data[0]
  }

  return asaasRequest("/customers", {
    method: "POST",
    body: {
      name: params.name,
      email: params.email,
      cpfCnpj: params.cpfCnpj.replace(/\D/g, ""),
      mobilePhone: params.phone ? params.phone.replace(/\D/g, "") : undefined,
    },
  })
}

interface CreateChargeParams {
  customerId: string
  userId: string
  planType: PlanType
  billingCycle: BillingCycle
  method: AsaasBillingMethod
}

function dueDateString(daysFromNow: number): string {
  const d = new Date(Date.now() + daysFromNow * 24 * 60 * 60 * 1000)
  return d.toISOString().slice(0, 10)
}

/**
 * Yearly plans: single one-time charge. Returns the payment with invoiceUrl.
 */
export async function createOneTimeCharge(params: CreateChargeParams) {
  const price = PLAN_PRICES[params.planType].yearly
  return asaasRequest("/payments", {
    method: "POST",
    body: {
      customer: params.customerId,
      billingType: BILLING_TYPE_MAP[params.method],
      value: price,
      dueDate: dueDateString(params.method === "boleto" ? 3 : 1),
      description: `QR Flow — Plano ${PLAN_NAMES[params.planType]} (anual)`,
      externalReference: JSON.stringify({
        userId: params.userId,
        planType: params.planType,
        billingCycle: "yearly",
      }),
    },
  })
}

/**
 * Monthly plans: recurring subscription. Returns { subscription, firstPayment }.
 */
export async function createAsaasSubscription(params: CreateChargeParams) {
  const price = PLAN_PRICES[params.planType].monthly
  const subscription = await asaasRequest("/subscriptions", {
    method: "POST",
    body: {
      customer: params.customerId,
      billingType: BILLING_TYPE_MAP[params.method],
      value: price,
      nextDueDate: dueDateString(params.method === "boleto" ? 3 : 1),
      cycle: "MONTHLY",
      description: `QR Flow — Plano ${PLAN_NAMES[params.planType]} (mensal)`,
      externalReference: JSON.stringify({
        userId: params.userId,
        planType: params.planType,
        billingCycle: "monthly",
      }),
    },
  })

  // The subscription immediately generates its first payment — fetch it for the checkout URL.
  let firstPayment: any = null
  for (let attempt = 0; attempt < 3; attempt++) {
    const payments = await asaasRequest(`/subscriptions/${subscription.id}/payments?limit=1`)
    if (payments?.data?.[0]) {
      firstPayment = payments.data[0]
      break
    }
    await new Promise((r) => setTimeout(r, 1500))
  }

  return { subscription, firstPayment }
}

export async function getAsaasPayment(paymentId: string) {
  return asaasRequest(`/payments/${encodeURIComponent(paymentId)}`)
}
