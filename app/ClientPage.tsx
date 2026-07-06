"use client"

import type React from "react"

import { formatPhoneBR } from "@/lib/phone-mask"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import {
  QrCode,
  BarChart3,
  Palette,
  Users,
  ArrowRight,
  CheckCircle,
  ChevronDown,
  Play,
  TrendingUp,
  Target,
  Shield,
  Globe,
  Zap,
  FileText,
  Plug,
  LineChart,
  Smartphone,
  Link2,
  RefreshCw,
  Lock,
  Eye,
  MousePointerClick,
  MapPin,
  Clock,
  Settings,
  Download,
  Layers,
  Star,
  Crown,
  Building2,
  ShoppingBag,
  UtensilsCrossed,
  Stethoscope,
  GraduationCap,
  Megaphone,
  MessageSquare,
  Sparkles,
  Send,
} from "lucide-react"
import { useState, useEffect } from "react"
import Navigation from "@/components/Navigation"
import Link from "next/link"
import ContactSpecialistModal from "@/components/ContactSpecialistModal"
import Footer from "@/components/Footer"
import { useRouter } from "next/navigation"

export default function ClientPage() {
  const router = useRouter()

  const [isChatOpen, setIsChatOpen] = useState(false)
  const [messages, setMessages] = useState([
    {
      id: 1,
      text: "Olá! Sou a Valeris, sua assistente de QR Codes. Como posso ajudar você hoje?",
      sender: "bot",
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    },
  ])
  const [inputMessage, setInputMessage] = useState("")
  const [isLoading, setIsLoading] = useState(true)
  const [openFaq, setOpenFaq] = useState<number | null>(null)
  const [isContactModalOpen, setIsContactModalOpen] = useState(false)

  const [trialForm, setTrialForm] = useState({
    name: "",
    email: "",
    phone: "",
    company: "",
  })
  const [trialLoading, setTrialLoading] = useState(false)
  const [trialError, setTrialError] = useState("")
  const [trialSuccess, setTrialSuccess] = useState(false)

  const handleTrialInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target
    if (name === "phone") {
      setTrialForm((prev) => ({ ...prev, phone: formatPhoneBR(value) }))
    } else {
      setTrialForm((prev) => ({ ...prev, [name]: value }))
    }
    setTrialError("")
  }

  const handleStartTrial = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!trialForm.name || !trialForm.email || !trialForm.phone || !trialForm.company) {
      setTrialError("Por favor, preencha todos os campos")
      return
    }

    setTrialLoading(true)
    setTrialError("")

    try {
      fetch("/api/send-email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          formType: "Trial Grátis - Homepage",
          formData: trialForm,
        }),
      }).catch(() => {})

      const signupResponse = await fetch("/api/auth/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: trialForm.name,
          email: trialForm.email,
          password: `${Math.random().toString(36).slice(-8)}QR!`,
          phone: trialForm.phone,
          company: trialForm.company,
        }),
      })

      const signupData = await signupResponse.json()

      if (!signupResponse.ok) {
        throw new Error(signupData.error || "Erro ao criar conta")
      }

      setTrialSuccess(true)
      setTimeout(() => router.push("/dashboard"), 3000)
    } catch (error: any) {
      console.error("Erro ao criar conta trial:", error)
      if (error.message?.includes("already registered") || error.message?.includes("já cadastrado")) {
        setTrialError("Este email já está cadastrado. Faça login para acessar sua conta.")
      } else {
        setTrialError(error.message || "Erro ao criar conta. Tente novamente.")
      }
    } finally {
      setTrialLoading(false)
    }
  }

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsLoading(false)
    }, 1500)
    return () => clearTimeout(timer)
  }, [])

  useEffect(() => {
    const observerOptions = {
      threshold: 0.1,
      rootMargin: "0px 0px -50px 0px",
    }

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("animate-fade-in-up")
        }
      })
    }, observerOptions)

    const animateElements = document.querySelectorAll(".animate-on-scroll")
    animateElements.forEach((el) => observer.observe(el))

    return () => observer.disconnect()
  }, [])

  const getValerisResponse = (userMessage: string): string => {
    const message = userMessage.toLowerCase()

    if (message.includes("qr dinâmico") || message.includes("qr code dinâmico")) {
      return "QR Codes Dinâmicos são nossa especialidade!\n\n- Edite destinos sem reimprimir\n- Rastreie cada scan com geolocalização\n- Capture dados completos dos usuários\n- Personalize cores, logos e design\n- Integre com CRM automaticamente\n- Crie campanhas segmentadas\n\nDiferente dos QR estáticos, você tem controle total! Quer ver uma demonstração?"
    }

    if (message.includes("analytics") || message.includes("relatório") || message.includes("métricas")) {
      return "Nossos Analytics são completos!\n\n- Métricas em tempo real\n- Geolocalização dos usuários\n- Dispositivos utilizados\n- Horarios de maior engajamento\n- Taxa de conversão por campanha\n- Gráficos interativos\n- Integração com Google Analytics\n- Relatórios em PDF\n\nTudo para você tomar decisões baseadas em dados reais!"
    }

    if (message.includes("crm") || message.includes("lead") || message.includes("cliente") || message.includes("kanban") || message.includes("funil") || message.includes("pipeline")) {
      return "Nosso CRM Visual é um diferencial!\n\n- Kanban com drag-and-drop entre etapas\n- Funis ilimitados e customizáveis (cor, nome, ordem)\n- Valor por negócio com soma por etapa em tempo real\n- Botões Ganho/Perdido com motivo da perda\n- Alerta de lead parado há +14 dias\n- Alterna entre Kanban e Lista a qualquer hora\n- Captura automática via QR Code\n- Integra com Salesforce, HubSpot, Zoho CRM, RD Station\n- Exportação CSV + API REST\n\nAlguém escaneia seu QR Code e já vira card no seu funil!"
    }

    if (message.includes("preco") || message.includes("valor") || message.includes("custo") || message.includes("plano")) {
      return "Nossos planos:\n\nStart - R$ 29/mês\n- Até 50 QR Codes ativos\n- 10 campanhas\n- 3 tipos de QR Code (URL, WiFi, WhatsApp)\n- Personalização básica\n- Analytics básico\n- Relatórios mensais\n- Suporte por email\n\nAvançado - R$ 79/mês\n- Até 500 QR Codes\n- Campanhas ilimitadas\n- 8 tipos de QR Code + 20 templates\n- Analytics avançado + Google Analytics\n- Gestão de equipe (3 cargos)\n- Automações de marketing\n- Integração WhatsApp e CRM\n- Pastas organizacionais\n- Acesso à API\n- Suporte prioritário\n\nMaster Hub - R$ 199/mês\n- Tudo do Avançado\n- QR Codes ilimitados\n- Domínios personalizados (white-label)\n- CRM avançado\n- Gerente dedicado\n- Treinamento personalizado\n- Suporte 24/7 + SLA\n- API ilimitada\n- Integrações customizadas\n\nTodos com teste grátis de 7 dias!"
    }

    if (message.includes("como funciona") || message.includes("funciona") || message.includes("usar")) {
      return "É super simples!\n\n1. Crie seu QR Code personalizado\n2. Configure tracking avançado\n3. Compartilhe em qualquer lugar\n4. Acompanhe resultados em tempo real\n5. Edite quando quiser sem reimprimir\n\nO melhor: capturamos dados de quem escaneia automaticamente!"
    }

    if (message.includes("teste") || message.includes("gratis") || message.includes("gratuito")) {
      return "Nosso teste é completamente GRÁTIS!\n\n- 7 dias completos de acesso\n- Até 5 QR Codes e 5 campanhas\n- Todas as funcionalidades liberadas\n- Sem cartão de crédito necessário\n- Sem compromisso\n\nEm 5 minutos você já está criando seus primeiros QR Codes!"
    }

    if (message.includes("integração") || message.includes("api") || message.includes("conectar")) {
      return "Nossas integrações são poderosas!\n\n- Salesforce, HubSpot, Zoho CRM\n- RD Station, Mailchimp, ActiveCampaign\n- Zapier, Make, n8n\n- Google Sheets, Google Analytics\n- API REST completa\n- Webhooks em tempo real\n- Formulários incorporáveis\n\nConecte com mais de 5.000 ferramentas!"
    }

    if (message.includes("oi") || message.includes("ola") || message.includes("bom dia") || message.includes("boa tarde") || message.includes("boa noite")) {
      return "Oi! Que alegria falar com você!\n\nSou a Valeris, assistente do QR Flow. Posso ajudar com:\n\n- Como funciona o sistema\n- Preços e planos\n- Funcionalidades\n- Integrações disponíveis\n- Teste grátis de 7 dias\n\nO que você gostaria de saber?"
    }

    return "Posso te ajudar com tudo sobre o QR Flow:\n\n- QR Codes Dinâmicos\n- Analytics Avançados\n- CRM Integrado\n- Integrações\n- Preços e planos\n- Teste grátis\n\nO que te interessa mais?"
  }

  const handleSendMessage = () => {
    if (!inputMessage.trim()) return

    const newMessage = {
      id: messages.length + 1,
      sender: "user",
      text: inputMessage,
      timestamp: new Date().toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" }),
    }

    setMessages([...messages, newMessage])
    const userInput = inputMessage
    setInputMessage("")

    setTimeout(() => {
      const valerisResponse = {
        id: messages.length + 2,
        sender: "bot",
        text: getValerisResponse(userInput),
        timestamp: new Date().toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" }),
      }

      setMessages((prev) => [...prev, valerisResponse])
    }, 1000)
  }

  const toggleFaq = (index: number) => {
    setOpenFaq(openFaq === index ? null : index)
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-violet-50 flex items-center justify-center">
        <div className="text-center space-y-8">
          <div className="relative">
            <div className="w-20 h-20 bg-gradient-to-br from-purple-600 to-violet-600 rounded-2xl flex items-center justify-center animate-loading-pulse">
              <QrCode className="h-10 w-10 text-white" />
            </div>
            <div className="absolute inset-0 w-20 h-20 border-4 border-purple-200 rounded-2xl animate-loading-spin"></div>
          </div>
          <div className="space-y-2">
            <h2 className="text-2xl font-bold text-slate-900">QR Flow</h2>
            <div className="flex items-center justify-center space-x-1">
              <div className="w-2 h-2 bg-purple-600 rounded-full animate-loading-pulse"></div>
              <div className="w-2 h-2 bg-purple-600 rounded-full animate-loading-pulse animation-delay-200"></div>
              <div className="w-2 h-2 bg-purple-600 rounded-full animate-loading-pulse animation-delay-400"></div>
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      <Navigation />

      {/* ===== HERO SECTION ===== */}
      <section className="relative overflow-hidden bg-gradient-to-br from-purple-50 via-white to-violet-50 pt-[calc(6rem+env(safe-area-inset-top))] pb-12 sm:pt-[calc(7rem+env(safe-area-inset-top))] sm:pb-16 lg:pb-24 animate-on-scroll">
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute -top-40 -right-40 w-80 h-80 bg-purple-200 rounded-full blur-3xl opacity-30 animate-float-gentle"></div>
          <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-violet-200 rounded-full blur-3xl opacity-30 animate-float-gentle-delayed"></div>
          <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-gradient-to-r from-purple-100 to-violet-100 rounded-full blur-3xl opacity-20 animate-parallax-slow"></div>
        </div>

        <div className="container mx-auto px-4 sm:px-6 relative">
          <div className="text-center max-w-4xl mx-auto space-y-6 sm:space-y-8">
            <Badge
              variant="secondary"
              className="bg-purple-100 text-purple-800 border-purple-200 font-medium animate-scale-in cursor-pointer text-xs sm:text-sm"
            >
              <TrendingUp className="w-3 h-3 mr-1" />
              Plataforma #1 de QR Codes Dinâmicos no Brasil
            </Badge>
            <h1 className="text-3xl sm:text-4xl lg:text-6xl font-bold text-balance leading-tight text-slate-900 animate-fade-in-up px-2">
              A plataforma completa de
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-600 to-violet-600"> Marketing Digital </span>
              para escalar o seu negócio
            </h1>
            <p className="text-lg sm:text-xl text-slate-600 text-pretty max-w-3xl mx-auto animate-fade-in-up animation-delay-200 px-4">
              QR Codes dinâmicos, disparos WhatsApp em massa, e-mail marketing, automações inteligentes e CRM de leads —
              tudo integrado em uma única plataforma. Conecte o marketing offline ao digital e converta mais.
            </p>
            <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 justify-center animate-fade-in-up animation-delay-400 px-4">
              <Link href="/cadastro">
                <Button
                  size="lg"
                  className="text-base sm:text-lg px-6 sm:px-8 py-3 sm:py-4 bg-gradient-to-r from-purple-600 to-violet-600 hover:from-purple-700 hover:to-violet-700 text-white font-medium animate-hover-lift shadow-lg hover:shadow-xl w-full sm:w-auto"
                >
                  Teste grátis por 7 dias
                  <ArrowRight className="ml-2 h-4 w-4 sm:h-5 sm:w-5" />
                </Button>
              </Link>
              <Link href="/demonstracao">
                <Button
                  variant="outline"
                  size="lg"
                  className="text-base sm:text-lg px-6 py-3 sm:py-4 border-slate-300 text-slate-700 hover:bg-slate-50 hover:text-slate-900 font-medium bg-transparent animate-hover-lift w-full sm:w-auto"
                >
                  <Play className="mr-2 h-4 w-4" />
                  Ver demonstração
                </Button>
              </Link>
            </div>
            <div className="flex flex-col sm:flex-row items-center justify-center space-y-2 sm:space-y-0 sm:space-x-6 text-sm text-slate-600 animate-fade-in-up animation-delay-600 px-4">
              <div className="flex items-center space-x-2">
                <CheckCircle className="h-4 w-4 text-green-600" />
                <span>Sem cartão de crédito</span>
              </div>
              <div className="flex items-center space-x-2">
                <CheckCircle className="h-4 w-4 text-green-600" />
                <span>Configuração em 5 minutos</span>
              </div>
              <div className="flex items-center space-x-2">
                <CheckCircle className="h-4 w-4 text-green-600" />
                <span>Suporte 100% em português</span>
              </div>
            </div>
          </div>

          {/* Stats Bar */}
          <div className="mt-12 sm:mt-16 max-w-5xl mx-auto">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 sm:gap-6 bg-white rounded-2xl p-6 shadow-lg border border-slate-100">
              <div className="text-center">
                <div className="text-2xl sm:text-3xl font-bold text-purple-600">8</div>
                <div className="text-xs sm:text-sm text-slate-600">Tipos de QR Code</div>
              </div>
              <div className="text-center">
                <div className="text-2xl sm:text-3xl font-bold text-emerald-600">94%</div>
                <div className="text-xs sm:text-sm text-slate-600">Taxa abertura WhatsApp</div>
              </div>
              <div className="text-center">
                <div className="text-2xl sm:text-3xl font-bold text-blue-600">5.000+</div>
                <div className="text-xs sm:text-sm text-slate-600">Integrações disponíveis</div>
              </div>
              <div className="text-center">
                <div className="text-2xl sm:text-3xl font-bold text-purple-600">99.9%</div>
                <div className="text-xs sm:text-sm text-slate-600">Uptime garantido</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ===== O QUE E QR CODE DINAMICO ===== */}
      <section className="py-12 sm:py-20 bg-white animate-on-scroll">
        <div className="container mx-auto px-4 sm:px-6">
          <div className="max-w-6xl mx-auto">
            <div className="text-center mb-10 sm:mb-16">
              <Badge variant="secondary" className="bg-purple-100 text-purple-800 border-purple-200 mb-4">
                Tecnologia Exclusiva
              </Badge>
              <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-slate-900 mb-4">
                O que é um QR Code Dinâmico e por que sua empresa precisa de um?
              </h2>
              <p className="text-lg text-slate-600 max-w-3xl mx-auto">
                Diferente dos QR Codes estáticos tradicionais, os QR Codes dinâmicos permitem que você altere o destino,
                rastreie cada scan e capture dados de quem escaneia — tudo sem precisar reimprimir o material.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 sm:gap-12 items-center">
              <div className="space-y-6">
                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 bg-red-100 rounded-lg flex items-center justify-center flex-shrink-0 mt-1">
                    <span className="text-red-600 font-bold text-lg">X</span>
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-900 mb-1">QR Code Estático (tradicional)</h3>
                    <p className="text-slate-600 text-sm">
                      URL fixa, sem rastreamento, sem dados de quem escaneou, precisa reimprimir se mudar o destino.
                      Você não sabe quantas pessoas escanearam ou de onde vieram.
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center flex-shrink-0 mt-1">
                    <CheckCircle className="h-5 w-5 text-green-600" />
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-900 mb-1">QR Code Dinâmico (QR Flow)</h3>
                    <p className="text-slate-600 text-sm">
                      Mude o destino a qualquer momento, rastreie cada scan com localização e dispositivo,
                      capture leads automaticamente e integre com seu CRM. Tudo sem reimprimir nada.
                    </p>
                  </div>
                </div>
              </div>

              <div className="bg-gradient-to-br from-purple-50 to-violet-50 rounded-2xl p-6 sm:p-8 border border-purple-100">
                <h3 className="font-bold text-slate-900 mb-4">Vantagens do QR Code Dinâmico</h3>
                <div className="space-y-3">
                  {[
                    { icon: RefreshCw, text: "Altere o destino sem reimprimir" },
                    { icon: Eye, text: "Rastreie quem, quando e onde escaneou" },
                    { icon: Users, text: "Capture leads automaticamente" },
                    { icon: Palette, text: "Personalize com cores e logo da sua marca" },
                    { icon: LineChart, text: "Analytics em tempo real com gráficos" },
                    { icon: Plug, text: "Integre com CRM e ferramentas de marketing" },
                    { icon: Globe, text: "Geolocalização e dados de dispositivo" },
                    { icon: Lock, text: "Seguro e em conformidade com a LGPD" },
                  ].map((item, index) => (
                    <div key={index} className="flex items-center gap-3">
                      <item.icon className="h-4 w-4 text-purple-600 flex-shrink-0" />
                      <span className="text-sm text-slate-700">{item.text}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ===== FUNCIONALIDADES PRINCIPAIS ===== */}
      <section id="funcionalidades" className="py-12 sm:py-20 bg-gradient-to-br from-slate-50 to-purple-50 animate-on-scroll">
        <div className="container mx-auto px-4 sm:px-6">
          <div className="text-center mb-10 sm:mb-16">
            <Badge variant="secondary" className="bg-purple-100 text-purple-800 border-purple-200 mb-4">
              Plataforma Completa
            </Badge>
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-slate-900 mb-4">
              Tudo que sua empresa precisa para vender mais — em um único lugar
            </h2>
            <p className="text-lg text-slate-600 max-w-3xl mx-auto">
              Do QR Code ao WhatsApp, do e-mail marketing às automações: o QR Flow reúne as principais
              ferramentas de marketing digital para negócios que querem crescer.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8 max-w-7xl mx-auto">
            {/* QR Codes Dinâmicos */}
            <div className="bg-white rounded-2xl p-6 sm:p-8 shadow-lg border border-slate-100 animate-hover-lift group animate-on-scroll">
              <div className="w-14 h-14 bg-gradient-to-br from-purple-500 to-purple-600 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                <QrCode className="h-7 w-7 text-white" />
              </div>
              <h3 className="text-xl font-bold text-slate-900 mb-3">Gerador de QR Codes Dinâmicos</h3>
              <p className="text-slate-600 mb-4">
                Crie QR Codes dinâmicos profissionais em segundos com 8 tipos disponíveis (URL, vCard, WiFi, WhatsApp, Email, SMS, Pix, Localização).
                Personalize com 20+ templates, organize em pastas e altere o destino quando quiser sem reimprimir.
              </p>
              <ul className="space-y-2 text-sm text-slate-600">
                <li className="flex items-center gap-2"><CheckCircle className="h-4 w-4 text-green-600 flex-shrink-0" />8 tipos de QR Code para cada necessidade</li>
                <li className="flex items-center gap-2"><CheckCircle className="h-4 w-4 text-green-600 flex-shrink-0" />20+ templates profissionais por setor</li>
                <li className="flex items-center gap-2"><CheckCircle className="h-4 w-4 text-green-600 flex-shrink-0" />Cores, gradientes e upload de logo</li>
                <li className="flex items-center gap-2"><CheckCircle className="h-4 w-4 text-green-600 flex-shrink-0" />Pastas para organização e exportação em alta resolução</li>
              </ul>
            </div>

            {/* Analytics */}
            <div className="bg-white rounded-2xl p-6 sm:p-8 shadow-lg border border-slate-100 animate-hover-lift group animate-on-scroll">
              <div className="w-14 h-14 bg-gradient-to-br from-blue-500 to-blue-600 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                <BarChart3 className="h-7 w-7 text-white" />
              </div>
              <h3 className="text-xl font-bold text-slate-900 mb-3">Analytics e Rastreamento em Tempo Real</h3>
              <p className="text-slate-600 mb-4">
                Acompanhe cada scan em tempo real com dashboards interativos. Saiba quem escaneou, de onde,
                qual dispositivo usou e a que horas. Tome decisões baseadas em dados reais.
              </p>
              <ul className="space-y-2 text-sm text-slate-600">
                <li className="flex items-center gap-2"><CheckCircle className="h-4 w-4 text-green-600 flex-shrink-0" />Gráficos de scans por período</li>
                <li className="flex items-center gap-2"><CheckCircle className="h-4 w-4 text-green-600 flex-shrink-0" />Geolocalização, dispositivo, navegador e SO</li>
                <li className="flex items-center gap-2"><CheckCircle className="h-4 w-4 text-green-600 flex-shrink-0" />Parâmetros UTM e relatórios PDF</li>
                <li className="flex items-center gap-2"><CheckCircle className="h-4 w-4 text-green-600 flex-shrink-0" />Integração com Google Analytics</li>
              </ul>
            </div>

            {/* Campanhas */}
            <div className="bg-white rounded-2xl p-6 sm:p-8 shadow-lg border border-slate-100 animate-hover-lift group animate-on-scroll">
              <div className="w-14 h-14 bg-gradient-to-br from-green-500 to-green-600 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                <Target className="h-7 w-7 text-white" />
              </div>
              <h3 className="text-xl font-bold text-slate-900 mb-3">Gestão de Campanhas de Marketing</h3>
              <p className="text-slate-600 mb-4">
                Organize seus QR Codes em campanhas. Acompanhe o desempenho de cada campanha com métricas
                detalhadas, compare resultados e gere relatórios em PDF automaticamente.
              </p>
              <ul className="space-y-2 text-sm text-slate-600">
                <li className="flex items-center gap-2"><CheckCircle className="h-4 w-4 text-green-600 flex-shrink-0" />Campanhas ilimitadas (planos pagos)</li>
                <li className="flex items-center gap-2"><CheckCircle className="h-4 w-4 text-green-600 flex-shrink-0" />Relatórios em PDF automáticos</li>
                <li className="flex items-center gap-2"><CheckCircle className="h-4 w-4 text-green-600 flex-shrink-0" />Tracking ID do Google Analytics</li>
                <li className="flex items-center gap-2"><CheckCircle className="h-4 w-4 text-green-600 flex-shrink-0" />Ativar/desativar campanhas</li>
              </ul>
            </div>

            {/* CRM Visual com Kanban */}
            <div className="bg-white rounded-2xl p-6 sm:p-8 shadow-lg border border-slate-100 animate-hover-lift group animate-on-scroll">
              <div className="w-14 h-14 bg-gradient-to-br from-purple-500 to-fuchsia-500 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                <Users className="h-7 w-7 text-white" />
              </div>
              <h3 className="text-xl font-bold text-slate-900 mb-3">CRM Visual com Kanban</h3>
              <p className="text-slate-600 mb-4">
                Organize seus leads em funis com etapas customizáveis. Arraste cards entre estágios, registre
                o valor de cada negócio e marque ganhos ou perdidos com 1 clique. Alterne entre Kanban e Lista.
              </p>
              <ul className="space-y-2 text-sm text-slate-600">
                <li className="flex items-center gap-2"><CheckCircle className="h-4 w-4 text-green-600 flex-shrink-0" />Funis ilimitados e drag-and-drop</li>
                <li className="flex items-center gap-2"><CheckCircle className="h-4 w-4 text-green-600 flex-shrink-0" />Valor por negócio + soma por etapa</li>
                <li className="flex items-center gap-2"><CheckCircle className="h-4 w-4 text-green-600 flex-shrink-0" />Ganho/Perdido com motivo registrado</li>
                <li className="flex items-center gap-2"><CheckCircle className="h-4 w-4 text-green-600 flex-shrink-0" />Captura automática via QR Code</li>
              </ul>
            </div>

            {/* Formulários */}
            <div className="bg-white rounded-2xl p-6 sm:p-8 shadow-lg border border-slate-100 animate-hover-lift group animate-on-scroll">
              <div className="w-14 h-14 bg-gradient-to-br from-pink-500 to-pink-600 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                <FileText className="h-7 w-7 text-white" />
              </div>
              <h3 className="text-xl font-bold text-slate-900 mb-3">Formulários de Captura Personalizáveis</h3>
              <p className="text-slate-600 mb-4">
                Crie formulários de captura de leads com campos personalizados. Use nosso editor visual estilo Canva
                para personalizar cores, fontes, sombras e layout. Gere código HTML para embedar em qualquer site.
              </p>
              <ul className="space-y-2 text-sm text-slate-600">
                <li className="flex items-center gap-2"><CheckCircle className="h-4 w-4 text-green-600 flex-shrink-0" />Editor visual com preview em tempo real</li>
                <li className="flex items-center gap-2"><CheckCircle className="h-4 w-4 text-green-600 flex-shrink-0" />6 temas prontos (Moderno, Escuro, etc.)</li>
                <li className="flex items-center gap-2"><CheckCircle className="h-4 w-4 text-green-600 flex-shrink-0" />Campos customizados ilimitados</li>
                <li className="flex items-center gap-2"><CheckCircle className="h-4 w-4 text-green-600 flex-shrink-0" />Código HTML pronto para copiar</li>
              </ul>
            </div>

            {/* Integrações */}
            <div className="bg-white rounded-2xl p-6 sm:p-8 shadow-lg border border-slate-100 animate-hover-lift group animate-on-scroll">
              <div className="w-14 h-14 bg-gradient-to-br from-indigo-500 to-indigo-600 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                <Plug className="h-7 w-7 text-white" />
              </div>
              <h3 className="text-xl font-bold text-slate-900 mb-3">Integrações com 5.000+ Ferramentas</h3>
              <p className="text-slate-600 mb-4">
                Conecte o QR Flow com Salesforce, HubSpot, Zoho CRM, RD Station, Mailchimp, ActiveCampaign
                e muito mais. Use Zapier, Make ou n8n para automações avançadas, ou nossa API REST completa.
              </p>
              <ul className="space-y-2 text-sm text-slate-600">
                <li className="flex items-center gap-2"><CheckCircle className="h-4 w-4 text-green-600 flex-shrink-0" />11 integrações via API/webhooks</li>
                <li className="flex items-center gap-2"><CheckCircle className="h-4 w-4 text-green-600 flex-shrink-0" />API REST documentada</li>
                <li className="flex items-center gap-2"><CheckCircle className="h-4 w-4 text-green-600 flex-shrink-0" />Webhooks em tempo real</li>
                <li className="flex items-center gap-2"><CheckCircle className="h-4 w-4 text-green-600 flex-shrink-0" />Exemplos em cURL, JS, Python, PHP</li>
              </ul>
            </div>

            {/* Disparos WhatsApp */}
            <div className="bg-white rounded-2xl p-6 sm:p-8 shadow-lg border border-slate-100 animate-hover-lift group animate-on-scroll">
              <div className="w-14 h-14 bg-gradient-to-br from-[#25D366] to-[#128C7E] rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                <MessageSquare className="h-7 w-7 text-white" />
              </div>
              <h3 className="text-xl font-bold text-slate-900 mb-3">Disparos WhatsApp em Massa</h3>
              <p className="text-slate-600 mb-4">
                Envie mensagens personalizadas em massa via WhatsApp com taxa de abertura de 94%. Importe listas CSV,
                use templates com variáveis, suporte a imagens e acompanhe o progresso em tempo real.
              </p>
              <ul className="space-y-2 text-sm text-slate-600">
                <li className="flex items-center gap-2"><CheckCircle className="h-4 w-4 text-green-600 flex-shrink-0" />Templates personalizados com variáveis</li>
                <li className="flex items-center gap-2"><CheckCircle className="h-4 w-4 text-green-600 flex-shrink-0" />Importação de listas via CSV</li>
                <li className="flex items-center gap-2"><CheckCircle className="h-4 w-4 text-green-600 flex-shrink-0" />Suporte a imagens, vídeos e documentos</li>
                <li className="flex items-center gap-2"><CheckCircle className="h-4 w-4 text-green-600 flex-shrink-0" />Progresso e relatório em tempo real</li>
              </ul>
            </div>

            {/* E-mail Marketing */}
            <div className="bg-white rounded-2xl p-6 sm:p-8 shadow-lg border border-slate-100 animate-hover-lift group animate-on-scroll">
              <div className="w-14 h-14 bg-gradient-to-br from-rose-500 to-pink-600 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                <Send className="h-7 w-7 text-white" />
              </div>
              <h3 className="text-xl font-bold text-slate-900 mb-3">E-mail Marketing Profissional</h3>
              <p className="text-slate-600 mb-4">
                Crie campanhas de e-mail com editor visual estilo Canva. 8 tipos de blocos, 5 templates prontos,
                mala direta personalizada, rastreamento de abertura, cliques e bounces.
              </p>
              <ul className="space-y-2 text-sm text-slate-600">
                <li className="flex items-center gap-2"><CheckCircle className="h-4 w-4 text-green-600 flex-shrink-0" />Editor canvas com drag-and-drop</li>
                <li className="flex items-center gap-2"><CheckCircle className="h-4 w-4 text-green-600 flex-shrink-0" />5 templates prontos para usar</li>
                <li className="flex items-center gap-2"><CheckCircle className="h-4 w-4 text-green-600 flex-shrink-0" />Personalização com nome/variáveis</li>
                <li className="flex items-center gap-2"><CheckCircle className="h-4 w-4 text-green-600 flex-shrink-0" />Métricas de abertura e cliques</li>
              </ul>
            </div>

            {/* Automações */}
            <div className="bg-white rounded-2xl p-6 sm:p-8 shadow-lg border border-slate-100 animate-hover-lift group animate-on-scroll">
              <div className="w-14 h-14 bg-gradient-to-br from-violet-500 to-purple-600 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                <Zap className="h-7 w-7 text-white" />
              </div>
              <h3 className="text-xl font-bold text-slate-900 mb-3">Automações de Marketing</h3>
              <p className="text-slate-600 mb-4">
                Configure gatilhos automáticos: quando um lead escaneia um QR Code ou preenche um formulário,
                dispara automaticamente uma mensagem WhatsApp, e-mail ou envia ao CRM — sem intervenção manual.
              </p>
              <ul className="space-y-2 text-sm text-slate-600">
                <li className="flex items-center gap-2"><CheckCircle className="h-4 w-4 text-green-600 flex-shrink-0" />Gatilhos por scan, formulário ou tempo</li>
                <li className="flex items-center gap-2"><CheckCircle className="h-4 w-4 text-green-600 flex-shrink-0" />Ações: WhatsApp, e-mail, webhook, CRM</li>
                <li className="flex items-center gap-2"><CheckCircle className="h-4 w-4 text-green-600 flex-shrink-0" />Log completo de execuções</li>
                <li className="flex items-center gap-2"><CheckCircle className="h-4 w-4 text-green-600 flex-shrink-0" />Ativar/pausar automações a qualquer hora</li>
              </ul>
            </div>

            {/* Domínios Personalizados */}
            <div className="bg-white rounded-2xl p-6 sm:p-8 shadow-lg border border-slate-100 animate-hover-lift group animate-on-scroll">
              <div className="w-14 h-14 bg-gradient-to-br from-slate-600 to-slate-700 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                <Globe className="h-7 w-7 text-white" />
              </div>
              <h3 className="text-xl font-bold text-slate-900 mb-3">Domínios Personalizados (White-label)</h3>
              <p className="text-slate-600 mb-4">
                Use seu próprio domínio nos links dos QR Codes. Configure via CNAME e TXT com verificação automática.
                Seus clientes verão apenas a sua marca — sem rastro do QR Flow.
              </p>
              <ul className="space-y-2 text-sm text-slate-600">
                <li className="flex items-center gap-2"><CheckCircle className="h-4 w-4 text-green-600 flex-shrink-0" />Verificação automática de DNS</li>
                <li className="flex items-center gap-2"><CheckCircle className="h-4 w-4 text-green-600 flex-shrink-0" />Suporte a múltiplos domínios</li>
                <li className="flex items-center gap-2"><CheckCircle className="h-4 w-4 text-green-600 flex-shrink-0" />White-label completo para agências</li>
                <li className="flex items-center gap-2"><CheckCircle className="h-4 w-4 text-green-600 flex-shrink-0" />Disponível no plano Master Hub</li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* ===== PREVIEW DE CADA SERVIÇO ===== */}
      <section className="py-12 sm:py-20 bg-white animate-on-scroll">
        <div className="container mx-auto px-4 sm:px-6">
          <div className="text-center mb-10 sm:mb-16">
            <Badge variant="secondary" className="bg-purple-100 text-purple-800 border-purple-200 mb-4">
              Nossa Plataforma Completa
            </Badge>
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-slate-900 mb-4">
              Todos os nossos serviços, em um só lugar
            </h2>
            <p className="text-lg text-slate-600 max-w-3xl mx-auto">
              Cada serviço foi criado para um objetivo específico — juntos, formam o ecossistema mais completo
              de QR Codes e automação de marketing do Brasil.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 max-w-6xl mx-auto">

            {/* 1. QR Codes Dinâmicos */}
            <div className="group rounded-2xl overflow-hidden shadow-lg hover:shadow-xl transition-all duration-300 border border-amber-100 flex flex-col">
              <div className="bg-gradient-to-br from-amber-400 to-yellow-500 p-6">
                <div className="flex items-center justify-between mb-4">
                  <div className="w-11 h-11 bg-white/25 rounded-xl flex items-center justify-center">
                    <QrCode className="h-6 w-6 text-white" />
                  </div>
                  <Badge className="bg-white/25 text-white border-0 text-xs font-medium">8 tipos</Badge>
                </div>
                <div className="space-y-2">
                  <div className="bg-white/20 rounded-lg px-3 py-2 flex items-center justify-between">
                    <span className="text-white/90 text-xs">Scans hoje</span>
                    <span className="text-white font-bold text-sm">1.247</span>
                  </div>
                  <div className="bg-white/20 rounded-lg px-3 py-2 flex items-center justify-between">
                    <span className="text-white/90 text-xs">Destino atual</span>
                    <span className="text-white font-bold text-sm">Black Friday</span>
                  </div>
                  <div className="bg-white/20 rounded-lg px-3 py-2 flex items-center justify-between">
                    <span className="text-white/90 text-xs">Status</span>
                    <span className="text-green-300 font-bold text-sm">● Ativo</span>
                  </div>
                </div>
              </div>
              <div className="p-6 bg-white flex flex-col flex-1">
                <h3 className="text-lg font-bold text-slate-900 mb-2">QR Codes Dinâmicos</h3>
                <p className="text-slate-600 text-sm mb-4 flex-1">
                  Crie, edite e rastreie QR Codes sem precisar reimprimir. URL, vCard, WiFi, WhatsApp, Pix e muito mais.
                </p>
                <ul className="space-y-1.5 mb-5 text-sm text-slate-600">
                  <li className="flex items-center gap-2"><CheckCircle className="h-3.5 w-3.5 text-amber-500 flex-shrink-0" />Mude o destino sem reimprimir</li>
                  <li className="flex items-center gap-2"><CheckCircle className="h-3.5 w-3.5 text-amber-500 flex-shrink-0" />20+ templates profissionais</li>
                  <li className="flex items-center gap-2"><CheckCircle className="h-3.5 w-3.5 text-amber-500 flex-shrink-0" />Exportação PNG, SVG e PDF</li>
                </ul>
                <Link href="/produtos/qr-dinamicos">
                  <Button size="sm" variant="outline" className="w-full border-amber-300 text-amber-700 hover:bg-amber-500 hover:text-slate-900 hover:border-amber-500 transition-all">
                    Conhecer <ArrowRight className="ml-1.5 h-3.5 w-3.5" />
                  </Button>
                </Link>
              </div>
            </div>

            {/* 2. Analytics */}
            <div className="group rounded-2xl overflow-hidden shadow-lg hover:shadow-xl transition-all duration-300 border border-blue-100 flex flex-col">
              <div className="bg-gradient-to-br from-blue-500 to-cyan-500 p-6">
                <div className="flex items-center justify-between mb-4">
                  <div className="w-11 h-11 bg-white/25 rounded-xl flex items-center justify-center">
                    <BarChart3 className="h-6 w-6 text-white" />
                  </div>
                  <Badge className="bg-white/25 text-white border-0 text-xs font-medium">Tempo real</Badge>
                </div>
                <div className="space-y-2">
                  <div className="bg-white/20 rounded-lg px-3 py-2 flex items-center justify-between">
                    <span className="text-white/90 text-xs">Scans este mês</span>
                    <span className="text-white font-bold text-sm">38.492</span>
                  </div>
                  <div className="bg-white/20 rounded-lg px-3 py-2 flex items-center justify-between">
                    <span className="text-white/90 text-xs">Taxa de conversão</span>
                    <span className="text-white font-bold text-sm">23,4%</span>
                  </div>
                  <div className="bg-white/20 rounded-lg px-3 py-2 flex items-center justify-between">
                    <span className="text-white/90 text-xs">Top cidade</span>
                    <span className="text-white font-bold text-sm">São Paulo</span>
                  </div>
                </div>
              </div>
              <div className="p-6 bg-white flex flex-col flex-1">
                <h3 className="text-lg font-bold text-slate-900 mb-2">Analytics Avançados</h3>
                <p className="text-slate-600 text-sm mb-4 flex-1">
                  Dashboards interativos com geolocalização, dispositivos, horários de pico e funil de conversão.
                </p>
                <ul className="space-y-1.5 mb-5 text-sm text-slate-600">
                  <li className="flex items-center gap-2"><CheckCircle className="h-3.5 w-3.5 text-blue-500 flex-shrink-0" />Dados atualizados ao vivo</li>
                  <li className="flex items-center gap-2"><CheckCircle className="h-3.5 w-3.5 text-blue-500 flex-shrink-0" />Mapa de geolocalização</li>
                  <li className="flex items-center gap-2"><CheckCircle className="h-3.5 w-3.5 text-blue-500 flex-shrink-0" />Relatórios PDF automáticos</li>
                </ul>
                <Link href="/produtos/analytics">
                  <Button size="sm" variant="outline" className="w-full border-blue-300 text-blue-700 hover:bg-blue-500 hover:text-slate-900 hover:border-blue-500 transition-all">
                    Conhecer <ArrowRight className="ml-1.5 h-3.5 w-3.5" />
                  </Button>
                </Link>
              </div>
            </div>

            {/* 3. CRM Visual com Kanban */}
            <div className="group rounded-2xl overflow-hidden shadow-lg hover:shadow-xl transition-all duration-300 border border-purple-100 flex flex-col">
              <div className="bg-gradient-to-br from-purple-500 to-fuchsia-500 p-6">
                <div className="flex items-center justify-between mb-4">
                  <div className="w-11 h-11 bg-white/25 rounded-xl flex items-center justify-center">
                    <Users className="h-6 w-6 text-white" />
                  </div>
                  <Badge className="bg-white/25 text-white border-0 text-xs font-medium">Kanban</Badge>
                </div>
                <div className="space-y-2">
                  <div className="bg-white/20 rounded-lg px-3 py-2 flex items-center justify-between">
                    <span className="text-white/90 text-xs">Total na pipeline</span>
                    <span className="text-white font-bold text-sm">R$ 247k</span>
                  </div>
                  <div className="bg-white/20 rounded-lg px-3 py-2 flex items-center justify-between">
                    <span className="text-white/90 text-xs">Negócios em aberto</span>
                    <span className="text-white font-bold text-sm">18 deals</span>
                  </div>
                  <div className="bg-white/20 rounded-lg px-3 py-2 flex items-center justify-between">
                    <span className="text-white/90 text-xs">Ganhos no mês</span>
                    <span className="text-green-200 font-bold text-sm">R$ 89k</span>
                  </div>
                </div>
              </div>
              <div className="p-6 bg-white flex flex-col flex-1">
                <h3 className="text-lg font-bold text-slate-900 mb-2">CRM Visual com Kanban</h3>
                <p className="text-slate-600 text-sm mb-4 flex-1">
                  Funis customizáveis, drag-and-drop, valor por negócio, ganhos/perdidos. Tudo integrado ao QR Code.
                </p>
                <ul className="space-y-1.5 mb-5 text-sm text-slate-600">
                  <li className="flex items-center gap-2"><CheckCircle className="h-3.5 w-3.5 text-purple-500 flex-shrink-0" />Funis ilimitados e etapas custom</li>
                  <li className="flex items-center gap-2"><CheckCircle className="h-3.5 w-3.5 text-purple-500 flex-shrink-0" />Soma de R$ por etapa em tempo real</li>
                  <li className="flex items-center gap-2"><CheckCircle className="h-3.5 w-3.5 text-purple-500 flex-shrink-0" />Ganho/Perdido com motivo</li>
                </ul>
                <Link href="/produtos/crm">
                  <Button size="sm" variant="outline" className="w-full border-purple-300 text-purple-700 hover:bg-purple-500 hover:text-white hover:border-purple-500 transition-all">
                    Conhecer <ArrowRight className="ml-1.5 h-3.5 w-3.5" />
                  </Button>
                </Link>
              </div>
            </div>

            {/* 4. Personalização */}
            <div className="group rounded-2xl overflow-hidden shadow-lg hover:shadow-xl transition-all duration-300 border border-purple-100 flex flex-col">
              <div className="bg-gradient-to-br from-purple-500 to-pink-500 p-6">
                <div className="flex items-center justify-between mb-4">
                  <div className="w-11 h-11 bg-white/25 rounded-xl flex items-center justify-center">
                    <Palette className="h-6 w-6 text-white" />
                  </div>
                  <Badge className="bg-white/25 text-white border-0 text-xs font-medium">∞ cores</Badge>
                </div>
                <div className="flex items-center justify-center gap-3 py-2">
                  {[
                    "from-purple-500 to-pink-500",
                    "from-blue-500 to-cyan-500",
                    "from-amber-400 to-yellow-500",
                    "from-green-500 to-emerald-500",
                    "from-red-500 to-orange-500",
                  ].map((gradient, i) => (
                    <div key={i} className={`w-10 h-10 bg-gradient-to-br ${gradient} rounded-xl flex items-center justify-center shadow-md`}>
                      <QrCode className="h-5 w-5 text-white" />
                    </div>
                  ))}
                </div>
                <p className="text-center text-white/80 text-xs mt-3">Sua marca em cada QR Code</p>
              </div>
              <div className="p-6 bg-white flex flex-col flex-1">
                <h3 className="text-lg font-bold text-slate-900 mb-2">Personalização Total</h3>
                <p className="text-slate-600 text-sm mb-4 flex-1">
                  Cores ilimitadas, upload de logo, frames e call-to-actions. Sua identidade visual em cada detalhe.
                </p>
                <ul className="space-y-1.5 mb-5 text-sm text-slate-600">
                  <li className="flex items-center gap-2"><CheckCircle className="h-3.5 w-3.5 text-purple-500 flex-shrink-0" />50+ templates prontos</li>
                  <li className="flex items-center gap-2"><CheckCircle className="h-3.5 w-3.5 text-purple-500 flex-shrink-0" />Logo centralizado no QR</li>
                  <li className="flex items-center gap-2"><CheckCircle className="h-3.5 w-3.5 text-purple-500 flex-shrink-0" />Gradientes e efeitos visuais</li>
                </ul>
                <Link href="/produtos/personalizacao">
                  <Button size="sm" variant="outline" className="w-full border-purple-300 text-purple-700 hover:bg-purple-500 hover:text-slate-900 hover:border-purple-500 transition-all">
                    Conhecer <ArrowRight className="ml-1.5 h-3.5 w-3.5" />
                  </Button>
                </Link>
              </div>
            </div>

            {/* 5. Disparos WhatsApp */}
            <div className="group rounded-2xl overflow-hidden shadow-lg hover:shadow-xl transition-all duration-300 border border-emerald-100 flex flex-col">
              <div className="bg-gradient-to-br from-[#25D366] to-[#128C7E] p-6">
                <div className="flex items-center justify-between mb-4">
                  <div className="w-11 h-11 bg-white/25 rounded-xl flex items-center justify-center">
                    <MessageSquare className="h-6 w-6 text-white" />
                  </div>
                  <Badge className="bg-white/25 text-white border-0 text-xs font-medium">Em massa</Badge>
                </div>
                <div className="space-y-2">
                  <div className="bg-white/20 rounded-lg px-3 py-2 flex items-center justify-between">
                    <span className="text-white/90 text-xs">Disparados hoje</span>
                    <span className="text-white font-bold text-sm">4.832</span>
                  </div>
                  <div className="bg-white/20 rounded-lg px-3 py-2 flex items-center justify-between">
                    <span className="text-white/90 text-xs">Taxa de abertura</span>
                    <span className="text-white font-bold text-sm">94%</span>
                  </div>
                  <div className="bg-white/20 rounded-lg px-3 py-2 flex items-center justify-between">
                    <span className="text-white/90 text-xs">Responderam</span>
                    <span className="text-green-200 font-bold text-sm">67% dos contatos</span>
                  </div>
                </div>
              </div>
              <div className="p-6 bg-white flex flex-col flex-1">
                <h3 className="text-lg font-bold text-slate-900 mb-2">Disparos WhatsApp</h3>
                <p className="text-slate-600 text-sm mb-4 flex-1">
                  Envie mensagens em massa personalizadas via WhatsApp. Importe listas, agende disparos e acompanhe resultados.
                </p>
                <ul className="space-y-1.5 mb-5 text-sm text-slate-600">
                  <li className="flex items-center gap-2"><CheckCircle className="h-3.5 w-3.5 text-emerald-500 flex-shrink-0" />Importação de listas CSV</li>
                  <li className="flex items-center gap-2"><CheckCircle className="h-3.5 w-3.5 text-emerald-500 flex-shrink-0" />Suporte a imagens e mídia</li>
                  <li className="flex items-center gap-2"><CheckCircle className="h-3.5 w-3.5 text-emerald-500 flex-shrink-0" />Progresso em tempo real</li>
                </ul>
                <Link href="/produtos/whatsapp">
                  <Button size="sm" variant="outline" className="w-full border-emerald-300 text-emerald-700 hover:bg-emerald-500 hover:text-slate-900 hover:border-emerald-500 transition-all">
                    Conhecer <ArrowRight className="ml-1.5 h-3.5 w-3.5" />
                  </Button>
                </Link>
              </div>
            </div>

            {/* 6. Automações de Marketing */}
            <div className="group rounded-2xl overflow-hidden shadow-lg hover:shadow-xl transition-all duration-300 border border-violet-100 flex flex-col">
              <div className="bg-gradient-to-br from-violet-500 to-indigo-600 p-6">
                <div className="flex items-center justify-between mb-4">
                  <div className="w-11 h-11 bg-white/25 rounded-xl flex items-center justify-center">
                    <Zap className="h-6 w-6 text-white" />
                  </div>
                  <Badge className="bg-white/25 text-white border-0 text-xs font-medium">5.000+ apps</Badge>
                </div>
                <div className="space-y-2">
                  <div className="bg-white/20 rounded-lg px-3 py-2 flex items-center justify-between">
                    <span className="text-white/90 text-xs">Automações ativas</span>
                    <span className="text-white font-bold text-sm">12 rodando</span>
                  </div>
                  <div className="bg-white/20 rounded-lg px-3 py-2 flex items-center justify-between">
                    <span className="text-white/90 text-xs">Leads nutridos</span>
                    <span className="text-white font-bold text-sm">934 este mês</span>
                  </div>
                  <div className="bg-white/20 rounded-lg px-3 py-2 flex items-center justify-between">
                    <span className="text-white/90 text-xs">Integrações</span>
                    <span className="text-violet-200 font-bold text-sm">Zapier • Make • API</span>
                  </div>
                </div>
              </div>
              <div className="p-6 bg-white flex flex-col flex-1">
                <h3 className="text-lg font-bold text-slate-900 mb-2">Automações e Integrações</h3>
                <p className="text-slate-600 text-sm mb-4 flex-1">
                  Conecte com Salesforce, HubSpot, Zapier, Make e +5.000 ferramentas. Automatize todo o fluxo de leads.
                </p>
                <ul className="space-y-1.5 mb-5 text-sm text-slate-600">
                  <li className="flex items-center gap-2"><CheckCircle className="h-3.5 w-3.5 text-violet-500 flex-shrink-0" />Webhooks em tempo real</li>
                  <li className="flex items-center gap-2"><CheckCircle className="h-3.5 w-3.5 text-violet-500 flex-shrink-0" />API REST documentada</li>
                  <li className="flex items-center gap-2"><CheckCircle className="h-3.5 w-3.5 text-violet-500 flex-shrink-0" />11 integrações via API/webhooks</li>
                </ul>
                <Link href="/recursos/integracoes">
                  <Button size="sm" variant="outline" className="w-full border-violet-300 text-violet-700 hover:bg-violet-500 hover:text-slate-900 hover:border-violet-500 transition-all">
                    Conhecer <ArrowRight className="ml-1.5 h-3.5 w-3.5" />
                  </Button>
                </Link>
              </div>
            </div>

          </div>

          <div className="text-center mt-10">
            <Link href="/produtos">
              <Button variant="outline" className="border-purple-200 text-purple-700 hover:bg-purple-50 bg-transparent px-8">
                Ver todos os produtos
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* ===== COMO FUNCIONA ===== */}
      <section className="py-12 sm:py-16 bg-slate-900 animate-on-scroll">
        <div className="container mx-auto px-4 sm:px-6">
          <div className="text-center mb-8 sm:mb-12">
            <Badge variant="secondary" className="bg-purple-500/20 text-purple-300 border-purple-500/30 mb-4">
              Simples e Rápido
            </Badge>
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-white mb-4 px-4">
              Como funciona o QR Flow em 4 passos
            </h2>
            <p className="text-lg sm:text-xl text-slate-300 px-4">
              Do scan ate a conversão — fluxo automático completo
            </p>
          </div>

          <div className="flex flex-col lg:flex-row items-center justify-center gap-6 sm:gap-8 lg:gap-12 max-w-6xl mx-auto px-4">
            <div className="flex flex-col items-center text-center space-y-3 sm:space-y-4 flex-1 animate-fade-in-up">
              <div className="w-14 h-14 sm:w-16 sm:h-16 bg-gradient-to-br from-purple-500 to-purple-600 rounded-xl sm:rounded-2xl flex items-center justify-center animate-hover-lift">
                <QrCode className="h-7 w-7 sm:h-8 sm:w-8 text-white" />
              </div>
              <div>
                <h3 className="text-base sm:text-lg font-bold text-white mb-2">1. Crie seu QR Code</h3>
                <p className="text-slate-300 text-sm">Personalize com cores, logo e estilo da sua marca em segundos</p>
              </div>
            </div>

            <ArrowRight className="h-5 w-5 sm:h-6 sm:w-6 text-purple-400 rotate-90 lg:rotate-0 animate-float-gentle" />

            <div className="flex flex-col items-center text-center space-y-3 sm:space-y-4 flex-1 animate-fade-in-up animation-delay-200">
              <div className="w-14 h-14 sm:w-16 sm:h-16 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl sm:rounded-2xl flex items-center justify-center animate-hover-lift">
                <Smartphone className="h-7 w-7 sm:h-8 sm:w-8 text-white" />
              </div>
              <div>
                <h3 className="text-base sm:text-lg font-bold text-white mb-2">2. Cliente escaneia</h3>
                <p className="text-slate-300 text-sm">Dados sao capturados automaticamente: localização, dispositivo, horario</p>
              </div>
            </div>

            <ArrowRight className="h-5 w-5 sm:h-6 sm:w-6 text-purple-400 rotate-90 lg:rotate-0 animate-float-gentle animation-delay-200" />

            <div className="flex flex-col items-center text-center space-y-3 sm:space-y-4 flex-1 animate-fade-in-up animation-delay-400">
              <div className="w-14 h-14 sm:w-16 sm:h-16 bg-gradient-to-br from-green-500 to-green-600 rounded-xl sm:rounded-2xl flex items-center justify-center animate-hover-lift">
                <Users className="h-7 w-7 sm:h-8 sm:w-8 text-white" />
              </div>
              <div>
                <h3 className="text-base sm:text-lg font-bold text-white mb-2">3. Lead capturado</h3>
                <p className="text-slate-300 text-sm">Lead entra no CRM e é enviado ao seu Salesforce, HubSpot ou RD Station</p>
              </div>
            </div>

            <ArrowRight className="h-5 w-5 sm:h-6 sm:w-6 text-purple-400 rotate-90 lg:rotate-0 animate-float-gentle animation-delay-400" />

            <div className="flex flex-col items-center text-center space-y-3 sm:space-y-4 flex-1 animate-fade-in-up animation-delay-600">
              <div className="w-14 h-14 sm:w-16 sm:h-16 bg-gradient-to-br from-purple-500 to-violet-600 rounded-xl sm:rounded-2xl flex items-center justify-center animate-hover-lift">
                <Target className="h-7 w-7 sm:h-8 sm:w-8 text-white" />
              </div>
              <div>
                <h3 className="text-base sm:text-lg font-bold text-white mb-2">4. Venda realizada</h3>
                <p className="text-slate-300 text-sm">Acompanhe métricas e otimize suas campanhas para mais conversões</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ===== DETALHAMENTO DAS FUNCIONALIDADES ===== */}
      <section className="py-12 sm:py-20 bg-white animate-on-scroll">
        <div className="container mx-auto px-4 sm:px-6">
          <div className="text-center mb-10 sm:mb-16">
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-slate-900 mb-4">
              Recursos avançados para cada necessidade do seu negócio
            </h2>
            <p className="text-lg text-slate-600 max-w-3xl mx-auto">
              Cada funcionalidade foi pensada para maximizar seus resultados de marketing e vendas
            </p>
          </div>

          {/* Feature Detail 1: Personalização */}
          <div className="max-w-6xl mx-auto space-y-16 sm:space-y-24">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 sm:gap-12 items-center">
              <div>
                <Badge variant="secondary" className="bg-pink-100 text-pink-800 border-pink-200 mb-4">
                  Personalização
                </Badge>
                <h3 className="text-2xl sm:text-3xl font-bold text-slate-900 mb-4">
                  Personalização total com a identidade da sua marca
                </h3>
                <p className="text-slate-600 mb-6">
                  Crie QR Codes únicos que representam sua empresa. Escolha entre cores ilimitadas,
                  adicione seu logotipo, altere o estilo dos módulos e crie designs que se destacam.
                  Seus QR Codes nunca mais serão preto e branco genéricos.
                </p>
                <div className="grid grid-cols-2 gap-4">
                  {[
                    { icon: Palette, title: "Cores ilimitadas", desc: "Qualquer cor, gradiente ou combinação" },
                    { icon: Layers, title: "Estilos de módulo", desc: "Quadrado, redondo, dots e mais" },
                    { icon: Download, title: "Alta resolução", desc: "PNG, SVG, PDF para impressão" },
                    { icon: Eye, title: "Preview em tempo real", desc: "Veja como fica antes de salvar" },
                  ].map((item, i) => (
                    <div key={i} className="flex items-start gap-3">
                      <item.icon className="h-5 w-5 text-pink-600 flex-shrink-0 mt-0.5" />
                      <div>
                        <div className="font-semibold text-sm text-slate-900">{item.title}</div>
                        <div className="text-xs text-slate-500">{item.desc}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
              <div className="bg-gradient-to-br from-pink-50 to-purple-50 rounded-2xl p-8 border border-pink-100 flex items-center justify-center">
                <div className="text-center space-y-4">
                  <div className="inline-flex items-center gap-3">
                    <div className="w-16 h-16 bg-gradient-to-br from-purple-600 to-pink-600 rounded-xl flex items-center justify-center">
                      <QrCode className="h-8 w-8 text-white" />
                    </div>
                    <div className="w-16 h-16 bg-gradient-to-br from-blue-600 to-cyan-600 rounded-xl flex items-center justify-center">
                      <QrCode className="h-8 w-8 text-white" />
                    </div>
                    <div className="w-16 h-16 bg-gradient-to-br from-green-600 to-emerald-600 rounded-xl flex items-center justify-center">
                      <QrCode className="h-8 w-8 text-white" />
                    </div>
                  </div>
                  <p className="text-sm text-slate-600 font-medium">Infinitas combinações de cores e estilos</p>
                </div>
              </div>
            </div>

            {/* Feature Detail 2: Analytics */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 sm:gap-12 items-center">
              <div className="order-2 lg:order-1 bg-gradient-to-br from-blue-50 to-indigo-50 rounded-2xl p-8 border border-blue-100">
                <div className="space-y-4">
                  <div className="bg-white rounded-xl p-4 shadow-sm border border-blue-100">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-medium text-slate-700">Scans hoje</span>
                      <Badge className="bg-green-100 text-green-700 border-green-200 text-xs">+23%</Badge>
                    </div>
                    <div className="text-3xl font-bold text-blue-600">847</div>
                    <div className="flex items-center gap-1 mt-1">
                      <MapPin className="h-3 w-3 text-slate-400" />
                      <span className="text-xs text-slate-500">São Paulo, Rio de Janeiro, Belo Horizonte</span>
                    </div>
                  </div>
                  <div className="grid grid-cols-3 gap-3">
                    <div className="bg-white rounded-lg p-3 shadow-sm border border-blue-100 text-center">
                      <Smartphone className="h-4 w-4 text-blue-600 mx-auto mb-1" />
                      <div className="text-lg font-bold text-slate-900">72%</div>
                      <div className="text-xs text-slate-500">Mobile</div>
                    </div>
                    <div className="bg-white rounded-lg p-3 shadow-sm border border-blue-100 text-center">
                      <Clock className="h-4 w-4 text-blue-600 mx-auto mb-1" />
                      <div className="text-lg font-bold text-slate-900">14h</div>
                      <div className="text-xs text-slate-500">Pico</div>
                    </div>
                    <div className="bg-white rounded-lg p-3 shadow-sm border border-blue-100 text-center">
                      <MousePointerClick className="h-4 w-4 text-blue-600 mx-auto mb-1" />
                      <div className="text-lg font-bold text-slate-900">4.2%</div>
                      <div className="text-xs text-slate-500">Conversão</div>
                    </div>
                  </div>
                </div>
              </div>
              <div className="order-1 lg:order-2">
                <Badge variant="secondary" className="bg-blue-100 text-blue-800 border-blue-200 mb-4">
                  Analytics Avançados
                </Badge>
                <h3 className="text-2xl sm:text-3xl font-bold text-slate-900 mb-4">
                  Dashboards inteligentes com dados em tempo real
                </h3>
                <p className="text-slate-600 mb-6">
                  Acompanhe o desempenho dos seus QR Codes com gráficos interativos, mapas de geolocalização,
                  métricas por dispositivo e horarios de pico. Integre com Google Analytics para uma visão 360
                  graus das suas campanhas de marketing.
                </p>
                <div className="space-y-3">
                  {[
                    "Gráficos de scans por dia, semana e mês",
                    "Mapa de geolocalização por pais, estado e cidade",
                    "Detalhamento por navegador, sistema operacional e dispositivo",
                    "Integração nativa com Google Analytics (GA4)",
                    "Relatórios PDF para compartilhar com sua equipe",
                    "Comparativo de performance entre campanhas",
                  ].map((item, i) => (
                    <div key={i} className="flex items-center gap-3">
                      <CheckCircle className="h-4 w-4 text-blue-600 flex-shrink-0" />
                      <span className="text-sm text-slate-700">{item}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Feature Detail 3: Integrações */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 sm:gap-12 items-center">
              <div>
                <Badge variant="secondary" className="bg-indigo-100 text-indigo-800 border-indigo-200 mb-4">
                  Integrações
                </Badge>
                <h3 className="text-2xl sm:text-3xl font-bold text-slate-900 mb-4">
                  Conecte com as ferramentas que você já usa
                </h3>
                <p className="text-slate-600 mb-6">
                  O QR Flow se integra nativamente com os principais CRMs, ferramentas de email marketing
                  e plataformas de automação do mercado. Seus leads fluem automaticamente para onde você precisa,
                  sem trabalho manual.
                </p>
                <div className="space-y-3">
                  {[
                    "Salesforce, HubSpot, Zoho CRM — CRMs líderes do mercado",
                    "RD Station, Mailchimp, ActiveCampaign — email marketing",
                    "Zapier, Make, n8n — conecte com 5.000+ apps",
                    "Google Sheets — exporte dados para planilhas",
                    "Google Analytics — rastreamento unificado",
                    "API REST completa com documentação e exemplos",
                    "Webhooks HTTP para integrações customizadas",
                  ].map((item, i) => (
                    <div key={i} className="flex items-center gap-3">
                      <CheckCircle className="h-4 w-4 text-indigo-600 flex-shrink-0" />
                      <span className="text-sm text-slate-700">{item}</span>
                    </div>
                  ))}
                </div>
              </div>
              <div className="bg-gradient-to-br from-indigo-50 to-purple-50 rounded-2xl p-8 border border-indigo-100">
                <div className="grid grid-cols-3 gap-4">
                  {[
                    { name: "HubSpot", emoji: "🟠" },
                    { name: "Salesforce", emoji: "☁️" },
                    { name: "Zoho CRM", emoji: "🟢" },
                    { name: "RD Station", emoji: "🔵" },
                    { name: "Mailchimp", emoji: "🐵" },
                    { name: "ActiveCampaign", emoji: "💙" },
                    { name: "Zapier", emoji: "⚡" },
                    { name: "Make", emoji: "🔮" },
                    { name: "Google Sheets", emoji: "📊" },
                  ].map((item, i) => (
                    <div key={i} className="bg-white rounded-xl p-3 shadow-sm border border-indigo-100 text-center">
                      <div className="text-2xl mb-1">{item.emoji}</div>
                      <div className="text-xs font-medium text-slate-700">{item.name}</div>
                    </div>
                  ))}
                </div>
                <p className="text-center text-sm text-indigo-600 font-medium mt-4">+ API REST para integrações customizadas</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ===== WHATSAPP EM DESTAQUE ===== */}
      <section className="py-12 sm:py-20 bg-gradient-to-br from-emerald-50 to-green-50 animate-on-scroll">
        <div className="container mx-auto px-4 sm:px-6">
          <div className="max-w-6xl mx-auto">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 sm:gap-12 items-center">
              <div>
                <Badge variant="secondary" className="bg-emerald-100 text-emerald-800 border-emerald-200 mb-4">
                  Disparos WhatsApp
                </Badge>
                <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 mb-4">
                  Alcance clientes no canal com maior taxa de abertura do mundo
                </h2>
                <p className="text-slate-600 mb-6">
                  O WhatsApp tem 94% de taxa de abertura — 5x mais que o e-mail. Com o QR Flow, você envia
                  mensagens personalizadas em massa, com imagens, vídeos e documentos, para listas de contatos
                  importadas via CSV. Tudo com progresso em tempo real e relatório completo.
                </p>
                <div className="space-y-3 mb-6">
                  {[
                    "Templates personalizados com variáveis ({{nome}}, {{empresa}}...)",
                    "Importação de listas CSV com múltiplos campos",
                    "Suporte completo a imagens, vídeos, áudios e documentos",
                    "Progresso de envio em tempo real com contador",
                    "Gerenciamento de provedores e configurações de conta",
                    "Histórico de campanhas e mensagens enviadas",
                  ].map((item, i) => (
                    <div key={i} className="flex items-center gap-3">
                      <CheckCircle className="h-4 w-4 text-emerald-600 flex-shrink-0" />
                      <span className="text-sm text-slate-700">{item}</span>
                    </div>
                  ))}
                </div>
                <Link href="/produtos/whatsapp">
                  <Button className="bg-[#25D366] hover:bg-[#1da851] text-white font-medium">
                    <MessageSquare className="h-4 w-4 mr-2" />
                    Conhecer Disparos WhatsApp
                  </Button>
                </Link>
              </div>
              <div className="bg-white rounded-2xl p-6 shadow-xl border border-emerald-100">
                <div className="flex items-center gap-3 mb-5 pb-4 border-b border-slate-100">
                  <div className="w-10 h-10 bg-gradient-to-br from-[#25D366] to-[#128C7E] rounded-full flex items-center justify-center">
                    <MessageSquare className="h-5 w-5 text-white" />
                  </div>
                  <div>
                    <div className="font-bold text-slate-900">Campanha Black Friday</div>
                    <div className="text-xs text-slate-500">Disparo em andamento</div>
                  </div>
                  <div className="ml-auto">
                    <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                  </div>
                </div>
                <div className="space-y-3 mb-5">
                  <div className="flex justify-between text-sm">
                    <span className="text-slate-600">Progresso</span>
                    <span className="font-bold text-emerald-600">4.832 / 5.000</span>
                  </div>
                  <div className="w-full bg-slate-100 rounded-full h-2.5">
                    <div className="bg-gradient-to-r from-emerald-400 to-green-500 h-2.5 rounded-full" style={{ width: "96%" }}></div>
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-3 mb-5">
                  <div className="bg-emerald-50 rounded-xl p-3 text-center border border-emerald-100">
                    <div className="text-xl font-bold text-emerald-700">94%</div>
                    <div className="text-xs text-slate-600">Abertura</div>
                  </div>
                  <div className="bg-blue-50 rounded-xl p-3 text-center border border-blue-100">
                    <div className="text-xl font-bold text-blue-700">67%</div>
                    <div className="text-xs text-slate-600">Resposta</div>
                  </div>
                  <div className="bg-purple-50 rounded-xl p-3 text-center border border-purple-100">
                    <div className="text-xl font-bold text-purple-700">12%</div>
                    <div className="text-xs text-slate-600">Conversão</div>
                  </div>
                </div>
                <div className="bg-slate-50 rounded-xl p-4 border border-slate-100">
                  <div className="text-xs text-slate-500 mb-2">Preview da mensagem:</div>
                  <div className="bg-[#dcf8c6] rounded-lg p-3 text-sm text-slate-800 rounded-tl-none">
                    Olá <span className="font-bold">João</span>! 🎉 Nossa Black Friday começou! Aproveite até <span className="font-bold">60% OFF</span> em toda a loja. Clique aqui: [link]
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ===== EMAIL MARKETING EM DESTAQUE ===== */}
      <section className="py-12 sm:py-20 bg-white animate-on-scroll">
        <div className="container mx-auto px-4 sm:px-6">
          <div className="max-w-6xl mx-auto">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 sm:gap-12 items-center">
              <div className="order-2 lg:order-1 bg-gradient-to-br from-rose-50 to-pink-50 rounded-2xl p-6 shadow-xl border border-rose-100">
                <div className="flex items-center justify-between mb-4 pb-3 border-b border-rose-100">
                  <div className="font-bold text-slate-900">Editor de E-mail</div>
                  <div className="flex gap-2">
                    <div className="w-3 h-3 bg-red-400 rounded-full"></div>
                    <div className="w-3 h-3 bg-yellow-400 rounded-full"></div>
                    <div className="w-3 h-3 bg-green-400 rounded-full"></div>
                  </div>
                </div>
                <div className="space-y-2 mb-4">
                  <div className="bg-gradient-to-r from-purple-600 to-violet-600 rounded-lg p-4 text-white text-center">
                    <div className="text-lg font-bold">🚀 Novidade exclusiva!</div>
                    <div className="text-sm text-purple-200 mt-1">Bloco Header</div>
                  </div>
                  <div className="bg-white rounded-lg p-3 border border-rose-100 text-sm text-slate-700">
                    <div className="font-medium mb-1">Olá {"{{nome}}"}, temos algo especial para você...</div>
                    <div className="text-xs text-slate-400">Bloco de Texto com variáveis</div>
                  </div>
                  <div className="bg-purple-600 rounded-lg py-2 px-4 text-white text-center text-sm font-medium">
                    Quero saber mais →
                    <div className="text-xs text-purple-300">Bloco de Botão</div>
                  </div>
                  <div className="bg-slate-50 rounded-lg p-2 border border-slate-100 text-xs text-slate-400 text-center">
                    Bloco Footer — Descadastrar | Privacidade
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-2">
                  <div className="bg-white rounded-lg p-2 text-center border border-rose-100">
                    <div className="text-sm font-bold text-rose-600">34%</div>
                    <div className="text-xs text-slate-500">Abertura</div>
                  </div>
                  <div className="bg-white rounded-lg p-2 text-center border border-rose-100">
                    <div className="text-sm font-bold text-blue-600">8%</div>
                    <div className="text-xs text-slate-500">Cliques</div>
                  </div>
                  <div className="bg-white rounded-lg p-2 text-center border border-rose-100">
                    <div className="text-sm font-bold text-green-600">2.4%</div>
                    <div className="text-xs text-slate-500">Conversão</div>
                  </div>
                </div>
              </div>
              <div className="order-1 lg:order-2">
                <Badge variant="secondary" className="bg-rose-100 text-rose-800 border-rose-200 mb-4">
                  E-mail Marketing
                </Badge>
                <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 mb-4">
                  Crie campanhas de e-mail profissionais com editor visual
                </h2>
                <p className="text-slate-600 mb-6">
                  Nosso editor de e-mail estilo Canva permite montar newsletters, promoções e sequências de
                  nutrição de leads com drag-and-drop. 8 tipos de blocos, 5 templates prontos, mala direta
                  personalizada e métricas detalhadas de abertura e cliques.
                </p>
                <div className="space-y-3 mb-6">
                  {[
                    "Editor canvas com 8 blocos: header, hero, texto, imagem, botão, divisor, footer e espaço",
                    "5 templates prontos: Promoção, Newsletter, Boas-vindas, Lembrete, Em Branco",
                    "Mala direta com substituição de variáveis ({{nome}}, {{email}})",
                    "Envio para leads do sistema ou lista CSV personalizada",
                    "Rastreamento de taxa de abertura, cliques e bounces",
                    "Visualização prévia do e-mail antes de enviar",
                  ].map((item, i) => (
                    <div key={i} className="flex items-center gap-3">
                      <CheckCircle className="h-4 w-4 text-rose-600 flex-shrink-0" />
                      <span className="text-sm text-slate-700">{item}</span>
                    </div>
                  ))}
                </div>
                <Link href="/produtos/email-marketing">
                  <Button className="bg-gradient-to-r from-rose-500 to-pink-600 hover:from-rose-600 hover:to-pink-700 text-white font-medium">
                    <Send className="h-4 w-4 mr-2" />
                    Conhecer E-mail Marketing
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ===== CASOS DE USO POR SEGMENTO ===== */}
      <section className="py-12 sm:py-20 bg-gradient-to-br from-slate-50 to-purple-50 animate-on-scroll">
        <div className="container mx-auto px-4 sm:px-6">
          <div className="text-center mb-10 sm:mb-16">
            <Badge variant="secondary" className="bg-purple-100 text-purple-800 border-purple-200 mb-4">
              Para todos os segmentos
            </Badge>
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-slate-900 mb-4">
              QR Codes dinâmicos para cada tipo de negócio
            </h2>
            <p className="text-lg text-slate-600 max-w-3xl mx-auto">
              De restaurantes a imobiliárias, de varejo a saúde — descubra como empresas de diferentes
              segmentos usam QR Codes dinâmicos para vender mais
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 max-w-6xl mx-auto">
            {[
              {
                icon: ShoppingBag,
                title: "Varejo e E-commerce",
                color: "from-orange-500 to-orange-600",
                description: "QR Codes em embalagens, vitrines e materiais promocionais. Leve o cliente direto para a página do produto, capture leads em lojas físicas e acompanhe o ROI de cada campanha offline.",
                result: "+250% em conversões offline-online",
              },
              {
                icon: Building2,
                title: "Imobiliárias",
                color: "from-blue-500 to-blue-600",
                description: "QR Codes em placas de imóveis, panfletos e stands. Saiba quantas pessoas se interessaram por cada propriedade, capture contatos automaticamente e envie para seu CRM.",
                result: "+340% em captação de leads",
              },
              {
                icon: UtensilsCrossed,
                title: "Restaurantes e Bares",
                color: "from-red-500 to-red-600",
                description: "Cardápio digital via QR Code, pesquisas de satisfação, programas de fidelidade e promoções sazonais. Atualize o cardápio sem reimprimir e colete feedback dos clientes.",
                result: "-60% em custos de impressão",
              },
              {
                icon: Stethoscope,
                title: "Saúde e Clínicas",
                color: "from-green-500 to-green-600",
                description: "QR Codes em receitas médicas, materiais educativos e campanhas de vacinação. Rastreie o engajamento dos pacientes e direcione para agendamento online.",
                result: "+180% em agendamentos online",
              },
              {
                icon: GraduationCap,
                title: "Educação",
                color: "from-purple-500 to-purple-600",
                description: "QR Codes em materiais didáticos, livros e eventos acadêmicos. Direcione alunos para conteúdos complementares, capture inscrições e acompanhe engajamento.",
                result: "+200% em engajamento de alunos",
              },
              {
                icon: Megaphone,
                title: "Agencias de Marketing",
                color: "from-pink-500 to-pink-600",
                description: "Gerencie campanhas de múltiplos clientes com QR Codes dinâmicos?. Relatórios detalhados por campanha, white-label e API para automação de processos.",
                result: "ROI mensurável por campanha",
              },
            ].map((useCase, i) => (
              <div key={i} className="bg-white rounded-2xl p-6 shadow-lg border border-slate-100 animate-hover-lift group animate-on-scroll">
                <div className={`w-12 h-12 bg-gradient-to-br ${useCase.color} rounded-xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}>
                  <useCase.icon className="h-6 w-6 text-white" />
                </div>
                <h3 className="text-lg font-bold text-slate-900 mb-2">{useCase.title}</h3>
                <p className="text-sm text-slate-600 mb-4">{useCase.description}</p>
                <div className="bg-green-50 border border-green-200 rounded-lg px-3 py-2">
                  <span className="text-sm font-semibold text-green-700">{useCase.result}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ===== SEGURANCA E LGPD ===== */}
      <section className="py-12 sm:py-16 bg-white animate-on-scroll">
        <div className="container mx-auto px-4 sm:px-6">
          <div className="max-w-5xl mx-auto">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 sm:gap-12 items-center">
              <div>
                <Badge variant="secondary" className="bg-green-100 text-green-800 border-green-200 mb-4">
                  Segurança e Privacidade
                </Badge>
                <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 mb-4">
                  Seus dados protegidos e em conformidade com a LGPD
                </h2>
                <p className="text-slate-600 mb-6">
                  O QR Flow foi construído com segurança como prioridade. Todos os dados são criptografados,
                  armazenados em servidores seguros e tratados em conformidade com a Lei Geral de Proteção
                  de Dados (LGPD). Sua empresa e seus clientes estão protegidos.
                </p>
              </div>
              <div className="grid grid-cols-2 gap-4">
                {[
                  { icon: Shield, title: "LGPD Compliant", desc: "100% em conformidade com a lei brasileira de proteção de dados" },
                  { icon: Lock, title: "Criptografia", desc: "Dados criptografados em transito e em repouso" },
                  { icon: Globe, title: "Infraestrutura Cloud", desc: "Servidores seguros com backups automáticos diários" },
                  { icon: Settings, title: "Controle de acesso", desc: "Gerencie quem acessa o que dentro da sua empresa" },
                ].map((item, i) => (
                  <div key={i} className="bg-green-50 rounded-xl p-4 border border-green-100">
                    <item.icon className="h-6 w-6 text-green-600 mb-2" />
                    <h4 className="font-semibold text-sm text-slate-900 mb-1">{item.title}</h4>
                    <p className="text-xs text-slate-600">{item.desc}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ===== DEPOIMENTOS ===== */}
      <section className="py-12 sm:py-16 bg-gradient-to-br from-slate-50 to-purple-50 animate-on-scroll">
        <div className="container mx-auto px-4 sm:px-6">
          <div className="text-center mb-8 sm:mb-12">
            <Badge variant="secondary" className="bg-purple-100 text-purple-800 border-purple-200 mb-4">
              Depoimentos
            </Badge>
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-slate-900 mb-4 px-4">
              Empresas que já aumentaram suas vendas com QR Flow
            </h2>
            <p className="text-lg sm:text-xl text-slate-600 px-4">
              Veja como nossos clientes transformaram campanhas offline em leads qualificados e vendas
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8 max-w-6xl mx-auto">
            <div className="bg-white rounded-xl sm:rounded-2xl p-6 sm:p-8 shadow-lg border border-slate-100 animate-hover-lift animate-fade-in-up">
              <div className="flex items-center space-x-3 sm:space-x-4 mb-4 sm:mb-6">
                <div className="w-10 h-10 sm:w-12 sm:h-12 bg-gradient-to-br from-purple-500 to-purple-600 rounded-full flex items-center justify-center">
                  <span className="text-white font-bold text-base sm:text-lg">M</span>
                </div>
                <div>
                  <h4 className="font-bold text-slate-900 text-sm sm:text-base">Marina Silva</h4>
                  <p className="text-xs sm:text-sm text-slate-600">Diretora de Marketing - TechCorp</p>
                </div>
              </div>
              <p className="text-slate-700 leading-relaxed mb-4 text-sm sm:text-base">
                "Aumentamos nossa captação de leads em 340% usando QR Codes dinâmicos? em eventos corporativos.
                O melhor é que todos os dados vão direto para nosso HubSpot automaticamente via integração nativa!"
              </p>
              <div className="flex items-center space-x-1">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="w-4 h-4 text-yellow-400 fill-yellow-400" />
                ))}
              </div>
            </div>

            <div className="bg-white rounded-xl sm:rounded-2xl p-6 sm:p-8 shadow-lg border border-slate-100 animate-hover-lift animate-fade-in-up animation-delay-200">
              <div className="flex items-center space-x-3 sm:space-x-4 mb-4 sm:mb-6">
                <div className="w-10 h-10 sm:w-12 sm:h-12 bg-gradient-to-br from-blue-500 to-blue-600 rounded-full flex items-center justify-center">
                  <span className="text-white font-bold text-base sm:text-lg">R</span>
                </div>
                <div>
                  <h4 className="font-bold text-slate-900 text-sm sm:text-base">Roberto Santos</h4>
                  <p className="text-xs sm:text-sm text-slate-600">CEO - Imobiliária Prime</p>
                </div>
              </div>
              <p className="text-slate-700 leading-relaxed mb-4 text-sm sm:text-base">
                "Colocamos QR Codes nas placas dos imóveis e agora sabemos exatamente quantas pessoas visitaram
                cada propriedade, de qual bairro vieram e a que horas. Vendas aumentaram 180% em 3 meses!"
              </p>
              <div className="flex items-center space-x-1">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="w-4 h-4 text-yellow-400 fill-yellow-400" />
                ))}
              </div>
            </div>

            <div className="bg-white rounded-xl sm:rounded-2xl p-6 sm:p-8 shadow-lg border border-slate-100 animate-hover-lift animate-fade-in-up animation-delay-400 md:col-span-2 lg:col-span-1">
              <div className="flex items-center space-x-3 sm:space-x-4 mb-4 sm:mb-6">
                <div className="w-10 h-10 sm:w-12 sm:h-12 bg-gradient-to-br from-green-500 to-green-600 rounded-full flex items-center justify-center">
                  <span className="text-white font-bold text-base sm:text-lg">C</span>
                </div>
                <div>
                  <h4 className="font-bold text-slate-900 text-sm sm:text-base">Carla Mendes</h4>
                  <p className="text-xs sm:text-sm text-slate-600">Gerente - Restaurante Sabor</p>
                </div>
              </div>
              <p className="text-slate-700 leading-relaxed mb-4 text-sm sm:text-base">
                "O cardápio digital via QR Code dinâmico não só reduziu custos de impressão em 60%, mas também
                nos deu dados valiosos sobre preferências dos clientes. Agora personalizamos ofertas com base nos dados!"
              </p>
              <div className="flex items-center space-x-1">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="w-4 h-4 text-yellow-400 fill-yellow-400" />
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ===== PRECOS ===== */}
      <section id="precos" className="py-12 sm:py-20 bg-white animate-on-scroll">
        <div className="container mx-auto px-4 sm:px-6">
          <div className="text-center mb-8 sm:mb-12">
            <Badge variant="secondary" className="bg-purple-100 text-purple-800 border-purple-200 mb-4">
              Planos e Preços
            </Badge>
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-slate-900 mb-4 px-4">
              Planos que crescem com sua empresa
            </h2>
            <p className="text-lg sm:text-xl text-slate-600 px-4">
              Escolha o plano ideal. Todos com teste grátis de 7 dias, sem cartão de crédito!
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8 max-w-6xl mx-auto">
            {/* Start */}
            <div className="bg-white rounded-xl sm:rounded-2xl p-6 sm:p-8 border-2 border-slate-200 hover:border-purple-300 transition-colors animate-hover-lift">
              <div className="text-center mb-6 sm:mb-8">
                <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl flex items-center justify-center mx-auto mb-4">
                  <Zap className="h-6 w-6 text-white" />
                </div>
                <h3 className="text-lg sm:text-xl font-bold text-slate-900 mb-2">Start</h3>
                <p className="text-sm text-slate-500 mb-4">Perfeito para começar com QR Codes dinâmicos</p>
                <div className="mb-2">
                  <span className="text-3xl sm:text-4xl font-bold text-slate-900">R$ 29</span>
                  <span className="text-slate-600">/mês</span>
                </div>
                <p className="text-sm text-slate-500">ou R$ 290/ano (economia de 17%)</p>
              </div>
              <ul className="space-y-3 mb-6 sm:mb-8">
                {[
                  "Até 50 QR Codes ativos",
                  "10 campanhas ativas",
                  "3 tipos de QR Code (URL, WiFi, WhatsApp)",
                  "Personalização básica",
                  "Analytics básico com gráficos",
                  "Relatórios mensais",
                  "Suporte por email",
                ].map((item, i) => (
                  <li key={i} className="flex items-center space-x-3">
                    <CheckCircle className="h-4 w-4 text-green-600 flex-shrink-0" />
                    <span className="text-slate-700 text-sm">{item}</span>
                  </li>
                ))}
              </ul>
              <Link href="/cadastro">
                <Button className="w-full bg-purple-600 hover:bg-purple-700 text-white text-sm">
                  Começar teste grátis
                </Button>
              </Link>
            </div>

            {/* Avançado */}
            <div className="bg-gradient-to-br from-purple-600 to-violet-600 rounded-xl sm:rounded-2xl p-6 sm:p-8 text-white relative animate-hover-lift scale-105">
              <div className="absolute -top-3 sm:-top-4 left-1/2 transform -translate-x-1/2">
                <Badge className="bg-yellow-400 text-yellow-900 border-yellow-500 text-xs font-bold">Mais Popular</Badge>
              </div>
              <div className="text-center mb-6 sm:mb-8">
                <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center mx-auto mb-4">
                  <Star className="h-6 w-6 text-white" />
                </div>
                <h3 className="text-lg sm:text-xl font-bold mb-2">Avançado</h3>
                <p className="text-sm text-purple-100 mb-4">Para profissionais que querem escalar</p>
                <div className="mb-2">
                  <span className="text-3xl sm:text-4xl font-bold">R$ 79</span>
                  <span className="text-purple-100">/mês</span>
                </div>
                <p className="text-sm text-purple-100">ou R$ 790/ano (economia de 17%)</p>
              </div>
              <ul className="space-y-3 mb-6 sm:mb-8">
                {[
                  "Até 500 QR Codes",
                  "Campanhas ilimitadas",
                  "8 tipos de QR Code + 20 templates",
                  "Analytics avançado + Google Analytics",
                  "Pastas e gestão de equipe (3 cargos)",
                  "Automações de marketing",
                  "Integração WhatsApp e CRM",
                  "Relatórios em tempo real",
                  "Acesso à API",
                  "Suporte prioritário",
                ].map((item, i) => (
                  <li key={i} className="flex items-center space-x-3">
                    <CheckCircle className="h-4 w-4 text-green-300 flex-shrink-0" />
                    <span className="text-sm">{item}</span>
                  </li>
                ))}
              </ul>
              <Link href="/cadastro">
                <Button className="w-full bg-white text-purple-600 hover:bg-purple-50 text-sm font-bold">
                  Começar teste grátis
                </Button>
              </Link>
            </div>

            {/* Master Hub */}
            <div className="bg-white rounded-xl sm:rounded-2xl p-6 sm:p-8 border-2 border-slate-200 hover:border-purple-300 transition-colors animate-hover-lift">
              <div className="text-center mb-6 sm:mb-8">
                <div className="w-12 h-12 bg-gradient-to-br from-amber-500 to-amber-600 rounded-xl flex items-center justify-center mx-auto mb-4">
                  <Crown className="h-6 w-6 text-white" />
                </div>
                <h3 className="text-lg sm:text-xl font-bold text-slate-900 mb-2">Master Hub</h3>
                <p className="text-sm text-slate-500 mb-4">Solução completa para empresas</p>
                <div className="mb-2">
                  <span className="text-3xl sm:text-4xl font-bold text-slate-900">R$ 199</span>
                  <span className="text-slate-600">/mês</span>
                </div>
                <p className="text-sm text-slate-500">ou R$ 1.990/ano (economia de 17%)</p>
              </div>
              <ul className="space-y-3 mb-6 sm:mb-8">
                {[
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
                ].map((item, i) => (
                  <li key={i} className="flex items-center space-x-3">
                    <CheckCircle className="h-4 w-4 text-green-600 flex-shrink-0" />
                    <span className="text-slate-700 text-sm">{item}</span>
                  </li>
                ))}
              </ul>
              <Link href="/cadastro">
                <Button className="w-full bg-purple-600 hover:bg-purple-700 text-white text-sm">
                  Começar teste grátis
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ===== FAQ EXPANDIDO ===== */}
      <section className="py-12 sm:py-20 bg-slate-50 animate-on-scroll">
        <div className="container mx-auto px-4">
          <div className="text-center mb-10 sm:mb-12">
            <Badge variant="secondary" className="bg-purple-100 text-purple-800 border-purple-200 mb-4">
              Perguntas Frequentes
            </Badge>
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-slate-900 mb-4">
              Tudo que você precisa saber sobre o QR Flow
            </h2>
            <p className="text-lg text-slate-600">
              Tire suas dúvidas sobre QR Codes dinâmicos, integrações, planos e funcionalidades
            </p>
          </div>

          <div className="max-w-3xl mx-auto space-y-4">
            {[
              {
                question: "O que é um QR Code dinâmico e qual a diferença para um QR Code estático?",
                answer:
                  "Um QR Code dinâmico permite que você altere o destino (URL) a qualquer momento sem precisar reimprimir o material. Além disso, ele rastreia cada scan com dados como localização, dispositivo e horário. Já um QR Code estático tem a URL fixa e não oferece nenhum tipo de rastreamento ou analytics.",
              },
              {
                question: "Como funciona o teste grátis de 7 dias?",
                answer:
                  "Você cria sua conta gratuitamente e tem acesso completo a todas as funcionalidades por 7 dias. Pode criar até 5 QR Codes, 5 campanhas, usar analytics, formulários e integrações. Não é necessário cartão de crédito e você pode cancelar a qualquer momento sem custos.",
              },
              {
                question: "Quais CRMs e ferramentas posso integrar com o QR Flow?",
                answer:
                  "Conectamos com Salesforce, HubSpot, Zoho CRM, RD Station, Mailchimp, ActiveCampaign, Zapier, Make (Integromat), n8n e Google Sheets via API REST e webhooks. Oferecemos documentação completa e exemplos em cURL, JavaScript, Python e PHP para integrar com qualquer ferramenta.",
              },
              {
                question: "Quantos QR Codes posso criar?",
                answer:
                  "No plano Start você pode ter até 50 QR Codes ativos. No plano Avançado, até 500 QR Codes. No Master Hub, QR Codes ilimitados. No teste grátis de 7 dias, o limite é de 5 QR Codes para que você teste todas as funcionalidades.",
              },
              {
                question: "Os dados dos leads ficam seguros? O QR Flow é compatível com a LGPD?",
                answer:
                  "Sim! O QR Flow é 100% compatível com a LGPD (Lei Geral de Proteção de Dados). Todos os dados são criptografados em trânsito e em repouso, armazenados em servidores seguros com backups automáticos. Você tem controle total sobre os dados coletados e pode exportar ou excluir quando necessário.",
              },
              {
                question: "Posso personalizar completamente a aparência dos QR Codes?",
                answer:
                  "Sim! Você pode personalizar cores (infinitas opções), adicionar o logotipo da sua empresa, escolher entre 20 templates profissionais por setor, diferentes estilos de módulo (quadrado, redondo, dots), gradientes, ajustar bordas e exportar em alta resolução nos formatos PNG, SVG, PDF e JPG. São 8 tipos de QR Code: URL, vCard, WiFi, WhatsApp, Email, SMS, Pix e Localização.",
              },
              {
                question: "Como funciona a captura de leads via QR Code?",
                answer:
                  "Quando alguém escaneia seu QR Code, você pode direcioná-lo para um formulário de captura personalizado. Os dados preenchidos (nome, email, telefone, etc.) são automaticamente salvos no CRM do QR Flow e podem ser enviados para seu Salesforce, HubSpot ou outra ferramenta via integração nativa ou API.",
              },
              {
                question: "Posso usar o QR Flow para criar cardápios digitais?",
                answer:
                  "Sim! O QR Flow é perfeito para cardápios digitais. Crie um QR Code dinâmico que aponta para seu cardápio online. Quando mudar o cardápio, basta atualizar o destino do QR Code — sem reimprimir as mesas. Você ainda acompanha quantas pessoas acessaram e de quais mesas.",
              },
              {
                question: "O que acontece quando meu período de teste termina?",
                answer:
                  "Ao final dos 7 dias de teste, você pode escolher um plano pago para continuar usando o QR Flow. Seus dados, QR Codes e configurações são preservados. Se decidir não continuar, sua conta ficará inativa, mas seus dados serão mantidos por 30 dias caso deseje reativar.",
              },
              {
                question: "O QR Flow funciona com MercadoPago?",
                answer:
                  "Sim! O pagamento dos planos é feito via MercadoPago, o que garante segurança e praticidade para empresas brasileiras. Você pode pagar com cartão de crédito, boleto, Pix e outros métodos disponíveis no MercadoPago.",
              },
              {
                question: "Como funciona o disparo de WhatsApp em massa?",
                answer:
                  "Você importa sua lista de contatos via CSV, cria ou seleciona um template de mensagem com variáveis personalizadas ({{nome}}, {{empresa}}, etc.), inclui imagens ou documentos se quiser, e inicia o disparo. O sistema envia as mensagens automaticamente e mostra o progresso em tempo real. A taxa de abertura do WhatsApp é de 94%, muito superior ao e-mail.",
              },
              {
                question: "Como funciona o módulo de E-mail Marketing?",
                answer:
                  "O QR Flow possui um editor visual de e-mails estilo Canva com 8 tipos de blocos (header, hero, texto, imagem, botão, divisor, footer e espaço em branco) e 5 templates prontos. Você monta a campanha, define os destinatários (leads do sistema ou CSV), personaliza com variáveis como {{nome}} e {{email}}, e envia em poucos cliques. O painel mostra métricas de abertura, cliques e bounces.",
              },
              {
                question: "O que são as Automações de Marketing do QR Flow?",
                answer:
                  "As automações permitem criar fluxos automáticos baseados em gatilhos. Por exemplo: quando um lead escaneia um QR Code específico, o sistema pode automaticamente enviar uma mensagem de WhatsApp, um e-mail de boas-vindas e criar o contato no seu CRM — tudo sem intervenção manual. Você configura os gatilhos e ações, e o QR Flow executa e registra tudo no log.",
              },
              {
                question: "O que são os Domínios Personalizados (white-label)?",
                answer:
                  "No plano Master Hub, você pode usar seu próprio domínio nos links dos QR Codes. Em vez de 'qrflow.com.br/seu-qr', seus clientes verão 'links.suaempresa.com.br/seu-qr'. A configuração é feita via CNAME e TXT com verificação automática. Perfeito para agências de marketing que gerenciam múltiplos clientes.",
              },
            ].map((faq, index) => (
              <div
                key={index}
                className="bg-white rounded-lg border border-slate-200 animate-fade-in-up"
                style={{ animationDelay: `${index * 50}ms` }}
              >
                <button
                  onClick={() => toggleFaq(index)}
                  className="w-full px-6 py-4 text-left flex items-center justify-between hover:bg-slate-50 transition-colors"
                >
                  <span className="font-medium text-slate-900 pr-4">{faq.question}</span>
                  <ChevronDown
                    className={`h-5 w-5 text-slate-500 transition-transform flex-shrink-0 ${openFaq === index ? "rotate-180" : ""}`}
                  />
                </button>
                {openFaq === index && (
                  <div className="px-6 pb-4">
                    <p className="text-slate-600 leading-relaxed">{faq.answer}</p>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ===== CTA FINAL ===== */}
      <section className="py-16 sm:py-20 bg-gradient-to-br from-purple-600 to-violet-600 animate-on-scroll">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto text-center text-white">
            <h2 className="text-3xl lg:text-4xl font-bold mb-4 animate-fade-in-up">
              Tudo o que você precisa para crescer — em uma só plataforma
            </h2>
            <p className="text-xl text-purple-100 mb-8 animate-fade-in-up animation-delay-200">
              QR Codes dinâmicos, WhatsApp em massa, e-mail marketing, CRM e automações. Junte-se a centenas
              de empresas brasileiras que já vendem mais com o QR Flow. Comece grátis agora!
            </p>

            {trialSuccess ? (
              <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-10 max-w-2xl mx-auto animate-fade-in-up animation-delay-400 flex flex-col items-center gap-4">
                <div className="w-16 h-16 rounded-full bg-white/20 flex items-center justify-center">
                  <CheckCircle className="h-10 w-10 text-white" />
                </div>
                <h3 className="text-2xl font-bold text-white">Conta criada com sucesso!</h3>
                <p className="text-purple-100 text-center">
                  Sua conta foi criada. Em instantes você será redirecionado para o painel.
                </p>
                <div className="w-8 h-8 border-4 border-white/30 border-t-white rounded-full animate-spin" />
              </div>
            ) : (
              <form
                onSubmit={handleStartTrial}
                className="bg-white/10 backdrop-blur-sm rounded-2xl p-8 max-w-2xl mx-auto animate-fade-in-up animation-delay-400"
              >
                {trialError && (
                  <div className="mb-4 p-3 bg-red-500/20 border border-red-400/50 rounded-lg text-white text-sm">
                    {trialError}
                  </div>
                )}

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                  <input
                    type="text"
                    name="name"
                    value={trialForm.name}
                    onChange={handleTrialInputChange}
                    placeholder="Seu nome completo"
                    className="px-4 py-3 rounded-lg bg-white/20 border border-white/30 text-white placeholder-white/70 focus:outline-none focus:ring-2 focus:ring-white/50"
                    required
                  />
                  <input
                    type="email"
                    name="email"
                    value={trialForm.email}
                    onChange={handleTrialInputChange}
                    placeholder="Seu melhor email"
                    className="px-4 py-3 rounded-lg bg-white/20 border border-white/30 text-white placeholder-white/70 focus:outline-none focus:ring-2 focus:ring-white/50"
                    required
                  />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                  <input
                    type="tel"
                    name="phone"
                    value={trialForm.phone}
                    onChange={handleTrialInputChange}
                    placeholder="WhatsApp"
                    className="px-4 py-3 rounded-lg bg-white/20 border border-white/30 text-white placeholder-white/70 focus:outline-none focus:ring-2 focus:ring-white/50"
                    required
                  />
                  <input
                    type="text"
                    name="company"
                    value={trialForm.company}
                    onChange={handleTrialInputChange}
                    placeholder="Nome da empresa"
                    className="px-4 py-3 rounded-lg bg-white/20 border border-white/30 text-white placeholder-white/70 focus:outline-none focus:ring-2 focus:ring-white/50"
                    required
                  />
                </div>
                <Button
                  type="submit"
                  size="lg"
                  disabled={trialLoading}
                  className="w-full bg-white text-purple-600 hover:bg-purple-50 font-bold disabled:opacity-50"
                >
                  {trialLoading ? "Criando sua conta..." : "Começar meu teste grátis de 7 dias"}
                  {!trialLoading && <ArrowRight className="ml-2 h-5 w-5" />}
                </Button>
                <p className="text-sm text-purple-100 mt-4">
                  Sem cartão de crédito | Sem compromisso | Suporte 100% em português
                </p>
              </form>
            )}
          </div>
        </div>
      </section>

      <Footer />
      <ContactSpecialistModal isOpen={isContactModalOpen} onClose={() => setIsContactModalOpen(false)} />

      {/* Chat Button */}
      <button
        onClick={() => setIsChatOpen(!isChatOpen)}
        className="fixed bottom-4 sm:bottom-6 right-4 sm:right-6 w-12 h-12 sm:w-14 sm:h-14 bg-gradient-to-r from-purple-600 to-violet-600 text-white rounded-full shadow-lg hover:shadow-xl transition-all duration-300 flex items-center justify-center z-50 animate-hover-lift text-lg sm:text-xl"
      >
        {isChatOpen ? "X" : "💬"}
      </button>
      {isChatOpen && (
        <div className="fixed bottom-20 sm:bottom-24 right-4 sm:right-6 w-[calc(100vw-2rem)] sm:w-96 max-w-sm sm:max-w-none h-[70vh] sm:h-[500px] bg-white rounded-xl sm:rounded-2xl shadow-2xl border border-slate-200 z-50 flex flex-col animate-scale-in">
          <div className="bg-gradient-to-r from-purple-600 to-violet-600 text-white p-3 sm:p-4 rounded-t-xl sm:rounded-t-2xl flex items-center justify-between">
            <div className="flex items-center space-x-2 sm:space-x-3">
              <div className="w-7 h-7 sm:w-8 sm:h-8 bg-white/20 rounded-full flex items-center justify-center">
                <span className="text-xs sm:text-sm font-bold">V</span>
              </div>
              <div>
                <h4 className="font-bold text-sm sm:text-base">Valeris</h4>
                <p className="text-xs text-purple-100">Assistente de QR Codes</p>
              </div>
            </div>
            <button onClick={() => setIsChatOpen(false)} className="text-white/80 hover:text-white transition-colors text-lg">
              X
            </button>
          </div>

          <div className="flex-1 p-3 sm:p-4 overflow-y-auto space-y-3 sm:space-y-4">
            {messages.map((message) => (
              <div key={message.id} className={`flex ${message.sender === "user" ? "justify-end" : "justify-start"}`}>
                <div
                  className={`max-w-[85%] sm:max-w-[80%] p-2 sm:p-3 rounded-xl sm:rounded-2xl ${
                    message.sender === "user" ? "bg-purple-600 text-white" : "bg-slate-100 text-slate-900"
                  }`}
                >
                  <p className="text-xs sm:text-sm whitespace-pre-line">{message.text}</p>
                  <p className="text-xs opacity-70 mt-1">{message.timestamp}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="p-3 sm:p-4 border-t border-slate-200">
            <div className="flex space-x-2">
              <input
                type="text"
                value={inputMessage}
                onChange={(e) => setInputMessage(e.target.value)}
                onKeyPress={(e) => e.key === "Enter" && handleSendMessage()}
                placeholder="Digite sua pergunta..."
                className="flex-1 px-2 sm:px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 text-xs sm:text-sm"
              />
              <Button
                onClick={handleSendMessage}
                size="sm"
                className="bg-purple-600 hover:bg-purple-700 text-white text-xs sm:text-sm px-3 sm:px-4"
              >
                Enviar
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
