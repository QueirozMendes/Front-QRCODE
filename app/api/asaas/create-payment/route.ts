import { type NextRequest, NextResponse } from "next/server"
import { getPool, getAuthUser } from "@/lib/db"
import {
  findOrCreateCustomer,
  createOneTimeCharge,
  createAsaasSubscription,
  type AsaasBillingMethod,
} from "@/lib/asaas"
import type { PlanType, BillingCycle } from "@/lib/mercadopago"
import { beginCheckoutIntent, markCheckoutReady, markCheckoutNeedsReconciliation } from "@/lib/asaas-checkout-intents"

const VALID_PLANS: PlanType[] = ["start", "avancado", "master_hub"]
const VALID_CYCLES: BillingCycle[] = ["monthly", "yearly"]
const VALID_METHODS: AsaasBillingMethod[] = ["pix", "boleto", "cartao"]

export async function POST(request: NextRequest) {
  try {
    if (!process.env.ASAAS_API_KEY || (process.env.NODE_ENV === "production" && !process.env.ASAAS_WEBHOOK_TOKEN)) {
      return NextResponse.json(
        { error: "Pagamentos temporariamente indisponíveis. Entre em contato com o suporte." },
        { status: 503 }
      )
    }

    const user = await getAuthUser(request)
    if (!user) return NextResponse.json({ error: "Não autenticado" }, { status: 401 })

    const db = getPool()
    const profileRes = await db.query("SELECT * FROM profiles WHERE id = $1", [user.id])
    const profile = profileRes.rows[0]
    if (!profile) return NextResponse.json({ error: "Perfil não encontrado" }, { status: 404 })

    const body = await request.json()
    const { planType, billingCycle, method, cpf } = body

    if (!VALID_PLANS.includes(planType)) {
      return NextResponse.json({ error: "Plano inválido. Escolha: start, avancado ou master_hub." }, { status: 400 })
    }
    if (!VALID_CYCLES.includes(billingCycle)) {
      return NextResponse.json({ error: "Ciclo de cobrança inválido. Escolha: monthly ou yearly." }, { status: 400 })
    }
    if (!VALID_METHODS.includes(method)) {
      return NextResponse.json({ error: "Forma de pagamento inválida. Escolha: pix, boleto ou cartao." }, { status: 400 })
    }

    // Do not create a second recurring subscription for the same active plan.
    // This is a guard, not full idempotency: checkout intents must be persisted
    // before enabling retries/concurrent subscription creation at scale.
    if (
      billingCycle === "monthly" &&
      profile.subscription === planType &&
      profile.subscription_status === "active" &&
      profile.subscription_ends_at &&
      new Date(profile.subscription_ends_at).getTime() > Date.now()
    ) {
      return NextResponse.json(
        { error: "Este plano já está ativo. Acesse suas assinaturas antes de criar outra cobrança." },
        { status: 409 },
      )
    }

    // Asaas requires CPF/CNPJ to create charges.
    let cpfCnpj: string | null = profile.cpf ? String(profile.cpf).replace(/\D/g, "") : null
    const cpfFromBody = cpf ? String(cpf).replace(/\D/g, "") : null
    if (cpfFromBody && (cpfFromBody.length === 11 || cpfFromBody.length === 14)) {
      cpfCnpj = cpfFromBody
      await db.query("UPDATE profiles SET cpf = $1, updated_at = now() WHERE id = $2", [cpfCnpj, user.id])
    }
    if (!cpfCnpj || (cpfCnpj.length !== 11 && cpfCnpj.length !== 14)) {
      return NextResponse.json(
        { error: "CPF ou CNPJ necessário para pagamento via Pix/Boleto/Cartão.", needsCpf: true },
        { status: 400 }
      )
    }

    // Restricted to sandbox until migration, concurrency and reconciliation tests pass.
    const useIntents = process.env.ASAAS_ENVIRONMENT === "sandbox" &&
      process.env.ASAAS_CHECKOUT_INTENTS_ENABLED === "true"
    let intentId: string | null = null
    if (useIntents) {
      const reservation = await beginCheckoutIntent(db, {
        userId: user.id,
        planType: planType as PlanType,
        billingCycle: billingCycle as BillingCycle,
        method: method as AsaasBillingMethod,
      })
      if (!reservation.created) {
        return NextResponse.json(
          { error: "Já existe uma tentativa de pagamento em andamento. Contate o suporte antes de tentar novamente." },
          { status: 409 },
        )
      }
      intentId = reservation.id
    }

    try {
    const customer = await findOrCreateCustomer({
      name: profile.full_name || profile.email,
      email: profile.email,
      cpfCnpj,
      phone: profile.phone,
    })

    const chargeParams = {
      customerId: customer.id,
      userId: user.id,
      planType: planType as PlanType,
      billingCycle: billingCycle as BillingCycle,
      method: method as AsaasBillingMethod,
    }

    if (billingCycle === "yearly") {
      const payment = await createOneTimeCharge(chargeParams)
      if (!payment?.invoiceUrl) {
        throw new Error("Não foi possível gerar o link de pagamento. Tente novamente.")
      }
      if (intentId) await markCheckoutReady(db, intentId, payment.id, payment.invoiceUrl)
      return NextResponse.json({ type: "payment", invoiceUrl: payment.invoiceUrl, id: payment.id })
    }

    const { subscription, firstPayment } = await createAsaasSubscription(chargeParams)
    if (!firstPayment?.invoiceUrl) {
      throw new Error("Assinatura criada, mas o link de pagamento ainda não está disponível. Tente novamente em instantes.")
    }
    if (intentId) await markCheckoutReady(db, intentId, subscription.id, firstPayment.invoiceUrl)
    return NextResponse.json({
      type: "subscription",
      invoiceUrl: firstPayment.invoiceUrl,
      id: subscription.id,
    })
    } catch (checkoutError) {
      // A network failure may occur after Asaas created a charge.
      // Never automatically reopen the intent; reconcile with Asaas first.
      if (intentId) {
        try {
          await markCheckoutNeedsReconciliation(db, intentId)
        } catch (reconcileError) {
          console.error("[QRFlow] Failed to flag checkout reconciliation:", reconcileError)
        }
      }
      throw checkoutError
    }
  } catch (error: any) {
    console.error("[QRFlow] Asaas error:", error)
    return NextResponse.json({ error: "Não foi possível iniciar o pagamento. Tente novamente ou contate o suporte." }, { status: 500 })
  }
}
