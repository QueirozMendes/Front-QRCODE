"use client"

import type React from "react"

import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import {
  QrCode,
  MessageCircle,
  Mail,
  Phone,
  Clock,
  CheckCircle,
  ChevronDown,
  BookOpen,
  Users,
  Zap,
  Shield,
  Send,
  Star,
  Headphones,
} from "lucide-react"
import { useState } from "react"
import { formatPhoneBR } from "@/lib/phone-mask"
import Navigation from "@/components/Navigation"

export default function SuporteClientPage() {
  const [openFaq, setOpenFaq] = useState<number | null>(null)
  const [formData, setFormData] = useState({
    nome: "",
    email: "",
    telefone: "",
    empresa: "",
    assunto: "",
    mensagem: "",
    prioridade: "normal",
  })

  const toggleFaq = (index: number) => {
    setOpenFaq(openFaq === index ? null : index)
  }

  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submitSuccess, setSubmitSuccess] = useState(false)

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target
    if (name === "telefone") {
      setFormData((prev) => ({ ...prev, telefone: formatPhoneBR(value) }))
    } else {
      setFormData((prev) => ({ ...prev, [name]: value }))
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSubmitting(true)

    try {
      const response = await fetch("/api/send-email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          formType: "Suporte - Contato",
          formData: formData,
        }),
      })

      if (!response.ok) throw new Error("Erro ao enviar")

      setSubmitSuccess(true)
      setFormData({
        nome: "",
        email: "",
        telefone: "",
        empresa: "",
        assunto: "",
        mensagem: "",
        prioridade: "normal",
      })

      setTimeout(() => setSubmitSuccess(false), 5000)
    } catch (error) {
      console.error("Erro ao enviar formulário:", error)
      alert("Erro ao enviar mensagem. Tente novamente.")
    } finally {
      setIsSubmitting(false)
    }
  }

  const faqData = [
    {
      question: "Como funciona o teste grátis de 7 dias?",
      answer:
        "Você tem acesso às funcionalidades por 7 dias, sem precisar inserir cartão de crédito. Durante o período de teste, você pode criar até 5 QR Codes e 5 campanhas para experimentar a plataforma. Pode cancelar a qualquer momento sem custos.",
    },
    {
      question: "Posso integrar com meu CRM atual?",
      answer:
        "Sim! Temos integrações nativas com os principais CRMs do mercado: Salesforce, HubSpot, Zoho CRM, RD Station, ActiveCampaign, Mailchimp e muitos outros. Também oferecemos API REST completa para integrações customizadas. Nossa equipe técnica pode ajudar na configuração.",
    },
    {
      question: "Quantos QR Codes posso criar em cada plano?",
      answer:
        "No plano Start (R$29/mês) você pode ter até 50 QR Codes ativos. No plano Avançado (R$79/mês) até 500 QR Codes. No plano Master Hub (R$199/mês) QR Codes ilimitados. Todos os QR Codes são dinâmicos, permitindo edição do destino sem reimprimir.",
    },
    {
      question: "Os dados dos meus leads ficam seguros?",
      answer:
        "Absolutamente! Somos 100% compatíveis com a LGPD brasileira. Usamos criptografia end-to-end, nossa infraestrutura fica na AWS com certificações de segurança, fazemos backups automáticos diários e temos monitoramento 24/7. Seus dados nunca são compartilhados com terceiros.",
    },
    {
      question: "Posso personalizar completamente os QR Codes?",
      answer:
        "Sim! Você pode personalizar cores (infinitas opções), adicionar seu logo, escolher diferentes formatos de módulos, criar bordas personalizadas, adicionar call-to-actions únicos e até mesmo criar templates para sua equipe. Cada QR Code pode ter a identidade visual da sua marca.",
    },
    {
      question: "Como funciona o suporte técnico?",
      answer:
        "Oferecemos suporte em português através de múltiplos canais: chat ao vivo (horário comercial), email (resposta em até 4 horas), telefone para planos superiores, e base de conhecimento completa. O plano Master Hub tem suporte prioritário 24/7 com gerente dedicado.",
    },
    {
      question: "Posso cancelar minha assinatura a qualquer momento?",
      answer:
        "Sim, você pode cancelar sua assinatura a qualquer momento sem multas ou taxas. O cancelamento é processado imediatamente e você mantém acesso até o final do período já pago. Seus dados ficam salvos por 90 dias caso queira reativar.",
    },
    {
      question: "Como funciona a cobrança e faturamento?",
      answer:
        "A cobrança é mensal ou anual (com desconto). Aceitamos cartão de crédito, PIX e boleto bancário. Para planos empresariais, oferecemos faturamento personalizado. Todas as transações são seguras e processadas através de gateways certificados.",
    },
    {
      question: "Vocês oferecem treinamento para minha equipe?",
      answer:
        "Sim! Oferecemos treinamentos personalizados para o plano Master Hub. Incluem sessões ao vivo, materiais didáticos, certificação da equipe e acompanhamento pós-treinamento. Para outros planos, temos webinars gratuitos e documentação completa.",
    },
    {
      question: "Qual a diferença entre QR Code estático e dinâmico?",
      answer:
        "QR Codes estáticos têm o destino fixo - uma vez criados, não podem ser alterados. QR Codes dinâmicos permitem editar o destino sem reimprimir, oferecem analytics completos, capturam dados dos usuários, permitem A/B testing e integram com CRM. São ideais para campanhas profissionais.",
    },
  ]

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-purple-50/30 relative overflow-hidden pt-16">
      <Navigation />

      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-purple-50 via-white to-violet-50 py-12 sm:py-16 lg:py-20">
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute -top-40 -right-40 w-80 h-80 bg-purple-200 rounded-full blur-3xl opacity-30 animate-float-gentle"></div>
          <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-violet-200 rounded-full blur-3xl opacity-30 animate-float-gentle-delayed"></div>
        </div>

        <div className="container mx-auto px-4 sm:px-6 relative">
          <div className="text-center max-w-4xl mx-auto space-y-6 sm:space-y-8">
            <Badge
              variant="secondary"
              className="bg-purple-100 text-purple-800 border-purple-200 font-medium animate-scale-in text-xs sm:text-sm"
            >
              <Headphones className="w-3 h-3 mr-1" />
              Suporte em português
            </Badge>
            <h1 className="text-3xl sm:text-4xl lg:text-6xl font-bold text-balance leading-tight text-slate-900 animate-fade-in-up px-2">
              Central de Suporte
              <br />
              <span className="text-purple-600">QR Flow</span>
            </h1>
            <p className="text-lg sm:text-xl text-slate-600 text-pretty max-w-3xl mx-auto animate-fade-in-up animation-delay-200 px-4">
              Estamos aqui para ajudar você a aproveitar ao máximo nossa plataforma de QR Codes dinâmicos. Encontre
              respostas, tutoriais e entre em contato conosco.
            </p>
          </div>
        </div>
      </section>

      {/* Como Podemos Ajudar */}
      <section className="py-12 sm:py-16 bg-white">
        <div className="container mx-auto px-4 sm:px-6">
          <div className="text-center mb-8 sm:mb-12">
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-slate-900 mb-4 animate-fade-in-up px-4">
              Como Podemos Ajudar Você
            </h2>
            <p className="text-lg sm:text-xl text-slate-600 animate-fade-in-up animation-delay-200 px-4">
              Nossa equipe de especialistas está pronta para resolver suas dúvidas
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8 max-w-6xl mx-auto">
            <div className="bg-white rounded-xl sm:rounded-2xl p-6 sm:p-8 shadow-lg border border-slate-100 animate-hover-lift animate-fade-in-up text-center">
              <div className="w-12 h-12 sm:w-16 sm:h-16 bg-purple-100 rounded-xl sm:rounded-2xl flex items-center justify-center mx-auto mb-4 sm:mb-6">
                <BookOpen className="h-6 w-6 sm:h-8 sm:w-8 text-purple-600" />
              </div>
              <h3 className="text-lg sm:text-xl font-bold text-slate-900 mb-3">Tutoriais e Guias</h3>
              <p className="text-slate-600 leading-relaxed text-sm sm:text-base mb-4">
                Aprenda a usar todas as funcionalidades com nossos guias passo a passo
              </p>
              <ul className="text-left space-y-2 text-sm text-slate-600">
                <li className="flex items-center space-x-2">
                  <CheckCircle className="h-4 w-4 text-green-600 flex-shrink-0" />
                  <span>Criação de QR Codes</span>
                </li>
                <li className="flex items-center space-x-2">
                  <CheckCircle className="h-4 w-4 text-green-600 flex-shrink-0" />
                  <span>Configuração de Analytics</span>
                </li>
                <li className="flex items-center space-x-2">
                  <CheckCircle className="h-4 w-4 text-green-600 flex-shrink-0" />
                  <span>Integração com CRM</span>
                </li>
              </ul>
            </div>

            <div className="bg-white rounded-xl sm:rounded-2xl p-6 sm:p-8 shadow-lg border border-slate-100 animate-hover-lift animate-fade-in-up animation-delay-200 text-center">
              <div className="w-12 h-12 sm:w-16 sm:h-16 bg-blue-100 rounded-xl sm:rounded-2xl flex items-center justify-center mx-auto mb-4 sm:mb-6">
                <Zap className="h-6 w-6 sm:h-8 sm:w-8 text-blue-600" />
              </div>
              <h3 className="text-lg sm:text-xl font-bold text-slate-900 mb-3">Suporte Técnico</h3>
              <p className="text-slate-600 leading-relaxed text-sm sm:text-base mb-4">
                Resolução rápida de problemas técnicos e configurações avançadas
              </p>
              <ul className="text-left space-y-2 text-sm text-slate-600">
                <li className="flex items-center space-x-2">
                  <CheckCircle className="h-4 w-4 text-green-600 flex-shrink-0" />
                  <span>Problemas de integração</span>
                </li>
                <li className="flex items-center space-x-2">
                  <CheckCircle className="h-4 w-4 text-green-600 flex-shrink-0" />
                  <span>Configuração de API</span>
                </li>
                <li className="flex items-center space-x-2">
                  <CheckCircle className="h-4 w-4 text-green-600 flex-shrink-0" />
                  <span>Troubleshooting</span>
                </li>
              </ul>
            </div>

            <div className="bg-white rounded-xl sm:rounded-2xl p-6 sm:p-8 shadow-lg border border-slate-100 animate-hover-lift animate-fade-in-up animation-delay-400 text-center">
              <div className="w-12 h-12 sm:w-16 sm:h-16 bg-green-100 rounded-xl sm:rounded-2xl flex items-center justify-center mx-auto mb-4 sm:mb-6">
                <Users className="h-6 w-6 sm:h-8 sm:w-8 text-green-600" />
              </div>
              <h3 className="text-lg sm:text-xl font-bold text-slate-900 mb-3">Consultoria Estratégica</h3>
              <p className="text-slate-600 leading-relaxed text-sm sm:text-base mb-4">
                Otimize suas campanhas com estratégias personalizadas
              </p>
              <ul className="text-left space-y-2 text-sm text-slate-600">
                <li className="flex items-center space-x-2">
                  <CheckCircle className="h-4 w-4 text-green-600 flex-shrink-0" />
                  <span>Estratégias de campanha</span>
                </li>
                <li className="flex items-center space-x-2">
                  <CheckCircle className="h-4 w-4 text-green-600 flex-shrink-0" />
                  <span>Otimização de conversão</span>
                </li>
                <li className="flex items-center space-x-2">
                  <CheckCircle className="h-4 w-4 text-green-600 flex-shrink-0" />
                  <span>Análise de resultados</span>
                </li>
              </ul>
            </div>

            <div className="bg-white rounded-xl sm:rounded-2xl p-6 sm:p-8 shadow-lg border border-slate-100 animate-hover-lift animate-fade-in-up animation-delay-600 text-center">
              <div className="w-12 h-12 sm:w-16 sm:h-16 bg-orange-100 rounded-xl sm:rounded-2xl flex items-center justify-center mx-auto mb-4 sm:mb-6">
                <Shield className="h-6 w-6 sm:h-8 sm:w-8 text-orange-600" />
              </div>
              <h3 className="text-lg sm:text-xl font-bold text-slate-900 mb-3">Segurança e Compliance</h3>
              <p className="text-slate-600 leading-relaxed text-sm sm:text-base mb-4">
                Garantimos a segurança dos seus dados e conformidade com LGPD
              </p>
              <ul className="text-left space-y-2 text-sm text-slate-600">
                <li className="flex items-center space-x-2">
                  <CheckCircle className="h-4 w-4 text-green-600 flex-shrink-0" />
                  <span>Conformidade LGPD</span>
                </li>
                <li className="flex items-center space-x-2">
                  <CheckCircle className="h-4 w-4 text-green-600 flex-shrink-0" />
                  <span>Segurança de dados</span>
                </li>
                <li className="flex items-center space-x-2">
                  <CheckCircle className="h-4 w-4 text-green-600 flex-shrink-0" />
                  <span>Backup e recuperação</span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Canais de Atendimento */}
      <section className="py-12 sm:py-16 bg-slate-50">
        <div className="container mx-auto px-4 sm:px-6">
          <div className="text-center mb-8 sm:mb-12">
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-slate-900 mb-4 animate-fade-in-up px-4">
              Canais de Atendimento
            </h2>
            <p className="text-lg sm:text-xl text-slate-600 animate-fade-in-up animation-delay-200 px-4">
              Escolha o canal que melhor atende sua necessidade
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8 max-w-5xl mx-auto">
            <div className="bg-white rounded-xl sm:rounded-2xl p-6 sm:p-8 shadow-lg border border-slate-100 animate-hover-lift animate-fade-in-up text-center">
              <div className="w-12 h-12 sm:w-16 sm:h-16 bg-green-100 rounded-xl sm:rounded-2xl flex items-center justify-center mx-auto mb-4 sm:mb-6">
                <MessageCircle className="h-6 w-6 sm:h-8 sm:w-8 text-green-600" />
              </div>
              <h3 className="text-lg sm:text-xl font-bold text-slate-900 mb-3">Chat ao Vivo</h3>
              <p className="text-slate-600 leading-relaxed text-sm sm:text-base mb-4">
                Atendimento instantâneo para dúvidas rápidas
              </p>
              <div className="space-y-2 text-sm text-slate-600 mb-6">
                <div className="flex items-center justify-center space-x-2">
                  <Clock className="h-4 w-4 text-slate-500" />
                  <span>Seg-Sex: 8h às 18h</span>
                </div>
                <div className="flex items-center justify-center space-x-2">
                  <Star className="h-4 w-4 text-yellow-500" />
                  <span>Resposta em 2 minutos</span>
                </div>
              </div>
              <a
                href="https://wa.me/5511960926422?text=Ol%C3%A1!%20Preciso%20de%20ajuda%20com%20o%20QR%20Flow."
                target="_blank"
                rel="noopener noreferrer"
                className="block"
              >
                <Button className="w-full bg-green-600 hover:bg-green-700 text-white">Iniciar Chat</Button>
              </a>
            </div>

            <div className="bg-white rounded-xl sm:rounded-2xl p-6 sm:p-8 shadow-lg border border-slate-100 animate-hover-lift animate-fade-in-up animation-delay-200 text-center">
              <div className="w-12 h-12 sm:w-16 sm:h-16 bg-blue-100 rounded-xl sm:rounded-2xl flex items-center justify-center mx-auto mb-4 sm:mb-6">
                <Mail className="h-6 w-6 sm:h-8 sm:w-8 text-blue-600" />
              </div>
              <h3 className="text-lg sm:text-xl font-bold text-slate-900 mb-3">Email</h3>
              <p className="text-slate-600 leading-relaxed text-sm sm:text-base mb-4">
                Para dúvidas mais complexas e documentação
              </p>
              <div className="space-y-2 text-sm text-slate-600 mb-6">
                <div className="flex items-center justify-center space-x-2">
                  <Clock className="h-4 w-4 text-slate-500" />
                  <span>Resposta em até 4 horas</span>
                </div>
                <div className="flex items-center justify-center space-x-2">
                  <Mail className="h-4 w-4 text-blue-500" />
                  <span>suporte@qrflow.com.br</span>
                </div>
              </div>
              <Button
                variant="outline"
                className="w-full border-blue-600 text-blue-600 hover:bg-blue-50 bg-transparent"
                asChild
              >
                <a href="mailto:suporte@qrflow.com.br">Enviar Email</a>
              </Button>
            </div>

            <div className="bg-white rounded-xl sm:rounded-2xl p-6 sm:p-8 shadow-lg border border-slate-100 animate-hover-lift animate-fade-in-up animation-delay-400 text-center">
              <div className="w-12 h-12 sm:w-16 sm:h-16 bg-purple-100 rounded-xl sm:rounded-2xl flex items-center justify-center mx-auto mb-4 sm:mb-6">
                <Phone className="h-6 w-6 sm:h-8 sm:w-8 text-purple-600" />
              </div>
              <h3 className="text-lg sm:text-xl font-bold text-slate-900 mb-3">Telefone</h3>
              <p className="text-slate-600 leading-relaxed text-sm sm:text-base mb-4">
                Suporte prioritário para plano Master Hub
              </p>
              <div className="space-y-2 text-sm text-slate-600 mb-6">
                <div className="flex items-center justify-center space-x-2">
                  <Clock className="h-4 w-4 text-slate-500" />
                  <span>Seg-Sex: 8h às 18h</span>
                </div>
                <div className="flex items-center justify-center space-x-2">
                  <Phone className="h-4 w-4 text-purple-500" />
                  <span>(11) 96092-6422</span>
                </div>
              </div>
              <a href="tel:+5511960926422" className="block">
                <Button
                  variant="outline"
                  className="w-full border-purple-600 text-purple-600 hover:bg-purple-50 bg-transparent"
                >
                  Ligar Agora
                </Button>
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section className="py-12 sm:py-16 bg-white">
        <div className="container mx-auto px-4 sm:px-6">
          <div className="text-center mb-8 sm:mb-12">
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-slate-900 mb-4 animate-fade-in-up px-4">
              Perguntas Frequentes
            </h2>
            <p className="text-lg sm:text-xl text-slate-600 animate-fade-in-up animation-delay-200 px-4">
              Encontre respostas para as dúvidas mais comuns sobre o QR Flow
            </p>
          </div>

          <div className="max-w-4xl mx-auto space-y-4">
            {faqData.map((faq, index) => (
              <div
                key={index}
                className="bg-white rounded-xl border-2 border-slate-100 hover:border-purple-200 transition-colors animate-fade-in-up"
                style={{ animationDelay: `${index * 50}ms` }}
              >
                <button
                  onClick={() => toggleFaq(index)}
                  className="w-full px-6 py-5 text-left flex items-center justify-between hover:bg-slate-50 transition-colors rounded-xl"
                >
                  <span className="font-semibold text-slate-900 text-base sm:text-lg pr-4">{faq.question}</span>
                  <ChevronDown
                    className={`h-5 w-5 text-slate-500 transition-transform flex-shrink-0 ${
                      openFaq === index ? "rotate-180" : ""
                    }`}
                  />
                </button>
                {openFaq === index && (
                  <div className="px-6 pb-5">
                    <p className="text-slate-600 leading-relaxed text-sm sm:text-base">{faq.answer}</p>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Formulário de Contato */}
      <section className="py-12 sm:py-16 bg-gradient-to-br from-purple-50 to-violet-50">
        <div className="container mx-auto px-4 sm:px-6">
          <div className="text-center mb-8 sm:mb-12">
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-slate-900 mb-4 animate-fade-in-up px-4">
              Não encontrou sua resposta?
            </h2>
            <p className="text-lg sm:text-xl text-slate-600 animate-fade-in-up animation-delay-200 px-4">
              Entre em contato conosco e nossa equipe responderá em breve
            </p>
          </div>

          <div className="max-w-3xl mx-auto">
            <form onSubmit={handleSubmit} className="bg-white rounded-2xl p-6 sm:p-8 shadow-xl border border-slate-100">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                <div>
                  <label htmlFor="nome" className="block text-sm font-semibold text-slate-900 mb-2">
                    Nome Completo *
                  </label>
                  <input
                    type="text"
                    id="nome"
                    name="nome"
                    value={formData.nome}
                    onChange={handleInputChange}
                    required
                    className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                    placeholder="Seu nome completo"
                  />
                </div>
                <div>
                  <label htmlFor="email" className="block text-sm font-semibold text-slate-900 mb-2">
                    Email *
                  </label>
                  <input
                    type="email"
                    id="email"
                    name="email"
                    value={formData.email}
                    onChange={handleInputChange}
                    required
                    className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                    placeholder="seu@email.com"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                <div>
                  <label htmlFor="telefone" className="block text-sm font-semibold text-slate-900 mb-2">
                    Telefone/WhatsApp
                  </label>
                  <input
                    type="tel"
                    id="telefone"
                    name="telefone"
                    value={formData.telefone}
                    onChange={handleInputChange}
                    className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                    placeholder="(11) 99999-9999"
                  />
                </div>
                <div>
                  <label htmlFor="empresa" className="block text-sm font-semibold text-slate-900 mb-2">
                    Empresa
                  </label>
                  <input
                    type="text"
                    id="empresa"
                    name="empresa"
                    value={formData.empresa}
                    onChange={handleInputChange}
                    className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                    placeholder="Nome da sua empresa"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                <div>
                  <label htmlFor="assunto" className="block text-sm font-semibold text-slate-900 mb-2">
                    Assunto *
                  </label>
                  <input
                    type="text"
                    id="assunto"
                    name="assunto"
                    value={formData.assunto}
                    onChange={handleInputChange}
                    required
                    className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                    placeholder="Resumo da sua dúvida"
                  />
                </div>
                <div>
                  <label htmlFor="prioridade" className="block text-sm font-semibold text-slate-900 mb-2">
                    Prioridade
                  </label>
                  <select
                    id="prioridade"
                    name="prioridade"
                    value={formData.prioridade}
                    onChange={handleInputChange}
                    className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                  >
                    <option value="baixa">Baixa</option>
                    <option value="normal">Normal</option>
                    <option value="alta">Alta</option>
                    <option value="urgente">Urgente</option>
                  </select>
                </div>
              </div>

              <div className="mb-6">
                <label htmlFor="mensagem" className="block text-sm font-semibold text-slate-900 mb-2">
                  Mensagem *
                </label>
                <textarea
                  id="mensagem"
                  name="mensagem"
                  value={formData.mensagem}
                  onChange={handleInputChange}
                  required
                  rows={6}
                  className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent resize-vertical"
                  placeholder="Descreva sua dúvida ou problema em detalhes..."
                />
              </div>

              {submitSuccess && (
                <div className="bg-green-50 border border-green-200 text-green-800 px-4 py-3 rounded-lg mb-4">
                  Mensagem enviada com sucesso! Entraremos em contato em breve.
                </div>
              )}

              <div className="flex flex-col sm:flex-row gap-4 items-center">
                <Button
                  type="submit"
                  size="lg"
                  disabled={isSubmitting}
                  className="w-full sm:w-auto bg-gradient-to-r from-purple-600 to-violet-600 hover:from-purple-700 hover:to-violet-700 text-white font-medium px-8 py-3 disabled:opacity-50"
                >
                  <Send className="mr-2 h-5 w-5" />
                  {isSubmitting ? "Enviando..." : "Enviar Mensagem"}
                </Button>
                <p className="text-sm text-slate-600 text-center sm:text-left">Responderemos em até 4 horas úteis</p>
              </div>
            </form>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-slate-900 text-white py-16">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 mb-12">
            <div>
              <div className="flex items-center space-x-3 mb-6">
                <div className="w-10 h-10 bg-gradient-to-br from-purple-600 to-purple-700 rounded-lg flex items-center justify-center">
                  <QrCode className="h-6 w-6 text-white" />
                </div>
                <span className="text-xl font-bold">QR Flow</span>
              </div>
              <p className="text-slate-300 leading-relaxed mb-6">
                A plataforma completa para criar, gerenciar e otimizar QR Codes dinâmicos que convertem visitantes em
                clientes.
              </p>
              <div className="flex space-x-4">
                <div className="w-8 h-8 bg-slate-800 rounded-lg flex items-center justify-center hover:bg-purple-600 transition-colors cursor-pointer">
                  <span className="text-sm font-bold">f</span>
                </div>
                <div className="w-8 h-8 bg-slate-800 rounded-lg flex items-center justify-center hover:bg-purple-600 transition-colors cursor-pointer">
                  <span className="text-sm font-bold">in</span>
                </div>
                <div className="w-8 h-8 bg-slate-800 rounded-lg flex items-center justify-center hover:bg-purple-600 transition-colors cursor-pointer">
                  <span className="text-sm font-bold">@</span>
                </div>
              </div>
            </div>

            <div>
              <h4 className="font-bold text-lg mb-6">Produto</h4>
              <ul className="space-y-3">
                <li>
                  <a href="/produtos" className="text-slate-300 hover:text-purple-300 transition-colors">
                    Produtos
                  </a>
                </li>
                <li>
                  <a href="/precos" className="text-slate-300 hover:text-purple-300 transition-colors">
                    Preços
                  </a>
                </li>
                <li>
                  <a href="/recursos" className="text-slate-300 hover:text-purple-300 transition-colors">
                    Recursos
                  </a>
                </li>
              </ul>
            </div>

            <div>
              <h4 className="font-bold text-lg mb-6">Legal</h4>
              <ul className="space-y-3">
                <li>
                  <a href="/termos" className="text-slate-300 hover:text-purple-300 transition-colors">
                    Termos de Uso
                  </a>
                </li>
                <li>
                  <a href="/privacidade" className="text-slate-300 hover:text-purple-300 transition-colors">
                    Privacidade
                  </a>
                </li>
              </ul>
            </div>

            <div>
              <h4 className="font-bold text-lg mb-6">Suporte</h4>
              <ul className="space-y-3">
                <li>
                  <a href="/suporte" className="text-slate-300 hover:text-purple-300 transition-colors">
                    Central de Ajuda
                  </a>
                </li>
                <li>
                  <a href="/recursos" className="text-slate-300 hover:text-purple-300 transition-colors">
                    Recursos
                  </a>
                </li>
                <li>
                  <a href="/produtos" className="text-slate-300 hover:text-purple-300 transition-colors">
                    Produtos
                  </a>
                </li>
                <li>
                  <a href="/precos" className="text-slate-300 hover:text-purple-300 transition-colors">
                    Preços
                  </a>
                </li>
              </ul>
            </div>
          </div>

          <div className="border-t border-slate-800 pt-8">
            <div className="flex flex-col md:flex-row items-center justify-between">
              <p className="text-slate-400 text-sm">© 2026 QR Flow. Todos os direitos reservados.</p>
              <div className="flex space-x-6 mt-4 md:mt-0">
                <a href="/privacidade" className="text-slate-400 hover:text-purple-300 text-sm transition-colors">
                  Privacidade
                </a>
                <a href="/termos" className="text-slate-400 hover:text-purple-300 text-sm transition-colors">
                  Termos
                </a>
                <a href="/suporte" className="text-slate-400 hover:text-purple-300 text-sm transition-colors">
                  Suporte
                </a>
              </div>
            </div>
          </div>
        </div>
      </footer>
    </div>
  )
}
