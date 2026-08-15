"use client"

import { useState, useEffect } from "react"
import { useSearchParams } from "next/navigation"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Check, Crown, Zap, Rocket, Loader2, CheckCircle, XCircle, Clock } from "lucide-react"
import LoadingScreen from "@/components/LoadingScreen"
import DashboardHeader from "@/components/dashboard/DashboardHeader"
import { useAuth } from "@/contexts/AuthContext"
import { swalError } from "@/lib/swal"

const PLAN_KEYS: Record<string, string> = {
  "Start": "start",
  "Avançado": "avancado",
  "Master Hub": "master_hub",
}

export default function AssinaturasClientPage() {
  const [isLoading, setIsLoading] = useState(true)
  const [processingPayment, setProcessingPayment] = useState<string | null>(null)
  const [billingCycle, setBillingCycle] = useState<"monthly" | "yearly">("monthly")
  const [paymentStatus, setPaymentStatus] = useState<string | null>(null)
  const [paymentModal, setPaymentModal] = useState<{ planName: string; planKey: string } | null>(null)
  const [cpfInput, setCpfInput] = useState("")
  const [needsCpf, setNeedsCpf] = useState(false)
  const [pendingMethod, setPendingMethod] = useState<"pix" | "boleto" | "cartao" | null>(null)
  const { user, refreshProfile } = useAuth()
  const searchParams = useSearchParams()

  useEffect(() => {
    const payment = searchParams.get("payment")
    const subscription = searchParams.get("subscription")
    const returnedFromCheckout = payment === "success" || subscription === "success"

    if (payment) setPaymentStatus(payment)
    if (subscription) setPaymentStatus(subscription)

    if (returnedFromCheckout) {
      // Fallback: when the user returns from MP checkout, the webhook may not
      // have arrived yet. Force a server-side reconciliation against MP.
      ;(async () => {
        try {
          await fetch("/api/mercadopago/verify-payment", { method: "POST" })
        } catch {}
        await refreshProfile()
      })()
    }
    const timer = setTimeout(() => setIsLoading(false), 1500)
    return () => clearTimeout(timer)
  }, [searchParams])

  const handleVerifyPayment = async () => {
    setProcessingPayment("__verify__")
    try {
      const res = await fetch("/api/mercadopago/verify-payment", { method: "POST" })
      const data = await res.json()
      if (data.reconciled) {
        await refreshProfile()
        setPaymentStatus("success")
      } else {
        swalError(
          "Nenhum pagamento encontrado",
          data.message || "Não localizamos pagamentos aprovados para esta conta. Se acabou de pagar, aguarde alguns minutos e tente novamente."
        )
      }
    } catch (err: any) {
      swalError("Erro ao verificar", err?.message || "Não foi possível verificar agora.")
    } finally {
      setProcessingPayment(null)
    }
  }

  const handleSubscribe = (planName: string) => {
    const planKey = PLAN_KEYS[planName]
    if (!planKey) {
      swalError("Erro", `Plano desconhecido: ${planName}. Entre em contato com o suporte.`)
      return
    }
    setPaymentModal({ planName, planKey })
    setCpfInput("")
    setNeedsCpf(false)
  }

  const handlePayMercadoPago = async () => {
    if (!paymentModal) return
    try {
      setProcessingPayment(paymentModal.planName)
      const response = await fetch("/api/mercadopago/create-preference", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          planType: paymentModal.planKey,
          billingCycle,
        }),
      })
      const data = await response.json()
      if (!response.ok) {
        throw new Error(data.error || "Erro ao criar preferência de pagamento")
      }
      if (data.initPoint) {
        window.location.href = data.initPoint
      } else {
        throw new Error("Link de pagamento não disponível")
      }
    } catch (error: any) {
      console.error("[QRFlow] Erro ao processar pagamento:", error)
      swalError("Erro ao processar pagamento", error.message || "Não foi possível iniciar o pagamento. Tente novamente.")
      setProcessingPayment(null)
    }
  }

  const handlePayAsaas = async (method: "pix" | "boleto" | "cartao") => {
    if (!paymentModal) return
    try {
      setProcessingPayment(paymentModal.planName)
      const response = await fetch("/api/asaas/create-payment", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          planType: paymentModal.planKey,
          billingCycle,
          method,
          ...(cpfInput.trim() ? { cpf: cpfInput.trim() } : {}),
        }),
      })
      const data = await response.json()
      if (!response.ok) {
        if (data.needsCpf) {
          setNeedsCpf(true)
          setPendingMethod(method)
          setProcessingPayment(null)
          return
        }
        throw new Error(data.error || "Erro ao criar pagamento")
      }
      if (data.invoiceUrl) {
        window.location.href = data.invoiceUrl
      } else {
        throw new Error("Link de pagamento não disponível")
      }
    } catch (error: any) {
      console.error("[QRFlow] Erro ao processar pagamento:", error)
      swalError("Erro ao processar pagamento", error.message || "Não foi possível iniciar o pagamento. Tente novamente.")
      setProcessingPayment(null)
    }
  }

  if (isLoading) {
    return <LoadingScreen text="Carregando Assinaturas..." variant="purple" />
  }

  const plans = [
    {
      name: "Start",
      icon: Zap,
      color: "blue",
      price: { monthly: 29.0, yearly: 290.0 },
      description: "Perfeito para começar com QR Codes dinâmicos",
      features: [
        { text: "Gerador de QR Code (8 tipos)", included: true },
        { text: "Até 5 QR Codes ativos", included: true },
        { text: "20 templates de design", included: true },
        { text: "Analytics básico", included: true },
        { text: "Pastas e categorias", included: true },
        { text: "Suporte por email", included: true },
        { text: "Multi-usuários", included: false },
        { text: "Automações de marketing", included: false },
        { text: "Domínio personalizado", included: false },
      ],
      cta: user?.subscription === "start" ? "Plano Atual" : "Escolher Start",
      popular: false,
    },
    {
      name: "Avançado",
      icon: Rocket,
      color: "purple",
      price: { monthly: 79.0, yearly: 790.0 },
      description: "Para profissionais que querem escalar",
      features: [
        { text: "Gerador de QR Code (8 tipos)", included: true },
        { text: "QR Codes ilimitados", included: true },
        { text: "20 templates de design", included: true },
        { text: "Analytics avançado", included: true },
        { text: "Links dinâmicos editáveis", included: true },
        { text: "Multi-usuários (equipe)", included: true },
        { text: "Automações de marketing", included: true },
        { text: "Integração WhatsApp", included: true },
        { text: "Suporte prioritário", included: true },
        { text: "Domínio personalizado", included: false },
      ],
      cta: user?.subscription === "avancado" ? "Plano Atual" : "Escolher Avançado",
      popular: true,
    },
    {
      name: "Master Hub",
      icon: Crown,
      color: "amber",
      price: { monthly: 199.0, yearly: 1990.0 },
      description: "Solução completa para empresas",
      features: [
        { text: "Tudo do Avançado, mais:", included: true },
        { text: "Domínio personalizado (white-label)", included: true },
        { text: "CRM completo integrado", included: true },
        { text: "Leads ilimitados", included: true },
        { text: "Criador de formulários + API", included: true },
        { text: "Automações avançadas", included: true },
        { text: "WhatsApp com templates", included: true },
        { text: "Multi-usuários ilimitados", included: true },
        { text: "Relatórios PDF", included: true },
        { text: "Suporte VIP 24/7", included: true },
      ],
      cta: user?.subscription === "master_hub" ? "Plano Atual" : "Escolher Master Hub",
      popular: false,
    },
  ]

  const getColorClasses = (color: string, type: "bg" | "text" | "border") => {
    const colors = {
      blue: {
        bg: "bg-blue-600",
        text: "text-blue-600",
        border: "border-blue-600",
      },
      purple: {
        bg: "bg-purple-600",
        text: "text-purple-600",
        border: "border-purple-600",
      },
      amber: {
        bg: "bg-amber-500",
        text: "text-amber-600",
        border: "border-amber-500",
      },
    }
    return colors[color as keyof typeof colors][type]
  }

  const calculateSavings = (monthly: number, yearly: number) => {
    const monthlyCost = monthly * 12
    const savings = monthlyCost - yearly
    const percentage = Math.round((savings / monthlyCost) * 100)
    return { savings, percentage }
  }

  return (
    <div>
      <DashboardHeader />

      <div className="p-4 sm:p-6 lg:p-8 space-y-6 sm:space-y-8 max-w-7xl mx-auto">
        {paymentStatus === "success" && (
          <div className="max-w-3xl mx-auto bg-green-50 border border-green-200 rounded-lg p-4 flex items-center gap-3">
            <CheckCircle className="h-5 w-5 text-green-600 flex-shrink-0" />
            <div>
              <p className="font-medium text-green-900">Pagamento realizado com sucesso!</p>
              <p className="text-sm text-green-700">Sua assinatura foi ativada. Aproveite todos os recursos do seu plano.</p>
            </div>
          </div>
        )}
        {paymentStatus === "failure" && (
          <div className="max-w-3xl mx-auto bg-red-50 border border-red-200 rounded-lg p-4 flex items-center gap-3">
            <XCircle className="h-5 w-5 text-red-600 flex-shrink-0" />
            <div>
              <p className="font-medium text-red-900">Pagamento não aprovado</p>
              <p className="text-sm text-red-700">Houve um problema com seu pagamento. Tente novamente ou use outro método de pagamento.</p>
            </div>
          </div>
        )}
        {paymentStatus === "pending" && (
          <div className="max-w-3xl mx-auto bg-yellow-50 border border-yellow-200 rounded-lg p-4 flex items-center gap-3">
            <Clock className="h-5 w-5 text-yellow-600 flex-shrink-0" />
            <div className="flex-1">
              <p className="font-medium text-yellow-900">Pagamento pendente</p>
              <p className="text-sm text-yellow-700">Seu pagamento está sendo processado. Você receberá uma confirmação em breve.</p>
            </div>
            <Button
              size="sm"
              variant="outline"
              onClick={handleVerifyPayment}
              disabled={processingPayment === "__verify__"}
              className="border-yellow-400 text-yellow-900 hover:bg-yellow-100"
            >
              {processingPayment === "__verify__" ? (
                <><Loader2 className="h-3 w-3 mr-1 animate-spin" /> Verificando...</>
              ) : (
                "Já paguei, verificar"
              )}
            </Button>
          </div>
        )}

        {user?.subscription && user.subscription !== "trial" && user.subscription_status !== "active" && (
          <div className="max-w-3xl mx-auto bg-orange-50 border border-orange-200 rounded-lg p-4 flex items-center gap-3">
            <Clock className="h-5 w-5 text-orange-600 flex-shrink-0" />
            <div className="flex-1">
              <p className="font-medium text-orange-900">Não vê seu plano ativo após pagar?</p>
              <p className="text-sm text-orange-700">Clique para reconciliar com o Mercado Pago e ativar seu acesso agora.</p>
            </div>
            <Button
              size="sm"
              onClick={handleVerifyPayment}
              disabled={processingPayment === "__verify__"}
              className="bg-orange-600 hover:bg-orange-700 text-white"
            >
              {processingPayment === "__verify__" ? (
                <><Loader2 className="h-3 w-3 mr-1 animate-spin" /> Verificando...</>
              ) : (
                "Verificar pagamento"
              )}
            </Button>
          </div>
        )}

        {user?.subscription && user.subscription !== "trial" && (
          <Card className="max-w-3xl mx-auto p-5 bg-gradient-to-r from-green-50 to-emerald-50 border-green-200">
            <div className="flex items-center gap-3">
              <CheckCircle className="h-6 w-6 text-green-600" />
              <div>
                <p className="font-semibold text-green-900">
                  Plano ativo: {user.subscription === "master_hub" ? "Master Hub" : user.subscription === "avancado" ? "Avançado" : "Start"}
                </p>
                <p className="text-sm text-green-700">Sua assinatura está ativa. Aproveite todos os recursos disponíveis.</p>
              </div>
            </div>
          </Card>
        )}

        <div className="text-center max-w-3xl mx-auto">
          <h1 className="text-3xl sm:text-4xl font-bold text-slate-900 mb-4">Escolha o plano ideal para você</h1>
          <p className="text-lg text-slate-600">Comece gratuitamente e faça upgrade quando precisar de mais recursos</p>
        </div>

        <Card className="p-5 bg-gradient-to-r from-purple-50 to-violet-50 border-purple-200 max-w-3xl mx-auto">
          <div className="flex items-start gap-3">
            <div className="w-8 h-8 rounded-lg bg-purple-100 flex items-center justify-center flex-shrink-0 mt-0.5">
              <Crown className="h-4 w-4 text-purple-600" />
            </div>
            <div className="space-y-2">
              <h3 className="font-semibold text-purple-900 text-sm">Como funcionam os planos?</h3>
              <p className="text-xs text-purple-800 leading-relaxed">
                Cada plano oferece diferentes recursos e limites. Ao assinar, você tem acesso imediato a todos os recursos do plano escolhido. O pagamento é processado de forma segura pelo MercadoPago.
              </p>
              <div className="flex flex-wrap gap-3 pt-1 text-[11px] text-purple-700">
                <span className="flex items-center gap-1"><Zap className="h-3 w-3" /> <strong>Start:</strong> Ideal para iniciantes, até 5 QR Codes</span>
                <span className="flex items-center gap-1"><Rocket className="h-3 w-3" /> <strong>Avançado:</strong> QR Codes ilimitados + links dinâmicos</span>
                <span className="flex items-center gap-1"><Crown className="h-3 w-3" /> <strong>Master Hub:</strong> Tudo incluso + CRM + formulários + API</span>
              </div>
              <p className="text-[11px] text-purple-700 pt-0.5">
                <strong>Dica:</strong> Escolha o plano anual para economizar até 17%. Você pode cancelar ou trocar de plano a qualquer momento.
              </p>
            </div>
          </div>
        </Card>

        {/* Billing Toggle */}
        <div className="flex items-center justify-center space-x-4">
          <span className={`text-sm font-medium ${billingCycle === "monthly" ? "text-slate-900" : "text-slate-500"}`}>
            Mensal
          </span>
          <button
            onClick={() => setBillingCycle(billingCycle === "monthly" ? "yearly" : "monthly")}
            className="relative inline-flex h-6 w-11 items-center rounded-full bg-purple-600 transition-colors focus:outline-none focus:ring-2 focus:ring-purple-500 focus:ring-offset-2"
          >
            <span
              className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                billingCycle === "yearly" ? "translate-x-6" : "translate-x-1"
              }`}
            />
          </button>
          <span className={`text-sm font-medium ${billingCycle === "yearly" ? "text-slate-900" : "text-slate-500"}`}>
            Anual
          </span>
          {billingCycle === "yearly" && (
            <Badge className="bg-green-100 text-green-700 border-green-200">Economize até 17%</Badge>
          )}
        </div>

        {/* Plans Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 lg:gap-8 max-w-7xl mx-auto">
          {plans.map((plan) => {
            const Icon = plan.icon
            const price = billingCycle === "monthly" ? plan.price.monthly : plan.price.yearly
            const savings = calculateSavings(plan.price.monthly, plan.price.yearly)
            const isCurrentPlan = user?.subscription === PLAN_KEYS[plan.name]

            return (
              <Card
                key={plan.name}
                className={`relative p-6 sm:p-8 flex flex-col ${
                  plan.popular ? "ring-2 ring-purple-600 shadow-xl scale-105" : "hover:shadow-lg"
                } transition-all`}
              >
                {plan.popular && (
                  <Badge className="absolute -top-3 left-1/2 -translate-x-1/2 bg-purple-600 text-white px-4 py-1">
                    Mais Popular
                  </Badge>
                )}

                <div className="flex items-center space-x-3 mb-4">
                  <div
                    className={`w-12 h-12 rounded-lg ${getColorClasses(plan.color, "bg")} flex items-center justify-center`}
                  >
                    <Icon className="h-6 w-6 text-white" />
                  </div>
                  <h3 className="text-2xl font-bold text-slate-900">{plan.name}</h3>
                </div>

                <p className="text-slate-600 mb-6">{plan.description}</p>

                <div className="mb-6">
                  <div className="flex items-baseline">
                    <span className="text-4xl font-bold text-slate-900">R$ {price.toFixed(2).replace(".", ",")}</span>
                    <span className="text-slate-600 ml-2">/{billingCycle === "monthly" ? "mês" : "ano"}</span>
                  </div>
                  {billingCycle === "yearly" && (
                    <p className="text-sm text-green-600 mt-2">
                      Economize R$ {savings.savings.toFixed(2).replace(".", ",")} por ano ({savings.percentage}%)
                    </p>
                  )}
                </div>

                <Button
                  className={`w-full mb-6 ${
                    isCurrentPlan
                      ? "bg-slate-100 text-slate-600 cursor-default hover:bg-slate-100"
                      : plan.popular
                        ? "bg-purple-600 hover:bg-purple-700 text-white"
                        : `${getColorClasses(plan.color, "bg")} hover:opacity-90 text-white`
                  }`}
                  disabled={isCurrentPlan || processingPayment !== null}
                  onClick={() => !isCurrentPlan && handleSubscribe(plan.name)}
                >
                  {processingPayment === plan.name ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Processando...
                    </>
                  ) : (
                    plan.cta
                  )}
                </Button>

                <div className="space-y-3 flex-1">
                  {plan.features.map((feature, index) => (
                    <div key={index} className="flex items-start space-x-3">
                      {feature.included ? (
                        <Check className={`h-5 w-5 ${getColorClasses(plan.color, "text")} flex-shrink-0 mt-0.5`} />
                      ) : (
                        <div className="h-5 w-5 rounded-full bg-slate-200 flex-shrink-0 mt-0.5" />
                      )}
                      <span className={`text-sm ${feature.included ? "text-slate-700" : "text-slate-400"}`}>
                        {feature.text}
                      </span>
                    </div>
                  ))}
                </div>
              </Card>
            )
          })}
        </div>

        {/* Payment method chooser */}
        {paymentModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" onClick={() => processingPayment === null && setPaymentModal(null)}>
            <Card className="w-full max-w-md p-6 sm:p-8" onClick={(e) => e.stopPropagation()}>
              <h3 className="text-xl font-bold text-slate-900 mb-1">Como você prefere pagar?</h3>
              <p className="text-sm text-slate-600 mb-6">
                Plano <strong>{paymentModal.planName}</strong> — {billingCycle === "monthly" ? "mensal" : "anual"}
              </p>

              {needsCpf && (
                <div className="mb-4">
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Informe seu CPF ou CNPJ para continuar
                  </label>
                  <input
                    type="text"
                    value={cpfInput}
                    onChange={(e) => setCpfInput(e.target.value)}
                    placeholder="000.000.000-00"
                    className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500"
                  />
                  <Button
                    className="w-full mt-3 bg-purple-600 hover:bg-purple-700 text-white"
                    disabled={processingPayment !== null || cpfInput.replace(/\D/g, "").length < 11}
                    onClick={() => pendingMethod && handlePayAsaas(pendingMethod)}
                  >
                    {processingPayment !== null ? (
                      <><Loader2 className="mr-2 h-4 w-4 animate-spin" />Processando...</>
                    ) : (
                      "Continuar"
                    )}
                  </Button>
                </div>
              )}

              {!needsCpf && (
                <div className="space-y-3">
                  <Button
                    className="w-full justify-start bg-emerald-600 hover:bg-emerald-700 text-white"
                    disabled={processingPayment !== null}
                    onClick={() => handlePayAsaas("pix")}
                  >
                    ⚡ Pix — aprovação na hora
                  </Button>
                  <Button
                    className="w-full justify-start bg-blue-600 hover:bg-blue-700 text-white"
                    disabled={processingPayment !== null}
                    onClick={() => handlePayAsaas("cartao")}
                  >
                    💳 Cartão de crédito
                  </Button>
                  <Button
                    className="w-full justify-start bg-slate-600 hover:bg-slate-700 text-white"
                    disabled={processingPayment !== null}
                    onClick={() => handlePayAsaas("boleto")}
                  >
                    🧾 Boleto bancário
                  </Button>
                  <div className="flex items-center gap-3 py-1">
                    <div className="flex-1 h-px bg-slate-200" />
                    <span className="text-xs text-slate-400">ou</span>
                    <div className="flex-1 h-px bg-slate-200" />
                  </div>
                  <Button
                    variant="outline"
                    className="w-full justify-start"
                    disabled={processingPayment !== null}
                    onClick={handlePayMercadoPago}
                  >
                    Pagar com Mercado Pago
                  </Button>
                </div>
              )}

              {processingPayment !== null && !needsCpf && (
                <div className="flex items-center justify-center mt-4 text-sm text-slate-500">
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Gerando link de pagamento...
                </div>
              )}

              <button
                className="w-full text-center text-sm text-slate-400 hover:text-slate-600 mt-4"
                disabled={processingPayment !== null}
                onClick={() => setPaymentModal(null)}
              >
                Cancelar
              </button>
            </Card>
          </div>
        )}

        {/* Features Comparison */}
        <Card className="p-6 sm:p-8 max-w-4xl mx-auto">
          <h2 className="text-2xl font-bold text-slate-900 mb-6 text-center">Comparação de recursos</h2>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-slate-200">
                  <th className="text-left py-3 px-4 text-slate-900 font-semibold">Recurso</th>
                  <th className="text-center py-3 px-4 text-slate-900 font-semibold">Start</th>
                  <th className="text-center py-3 px-4 text-slate-900 font-semibold">Avançado</th>
                  <th className="text-center py-3 px-4 text-slate-900 font-semibold">Master Hub</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                <tr>
                  <td className="py-3 px-4 text-slate-700">QR Codes ativos</td>
                  <td className="text-center py-3 px-4 text-slate-600">5</td>
                  <td className="text-center py-3 px-4 text-slate-600">Ilimitado</td>
                  <td className="text-center py-3 px-4 text-slate-600">Ilimitado</td>
                </tr>
                <tr>
                  <td className="py-3 px-4 text-slate-700">Scans mensais</td>
                  <td className="text-center py-3 px-4 text-slate-600">1.000</td>
                  <td className="text-center py-3 px-4 text-slate-600">10.000</td>
                  <td className="text-center py-3 px-4 text-slate-600">Ilimitado</td>
                </tr>
                <tr>
                  <td className="py-3 px-4 text-slate-700">Links dinâmicos</td>
                  <td className="text-center py-3 px-4">
                    <span className="text-slate-400">-</span>
                  </td>
                  <td className="text-center py-3 px-4">
                    <Check className="h-5 w-5 text-purple-600 mx-auto" />
                  </td>
                  <td className="text-center py-3 px-4">
                    <Check className="h-5 w-5 text-amber-600 mx-auto" />
                  </td>
                </tr>
                <tr>
                  <td className="py-3 px-4 text-slate-700">CRM integrado</td>
                  <td className="text-center py-3 px-4">
                    <span className="text-slate-400">-</span>
                  </td>
                  <td className="text-center py-3 px-4">
                    <span className="text-slate-400">-</span>
                  </td>
                  <td className="text-center py-3 px-4">
                    <Check className="h-5 w-5 text-amber-600 mx-auto" />
                  </td>
                </tr>
                <tr>
                  <td className="py-3 px-4 text-slate-700">Criador de formulários</td>
                  <td className="text-center py-3 px-4">
                    <span className="text-slate-400">-</span>
                  </td>
                  <td className="text-center py-3 px-4">
                    <span className="text-slate-400">-</span>
                  </td>
                  <td className="text-center py-3 px-4">
                    <Check className="h-5 w-5 text-amber-600 mx-auto" />
                  </td>
                </tr>
                <tr>
                  <td className="py-3 px-4 text-slate-700">Suporte</td>
                  <td className="text-center py-3 px-4 text-slate-600 text-sm">Email</td>
                  <td className="text-center py-3 px-4 text-slate-600 text-sm">Prioritário</td>
                  <td className="text-center py-3 px-4 text-slate-600 text-sm">VIP 24/7</td>
                </tr>
              </tbody>
            </table>
          </div>
        </Card>

        {/* FAQ */}
        <Card className="p-6 sm:p-8 max-w-3xl mx-auto">
          <h2 className="text-2xl font-bold text-slate-900 mb-6 text-center">Perguntas frequentes</h2>
          <div className="space-y-4">
            <div>
              <h3 className="font-semibold text-slate-900 mb-2">Posso mudar de plano a qualquer momento?</h3>
              <p className="text-slate-600 text-sm">
                Sim! Você pode fazer upgrade ou downgrade do seu plano a qualquer momento. As mudanças entram em vigor
                imediatamente.
              </p>
            </div>
            <div>
              <h3 className="font-semibold text-slate-900 mb-2">Como funciona o período de teste?</h3>
              <p className="text-slate-600 text-sm">
                Todos os planos incluem 7 dias de teste grátis. Você não será cobrado durante esse período.
              </p>
            </div>
            <div>
              <h3 className="font-semibold text-slate-900 mb-2">Posso cancelar a qualquer momento?</h3>
              <p className="text-slate-600 text-sm">
                Sim, você pode cancelar sua assinatura a qualquer momento sem custos adicionais.
              </p>
            </div>
          </div>
        </Card>
      </div>
    </div>
  )
}
