"use client"

import Link from "next/link"
import { useState, useEffect } from "react"
import { QrCode, Check, X, Zap, Rocket, Crown } from "lucide-react"
import { Button } from "@/components/ui/button"
import Navigation from "@/components/Navigation"
import Footer from "@/components/Footer"

export default function PrecosClientPage() {
  const [isLoading, setIsLoading] = useState(true)
  const [billingCycle, setBillingCycle] = useState<"monthly" | "yearly">("monthly")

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
      notIncluded: [
        "Multi-usuários (equipe)",
        "Automações de marketing",
        "Domínio personalizado",
      ],
      popular: false,
      gradient: "from-blue-500 to-blue-600",
      ring: "border-slate-200",
      cta: "Começar Agora",
      ctaLink: "/cadastro",
    },
    {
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
      notIncluded: [
        "Domínio personalizado (white-label)",
      ],
      popular: true,
      gradient: "from-purple-500 to-purple-600",
      ring: "border-purple-300",
      cta: "Escolher Avançado",
      ctaLink: "/cadastro",
    },
    {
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
      ctaLink: "/cadastro",
    },
  ]

  const comparison = [
    { feature: "QR Codes ativos",        start: "5",          avancado: "Ilimitados",  master: "Ilimitados" },
    { feature: "Tipos de QR Code",       start: "8 tipos",    avancado: "8 tipos",     master: "8 tipos" },
    { feature: "Templates de design",    start: "20",         avancado: "20",          master: "20" },
    { feature: "Analytics",              start: "Básico",     avancado: "Avançado",    master: "Avançado" },
    { feature: "Links dinâmicos",        start: false,        avancado: true,          master: true },
    { feature: "Multi-usuários",         start: false,        avancado: true,          master: true },
    { feature: "Automações de marketing",start: false,        avancado: true,          master: true },
    { feature: "Integração WhatsApp",    start: false,        avancado: true,          master: true },
    { feature: "CRM integrado",          start: false,        avancado: false,         master: true },
    { feature: "Formulários + API",      start: false,        avancado: false,         master: true },
    { feature: "Domínio personalizado",  start: false,        avancado: false,         master: true },
    { feature: "Relatórios PDF",         start: false,        avancado: false,         master: true },
    { feature: "Suporte",                start: "Email",      avancado: "Prioritário", master: "VIP 24/7" },
  ]

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-blue-50">
      <Navigation />

      {/* Hero */}
      <section className="py-20 px-6">
        <div className="container mx-auto text-center">
          <div className="animate-fade-in">
            <h1 className="text-5xl lg:text-6xl font-bold text-slate-900 mb-6 text-balance">
              Escolha o Plano
              <span className="bg-gradient-to-r from-purple-600 to-blue-600 bg-clip-text text-transparent"> Perfeito</span>
            </h1>
            <p className="text-xl text-slate-600 mb-8 max-w-3xl mx-auto text-pretty">
              Planos flexíveis para todos os tamanhos de negócio. Comece com 7 dias grátis e escale conforme cresce.
            </p>
          </div>

          {/* Billing toggle */}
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

      {/* Plans */}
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

                  <Link href={plan.ctaLink} className="mb-6">
                    <Button
                      className={`w-full py-3 rounded-xl font-semibold text-base transition-all duration-300 border-0 ${
                        plan.popular
                          ? "bg-gradient-to-r from-purple-600 to-purple-700 hover:from-purple-700 hover:to-purple-800 text-white shadow-lg shadow-purple-200"
                          : plan.name === "Master Hub"
                            ? "bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white shadow-lg shadow-amber-100"
                            : "bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white shadow-lg shadow-blue-100"
                      }`}
                    >
                      {plan.cta}
                    </Button>
                  </Link>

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
        </div>
      </section>

      {/* Comparison table */}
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

      {/* FAQ */}
      <section className="py-20 px-6 bg-gradient-to-br from-slate-50 to-white">
        <div className="container mx-auto max-w-3xl">
          <div className="text-center mb-12">
            <h2 className="text-4xl font-bold text-slate-900 mb-4">Perguntas Frequentes</h2>
            <p className="text-xl text-slate-600">Tire suas dúvidas sobre nossos planos</p>
          </div>

          <div className="space-y-4">
            {[
              {
                question: "Existe período de teste gratuito?",
                answer: "Sim! Todos os novos usuários têm 7 dias gratuitos para explorar o sistema com até 5 QR Codes. Não é necessário cartão de crédito.",
              },
              {
                question: "Posso mudar de plano a qualquer momento?",
                answer: "Sim. Você pode fazer upgrade ou downgrade do seu plano a qualquer momento. As mudanças entram em vigor imediatamente.",
              },
              {
                question: "Meus QR Codes param de funcionar se eu cancelar?",
                answer: "Não. Seus QR Codes continuam funcionando após o cancelamento. Você perde acesso às funcionalidades premium, como analytics avançado e edição de links.",
              },
              {
                question: "O que é o domínio personalizado do Master Hub?",
                answer: "Com o Master Hub, você pode usar seu próprio domínio (white-label) para os links dos QR Codes, reforçando a identidade da sua marca.",
              },
              {
                question: "Como funciona o desconto anual?",
                answer: "Ao escolher o pagamento anual, você economiza 17% em relação ao pagamento mensal. O valor é cobrado uma única vez por ano.",
              },
            ].map((faq, index) => (
              <div key={index} className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
                <h3 className="font-semibold text-slate-900 mb-2">{faq.question}</h3>
                <p className="text-slate-600 text-sm leading-relaxed">{faq.answer}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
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
    </div>
  )
}
