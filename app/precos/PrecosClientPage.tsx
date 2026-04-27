"use client"

import Link from "next/link"
import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { QrCode, Check, X, Zap, Rocket, Crown, Gem, Sparkles, MessageCircle, Phone, Mail, ArrowRight, Loader2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import Navigation from "@/components/Navigation"
import Footer from "@/components/Footer"

type PlanType = "start" | "avancado" | "master_hub"
type Cycle = "monthly" | "yearly"

function maskPhone(value: string) {
  const digits = value.replace(/\D/g, "").slice(0, 11)
  if (digits.length <= 2) return digits
  if (digits.length <= 6) return `(${digits.slice(0, 2)}) ${digits.slice(2)}`
  if (digits.length <= 10) return `(${digits.slice(0, 2)}) ${digits.slice(2, 6)}-${digits.slice(6)}`
  return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`
}

function ChoiceModal({
  open,
  onClose,
  planType,
  planName,
  cycle,
  price,
}: {
  open: boolean
  onClose: () => void
  planType: PlanType
  planName: string
  cycle: Cycle
  price: number
}) {
  const router = useRouter()
  if (!open) return null

  const goTrial = () => {
    router.push(`/cadastro?plan=${planType}&cycle=${cycle}&mode=trial`)
  }

  const goCheckout = () => {
    router.push(`/cadastro?plan=${planType}&cycle=${cycle}&mode=checkout`)
  }

  const cycleLabel = cycle === "monthly" ? "/mês" : "/ano"

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ background: "rgba(15, 23, 42, 0.7)", backdropFilter: "blur(8px)" }}
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-lg bg-white rounded-3xl shadow-2xl overflow-hidden animate-fade-in"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={onClose}
          className="absolute top-4 right-4 z-10 w-9 h-9 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-600 transition"
          aria-label="Fechar"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="bg-gradient-to-br from-purple-600 to-purple-800 px-7 py-7 text-center">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-white/15 mb-3">
            <Sparkles className="h-7 w-7 text-white" />
          </div>
          <h3 className="text-2xl font-bold text-white">Plano {planName}</h3>
          <p className="text-purple-100 text-sm mt-1">
            R$ {price.toLocaleString("pt-BR")}{cycleLabel} · {cycle === "monthly" ? "Cobrança mensal" : "Pagamento anual"}
          </p>
        </div>

        <div className="p-7">
          <p className="text-slate-700 text-center mb-6 text-sm">
            Como você prefere começar?
          </p>

          <div className="space-y-3">
            <button
              onClick={goTrial}
              className="w-full text-left p-5 rounded-2xl border-2 border-slate-200 hover:border-purple-400 hover:bg-purple-50 transition-all group"
            >
              <div className="flex items-start gap-4">
                <div className="w-11 h-11 rounded-xl bg-emerald-100 flex items-center justify-center flex-shrink-0 group-hover:bg-emerald-200 transition">
                  <Sparkles className="h-5 w-5 text-emerald-600" />
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <h4 className="font-bold text-slate-900">Testar 7 dias grátis</h4>
                    <span className="text-[10px] bg-emerald-100 text-emerald-700 px-2 py-0.5 rounded-full font-bold">RECOMENDADO</span>
                  </div>
                  <p className="text-sm text-slate-600 leading-snug">
                    Sem cartão de crédito. Crie sua conta agora e use a plataforma por 7 dias. Depois decide se quer assinar.
                  </p>
                </div>
                <ArrowRight className="h-5 w-5 text-slate-400 group-hover:text-purple-600 mt-3 transition" />
              </div>
            </button>

            <button
              onClick={goCheckout}
              className="w-full text-left p-5 rounded-2xl border-2 border-purple-300 bg-gradient-to-br from-purple-50 to-blue-50 hover:border-purple-500 transition-all group"
            >
              <div className="flex items-start gap-4">
                <div className="w-11 h-11 rounded-xl bg-purple-600 flex items-center justify-center flex-shrink-0">
                  <Crown className="h-5 w-5 text-white" />
                </div>
                <div className="flex-1">
                  <h4 className="font-bold text-slate-900 mb-1">Assinar agora</h4>
                  <p className="text-sm text-slate-600 leading-snug">
                    Pague no cartão de crédito pelo Mercado Pago e ative o plano <strong>{planName}</strong> na hora. Receba o contrato por e-mail.
                  </p>
                </div>
                <ArrowRight className="h-5 w-5 text-purple-500 mt-3 transition" />
              </div>
            </button>
          </div>

          <div className="mt-6 pt-5 border-t border-slate-100 text-center">
            <p className="text-xs text-slate-500 leading-relaxed">
              🔒 Pagamentos processados pelo Mercado Pago. Você pode cancelar a qualquer momento sem multa.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}

function LifetimeModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [form, setForm] = useState({ name: "", email: "", phone: "", message: "" })
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)
  const [error, setError] = useState("")

  if (!open) return null

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")

    if (!form.name.trim() || !form.email.trim() || !form.phone.trim()) {
      setError("Preencha nome, e-mail e telefone")
      return
    }

    if (form.phone.replace(/\D/g, "").length < 10) {
      setError("Telefone inválido. Inclua o DDD.")
      return
    }

    setLoading(true)
    try {
      const res = await fetch("/api/contact/lifetime", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: form.name.trim(),
          email: form.email.trim().toLowerCase(),
          phone: form.phone.trim(),
          message: form.message.trim(),
        }),
      })
      const data = await res.json()
      if (!res.ok) {
        setError(data.error || "Erro ao enviar solicitação")
        setLoading(false)
        return
      }
      setSuccess(true)
    } catch {
      setError("Erro ao enviar. Verifique sua conexão.")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-y-auto"
      style={{ background: "rgba(15, 23, 42, 0.75)", backdropFilter: "blur(8px)" }}
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-lg bg-white rounded-3xl shadow-2xl overflow-hidden my-8 animate-fade-in"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={onClose}
          className="absolute top-4 right-4 z-10 w-9 h-9 rounded-full bg-white/20 hover:bg-white/30 flex items-center justify-center text-white transition"
          aria-label="Fechar"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="bg-gradient-to-br from-amber-500 via-orange-500 to-rose-500 px-7 py-8 text-center">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-white/20 mb-3">
            <Gem className="h-8 w-8 text-white" />
          </div>
          <h3 className="text-2xl font-bold text-white">Plano Vitalício</h3>
          <p className="text-amber-50 text-sm mt-1">Pagamento único · Acesso para sempre</p>
        </div>

        <div className="p-7">
          {success ? (
            <div className="text-center py-4">
              <div className="w-16 h-16 rounded-2xl bg-emerald-100 flex items-center justify-center mx-auto mb-4">
                <Check className="h-8 w-8 text-emerald-600" />
              </div>
              <h4 className="text-xl font-bold text-slate-900 mb-2">Solicitação enviada!</h4>
              <p className="text-slate-600 mb-5 leading-relaxed">
                Nosso CEO ou Co-CEO entrará em contato em até <strong>24h</strong> via WhatsApp ou e-mail para apresentar a proposta personalizada do plano vitalício.
              </p>
              <Button
                onClick={onClose}
                className="bg-gradient-to-r from-purple-600 to-purple-700 text-white font-semibold rounded-xl"
              >
                Fechar
              </Button>
            </div>
          ) : (
            <>
              <p className="text-slate-700 text-sm mb-5 leading-relaxed">
                O plano <strong>vitalício</strong> é uma negociação personalizada e exclusiva.
                Preencha seus dados que nosso CEO ou Co-CEO entra em contato com você
                para apresentar a melhor proposta.
              </p>

              <div className="bg-amber-50 border border-amber-200 rounded-xl p-3 mb-5">
                <p className="text-xs text-amber-800 leading-relaxed flex items-start gap-2">
                  <Sparkles className="h-3.5 w-3.5 mt-0.5 flex-shrink-0" />
                  <span><strong>Inclui:</strong> todas as funcionalidades do Master Hub, sem mensalidade, para sempre. Pagamento único negociado direto com a diretoria.</span>
                </p>
              </div>

              <form onSubmit={handleSubmit} className="space-y-3">
                <div>
                  <Label htmlFor="lt-name" className="text-xs font-semibold text-slate-700">Nome completo *</Label>
                  <Input
                    id="lt-name"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    placeholder="Seu nome"
                    className="mt-1"
                    required
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <Label htmlFor="lt-email" className="text-xs font-semibold text-slate-700">E-mail *</Label>
                    <Input
                      id="lt-email"
                      type="email"
                      value={form.email}
                      onChange={(e) => setForm({ ...form, email: e.target.value })}
                      placeholder="seu@email.com"
                      className="mt-1"
                      required
                    />
                  </div>
                  <div>
                    <Label htmlFor="lt-phone" className="text-xs font-semibold text-slate-700">Telefone *</Label>
                    <Input
                      id="lt-phone"
                      value={form.phone}
                      onChange={(e) => setForm({ ...form, phone: maskPhone(e.target.value) })}
                      placeholder="(11) 99999-9999"
                      className="mt-1"
                      required
                    />
                  </div>
                </div>
                <div>
                  <Label htmlFor="lt-msg" className="text-xs font-semibold text-slate-700">Mensagem (opcional)</Label>
                  <Textarea
                    id="lt-msg"
                    value={form.message}
                    onChange={(e) => setForm({ ...form, message: e.target.value })}
                    placeholder="Conte um pouco sobre seu negócio e o que espera do QR Flow..."
                    className="mt-1 min-h-[80px]"
                  />
                </div>

                {error && (
                  <div className="bg-red-50 border border-red-200 rounded-lg p-3 text-sm text-red-700">
                    {error}
                  </div>
                )}

                <Button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-gradient-to-r from-amber-500 to-orange-600 hover:from-amber-600 hover:to-orange-700 text-white font-bold py-6 rounded-xl text-base"
                >
                  {loading ? (
                    <><Loader2 className="h-4 w-4 animate-spin mr-2" /> Enviando...</>
                  ) : (
                    <>Falar com o CEO <ArrowRight className="h-4 w-4 ml-2" /></>
                  )}
                </Button>

                <div className="pt-3 border-t border-slate-100">
                  <p className="text-xs text-slate-500 text-center mb-3">Ou fale agora pelo WhatsApp:</p>
                  <a
                    href="https://wa.me/5511960926422?text=Ol%C3%A1!%20Tenho%20interesse%20no%20plano%20vital%C3%ADcio%20do%20QR%20Flow."
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-center gap-2 bg-[#25D366] hover:bg-[#20bd5a] text-white font-semibold py-3 rounded-xl text-sm transition"
                  >
                    <MessageCircle className="h-4 w-4" />
                    WhatsApp: (11) 96092-6422
                  </a>
                </div>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  )
}

export default function PrecosClientPage() {
  const [isLoading, setIsLoading] = useState(true)
  const [billingCycle, setBillingCycle] = useState<Cycle>("monthly")
  const [choiceModal, setChoiceModal] = useState<{ open: boolean; planType: PlanType; planName: string; price: number } | null>(null)
  const [lifetimeModalOpen, setLifetimeModalOpen] = useState(false)

  useEffect(() => {
    const timer = setTimeout(() => setIsLoading(false), 1500)
    return () => clearTimeout(timer)
  }, [])

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-blue-50 flex items-center justify-center">
        <div className="text-center animate-fade-in">
          <div className="w-20 h-20 bg-gradient-to-br from-purple-600 to-purple-700 rounded-2xl flex items-center justify-center mb-6 mx-auto animate-loading-pulse">
            <QrCode className="h-10 w-10 text-white animate-loading-spin" />
          </div>
          <h2 className="text-2xl font-bold text-slate-900 mb-2">Carregando Preços</h2>
          <p className="text-slate-600">Preparando os melhores planos para você...</p>
        </div>
      </div>
    )
  }

  const plans = [
    {
      planType: "start" as PlanType,
      name: "Start",
      icon: Zap,
      priceMonthly: 29,
      priceYearly: 290,
      originalYearly: 348,
      description: "Perfeito para começar com QR Codes dinâmicos",
      features: [
        "Gerador de QR Code (8 tipos)",
        "Até 5 QR Codes ativos",
        "20 templates de design",
        "Analytics básico",
        "Pastas e categorias",
        "Suporte por email",
      ],
      notIncluded: ["Multi-usuários (equipe)", "Automações de marketing", "Domínio personalizado"],
      popular: false,
      gradient: "from-blue-500 to-blue-600",
      ring: "border-slate-200",
      cta: "Começar Agora",
    },
    {
      planType: "avancado" as PlanType,
      name: "Avançado",
      icon: Rocket,
      priceMonthly: 79,
      priceYearly: 790,
      originalYearly: 948,
      description: "Para profissionais que querem escalar",
      features: [
        "Gerador de QR Code (8 tipos)",
        "QR Codes ilimitados",
        "20 templates de design",
        "Analytics avançado",
        "Links dinâmicos editáveis",
        "Multi-usuários (equipe)",
        "Automações de marketing",
        "Integração WhatsApp",
        "Suporte prioritário",
      ],
      notIncluded: ["Domínio personalizado (white-label)"],
      popular: true,
      gradient: "from-purple-500 to-purple-600",
      ring: "border-purple-300",
      cta: "Escolher Avançado",
    },
    {
      planType: "master_hub" as PlanType,
      name: "Master Hub",
      icon: Crown,
      priceMonthly: 199,
      priceYearly: 1990,
      originalYearly: 2388,
      description: "Solução completa para empresas",
      features: [
        "Tudo do Avançado, mais:",
        "Domínio personalizado (white-label)",
        "CRM completo integrado",
        "Leads ilimitados",
        "Criador de formulários + API",
        "Automações avançadas",
        "WhatsApp com templates",
        "Multi-usuários ilimitados",
        "Relatórios PDF",
        "Suporte VIP 24/7",
      ],
      notIncluded: [],
      popular: false,
      gradient: "from-amber-500 to-orange-500",
      ring: "border-slate-200",
      cta: "Escolher Master Hub",
    },
  ]

  const comparison = [
    { feature: "QR Codes ativos", start: "5", avancado: "Ilimitados", master: "Ilimitados" },
    { feature: "Tipos de QR Code", start: "8 tipos", avancado: "8 tipos", master: "8 tipos" },
    { feature: "Templates de design", start: "20", avancado: "20", master: "20" },
    { feature: "Analytics", start: "Básico", avancado: "Avançado", master: "Avançado" },
    { feature: "Links dinâmicos", start: false, avancado: true, master: true },
    { feature: "Multi-usuários", start: false, avancado: true, master: true },
    { feature: "Automações de marketing", start: false, avancado: true, master: true },
    { feature: "Integração WhatsApp", start: false, avancado: true, master: true },
    { feature: "CRM integrado", start: false, avancado: false, master: true },
    { feature: "Formulários + API", start: false, avancado: false, master: true },
    { feature: "Domínio personalizado", start: false, avancado: false, master: true },
    { feature: "Relatórios PDF", start: false, avancado: false, master: true },
    { feature: "Suporte", start: "Email", avancado: "Prioritário", master: "VIP 24/7" },
  ]

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-blue-50">
      <Navigation />

      <section className="py-20 px-6">
        <div className="container mx-auto text-center">
          <div className="animate-fade-in">
            <h1 className="text-5xl lg:text-6xl font-bold text-slate-900 mb-6 text-balance">
              Escolha o Plano
              <span className="bg-gradient-to-r from-purple-600 to-blue-600 bg-clip-text text-transparent"> Perfeito</span>
            </h1>
            <p className="text-xl text-slate-600 mb-8 max-w-3xl mx-auto text-pretty">
              Planos flexíveis para todos os tamanhos de negócio. Comece com 7 dias grátis ou assine direto e receba o contrato por e-mail.
            </p>
          </div>

          <div className="flex items-center justify-center mb-12 animate-fade-in animation-delay-200">
            <div className="bg-white rounded-full p-1 shadow-lg border border-slate-200 flex items-center">
              <button
                onClick={() => setBillingCycle("monthly")}
                className={`px-6 py-2 rounded-full font-medium transition-all ${
                  billingCycle === "monthly" ? "bg-purple-600 text-white shadow-md" : "text-slate-600 hover:text-slate-900"
                }`}
              >
                Mensal
              </button>
              <button
                onClick={() => setBillingCycle("yearly")}
                className={`px-6 py-2 rounded-full font-medium transition-all flex items-center gap-2 ${
                  billingCycle === "yearly" ? "bg-purple-600 text-white shadow-md" : "text-slate-600 hover:text-slate-900"
                }`}
              >
                Anual
                <span className={`text-xs px-2 py-0.5 rounded-full font-semibold ${billingCycle === "yearly" ? "bg-white text-purple-600" : "bg-green-100 text-green-700"}`}>
                  -17%
                </span>
              </button>
            </div>
          </div>
        </div>
      </section>

      <section className="pb-20 px-6">
        <div className="container mx-auto">
          <div className="grid lg:grid-cols-3 gap-8 max-w-6xl mx-auto items-start">
            {plans.map((plan, index) => {
              const Icon = plan.icon
              const price = billingCycle === "monthly" ? plan.priceMonthly : plan.priceYearly
              const priceLabel = price.toLocaleString("pt-BR")
              return (
                <div
                  key={plan.name}
                  className={`relative bg-white rounded-2xl shadow-xl border-2 ${plan.ring} p-8 flex flex-col animate-fade-in transition-all duration-300 hover:shadow-2xl ${
                    plan.popular ? "lg:scale-105 lg:-translate-y-2" : ""
                  }`}
                  style={{ animationDelay: `${index * 0.1}s` }}
                >
                  {plan.popular && (
                    <div className="absolute -top-4 left-1/2 -translate-x-1/2">
                      <div className="bg-gradient-to-r from-purple-600 to-purple-700 text-white px-6 py-1.5 rounded-full text-sm font-semibold shadow-lg">
                        Mais Popular
                      </div>
                    </div>
                  )}

                  <div className="text-center mb-6">
                    <div className={`w-16 h-16 bg-gradient-to-br ${plan.gradient} rounded-2xl flex items-center justify-center mx-auto mb-4`}>
                      <Icon className="h-8 w-8 text-white" />
                    </div>
                    <h3 className="text-2xl font-bold text-slate-900 mb-1">{plan.name}</h3>
                    <p className="text-slate-500 text-sm">{plan.description}</p>
                  </div>

                  <div className="text-center mb-6">
                    <div className="flex items-baseline justify-center gap-1">
                      <span className="text-2xl font-bold text-slate-700">R$</span>
                      <span className="text-5xl font-bold text-slate-900">{priceLabel}</span>
                      <span className="text-slate-500 text-sm">/{billingCycle === "monthly" ? "mês" : "ano"}</span>
                    </div>
                    {billingCycle === "yearly" && (
                      <div className="mt-1.5 space-y-0.5">
                        <div className="text-slate-400 line-through text-sm">
                          R$ {plan.originalYearly.toLocaleString("pt-BR")}/ano
                        </div>
                        <div className="text-green-600 text-xs font-semibold">
                          Economia de R$ {(plan.originalYearly - plan.priceYearly).toLocaleString("pt-BR")} ao ano
                        </div>
                      </div>
                    )}
                    {billingCycle === "monthly" && (
                      <div className="mt-1 text-slate-400 text-xs">
                        ou R$ {plan.priceYearly.toLocaleString("pt-BR")}/ano (17% off)
                      </div>
                    )}
                  </div>

                  <Button
                    onClick={() =>
                      setChoiceModal({
                        open: true,
                        planType: plan.planType,
                        planName: plan.name,
                        price,
                      })
                    }
                    className={`w-full py-3 rounded-xl font-semibold text-base transition-all duration-300 border-0 mb-6 ${
                      plan.popular
                        ? "bg-gradient-to-r from-purple-600 to-purple-700 hover:from-purple-700 hover:to-purple-800 text-white shadow-lg shadow-purple-200"
                        : plan.name === "Master Hub"
                          ? "bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white shadow-lg shadow-amber-100"
                          : "bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white shadow-lg shadow-blue-100"
                    }`}
                  >
                    {plan.cta}
                  </Button>

                  <div className="space-y-3 flex-1">
                    {plan.features.map((feature, i) => (
                      <div key={i} className="flex items-start gap-3">
                        <Check className="h-4 w-4 text-green-500 shrink-0 mt-0.5" />
                        <span className={`text-sm text-slate-700 ${i === 0 && plan.name === "Master Hub" ? "font-semibold" : ""}`}>{feature}</span>
                      </div>
                    ))}
                    {plan.notIncluded.map((feature, i) => (
                      <div key={i} className="flex items-start gap-3 opacity-40">
                        <X className="h-4 w-4 text-slate-400 shrink-0 mt-0.5" />
                        <span className="text-sm text-slate-500">{feature}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )
            })}
          </div>

          <div className="max-w-6xl mx-auto mt-10">
            <div
              className="relative overflow-hidden rounded-3xl shadow-2xl animate-fade-in"
              style={{
                background: "linear-gradient(135deg, #1e1b4b 0%, #4c1d95 50%, #831843 100%)",
              }}
            >
              <div className="absolute inset-0 opacity-30 pointer-events-none">
                <div className="absolute top-0 right-0 w-96 h-96 rounded-full blur-3xl" style={{ background: "rgba(251,191,36,0.3)" }} />
                <div className="absolute bottom-0 left-0 w-96 h-96 rounded-full blur-3xl" style={{ background: "rgba(236,72,153,0.3)" }} />
              </div>

              <div className="relative p-8 lg:p-12 grid lg:grid-cols-2 gap-8 items-center">
                <div>
                  <div className="inline-flex items-center gap-2 bg-amber-500/20 border border-amber-300/30 rounded-full px-4 py-1.5 mb-4">
                    <Gem className="h-3.5 w-3.5 text-amber-300" />
                    <span className="text-xs font-bold text-amber-200 tracking-wider uppercase">Edição Limitada</span>
                  </div>

                  <h3 className="text-3xl lg:text-4xl font-bold text-white mb-3">
                    Plano <span className="bg-gradient-to-r from-amber-300 to-orange-300 bg-clip-text text-transparent">Vitalício</span>
                  </h3>
                  <p className="text-purple-100 text-base lg:text-lg mb-6 leading-relaxed">
                    Pague <strong className="text-white">uma única vez</strong> e tenha acesso ao QR Flow para sempre.
                    Sem mensalidades, sem renovação. Negociação personalizada com nossa diretoria.
                  </p>

                  <div className="space-y-2.5 mb-6">
                    {[
                      "Todas as funcionalidades do Master Hub",
                      "QR Codes, leads e usuários ilimitados para sempre",
                      "Domínio personalizado white-label vitalício",
                      "Suporte VIP direto com a diretoria",
                      "Sem mensalidade, sem renovação anual",
                    ].map((item, i) => (
                      <div key={i} className="flex items-start gap-3">
                        <div className="w-5 h-5 rounded-full bg-amber-400/20 flex items-center justify-center flex-shrink-0 mt-0.5">
                          <Check className="h-3 w-3 text-amber-300" />
                        </div>
                        <span className="text-purple-50 text-sm">{item}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="bg-white/5 backdrop-blur-sm rounded-2xl p-7 border border-white/10">
                  <div className="text-center mb-6">
                    <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-amber-400 to-orange-500 mb-4 shadow-lg">
                      <Crown className="h-8 w-8 text-white" />
                    </div>
                    <p className="text-amber-200 text-sm font-semibold mb-1">Investimento sob consulta</p>
                    <h4 className="text-white text-2xl font-bold">Negocie direto com o CEO</h4>
                    <p className="text-purple-200 text-sm mt-2">A compra é exclusiva e personalizada para cada cliente.</p>
                  </div>

                  <Button
                    onClick={() => setLifetimeModalOpen(true)}
                    className="w-full bg-gradient-to-r from-amber-400 to-orange-500 hover:from-amber-500 hover:to-orange-600 text-purple-900 font-bold py-6 rounded-xl text-base shadow-xl"
                  >
                    <Phone className="h-4 w-4 mr-2" />
                    Falar com CEO ou Co-CEO
                  </Button>

                  <div className="mt-4 grid grid-cols-2 gap-2">
                    <a
                      href="https://wa.me/5511960926422?text=Ol%C3%A1!%20Tenho%20interesse%20no%20plano%20vital%C3%ADcio%20do%20QR%20Flow."
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center justify-center gap-2 bg-[#25D366]/90 hover:bg-[#25D366] text-white font-medium py-2.5 rounded-lg text-xs transition"
                    >
                      <MessageCircle className="h-3.5 w-3.5" />
                      WhatsApp
                    </a>
                    <a
                      href="mailto:gabrielmqueiroz12@gmail.com?subject=Interesse%20no%20plano%20vital%C3%ADcio%20QR%20Flow"
                      className="flex items-center justify-center gap-2 bg-white/10 hover:bg-white/20 text-white font-medium py-2.5 rounded-lg text-xs transition border border-white/10"
                    >
                      <Mail className="h-3.5 w-3.5" />
                      E-mail
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="py-20 px-6 bg-white">
        <div className="container mx-auto max-w-5xl">
          <div className="text-center mb-12">
            <h2 className="text-4xl font-bold text-slate-900 mb-4">Comparação de recursos</h2>
            <p className="text-lg text-slate-600">Veja em detalhes o que cada plano oferece</p>
          </div>

          <div className="overflow-x-auto rounded-2xl border border-slate-200 shadow-sm">
            <table className="w-full">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200">
                  <th className="text-left py-4 px-6 text-slate-700 font-semibold text-sm">Recurso</th>
                  {[
                    { label: "Start", sub: "R$29/mês", color: "text-blue-600" },
                    { label: "Avançado", sub: "R$79/mês", color: "text-purple-600", popular: true },
                    { label: "Master Hub", sub: "R$199/mês", color: "text-amber-600" },
                  ].map(col => (
                    <th key={col.label} className="text-center py-4 px-4">
                      <div className={`font-bold text-sm ${col.color}`}>{col.label}</div>
                      <div className="text-xs text-slate-400 font-normal mt-0.5">{col.sub}</div>
                      {col.popular && <div className="text-[10px] bg-purple-100 text-purple-600 rounded-full px-2 py-0.5 mt-1 font-semibold inline-block">Popular</div>}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {comparison.map((row, i) => (
                  <tr key={i} className="hover:bg-slate-50/50 transition-colors">
                    <td className="py-3.5 px-6 text-sm text-slate-700 font-medium">{row.feature}</td>
                    {[row.start, row.avancado, row.master].map((val, j) => (
                      <td key={j} className="py-3.5 px-4 text-center">
                        {typeof val === "boolean" ? (
                          val
                            ? <Check className="h-5 w-5 text-green-500 mx-auto" />
                            : <X className="h-4 w-4 text-slate-300 mx-auto" />
                        ) : (
                          <span className="text-sm text-slate-600">{val}</span>
                        )}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <section className="py-20 px-6 bg-gradient-to-br from-slate-50 to-white">
        <div className="container mx-auto max-w-3xl">
          <div className="text-center mb-12">
            <h2 className="text-4xl font-bold text-slate-900 mb-4">Perguntas Frequentes</h2>
            <p className="text-xl text-slate-600">Tire suas dúvidas sobre nossos planos</p>
          </div>

          <div className="space-y-4">
            {[
              { question: "Existe período de teste gratuito?", answer: "Sim! Todos os novos usuários têm 7 dias gratuitos para explorar o sistema com até 5 QR Codes. Não é necessário cartão de crédito. Ao escolher um plano, você decide entre testar grátis ou já assinar direto." },
              { question: "Como funciona a assinatura imediata?", answer: "Ao escolher \"Assinar agora\", você cria sua conta e é redirecionado para o checkout seguro do Mercado Pago, onde paga com cartão de crédito. O plano fica ativo na hora e você recebe o contrato de assinatura por e-mail." },
              { question: "Vou receber um contrato?", answer: "Sim. Assim que o pagamento for confirmado, enviamos automaticamente para seu e-mail um contrato de assinatura completo, com termos, valores, vigência e cláusulas. O e-mail serve como comprovante oficial." },
              { question: "Como funciona o plano Vitalício?", answer: "O plano vitalício é um pagamento único, negociado pessoalmente com nosso CEO ou Co-CEO. Após preencher o formulário, entramos em contato em até 24h para apresentar a proposta personalizada. Ele inclui todos os recursos do Master Hub, sem mensalidade, para sempre." },
              { question: "Posso mudar de plano a qualquer momento?", answer: "Sim. Você pode fazer upgrade ou downgrade do seu plano a qualquer momento. As mudanças entram em vigor imediatamente." },
              { question: "Posso cancelar quando quiser?", answer: "Sim. O cancelamento pode ser feito a qualquer momento direto pelo seu painel ou via suporte. Não há multa de fidelidade. Pagamentos já realizados não são reembolsados após o 7º dia (direito de arrependimento conforme CDC)." },
              { question: "Meus QR Codes param de funcionar se eu cancelar?", answer: "Não. Seus QR Codes continuam funcionando após o cancelamento. Você perde acesso às funcionalidades premium, como analytics avançado e edição de links." },
              { question: "Como funciona o desconto anual?", answer: "Ao escolher o pagamento anual, você economiza 17% em relação ao pagamento mensal. O valor é cobrado uma única vez por ano via Mercado Pago." },
            ].map((faq, index) => (
              <div key={index} className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
                <h3 className="font-semibold text-slate-900 mb-2">{faq.question}</h3>
                <p className="text-slate-600 text-sm leading-relaxed">{faq.answer}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-20 px-6 bg-gradient-to-r from-purple-600 to-blue-600">
        <div className="container mx-auto text-center">
          <h2 className="text-4xl font-bold text-white mb-4">Pronto para Começar?</h2>
          <p className="text-xl text-purple-100 mb-8 max-w-2xl mx-auto">
            Junte-se a empresas que já transformaram suas campanhas com QR Flow. Comece grátis hoje.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/cadastro">
              <Button className="bg-white text-purple-600 hover:bg-purple-50 px-8 py-3 rounded-xl font-semibold transition-all">
                Começar Grátis
              </Button>
            </Link>
            <Link href="/suporte">
              <Button className="border-2 border-white text-white hover:bg-white hover:text-purple-600 px-8 py-3 rounded-xl font-semibold transition-all">
                Falar com Especialista
              </Button>
            </Link>
          </div>
        </div>
      </section>

      <Footer />

      {choiceModal && (
        <ChoiceModal
          open={choiceModal.open}
          onClose={() => setChoiceModal(null)}
          planType={choiceModal.planType}
          planName={choiceModal.planName}
          cycle={billingCycle}
          price={choiceModal.price}
        />
      )}

      <LifetimeModal open={lifetimeModalOpen} onClose={() => setLifetimeModalOpen(false)} />
    </div>
  )
}
