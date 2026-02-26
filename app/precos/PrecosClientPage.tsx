"use client"

import Link from "next/link"

import { useState, useEffect } from "react"
import { QrCode, Check, X, Star, Crown, Building } from "lucide-react"
import { Button } from "@/components/ui/button"
import Navigation from "@/components/Navigation"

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
      icon: Star,
      priceLabel: billingCycle === "monthly" ? "49,90" : "499",
      originalPrice: billingCycle === "yearly" ? "598" : null,
      description: "Perfeito para pequenos negócios e freelancers",
      features: [
        "Até 50 QR Codes",
        "10 campanhas ativas",
        "Analytics básicos",
        "3 tipos de QR Code (URL, WiFi, WhatsApp)",
        "Personalização básica",
        "Relatórios mensais",
        "Suporte por email",
      ],
      notIncluded: ["CRM integrado", "Acesso à API", "Domínio personalizado"],
      popular: false,
      color: "from-blue-500 to-blue-600",
      cta: "Começar Agora",
      ctaLink: "/cadastro",
    },
    {
      name: "Avançado",
      icon: Crown,
      priceLabel: billingCycle === "monthly" ? "99,90" : "999",
      originalPrice: billingCycle === "yearly" ? "1.198" : null,
      description: "Ideal para empresas em crescimento",
      features: [
        "Até 500 QR Codes",
        "Campanhas ilimitadas",
        "Analytics avançados",
        "8 tipos de QR Code",
        "20 templates de design",
        "Pastas e organização",
        "Gestão de equipe (3 cargos)",
        "Automações de marketing",
        "Integração WhatsApp",
        "Integração CRM",
        "Suporte prioritário",
        "Relatórios em tempo real",
        "Acesso à API",
      ],
      notIncluded: ["Domínio personalizado (white-label)"],
      popular: true,
      color: "from-purple-500 to-purple-600",
      cta: "Começar Agora",
      ctaLink: "/cadastro",
    },
    {
      name: "Master Hub",
      icon: Building,
      priceLabel: billingCycle === "monthly" ? "199,90" : "1.999",
      originalPrice: billingCycle === "yearly" ? "2.398" : null,
      description: "Para grandes empresas e agências",
      features: [
        "QR Codes ilimitados",
        "Tudo do Avançado incluído",
        "Domínios personalizados (white-label)",
        "CRM avançado",
        "Gerente dedicado",
        "Treinamento personalizado",
        "Suporte 24/7",
        "SLA garantido",
        "API ilimitada",
        "Integrações customizadas",
      ],
      notIncluded: [],
      popular: false,
      color: "from-emerald-500 to-emerald-600",
      cta: "Falar com Vendas",
      ctaLink: "/suporte",
    },
  ]

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-blue-50">
      <Navigation />

      <section className="py-20 px-6">
        <div className="container mx-auto text-center">
          <div className="animate-fade-in">
            <h1 className="text-5xl lg:text-6xl font-bold text-slate-900 mb-6 text-balance">
              Escolha o Plano
              <span className="bg-gradient-to-r from-purple-600 to-blue-600 bg-clip-text text-transparent">
                {" "}
                Perfeito
              </span>
            </h1>
            <p className="text-xl text-slate-600 mb-8 max-w-3xl mx-auto text-pretty">
              Planos flexíveis para empresas de todos os tamanhos. Comece grátis e escale conforme cresce.
            </p>
          </div>

          <div className="flex items-center justify-center mb-12 animate-fade-in animation-delay-200">
            <div className="bg-white rounded-full p-1 shadow-lg border border-slate-200">
              <button
                onClick={() => setBillingCycle("monthly")}
                className={`px-6 py-2 rounded-full font-medium transition-all ${
                  billingCycle === "monthly"
                    ? "bg-purple-600 text-white shadow-md"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                Mensal
              </button>
              <button
                onClick={() => setBillingCycle("yearly")}
                className={`px-6 py-2 rounded-full font-medium transition-all ${
                  billingCycle === "yearly"
                    ? "bg-purple-600 text-white shadow-md"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                Anual
                <span className="ml-2 bg-green-100 text-green-700 text-xs px-2 py-1 rounded-full">-17%</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      <section className="py-20 px-6">
        <div className="container mx-auto">
          <div className="grid lg:grid-cols-3 gap-8 max-w-7xl mx-auto">
            {plans.map((plan, index) => {
              const IconComponent = plan.icon
              return (
                <div
                  key={plan.name}
                  className={`relative bg-white rounded-2xl shadow-xl border-2 p-8 animate-fade-in ${
                    plan.popular
                      ? "border-purple-200 scale-105 lg:scale-110"
                      : "border-slate-200 hover:border-purple-200"
                  } transition-all duration-300 animate-hover-lift`}
                  style={{ animationDelay: `${index * 0.1}s` }}
                >
                  {plan.popular && (
                    <div className="absolute -top-4 left-1/2 transform -translate-x-1/2">
                      <div className="bg-gradient-to-r from-purple-600 to-purple-700 text-white px-6 py-2 rounded-full text-sm font-medium shadow-lg">
                        Mais Popular
                      </div>
                    </div>
                  )}

                  <div className="text-center mb-8">
                    <div
                      className={`w-16 h-16 bg-gradient-to-br ${plan.color} rounded-2xl flex items-center justify-center mx-auto mb-4 animate-scale-in`}
                    >
                      <IconComponent className="h-8 w-8 text-white" />
                    </div>
                    <h3 className="text-2xl font-bold text-slate-900 mb-2">{plan.name}</h3>
                    <p className="text-slate-600 mb-6">{plan.description}</p>

                    <div className="mb-6">
                      <div className="flex items-baseline justify-center">
                        <span className="text-5xl font-bold text-slate-900">R$ {plan.priceLabel}</span>
                        <span className="text-slate-600 ml-2">/{billingCycle === "monthly" ? "mês" : "ano"}</span>
                      </div>
                      {plan.originalPrice && (
                        <div className="text-slate-500 line-through text-lg mt-1">R$ {plan.originalPrice}/ano</div>
                      )}
                    </div>
                  </div>

                  <div className="space-y-4 mb-8">
                    {plan.features.map((feature, featureIndex) => (
                      <div key={featureIndex} className="flex items-center space-x-3">
                        <Check className="h-5 w-5 text-green-500 flex-shrink-0" />
                        <span className="text-slate-700">{feature}</span>
                      </div>
                    ))}
                    {plan.notIncluded.map((feature, featureIndex) => (
                      <div key={featureIndex} className="flex items-center space-x-3 opacity-50">
                        <X className="h-5 w-5 text-slate-400 flex-shrink-0" />
                        <span className="text-slate-500">{feature}</span>
                      </div>
                    ))}
                  </div>

                  <Link href={plan.ctaLink}>
                    <Button
                      className={`w-full py-3 rounded-lg font-medium transition-all duration-300 animate-button-press ${
                        plan.popular
                          ? "bg-gradient-to-r from-purple-600 to-purple-700 hover:from-purple-700 hover:to-purple-800 text-white"
                          : "bg-slate-100 hover:bg-slate-200 text-slate-900"
                      }`}
                    >
                      {plan.cta}
                    </Button>
                  </Link>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      <section className="py-20 px-6 bg-white">
        <div className="container mx-auto max-w-4xl">
          <div className="text-center mb-16 animate-fade-in">
            <h2 className="text-4xl font-bold text-slate-900 mb-4">Perguntas Frequentes</h2>
            <p className="text-xl text-slate-600">Tire suas dúvidas sobre nossos planos</p>
          </div>

          <div className="space-y-6">
            {[
              {
                question: "Posso mudar de plano a qualquer momento?",
                answer:
                  "Sim! Você pode fazer upgrade ou downgrade do seu plano a qualquer momento. As mudanças são aplicadas imediatamente e o valor é ajustado proporcionalmente.",
              },
              {
                question: "Existe período de teste gratuito?",
                answer:
                  "Sim, oferecemos 7 dias de teste gratuito com até 5 QR Codes. Não é necessário cartão de crédito para começar.",
              },
              {
                question: "Os QR Codes param de funcionar se eu cancelar?",
                answer:
                  "Não, seus QR Codes continuam funcionando mesmo após o cancelamento. Você apenas perde acesso às funcionalidades premium como analytics e edição.",
              },
              {
                question: "Posso usar meu próprio domínio?",
                answer:
                  "Sim! No plano Master Hub você pode usar seu próprio domínio personalizado (white-label) para os QR Codes.",
              },
            ].map((faq, index) => (
              <div
                key={index}
                className="bg-slate-50 rounded-lg p-6 animate-fade-in"
                style={{ animationDelay: `${index * 0.1}s` }}
              >
                <h3 className="font-semibold text-slate-900 mb-2">{faq.question}</h3>
                <p className="text-slate-600">{faq.answer}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-20 px-6 bg-gradient-to-r from-purple-600 to-blue-600">
        <div className="container mx-auto text-center">
          <div className="animate-fade-in">
            <h2 className="text-4xl font-bold text-white mb-4">Pronto para Começar?</h2>
            <p className="text-xl text-purple-100 mb-8 max-w-2xl mx-auto">
              Junte-se a milhares de empresas que já transformaram suas campanhas com QR Flow
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link href="/cadastro">
                <Button className="bg-white text-purple-600 hover:bg-purple-50 px-8 py-3 rounded-lg font-medium transition-all duration-300 animate-button-press">
                  Começar Agora
                </Button>
              </Link>
              <Link href="/suporte">
                <Button className="border-2 border-white text-white hover:bg-white hover:text-purple-600 px-8 py-3 rounded-lg font-medium transition-all duration-300 animate-button-press">
                  Falar com Especialista
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      <footer className="bg-slate-900 text-white py-16 px-6">
        <div className="container mx-auto">
          <div className="grid md:grid-cols-4 gap-8 mb-8">
            <div>
              <div className="flex items-center space-x-3 mb-4">
                <div className="w-10 h-10 bg-gradient-to-br from-purple-600 to-purple-700 rounded-lg flex items-center justify-center">
                  <QrCode className="h-6 w-6 text-white" />
                </div>
                <span className="text-xl font-bold">QR Flow</span>
              </div>
              <p className="text-slate-400 mb-4">
                A plataforma mais completa para QR Codes dinâmicos e campanhas de marketing digital.
              </p>
            </div>

            <div>
              <h4 className="font-semibold mb-4">Produto</h4>
              <ul className="space-y-2 text-slate-400">
                <li>
                  <Link href="/produtos" className="hover:text-white transition-colors">
                    Produtos
                  </Link>
                </li>
                <li>
                  <Link href="/precos" className="hover:text-white transition-colors">
                    Preços
                  </Link>
                </li>
                <li>
                  <Link href="/recursos" className="hover:text-white transition-colors">
                    Recursos
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h4 className="font-semibold mb-4">Legal</h4>
              <ul className="space-y-2 text-slate-400">
                <li>
                  <Link href="/termos" className="hover:text-white transition-colors">
                    Termos de Uso
                  </Link>
                </li>
                <li>
                  <Link href="/privacidade" className="hover:text-white transition-colors">
                    Privacidade
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h4 className="font-semibold mb-4">Suporte</h4>
              <ul className="space-y-2 text-slate-400">
                <li>
                  <Link href="/suporte" className="hover:text-white transition-colors">
                    Central de Suporte
                  </Link>
                </li>
                <li>
                  <Link href="/recursos" className="hover:text-white transition-colors">
                    Recursos
                  </Link>
                </li>
                <li>
                  <Link href="/produtos" className="hover:text-white transition-colors">
                    Documentação
                  </Link>
                </li>
              </ul>
            </div>
          </div>

          <div className="border-t border-slate-800 pt-8 text-center text-slate-400">
            <p>&copy; 2025 QR Flow. Todos os direitos reservados.</p>
          </div>
        </div>
      </footer>
    </div>
  )
}
