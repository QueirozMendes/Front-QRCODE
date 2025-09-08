"use client"

import { Button } from "@/components/ui/button"
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import {
  QrCode,
  BarChart3,
  Palette,
  Users,
  ArrowRight,
  CheckCircle,
  Link2,
  ChevronDown,
  Play,
  TrendingUp,
  Smartphone,
  Globe,
  MessageCircle,
  Bot,
  Menu,
  Zap,
  Target,
  Building,
  Calendar,
  Utensils,
  ShoppingBag,
  X,
} from "lucide-react"
import { useState } from "react"

export default function HomePage() {
  const [openFaq, setOpenFaq] = useState<number | null>(null)
  const [isChatOpen, setIsChatOpen] = useState(false)
  const [messages, setMessages] = useState([
    {
      id: 1,
      sender: "valéris",
      text: "Olá! Sou a Valéris, sua assistente de IA para QR Codes. Como posso ajudá-lo hoje?",
      time: new Date().toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" }),
    },
  ])
  const [inputMessage, setInputMessage] = useState("")

  const getValérisResponse = (userMessage: string): string => {
    const message = userMessage.toLowerCase()

    // Pagamento e preços - resposta mais específica
    if (
      message.includes("quanto custa") ||
      message.includes("preço") ||
      message.includes("valor") ||
      message.includes("custo") ||
      message.includes("plano")
    ) {
      return "Nossos planos são:\n\n💰 **Starter** - R$ 49,99/mês\n• 10 QR Codes dinâmicos\n• 5.000 scans/mês\n• Analytics básicos\n\n🚀 **Profissional** - R$ 119,99/mês (Mais Popular)\n• 100 QR Codes dinâmicos\n• 50.000 scans/mês\n• CRM integrado\n• Analytics avançados\n\n🏢 **Enterprise** - R$ 249,99/mês\n• QR Codes ilimitados\n• Scans ilimitados\n• API completa\n• Suporte dedicado\n\nTodos têm 14 dias grátis! Qual plano te interessa mais?"
    }

    // Como funciona - resposta mais detalhada
    if (message.includes("como funciona") || message.includes("funciona") || message.includes("usar")) {
      return "É super simples usar o QR Hub! 🎯\n\n1️⃣ **Crie** seu QR Code personalizado\n2️⃣ **Configure** cores, logo e destino\n3️⃣ **Compartilhe** em materiais impressos ou digitais\n4️⃣ **Acompanhe** scans e leads em tempo real\n5️⃣ **Edite** o destino quando quiser sem reimprimir\n\nO melhor: capturamos dados de quem escaneia automaticamente! Quer ver uma demonstração?"
    }

    // QR Codes dinâmicos - mais específico
    if (message.includes("qr") || message.includes("código") || message.includes("dinâmico")) {
      return "QR Codes dinâmicos são o futuro! 🔄\n\n✅ **Edite o destino** sem reimprimir\n✅ **Rastreie cada scan** em tempo real\n✅ **Capture dados** dos usuários\n✅ **Personalize** cores e design\n✅ **Integre** com seu CRM\n✅ **Crie campanhas** inteligentes\n\nDiferente dos QR estáticos, você tem controle total! Perfeito para marketing, eventos, cardápios, vendas... Que tipo de campanha você quer criar?"
    }

    // CRM e leads - mais vendedor
    if (message.includes("crm") || message.includes("lead") || message.includes("cliente")) {
      return "Nosso CRM é um diferencial incrível! 📊\n\n🎯 **Captura automática** de leads\n📱 **Dados completos**: nome, email, telefone, localização\n⭐ **Scoring inteligente** para qualificar leads\n🔄 **Integração** com seu CRM atual\n📈 **Pipeline** de vendas organizado\n\nImaginei: alguém escaneia seu QR Code e já vira lead qualificado na sua base! Sua equipe de vendas vai amar. Quer saber como configurar?"
    }

    // Teste grátis - mais persuasivo
    if (message.includes("teste") || message.includes("grátis") || message.includes("gratuito")) {
      return "Perfeito! Nosso teste é completamente GRÁTIS! 🎉\n\n✅ **14 dias completos** de acesso\n✅ **Todas as funcionalidades** liberadas\n✅ **Sem cartão de crédito** necessário\n✅ **Suporte completo** incluído\n✅ **Sem compromisso** - cancele quando quiser\n\nEm 5 minutos você já está criando seus primeiros QR Codes! Posso te ajudar a começar agora mesmo. Qual seu email para eu enviar o acesso?"
    }

    // Empresa e confiança
    if (message.includes("empresa") || message.includes("confiança") || message.includes("seguro")) {
      return "Somos uma empresa 100% brasileira! 🇧🇷\n\n🏢 **Especialistas** em QR Codes dinâmicos\n🛡️ **Dados seguros** - LGPD compliant\n🎯 **Foco em resultados** para empresas\n📞 **Suporte em português** sempre disponível\n⚡ **Uptime 99.9%** garantido\n\nJá ajudamos centenas de empresas a aumentar suas vendas com QR Codes inteligentes. Sua empresa também pode ter esses resultados!"
    }

    // Saudações mais calorosas
    if (
      message.includes("oi") ||
      message.includes("olá") ||
      message.includes("bom dia") ||
      message.includes("boa tarde") ||
      message.includes("boa noite")
    ) {
      return "Oi! Que alegria falar com você! 😊\n\nSou a Valéris, assistente de IA do QR Hub. Estou aqui para te ajudar a descobrir como nossos QR Codes dinâmicos podem revolucionar suas campanhas e aumentar suas vendas!\n\nO que você gostaria de saber? Posso explicar sobre:\n• Como funciona o sistema\n• Preços e planos\n• Funcionalidades\n• Como começar seu teste grátis"
    }

    // Resposta padrão mais engajadora
    return "Ótima pergunta! 🤔\n\nPosso te ajudar com tudo sobre o QR Hub:\n\n💰 **Preços** e planos\n⚙️ **Como funciona** o sistema\n🎯 **Funcionalidades** e recursos\n📊 **CRM** e captura de leads\n🎨 **Personalização** de QR Codes\n🚀 **Teste grátis** de 14 dias\n\nO que especificamente te interessa mais? Estou aqui para te ajudar a encontrar a melhor solução para sua empresa!"
  }

  const handleSendMessage = () => {
    if (!inputMessage.trim()) return

    const newMessage = {
      id: messages.length + 1,
      sender: "user",
      text: inputMessage,
      time: new Date().toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "digit" }),
    }

    setMessages([...messages, newMessage])
    const userInput = inputMessage
    setInputMessage("")

    setTimeout(() => {
      const valérisResponse = {
        id: messages.length + 2,
        sender: "valéris",
        text: getValérisResponse(userInput),
        time: new Date().toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" }),
      }

      setMessages((prev) => [...prev, valérisResponse])
    }, 1000)
  }

  const toggleFaq = (index: number) => {
    setOpenFaq(openFaq === index ? null : index)
  }

  const [marketingSpend, setMarketingSpend] = useState(10000)
  const [campaignsPerMonth, setCampaignsPerMonth] = useState(5)
  const [currentConversionRate, setCurrentConversionRate] = useState(2.5)
  const [averageTicket, setAverageTicket] = useState(500)
  const [leadsPerMonth, setLeadsPerMonth] = useState(200)

  const currentConversions = (leadsPerMonth * currentConversionRate) / 100
  const currentRevenue = currentConversions * averageTicket

  const projectedConversionRate = currentConversionRate + 1.5 // Aumento de 1.5% com QR Hub
  const projectedConversions = (leadsPerMonth * projectedConversionRate) / 100
  const projectedRevenue = projectedConversions * averageTicket

  const revenueIncrease = projectedRevenue - 119.99
  const roi = ((revenueIncrease - 119.99) / 119.99) * 100

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-slate-200 bg-white backdrop_blur supports-[backdrop-filter]:bg-white/95 sticky top-0 z-50 shadow-sm">
        <div className="container mx-auto px-6 h-16 flex items-center justify-between">
          {/* Logo */}
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-gradient-to-br from-amber-500 to-yellow-500 rounded-lg flex items-center justify-center">
              <QrCode className="h-6 w-6 text-white" />
            </div>
            <span className="text-xl font-bold text-slate-900">QR Hub</span>
          </div>

          {/* Navigation Menu */}
          <nav className="hidden lg:flex items-center space-x-8">
            <div className="relative group">
              <button className="flex items-center space-x-1 text-slate-700 hover:text-amber-600 transition-colors font-medium py-2">
                <span>Produtos</span>
                <ChevronDown className="h-4 w-4" />
              </button>
            </div>
            <div className="relative group">
              <button className="flex items-center space-x-1 text-slate-700 hover:text-amber-600 transition-colors font-medium py-2">
                <span>Recursos</span>
                <ChevronDown className="h-4 w-4" />
              </button>
            </div>
            <a href="#precos" className="text-slate-700 hover:text-amber-600 transition-colors font-medium py-2">
              Preços
            </a>
            <a href="#suporte" className="text-slate-700 hover:text-amber-600 transition-colors font-medium py-2">
              Suporte
            </a>
          </nav>

          {/* Action Buttons */}
          <div className="flex items-center space-x-3">
            <div className="relative group hidden md:block">
              <button className="flex items-center space-x-1 text-slate-700 hover:text-amber-600 transition-colors font-medium py-2 px-3 rounded-lg hover:bg-slate-50">
                <span>Login</span>
              </button>
            </div>
            <Button
              variant="outline"
              size="sm"
              className="border-amber-200 text-amber-600 hover:bg-amber-50 hover:border-amber-300 hover:text-black font-medium hidden sm:inline-flex bg-transparent"
            >
              Teste grátis
            </Button>
            <Button
              size="sm"
              className="bg-gradient-to-r from-amber-500 to-yellow-500 hover:from-amber-600 hover:to-yellow-600 text-white font-medium shadow-sm"
            >
              Fale com especialista
            </Button>
          </div>

          {/* Mobile Menu Button */}
          <button className="lg:hidden p-2 text-slate-600 hover:text-slate-900">
            <Menu className="h-6 w-6" />
          </button>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-amber-50 via-white to-yellow-50 py-8 lg:py-16">
        <div className="container mx-auto px-4 relative">
          <div className="text-center max-w-4xl mx-auto space-y-8">
            <Badge
              variant="secondary"
              className="bg-amber-100 text-amber-800 border-amber-200 font-medium animate-fade-in"
            >
              <TrendingUp className="w-3 h-3 mr-1" />
              Mais conversões. Menos retrabalho.
            </Badge>
            <h1 className="text-4xl lg:text-6xl font-bold text-balance leading-tight text-slate-900 animate-fade-in-up">
              Mais leads captando.
              <br />
              Menos tempo criando QR Codes.
            </h1>
            <p className="text-xl text-slate-600 text-pretty max-w-3xl mx-auto animate-fade-in-up animation-delay-200">
              Com o QR Hub, sua empresa gera mais leads de campanhas offline com QR Codes dinâmicos que se conectam ao
              seu CRM automaticamente.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center animate-fade-in-up animation-delay-400">
              <Button
                size="lg"
                className="text-lg px-8 bg-gradient-to-r from-amber-500 to-yellow-500 hover:from-amber-600 hover:to-yellow-600 text-white font-medium transform hover:scale-105 transition-all duration-300 shadow-lg hover:shadow-xl"
              >
                Teste grátis por 14 dias
                <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
              <Button
                variant="outline"
                size="lg"
                className="text-lg px-6 border-slate-300 text-slate-700 hover:bg-slate-50 hover:text-slate-900 font-medium bg-transparent transform hover:scale-105 transition-all duration-300"
              >
                <Play className="mr-2 h-4 w-4" />
                Ver demonstração
              </Button>
            </div>
            <div className="flex items-center justify-center space-x-6 text-sm text-slate-600 animate-fade-in-up animation-delay-600">
              <div className="flex items-center space-x-2">
                <CheckCircle className="h-4 w-4 text-green-600" />
                <span>Teste grátis por 14 dias</span>
              </div>
              <div className="flex items-center space-x-2">
                <CheckCircle className="h-4 w-4 text-green-600" />
                <span>Sem compromisso</span>
              </div>
              <div className="flex items-center space-x-2">
                <CheckCircle className="h-4 w-4 text-green-600" />
                <span>Suporte em português</span>
              </div>
            </div>
          </div>

          {/* Hero Visual - Simplified with system colors */}
          <div className="mt-16 relative max-w-6xl mx-auto">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {/* Analytics Card */}
              <div className="bg-white rounded-3xl p-8 shadow-xl border border-slate-100 hover:shadow-2xl transition-all duration-700 transform hover:-translate-y-3 group animate-fade-in-up">
                <div className="flex items-start justify-between mb-6">
                  <div className="w-14 h-14 bg-amber-100 rounded-2xl flex items-center justify-center group-hover:scale-110 transition-transform duration-500">
                    <BarChart3 className="h-7 w-7 text-amber-600" />
                  </div>
                  <Badge variant="secondary" className="bg-amber-100 text-amber-700 border-amber-200">
                    Em tempo real
                  </Badge>
                </div>
                <div className="space-y-4">
                  <h3 className="text-xl font-bold text-slate-900">Analytics Avançados</h3>
                  <p className="text-slate-600 leading-relaxed">
                    Rastreie cada scan em tempo real com dashboards inteligentes e métricas de conversão.
                  </p>
                  <div className="bg-amber-50 border border-amber-100 rounded-xl p-3">
                    <div className="text-2xl font-bold text-amber-600">5.406</div>
                    <div className="text-xs text-amber-500">visualizações este mês</div>
                  </div>
                </div>
              </div>

              {/* QR Codes Card */}
              <div className="bg-gradient-to-br from-amber-500 via-amber-600 to-yellow-600 rounded-3xl p-8 text-white shadow-xl hover:shadow-2xl hover:shadow-amber-500/25 transition-all duration-700 transform hover:-translate-y-3 group animate-fade-in-up animation-delay-200">
                <div className="flex items-start justify-between mb-6">
                  <div className="w-14 h-14 bg-white/20 backdrop-blur-sm rounded-2xl flex items-center justify-center group-hover:scale-110 group-hover:rotate-12 transition-all duration-500">
                    <QrCode className="h-7 w-7 text-white" />
                  </div>
                  <div className="w-3 h-3 bg-white/60 rounded-full animate-pulse"></div>
                </div>
                <div className="space-y-4">
                  <h3 className="text-xl font-bold text-white">QR Codes Dinâmicos</h3>
                  <p className="text-white/90 leading-relaxed">
                    Edite destinos sem reimprimir. Personalize cores, logos e call-to-actions para cada campanha.
                  </p>
                  <div className="flex items-center space-x-2 pt-2">
                    <div className="w-8 h-8 bg-white/30 rounded-lg"></div>
                    <div className="w-8 h-8 bg-white/50 rounded-lg"></div>
                    <div className="w-8 h-8 bg-white/40 rounded-lg"></div>
                    <div className="w-8 h-8 bg-white/60 rounded-lg"></div>
                    <span className="text-xs text-white/70">∞ cores</span>
                  </div>
                </div>
              </div>

              {/* CRM Card */}
              <div className="bg-white rounded-3xl p-8 shadow-xl border border-slate-100 hover:shadow-2xl transition-all duration-700 transform hover:-translate-y-3 group animate-fade-in-up animation-delay-400">
                <div className="flex items-start justify-between mb-6">
                  <div className="w-14 h-14 bg-amber-100 rounded-2xl flex items-center justify-center group-hover:scale-110 transition-transform duration-500">
                    <Users className="h-7 w-7 text-amber-600" />
                  </div>
                  <Badge className="bg-amber-500 text-white">+340%</Badge>
                </div>
                <div className="space-y-4">
                  <h3 className="text-xl font-bold text-slate-900">CRM Integrado</h3>
                  <p className="text-slate-600 leading-relaxed">
                    Capture leads automaticamente e qualifique com scoring inteligente direto no seu pipeline.
                  </p>
                  <div className="bg-amber-50 border border-amber-100 rounded-xl p-3">
                    <div className="text-2xl font-bold">1.847</div>
                    <div className="text-xs text-amber-500">leads este mês</div>
                  </div>
                </div>
              </div>

              {/* Personalization Card */}
              <div className="bg-white rounded-3xl p-8 shadow-xl border border-slate-100 hover:shadow-2xl transition-all duration-700 transform hover:-translate-y-3 group animate-fade-in-up animation-delay-600">
                <div className="flex items-start justify-between mb-6">
                  <div className="w-14 h-14 bg-amber-100 rounded-2xl flex items-center justify-center group-hover:scale-110 group-hover:rotate-12 transition-all duration-500">
                    <Palette className="h-7 w-7 text-amber-600" />
                  </div>
                  <div className="flex space-x-1">
                    <div className="w-3 h-3 bg-amber-400 rounded-full"></div>
                    <div className="w-3 h-3 bg-amber-500 rounded-full"></div>
                    <div className="w-3 h-3 bg-amber-600 rounded-full"></div>
                  </div>
                </div>
                <div className="space-y-4">
                  <h3 className="text-xl font-bold text-slate-900">Personalização Total</h3>
                  <p className="text-slate-600 leading-relaxed">
                    Cores infinitamente personalizáveis, logos e call-to-actions únicos. Rosa, verde, azul - qualquer
                    cor que sua marca precisar.
                  </p>
                  <div className="flex items-center space-x-2 pt-2">
                    <div className="w-6 h-6 bg-slate-200 rounded-lg"></div>
                    <div className="w-6 h-6 bg-amber-400 rounded-lg"></div>
                    <div className="w-6 h-6 bg-amber-500 rounded-lg"></div>
                    <div className="w-6 h-6 bg-amber-600 rounded-lg"></div>
                    <span className="text-xs text-slate-500">∞ cores</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Floating elements for visual interest */}
            <div className="absolute -top-4 -left-4 w-20 h-20 bg-purple-200 rounded-full blur-xl opacity-60 animate-float"></div>
            <div className="absolute -bottom-4 -right-4 w-32 h-32 bg-purple-200 rounded-full blur-xl opacity-40 animate-float animation-delay-1000"></div>
          </div>
        </div>
      </section>

      {/* Products Section */}
      <section id="produtos" className="py-20 bg-white">
        <div className="container mx-auto px-4">
          <div className="text-center space-y-4 mb-16">
            <h2 className="text-3xl lg:text-4xl font-bold text-balance text-slate-900">
              Conheça os produtos do QR Hub
            </h2>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            <Card className="bg-gradient-to-br from-slate-900 to-slate-800 text-white border-0 hover:shadow-2xl transition-all duration-500 transform hover:scale-105 hover:-translate-y-1 group">
              <CardHeader>
                <div className="w-12 h-12 bg-white/10 rounded-lg flex items-center justify-center mb-4 group-hover:bg-white/20 transition-all duration-300">
                  <QrCode className="h-6 w-6" />
                </div>
                <CardTitle className="text-white">QR Hub Generator</CardTitle>
                <CardDescription className="text-white/80">
                  Crie QR Codes dinâmicos profissionais com analytics completos e personalização total da marca.
                </CardDescription>
              </CardHeader>
            </Card>

            <Card className="bg-gradient-to-br from-amber-500 to-yellow-500 text-white border-0 hover:shadow-2xl transition-all duration-500 transform hover:scale-105 hover:-translate-y-1 group">
              <CardHeader>
                <div className="w-12 h-12 bg-white/10 rounded-lg flex items-center justify-center mb-4 group-hover:bg-white/20 transition-all duration-300">
                  <BarChart3 className="h-6 w-6" />
                </div>
                <CardTitle className="text-white">QR Hub Analytics</CardTitle>
                <CardDescription className="text-white/80">
                  Dashboards inteligentes com métricas de conversão, geolocalização e performance de campanhas.
                </CardDescription>
              </CardHeader>
            </Card>

            <Card className="bg-gradient-to-br from-green-400 to-emerald-500 text-white border-0 hover:shadow-2xl transition-all duration-500 transform hover:scale-105 hover:-translate-y-1 group">
              <CardHeader>
                <div className="w-12 h-12 bg-white/10 rounded-lg flex items-center justify-center mb-4 group-hover:bg-white/20 transition-all duration-300">
                  <Users className="h-6 w-6" />
                </div>
                <CardTitle>QR Hub CRM</CardTitle>
                <CardDescription className="text-white/80">
                  Sistema completo de gestão de leads com scoring automático e funil de vendas integrado.
                </CardDescription>
              </CardHeader>
            </Card>

            <Card className="bg-white border border-slate-200 hover:shadow-2xl transition-all duration-500 transform hover:scale-105 hover:-translate-y-1 group">
              <CardHeader>
                <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center mb-4 group-hover:bg-orange-200 transition-all duration-300">
                  <Link2 className="h-6 w-6 text-orange-600" />
                </div>
                <CardTitle>URLs Inteligentes</CardTitle>
                <CardDescription>
                  Links encurtados personalizados com redirecionamento condicional e proteção anti-spam.
                </CardDescription>
              </CardHeader>
            </Card>

            <Card className="bg-white border border-slate-200 hover:shadow-2xl transition-all duration-500 transform hover:scale-105 hover:-translate-y-1 group">
              <CardHeader>
                <div className="w-12 h-12 bg-amber-100 rounded-lg flex items-center justify-center mb-4 group-hover:bg-amber-200 transition-all duration-300">
                  <Smartphone className="h-6 w-6 text-amber-600" />
                </div>
                <CardTitle>App Mobile</CardTitle>
                <CardDescription>
                  Aplicativo nativo para criar e gerenciar QR Codes em qualquer lugar, com scanner integrado.
                </CardDescription>
              </CardHeader>
            </Card>

            <Card className="bg-white border border-slate-200 hover:shadow-2xl transition-all duration-500 transform hover:scale-105 hover:-translate-y-1 group">
              <CardHeader>
                <div className="w-12 h-12 bg-indigo-100 rounded-lg flex items-center justify-center mb-4 group-hover:bg-indigo-200 transition-all duration-300">
                  <Globe className="h-6 w-6 text-indigo-600" />
                </div>
                <CardTitle>API Completa</CardTitle>
                <CardDescription>
                  Integre QR Codes dinâmicos em seus sistemas com nossa API RESTful e webhooks em tempo real.
                </CardDescription>
              </CardHeader>
            </Card>
          </div>
        </div>
      </section>

      {/* Product Demo Section */}
      <section className="py-20 bg-gradient-to-br from-slate-50 to-white">
        <div className="container mx-auto px-4">
          <div className="text-center space-y-4 mb-16">
            <Badge variant="secondary" className="bg-amber-100 text-amber-800 border-amber-200 font-medium">
              <Play className="w-3 h-3 mr-1" />
              Demonstração Interativa
            </Badge>
            <h2 className="text-3xl lg:text-4xl font-bold text-balance text-slate-900">Veja o QR Hub em ação</h2>
            <p className="text-xl text-slate-600 max-w-3xl mx-auto text-pretty">
              Explore nossa plataforma através de uma demonstração interativa e descubra como é simples criar,
              personalizar e rastrear QR Codes dinâmicos.
            </p>
          </div>

          <div className="max-w-6xl mx-auto">
            {/* Demo Interface */}
            <div className="bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden">
              {/* Demo Header */}
              <div className="bg-gradient-to-r from-slate-900 to-slate-800 p-6">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-4">
                    <div className="flex space-x-2">
                      <div className="w-3 h-3 bg-red-500 rounded-full"></div>
                      <div className="w-3 h-3 bg-yellow-500 rounded-full"></div>
                      <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                    </div>
                    <div className="text-white font-medium">QR Hub Dashboard</div>
                  </div>
                  <div className="flex items-center space-x-2 text-white/60 text-sm">
                    <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                    <span>Online</span>
                  </div>
                </div>
              </div>

              {/* Demo Content */}
              <div className="grid lg:grid-cols-3 gap-0">
                {/* Left Panel - QR Code Creation */}
                <div className="lg:col-span-1 bg-slate-50 p-8 border-r border-slate-200">
                  <div className="space-y-6">
                    <div>
                      <h3 className="text-lg font-bold text-slate-900 mb-4">Criar QR Code</h3>
                      <div className="space-y-4">
                        <div>
                          <label className="block text-sm font-medium text-slate-700 mb-2">URL de Destino</label>
                          <input
                            type="text"
                            value="https://meusite.com/promocao"
                            readOnly
                            className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-white text-slate-900"
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-slate-700 mb-2">Nome da Campanha</label>
                          <input
                            type="text"
                            value="Black Friday 2024"
                            readOnly
                            className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-white text-slate-900"
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-slate-700 mb-2">Cor Principal</label>
                          <div className="flex space-x-2">
                            <div className="w-8 h-8 bg-amber-500 rounded-lg border-2 border-amber-600"></div>
                            <div className="w-8 h-8 bg-blue-500 rounded-lg border border-slate-300"></div>
                            <div className="w-8 h-8 bg-green-500 rounded-lg border border-slate-300"></div>
                            <div className="w-8 h-8 bg-red-500 rounded-lg border border-slate-300"></div>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Generated QR Code */}
                    <div className="bg-white rounded-2xl p-6 border border-slate-200 text-center">
                      <div className="w-32 h-32 mx-auto bg-gradient-to-br from-amber-100 to-yellow-100 rounded-2xl flex items-center justify-center mb-4">
                        <QrCode className="h-16 w-16 text-amber-600" />
                      </div>
                      <p className="text-sm text-slate-600 mb-4">QR Code Gerado</p>
                      <Button size="sm" className="bg-amber-500 hover:bg-amber-600 text-white">
                        Baixar PNG
                      </Button>
                    </div>
                  </div>
                </div>

                {/* Center Panel - Analytics Dashboard */}
                <div className="lg:col-span-2 p-8">
                  <div className="space-y-6">
                    <div className="flex items-center justify-between">
                      <h3 className="text-lg font-bold text-slate-900">Analytics em Tempo Real</h3>
                      <Badge className="bg-green-100 text-green-800">Ativo</Badge>
                    </div>

                    {/* Metrics Cards */}
                    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                      <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-xl p-4">
                        <div className="text-2xl font-bold text-blue-600">2.847</div>
                        <div className="text-sm text-blue-500">Total de Scans</div>
                      </div>
                      <div className="bg-gradient-to-br from-green-50 to-green-100 rounded-xl p-4">
                        <div className="text-2xl font-bold text-green-600">23.4%</div>
                        <div className="text-sm text-green-500">Taxa de Conversão</div>
                      </div>
                      <div className="bg-gradient-to-br from-amber-50 to-amber-100 rounded-xl p-4">
                        <div className="text-2xl font-bold text-amber-600">847</div>
                        <div className="text-sm text-amber-500">Leads Capturados</div>
                      </div>
                      <div className="bg-gradient-to-br from-purple-50 to-purple-100 rounded-xl p-4">
                        <div className="text-2xl font-bold text-purple-600">R$ 12.4k</div>
                        <div className="text-sm text-purple-500">Receita Gerada</div>
                      </div>
                    </div>

                    {/* Chart Simulation */}
                    <div className="bg-slate-50 rounded-2xl p-6">
                      <div className="flex items-center justify-between mb-4">
                        <h4 className="font-semibold text-slate-900">Scans por Hora</h4>
                        <div className="flex items-center space-x-2 text-sm text-slate-600">
                          <div className="w-2 h-2 bg-amber-500 rounded-full"></div>
                          <span>Hoje</span>
                        </div>
                      </div>
                      <div className="h-32 flex items-end justify-between space-x-2">
                        {[12, 8, 15, 22, 18, 25, 30, 28, 35, 32, 40, 38].map((height, index) => (
                          <div
                            key={index}
                            className="bg-gradient-to-t from-amber-500 to-yellow-400 rounded-t-lg flex-1 transition-all duration-1000 hover:from-amber-600 hover:to-yellow-500"
                            style={{ height: `${height * 2}px` }}
                          ></div>
                        ))}
                      </div>
                    </div>

                    {/* Recent Activity */}
                    <div className="bg-white rounded-2xl border border-slate-200 p-6">
                      <h4 className="font-semibold text-slate-900 mb-4">Atividade Recente</h4>
                      <div className="space-y-3">
                        <div className="flex items-center space-x-3 p-3 bg-slate-50 rounded-lg">
                          <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center">
                            <Users className="h-4 w-4 text-green-600" />
                          </div>
                          <div className="flex-1">
                            <p className="text-sm font-medium text-slate-900">Novo lead capturado</p>
                            <p className="text-xs text-slate-500">São Paulo, SP • há 2 minutos</p>
                          </div>
                        </div>
                        <div className="flex items-center space-x-3 p-3 bg-slate-50 rounded-lg">
                          <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                            <BarChart3 className="h-4 w-4 text-blue-600" />
                          </div>
                          <div className="flex-1">
                            <p className="text-sm font-medium text-slate-900">Meta de conversão atingida</p>
                            <p className="text-xs text-slate-500">Campanha Black Friday • há 5 minutos</p>
                          </div>
                        </div>
                        <div className="flex items-center space-x-3 p-3 bg-slate-50 rounded-lg">
                          <div className="w-8 h-8 bg-amber-100 rounded-full flex items-center justify-center">
                            <QrCode className="h-4 w-4 text-amber-600" />
                          </div>
                          <div className="flex-1">
                            <p className="text-sm font-medium text-slate-900">QR Code escaneado</p>
                            <p className="text-xs text-slate-500">Rio de Janeiro, RJ • há 8 minutos</p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Demo Features */}
            <div className="mt-16 grid md:grid-cols-3 gap-8">
              <div className="text-center space-y-4">
                <div className="w-16 h-16 bg-gradient-to-br from-amber-500 to-yellow-500 rounded-2xl flex items-center justify-center mx-auto">
                  <Zap className="h-8 w-8 text-white" />
                </div>
                <h3 className="text-xl font-bold text-slate-900">Criação Instantânea</h3>
                <p className="text-slate-600">
                  Gere QR Codes personalizados em segundos com nossa interface intuitiva e recursos avançados de design.
                </p>
              </div>
              <div className="text-center space-y-4">
                <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-blue-600 rounded-2xl flex items-center justify-center mx-auto">
                  <BarChart3 className="h-8 w-8 text-white" />
                </div>
                <h3 className="text-xl font-bold text-slate-900">Analytics Detalhados</h3>
                <p className="text-slate-600">
                  Acompanhe performance em tempo real com métricas precisas de scans, conversões e ROI por campanha.
                </p>
              </div>
              <div className="text-center space-y-4">
                <div className="w-16 h-16 bg-gradient-to-br from-green-500 to-green-600 rounded-2xl flex items-center justify-center mx-auto">
                  <Users className="h-8 w-8 text-white" />
                </div>
                <h3 className="text-xl font-bold text-slate-900">Gestão de Leads</h3>
                <p className="text-slate-600">
                  Capture e qualifique leads automaticamente com integração nativa ao seu CRM e scoring inteligente.
                </p>
              </div>
            </div>

            {/* CTA */}
            <div className="mt-16 text-center">
              <div className="bg-gradient-to-br from-amber-50 to-yellow-50 rounded-3xl p-8 lg:p-12">
                <h3 className="text-2xl lg:text-3xl font-bold text-slate-900 mb-4">Pronto para testar na prática?</h3>
                <p className="text-lg text-slate-600 mb-8 max-w-2xl mx-auto">
                  Experimente todas essas funcionalidades gratuitamente por 14 dias. Sem cartão de crédito, sem
                  compromisso.
                </p>
                <div className="flex flex-col sm:flex-row gap-4 justify-center">
                  <Button
                    size="lg"
                    className="bg-gradient-to-r from-amber-500 to-yellow-500 hover:from-amber-600 hover:to-yellow-600 text-white font-medium transform hover:scale-105 transition-all duration-300 shadow-lg hover:shadow-xl"
                  >
                    Teste grátis por 14 dias
                    <ArrowRight className="ml-2 h-5 w-5" />
                  </Button>
                  <Button
                    size="lg"
                    variant="outline"
                    className="text-lg px-6 border-slate-300 text-slate-700 hover:bg-slate-50 hover:text-slate-900 font-medium bg-transparent transform hover:scale-105 transition-all duration-300"
                  >
                    <Play className="mr-2 h-4 w-4" />
                    Agendar demonstração
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Overview - Redesigned with dynamic grid layout */}

      {/* AI Section - Updated with Valéris */}
      <section className="py-20 bg-gradient-to-br from-amber-400 via-yellow-400 to-orange-400 relative overflow-hidden">
        {/* Background pattern */}
        <div className="absolute inset-0 opacity-10">
          <div
            className="absolute inset-0"
            style={{
              backgroundImage: `radial-gradient(circle at 2px 2px, rgba(0,0,0,0.15) 1px, transparent 0)`,
              backgroundSize: "40px 40px",
            }}
          ></div>
        </div>

        <div className="container mx-auto px-4 relative">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div className="space-y-6">
              <div className="inline-flex items-center space-x-3 bg-white/20 backdrop-blur-sm rounded-full px-4 py-2 border border-white/30">
                <div className="w-8 h-8 bg-white/30 rounded-full flex items-center justify-center">
                  <Bot className="h-4 w-4 text-slate-800" />
                </div>
                <span className="text-sm font-semibold text-slate-800">Conheça a Valéris</span>
              </div>

              <h2 className="text-4xl lg:text-5xl font-bold text-balance text-slate-900 leading-tight">
                Sua Assistente de IA para
                <span className="block text-slate-800">QR Codes Inteligentes</span>
              </h2>

              <div className="bg-white/20 backdrop-blur-sm rounded-2xl p-6 border border-white/30">
                <p className="text-lg text-slate-800 leading-relaxed">
                  A Valéris analisa o comportamento dos usuários e sugere otimizações automáticas para aumentar suas
                  conversões em tempo real.
                </p>
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                <div className="bg-white/15 backdrop-blur-sm rounded-xl p-4 border border-white/20">
                  <div className="flex items-center space-x-3">
                    <div className="w-8 h-8 bg-green-500/20 rounded-full flex items-center justify-center">
                      <CheckCircle className="h-4 w-4 text-green-700" />
                    </div>
                    <span className="text-sm font-medium text-slate-800">Otimização automática</span>
                  </div>
                </div>
                <div className="bg-white/15 backdrop-blur-sm rounded-xl p-4 border border-white/20">
                  <div className="flex items-center space-x-3">
                    <div className="w-8 h-8 bg-blue-500/20 rounded-full flex items-center justify-center">
                      <CheckCircle className="h-4 w-4 text-blue-700" />
                    </div>
                    <span className="text-sm font-medium text-slate-800">Sugestões em tempo real</span>
                  </div>
                </div>
                <div className="bg-white/15 backdrop-blur-sm rounded-xl p-4 border border-white/20">
                  <div className="flex items-center space-x-3">
                    <div className="w-8 h-8 bg-purple-500/20 rounded-full flex items-center justify-center">
                      <CheckCircle className="h-4 w-4 text-purple-700" />
                    </div>
                    <span className="text-sm font-medium text-slate-800">Previsão de performance</span>
                  </div>
                </div>
                <div className="bg-white/15 backdrop-blur-sm rounded-xl p-4 border border-white/20">
                  <div className="flex items-center space-x-3">
                    <div className="w-8 h-8 bg-amber-600/20 rounded-full flex items-center justify-center">
                      <CheckCircle className="h-4 w-4 text-amber-800" />
                    </div>
                    <span className="text-sm font-medium text-slate-800">Suporte 24/7</span>
                  </div>
                </div>
              </div>

              <Button
                size="lg"
                className="bg-slate-900 text-white hover:bg-slate-800 font-semibold transform hover:scale-105 transition-all duration-300 shadow-xl hover:shadow-2xl"
              >
                Converse com a Valéris →
              </Button>
            </div>

            <div className="relative">
              <div className="bg-white/25 backdrop-blur-md rounded-3xl p-8 border border-white/30 shadow-2xl">
                <div className="space-y-6">
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 bg-gradient-to-br from-amber-500 to-orange-500 rounded-full flex items-center justify-center shadow-lg">
                      <Bot className="h-5 w-5 text-white" />
                    </div>
                    <div>
                      <span className="font-semibold text-slate-900">Valéris</span>
                      <span className="text-slate-700 ml-2">Assistente IA</span>
                    </div>
                    <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse shadow-lg"></div>
                  </div>

                  <div className="bg-gradient-to-br from-amber-100 to-yellow-100 rounded-2xl p-5 border border-amber-200/50 shadow-inner">
                    <div className="flex items-start space-x-3">
                      <span className="text-2xl">💡</span>
                      <div>
                        <p className="font-semibold text-slate-900 mb-2">Sugestão da Valéris:</p>
                        <p className="text-sm text-slate-700 leading-relaxed">
                          Sua campanha "Black Friday" pode ter{" "}
                          <span className="font-semibold text-green-700">+34% mais conversões</span> se você alterar o
                          call-to-action para "Oferta Limitada". Posso fazer essa alteração automaticamente?
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="flex space-x-3">
                    <Button
                      size="sm"
                      className="bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-white font-medium shadow-lg"
                    >
                      Aplicar sugestão
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      className="border-slate-300 text-slate-700 hover:bg-white/50 bg-white/30 backdrop-blur-sm"
                    >
                      Ver detalhes
                    </Button>
                  </div>
                </div>
              </div>

              {/* Floating elements for visual interest */}
              <div className="absolute -top-4 -right-4 w-20 h-20 bg-gradient-to-br from-yellow-300 to-orange-300 rounded-full opacity-60 animate-float"></div>
              <div
                className="absolute -bottom-6 -left-6 w-16 h-16 bg-gradient-to-br from-amber-300 to-yellow-300 rounded-full opacity-40 animate-float"
                style={{ animationDelay: "1s" }}
              ></div>
            </div>
          </div>
        </div>
      </section>

      <section className="py-20 bg-white">
        <div className="container mx-auto px-4">
          <div className="text-center space-y-4 mb-16">
            <Badge variant="secondary" className="bg-amber-100 text-amber-800 border-amber-200 font-medium">
              <Zap className="w-3 h-3 mr-1" />
              Recursos Completos
            </Badge>
            <h2 className="text-3xl lg:text-4xl font-bold text-balance text-slate-900">
              Tudo que você precisa para captar mais leads
            </h2>
            <p className="text-xl text-slate-600 max-w-3xl mx-auto text-pretty">
              Descubra como o QR Hub transforma cada scan em uma oportunidade de negócio com recursos avançados de
              rastreamento, personalização e automação.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {/* QR Code Generation */}
            <div className="group hover:shadow-xl transition-all duration-500 bg-white border border-slate-200 rounded-2xl p-8 hover:-translate-y-2">
              <div className="w-14 h-14 bg-amber-100 rounded-2xl flex items-center justify-center mb-6 group-hover:bg-amber-200 transition-colors duration-300">
                <QrCode className="h-7 w-7 text-amber-600" />
              </div>
              <h3 className="text-xl font-bold text-slate-900 mb-4">Geração Dinâmica</h3>
              <p className="text-slate-600 mb-6 leading-relaxed">
                Crie QR Codes que podem ser editados após impressão. Mude destinos, personalize cores e atualize
                campanhas sem reimprimir.
              </p>
              <ul className="space-y-2 text-sm text-slate-600">
                <li className="flex items-center space-x-2">
                  <CheckCircle className="h-4 w-4 text-green-600" />
                  <span>URLs editáveis em tempo real</span>
                </li>
                <li className="flex items-center space-x-2">
                  <CheckCircle className="h-4 w-4 text-green-600" />
                  <span>Personalização visual completa</span>
                </li>
                <li className="flex items-center space-x-2">
                  <CheckCircle className="h-4 w-4 text-green-600" />
                  <span>Logos e call-to-actions customizados</span>
                </li>
              </ul>
            </div>

            {/* Analytics & Tracking */}
            <div className="group hover:shadow-xl transition-all duration-500 bg-white border border-slate-200 rounded-2xl p-8 hover:-translate-y-2">
              <div className="w-14 h-14 bg-blue-100 rounded-2xl flex items-center justify-center mb-6 group-hover:bg-blue-200 transition-colors duration-300">
                <BarChart3 className="h-7 w-7 text-blue-600" />
              </div>
              <h3 className="text-xl font-bold text-slate-900 mb-4">Analytics Avançados</h3>
              <p className="text-slate-600 mb-6 leading-relaxed">
                Dashboards inteligentes com métricas detalhadas de performance, geolocalização e comportamento do
                usuário.
              </p>
              <ul className="space-y-2 text-sm text-slate-600">
                <li className="flex items-center space-x-2">
                  <CheckCircle className="h-4 w-4 text-green-600" />
                  <span>Rastreamento em tempo real</span>
                </li>
                <li className="flex items-center space-x-2">
                  <CheckCircle className="h-4 w-4 text-green-600" />
                  <span>Geolocalização de scans</span>
                </li>
                <li className="flex items-center space-x-2">
                  <CheckCircle className="h-4 w-4 text-green-600" />
                  <span>Relatórios de conversão</span>
                </li>
              </ul>
            </div>

            {/* CRM Integration */}
            <div className="group hover:shadow-xl transition-all duration-500 bg-white border border-slate-200 rounded-2xl p-8 hover:-translate-y-2">
              <div className="w-14 h-14 bg-green-100 rounded-2xl flex items-center justify-center mb-6 group-hover:bg-green-200 transition-colors duration-300">
                <Users className="h-7 w-7 text-green-600" />
              </div>
              <h3 className="text-xl font-bold text-slate-900 mb-4">CRM Integrado</h3>
              <p className="text-slate-600 mb-6 leading-relaxed">
                Capture leads automaticamente e qualifique com scoring inteligente. Integração nativa com principais
                CRMs do mercado.
              </p>
              <ul className="space-y-2 text-sm text-slate-600">
                <li className="flex items-center space-x-2">
                  <CheckCircle className="h-4 w-4 text-green-600" />
                  <span>Captura automática de leads</span>
                </li>
                <li className="flex items-center space-x-2">
                  <CheckCircle className="h-4 w-4 text-green-600" />
                  <span>Scoring inteligente</span>
                </li>
                <li className="flex items-center space-x-2">
                  <CheckCircle className="h-4 w-4 text-green-600" />
                  <span>Pipeline de vendas</span>
                </li>
              </ul>
            </div>

            {/* Campaign Management */}
            <div className="group hover:shadow-xl transition-all duration-500 bg-white border border-slate-200 rounded-2xl p-8 hover:-translate-y-2">
              <div className="w-14 h-14 bg-orange-100 rounded-2xl flex items-center justify-center mb-6 group-hover:bg-orange-200 transition-colors duration-300">
                <Target className="h-7 w-7 text-orange-600" />
              </div>
              <h3 className="text-xl font-bold text-slate-900 mb-4">Gestão de Campanhas</h3>
              <p className="text-slate-600 mb-6 leading-relaxed">
                Organize e monitore múltiplas campanhas simultaneamente. Segmente audiências e otimize performance
                automaticamente.
              </p>
              <ul className="space-y-2 text-sm text-slate-600">
                <li className="flex items-center space-x-2">
                  <CheckCircle className="h-4 w-4 text-green-600" />
                  <span>Campanhas ilimitadas</span>
                </li>
                <li className="flex items-center space-x-2">
                  <CheckCircle className="h-4 w-4 text-green-600" />
                  <span>Segmentação de audiência</span>
                </li>
                <li className="flex items-center space-x-2">
                  <CheckCircle className="h-4 w-4 text-green-600" />
                  <span>A/B testing automático</span>
                </li>
              </ul>
            </div>

            {/* Link Management */}
            <div className="group hover:shadow-xl transition-all duration-500 bg-white border border-slate-200 rounded-2xl p-8 hover:-translate-y-2">
              <div className="w-14 h-14 bg-indigo-100 rounded-2xl flex items-center justify-center mb-6 group-hover:bg-indigo-200 transition-colors duration-300">
                <Link2 className="h-7 w-7 text-indigo-600" />
              </div>
              <h3 className="text-xl font-bold text-slate-900 mb-4">URLs Inteligentes</h3>
              <p className="text-slate-600 mb-6 leading-relaxed">
                Links encurtados personalizados com redirecionamento condicional baseado em localização, dispositivo e
                horário.
              </p>
              <ul className="space-y-2 text-sm text-slate-600">
                <li className="flex items-center space-x-2">
                  <CheckCircle className="h-4 w-4 text-green-600" />
                  <span>URLs personalizadas</span>
                </li>
                <li className="flex items-center space-x-2">
                  <CheckCircle className="h-4 w-4 text-green-600" />
                  <span>Redirecionamento inteligente</span>
                </li>
                <li className="flex items-center space-x-2">
                  <CheckCircle className="h-4 w-4 text-green-600" />
                  <span>Proteção anti-spam</span>
                </li>
              </ul>
            </div>

            {/* API & Integrations */}
            <div className="group hover:shadow-xl transition-all duration-500 bg-white border border-slate-200 rounded-2xl p-8 hover:-translate-y-2">
              <div className="w-14 h-14 bg-amber-100 rounded-2xl flex items-center justify-center mb-6 group-hover:bg-amber-200 transition-colors duration-300">
                <Globe className="h-7 w-7 text-amber-600" />
              </div>
              <h3 className="text-xl font-bold text-slate-900 mb-4">API & Integrações</h3>
              <p className="text-slate-600 mb-6 leading-relaxed">
                Integre o QR Hub em seus sistemas existentes com nossa API RESTful completa e webhooks em tempo real.
              </p>
              <ul className="space-y-2 text-sm text-slate-600">
                <li className="flex items-center space-x-2">
                  <CheckCircle className="h-4 w-4 text-green-600" />
                  <span>API RESTful completa</span>
                </li>
                <li className="flex items-center space-x-2">
                  <CheckCircle className="h-4 w-4 text-green-600" />
                  <span>Webhooks em tempo real</span>
                </li>
                <li className="flex items-center space-x-2">
                  <CheckCircle className="h-4 w-4 text-green-600" />
                  <span>SDKs para principais linguagens</span>
                </li>
              </ul>
            </div>
          </div>

          {/* Feature Highlight */}
          <div className="mt-16 bg-gradient-to-br from-amber-50 to-yellow-50 rounded-3xl p-8 lg:p-12">
            <div className="grid lg:grid-cols-2 gap-8 items-center">
              <div className="space-y-6">
                <div className="flex items-center space-x-3">
                  <div className="w-12 h-12 bg-amber-100 rounded-full flex items-center justify-center">
                    <Zap className="h-6 w-6 text-amber-600" />
                  </div>
                  <Badge variant="secondary" className="bg-amber-100 text-amber-800 border-amber-200">
                    Recurso Exclusivo
                  </Badge>
                </div>
                <h3 className="text-2xl lg:text-3xl font-bold text-slate-900">Automação Inteligente com Valéris</h3>
                <p className="text-lg text-slate-600 leading-relaxed">
                  Nossa IA analisa o comportamento dos usuários e otimiza automaticamente suas campanhas para maximizar
                  conversões. Sugestões em tempo real, A/B testing automático e previsões de performance.
                </p>
                <div className="grid sm:grid-cols-2 gap-4">
                  <div className="flex items-center space-x-3">
                    <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center">
                      <CheckCircle className="h-4 w-4 text-green-600" />
                    </div>
                    <span className="text-slate-700">Otimização automática</span>
                  </div>
                  <div className="flex items-center space-x-3">
                    <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center">
                      <CheckCircle className="h-4 w-4 text-green-600" />
                    </div>
                    <span className="text-slate-700">Previsões de performance</span>
                  </div>
                  <div className="flex items-center space-x-3">
                    <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center">
                      <CheckCircle className="h-4 w-4 text-green-600" />
                    </div>
                    <span className="text-slate-700">Sugestões inteligentes</span>
                  </div>
                  <div className="flex items-center space-x-3">
                    <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center">
                      <CheckCircle className="h-4 w-4 text-green-600" />
                    </div>
                    <span className="text-slate-700">Suporte 24/7</span>
                  </div>
                </div>
              </div>
              <div className="relative">
                <div className="bg-white rounded-2xl p-6 shadow-xl border border-slate-200">
                  <div className="flex items-center space-x-3 mb-4">
                    <div className="w-8 h-8 bg-amber-100 rounded-full flex items-center justify-center">
                      <Bot className="h-4 w-4 text-amber-600" />
                    </div>
                    <span className="font-medium text-slate-900">Valéris IA</span>
                    <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                  </div>
                  <div className="space-y-3">
                    <div className="bg-amber-50 rounded-lg p-3">
                      <p className="text-sm text-slate-700">
                        <span className="font-medium">📈 Insight:</span> Sua campanha "Promoção Verão" teve +47% mais
                        conversões após otimização automática.
                      </p>
                    </div>
                    <div className="bg-blue-50 rounded-lg p-3">
                      <p className="text-sm text-slate-700">
                        <span className="font-medium">💡 Sugestão:</span> Recomendo testar um call-to-action mais
                        urgente para aumentar a taxa de cliques.
                      </p>
                    </div>
                    <div className="flex space-x-2">
                      <Button size="sm" className="bg-amber-600 hover:bg-amber-700 text-white">
                        Aplicar
                      </Button>
                      <Button size="sm" variant="outline" className="text-slate-600 bg-transparent">
                        Ver detalhes
                      </Button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Use Cases by Industry Section */}
      <section className="py-20 bg-gradient-to-br from-slate-50 to-white">
        <div className="container mx-auto px-4">
          <div className="text-center space-y-4 mb-16">
            <Badge variant="secondary" className="bg-amber-100 text-amber-800 border-amber-200 font-medium">
              <Target className="w-3 h-3 mr-1" />
              Casos de Uso
            </Badge>
            <h2 className="text-3xl lg:text-4xl font-bold text-balance text-slate-900">
              QR Codes para cada tipo de negócio
            </h2>
            <p className="text-xl text-slate-600 max-w-3xl mx-auto text-pretty">
              Descubra como diferentes segmentos estão usando QR Codes dinâmicos para aumentar vendas e captar leads
              qualificados.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {/* Real Estate */}
            <div className="group bg-white rounded-2xl p-8 shadow-lg border border-slate-200 hover:shadow-2xl hover:-translate-y-2 transition-all duration-500">
              <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-blue-600 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300">
                <Building className="h-8 w-8 text-white" />
              </div>
              <h3 className="text-xl font-bold text-slate-900 mb-4">Imobiliário</h3>
              <p className="text-slate-600 mb-6 leading-relaxed">
                Placas de obra, stands de vendas e materiais impressos que capturam leads interessados em imóveis
              </p>
              <div className="space-y-3">
                <div className="flex items-center space-x-2 text-sm text-slate-700">
                  <CheckCircle className="h-4 w-4 text-green-600" />
                  <span>Placas de obra inteligentes</span>
                </div>
                <div className="flex items-center space-x-2 text-sm text-slate-700">
                  <CheckCircle className="h-4 w-4 text-green-600" />
                  <span>Captação em stands</span>
                </div>
                <div className="flex items-center space-x-2 text-sm text-slate-700">
                  <CheckCircle className="h-4 w-4 text-green-600" />
                  <span>Qualificação automática</span>
                </div>
              </div>
              <div className="mt-6 bg-blue-50 rounded-lg p-3">
                <div className="text-2xl font-bold text-blue-600">+340%</div>
                <div className="text-xs text-blue-500">aumento em leads</div>
              </div>
            </div>

            {/* Events */}
            <div className="group bg-white rounded-2xl p-8 shadow-lg border border-slate-200 hover:shadow-2xl hover:-translate-y-2 transition-all duration-500">
              <div className="w-16 h-16 bg-gradient-to-br from-purple-500 to-purple-600 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300">
                <Calendar className="h-8 w-8 text-white" />
              </div>
              <h3 className="text-xl font-bold text-slate-900 mb-4">Eventos</h3>
              <p className="text-slate-600 mb-6 leading-relaxed">
                Feiras, congressos e eventos corporativos com networking inteligente e captação de contatos.
              </p>
              <div className="space-y-3">
                <div className="flex items-center space-x-2 text-sm text-slate-700">
                  <CheckCircle className="h-4 w-4 text-green-600" />
                  <span>Check-in automático</span>
                </div>
                <div className="flex items-center space-x-2 text-sm text-slate-700">
                  <CheckCircle className="h-4 w-4 text-green-600" />
                  <span>Networking facilitado</span>
                </div>
                <div className="flex items-center space-x-2 text-sm text-slate-700">
                  <CheckCircle className="h-4 w-4 text-green-600" />
                  <span>Follow-up automático</span>
                </div>
              </div>
              <div className="mt-6 bg-purple-50 rounded-lg p-3">
                <div className="text-2xl font-bold text-purple-600">2.5k</div>
                <div className="text-xs text-purple-500">contatos por evento</div>
              </div>
            </div>

            {/* Restaurants */}
            <div className="group bg-white rounded-2xl p-8 shadow-lg border border-slate-200 hover:shadow-2xl hover:-translate-y-2 transition-all duration-500">
              <div className="w-16 h-16 bg-gradient-to-br from-orange-500 to-orange-600 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300">
                <Utensils className="h-8 w-8 text-white" />
              </div>
              <h3 className="text-xl font-bold text-slate-900 mb-4">Restaurantes</h3>
              <p className="text-slate-600 mb-6 leading-relaxed">
                Cardápios digitais, programas de fidelidade e promoções que aumentam o ticket médio.
              </p>
              <div className="space-y-3">
                <div className="flex items-center space-x-2 text-sm text-slate-700">
                  <CheckCircle className="h-4 w-4 text-green-600" />
                  <span>Cardápios dinâmicos</span>
                </div>
                <div className="flex items-center space-x-2 text-sm text-slate-700">
                  <CheckCircle className="h-4 w-4 text-green-600" />
                  <span>Programa de fidelidade</span>
                </div>
                <div className="flex items-center space-x-2 text-sm text-slate-700">
                  <CheckCircle className="h-4 w-4 text-green-600" />
                  <span>Promoções personalizadas</span>
                </div>
              </div>
              <div className="mt-6 bg-orange-50 rounded-lg p-3">
                <div className="text-2xl font-bold text-orange-600">+28%</div>
                <div className="text-xs text-orange-500">aumento no ticket</div>
              </div>
            </div>

            {/* Retail */}
            <div className="group bg-white rounded-2xl p-8 shadow-lg border border-slate-200 hover:shadow-2xl hover:-translate-y-2 transition-all duration-500">
              <div className="w-16 h-16 bg-gradient-to-br from-green-500 to-green-600 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300">
                <ShoppingBag className="h-8 w-8 text-white" />
              </div>
              <h3 className="text-xl font-bold text-slate-900 mb-4">Varejo</h3>
              <p className="text-slate-600 mb-6 leading-relaxed">
                Lojas físicas que conectam offline com online, aumentando vendas e construindo relacionamento.
              </p>
              <div className="space-y-3">
                <div className="flex items-center space-x-2 text-sm text-slate-700">
                  <CheckCircle className="h-4 w-4 text-green-600" />
                  <span>Catálogo digital</span>
                </div>
                <div className="flex items-center space-x-2 text-sm text-slate-700">
                  <CheckCircle className="h-4 w-4 text-green-600" />
                  <span>Cupons personalizados</span>
                </div>
                <div className="flex items-center space-x-2 text-sm text-slate-700">
                  <CheckCircle className="h-4 w-4 text-green-600" />
                  <span>Reviews automáticos</span>
                </div>
              </div>
              <div className="mt-6 bg-green-50 rounded-lg p-3">
                <div className="text-2xl font-bold text-green-600">+180%</div>
                <div className="text-xs text-green-500">conversão online</div>
              </div>
            </div>
          </div>

          {/* Success Stories */}
          <div className="mt-16 bg-gradient-to-br from-amber-50 to-yellow-50 rounded-3xl p-8 lg:p-12">
            <div className="text-center mb-12">
              <h3 className="text-2xl lg:text-3xl font-bold text-slate-900 mb-4">Casos de Sucesso Reais</h3>
              <p className="text-lg text-slate-600">Veja como nossos clientes estão transformando seus negócios</p>
            </div>

            <div className="grid md:grid-cols-3 gap-8">
              <div className="bg-white rounded-2xl p-6 shadow-lg">
                <div className="flex items-center space-x-3 mb-4">
                  <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                    <Building className="h-6 w-6 text-blue-600" />
                  </div>
                  <div>
                    <h4 className="font-bold text-slate-900">Construtora ABC</h4>
                    <p className="text-sm text-slate-600">Imobiliário</p>
                  </div>
                </div>
                <p className="text-slate-700 mb-4">
                  "Colocamos QR Codes em 15 placas de obra e captamos 847 leads qualificados em 3 meses."
                </p>
                <div className="flex items-center space-x-4 text-sm">
                  <div className="text-center">
                    <div className="font-bold text-blue-600">847</div>
                    <div className="text-slate-500">leads</div>
                  </div>
                  <div className="text-center">
                    <div className="font-bold text-green-600">23%</div>
                    <div className="text-slate-500">conversão</div>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-2xl p-6 shadow-lg">
                <div className="flex items-center space-x-3 mb-4">
                  <div className="w-12 h-12 bg-orange-100 rounded-full flex items-center justify-center">
                    <Utensils className="h-6 w-6 text-orange-600" />
                  </div>
                  <div>
                    <h4 className="font-bold text-slate-900">Rede Sabor</h4>
                    <p className="text-sm text-slate-600">Restaurantes</p>
                  </div>
                </div>
                <p className="text-slate-700 mb-4">
                  "Cardápio digital aumentou nosso ticket médio em R$ 18 e criamos base de 3.2k clientes fidelizados."
                </p>
                <div className="flex items-center space-x-4 text-sm">
                  <div className="text-center">
                    <div className="font-bold text-orange-600">3.2k</div>
                    <div className="text-slate-500">clientes</div>
                  </div>
                  <div className="text-center">
                    <div className="font-bold text-green-600">+R$18</div>
                    <div className="text-slate-500">ticket médio</div>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-2xl p-6 shadow-lg">
                <div className="flex items-center space-x-3 mb-4">
                  <div className="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center">
                    <Calendar className="h-6 w-6 text-purple-600" />
                  </div>
                  <div>
                    <h4 className="font-bold text-slate-900">TechConf 2024</h4>
                    <p className="text-sm text-slate-600">Eventos</p>
                  </div>
                </div>
                <p className="text-slate-700 mb-4">
                  "Networking facilitado gerou 1.8k conexões qualificadas e 340 reuniões de negócios agendadas."
                </p>
                <div className="flex items-center space-x-4 text-sm">
                  <div className="text-center">
                    <div className="font-bold text-purple-600">1.8k</div>
                    <div className="text-slate-500">conexões</div>
                  </div>
                  <div className="text-center">
                    <div className="font-bold text-green-600">340</div>
                    <div className="text-slate-500">reuniões</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Integrations Section */}
      <section className="py-20 bg-gradient-to-br from-slate-50 to-white">
        <div className="container mx-auto px-4">
          <div className="text-center space-y-4 mb-16">
            <Badge variant="secondary" className="bg-amber-100 text-amber-800 border-amber-200 font-medium">
              <Globe className="w-3 h-3 mr-1" />
              Integrações Nativas
            </Badge>
            <h2 className="text-3xl lg:text-4xl font-bold text-balance text-slate-900">
              Conecte com suas ferramentas favoritas
            </h2>
            <p className="text-xl text-slate-600 max-w-3xl mx-auto text-pretty">
              O QR Hub se integra nativamente com as principais plataformas do mercado. Configure uma vez e automatize
              todo o fluxo de captura e qualificação de leads.
            </p>
          </div>

          {/* Integration Categories */}
          <div className="grid lg:grid-cols-4 gap-8 mb-16">
            {/* CRM Integrations */}
            <div className="bg-white rounded-2xl p-8 shadow-lg border border-slate-200 hover:shadow-xl transition-all duration-300">
              <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-blue-600 rounded-2xl flex items-center justify-center mb-6">
                <Users className="h-8 w-8 text-white" />
              </div>
              <h3 className="text-xl font-bold text-slate-900 mb-4">CRM & Vendas</h3>
              <p className="text-slate-600 mb-6">
                Leads capturados automaticamente no seu pipeline de vendas com scoring inteligente.
              </p>
              <div className="space-y-3">
                <div className="flex items-center space-x-3 p-3 bg-slate-50 rounded-lg">
                  <div className="w-8 h-8 bg-orange-100 rounded-lg flex items-center justify-center">
                    <span className="text-xs font-bold text-orange-600">HS</span>
                  </div>
                  <span className="text-sm font-medium text-slate-700">HubSpot</span>
                </div>
                <div className="flex items-center space-x-3 p-3 bg-slate-50 rounded-lg">
                  <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
                    <span className="text-xs font-bold text-blue-600">SF</span>
                  </div>
                  <span className="text-sm font-medium text-slate-700">Salesforce</span>
                </div>
                <div className="flex items-center space-x-3 p-3 bg-slate-50 rounded-lg">
                  <div className="w-8 h-8 bg-red-100 rounded-lg flex items-center justify-center">
                    <span className="text-xs font-bold text-red-600">RD</span>
                  </div>
                  <span className="text-sm font-medium text-slate-700">RD Station</span>
                </div>
                <div className="flex items-center space-x-3 p-3 bg-slate-50 rounded-lg">
                  <div className="w-8 h-8 bg-green-100 rounded-lg flex items-center justify-center">
                    <span className="text-xs font-bold text-green-600">PD</span>
                  </div>
                  <span className="text-sm font-medium text-slate-700">Pipedrive</span>
                </div>
              </div>
            </div>

            {/* Marketing Automation */}
            <div className="bg-white rounded-2xl p-8 shadow-lg border border-slate-200 hover:shadow-xl transition-all duration-300">
              <div className="w-16 h-16 bg-gradient-to-br from-purple-500 to-purple-600 rounded-2xl flex items-center justify-center mb-6">
                <Target className="h-8 w-8 text-white" />
              </div>
              <h3 className="text-xl font-bold text-slate-900 mb-4">Marketing</h3>
              <p className="text-slate-600 mb-6">
                Automações inteligentes que nutrem leads e aumentam conversões automaticamente.
              </p>
              <div className="space-y-3">
                <div className="flex items-center space-x-3 p-3 bg-slate-50 rounded-lg">
                  <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
                    <span className="text-xs font-bold text-blue-600">MC</span>
                  </div>
                  <span className="text-sm font-medium text-slate-700">Mailchimp</span>
                </div>
                <div className="flex items-center space-x-3 p-3 bg-slate-50 rounded-lg">
                  <div className="w-8 h-8 bg-orange-100 rounded-lg flex items-center justify-center">
                    <span className="text-xs font-bold text-orange-600">AC</span>
                  </div>
                  <span className="text-sm font-medium text-slate-700">ActiveCampaign</span>
                </div>
                <div className="flex items-center space-x-3 p-3 bg-slate-50 rounded-lg">
                  <div className="w-8 h-8 bg-green-100 rounded-lg flex items-center justify-center">
                    <span className="text-xs font-bold text-green-600">KL</span>
                  </div>
                  <span className="text-sm font-medium text-slate-700">Klaviyo</span>
                </div>
                <div className="flex items-center space-x-3 p-3 bg-slate-50 rounded-lg">
                  <div className="w-8 h-8 bg-purple-100 rounded-lg flex items-center justify-center">
                    <span className="text-xs font-bold text-purple-600">ZP</span>
                  </div>
                  <span className="text-sm font-medium text-slate-700">Zapier</span>
                </div>
              </div>
            </div>

            {/* Analytics & Data */}
            <div className="bg-white rounded-2xl p-8 shadow-lg border border-slate-200 hover:shadow-xl transition-all duration-300">
              <div className="w-16 h-16 bg-gradient-to-br from-green-500 to-green-600 rounded-2xl flex items-center justify-center mb-6">
                <BarChart3 className="h-8 w-8 text-white" />
              </div>
              <h3 className="text-xl font-bold text-slate-900 mb-4">Analytics</h3>
              <p className="text-slate-600 mb-6">
                Dados unificados em dashboards que você já usa para tomar decisões mais inteligentes.
              </p>
              <div className="space-y-3">
                <div className="flex items-center space-x-3 p-3 bg-slate-50 rounded-lg">
                  <div className="w-8 h-8 bg-orange-100 rounded-lg flex items-center justify-center">
                    <span className="text-xs font-bold text-orange-600">GA</span>
                  </div>
                  <span className="text-sm font-medium text-slate-700">Google Analytics</span>
                </div>
                <div className="flex items-center space-x-3 p-3 bg-slate-50 rounded-lg">
                  <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
                    <span className="text-xs font-bold text-blue-600">FB</span>
                  </div>
                  <span className="text-sm font-medium text-slate-700">Facebook Pixel</span>
                </div>
                <div className="flex items-center space-x-3 p-3 bg-slate-50 rounded-lg">
                  <div className="w-8 h-8 bg-purple-100 rounded-lg flex items-center justify-center">
                    <span className="text-xs font-bold text-purple-600">MX</span>
                  </div>
                  <span className="text-sm font-medium text-slate-700">Mixpanel</span>
                </div>
                <div className="flex items-center space-x-3 p-3 bg-slate-50 rounded-lg">
                  <div className="w-8 h-8 bg-red-100 rounded-lg flex items-center justify-center">
                    <span className="text-xs font-bold text-red-600">HJ</span>
                  </div>
                  <span className="text-sm font-medium text-slate-700">Hotjar</span>
                </div>
              </div>
            </div>

            {/* Communication */}
            <div className="bg-white rounded-2xl p-8 shadow-lg border border-slate-200 hover:shadow-xl transition-all duration-300">
              <div className="w-16 h-16 bg-gradient-to-br from-amber-500 to-yellow-500 rounded-2xl flex items-center justify-center mb-6">
                <MessageCircle className="h-8 w-8 text-white" />
              </div>
              <h3 className="text-xl font-bold text-slate-900 mb-4">Comunicação</h3>
              <p className="text-slate-600 mb-6">
                Notificações instantâneas e follow-up automático via WhatsApp, Slack e outras plataformas.
              </p>
              <div className="space-y-3">
                <div className="flex items-center space-x-3 p-3 bg-slate-50 rounded-lg">
                  <div className="w-8 h-8 bg-green-100 rounded-lg flex items-center justify-center">
                    <span className="text-xs font-bold text-green-600">WA</span>
                  </div>
                  <span className="text-sm font-medium text-slate-700">WhatsApp Business</span>
                </div>
                <div className="flex items-center space-x-3 p-3 bg-slate-50 rounded-lg">
                  <div className="w-8 h-8 bg-purple-100 rounded-lg flex items-center justify-center">
                    <span className="text-xs font-bold text-purple-600">SL</span>
                  </div>
                  <span className="text-sm font-medium text-slate-700">Slack</span>
                </div>
                <div className="flex items-center space-x-3 p-3 bg-slate-50 rounded-lg">
                  <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
                    <span className="text-xs font-bold text-blue-600">MS</span>
                  </div>
                  <span className="text-sm font-medium text-slate-700">Microsoft Teams</span>
                </div>
                <div className="flex items-center space-x-3 p-3 bg-slate-50 rounded-lg">
                  <div className="w-8 h-8 bg-orange-100 rounded-lg flex items-center justify-center">
                    <span className="text-xs font-bold text-orange-600">DC</span>
                  </div>
                  <span className="text-sm font-medium text-slate-700">Discord</span>
                </div>
              </div>
            </div>
          </div>

          {/* Integration Showcase */}
          <div className="bg-gradient-to-br from-amber-50 to-yellow-50 rounded-3xl p-8 lg:p-12">
            <div className="grid lg:grid-cols-2 gap-12 items-center">
              <div className="space-y-6">
                <div className="flex items-center space-x-3">
                  <div className="w-12 h-12 bg-amber-100 rounded-full flex items-center justify-center">
                    <Zap className="h-6 w-6 text-amber-600" />
                  </div>
                  <Badge variant="secondary" className="bg-amber-100 text-amber-800 border-amber-200">
                    Configuração em 2 minutos
                  </Badge>
                </div>
                <h3 className="text-2xl lg:text-3xl font-bold">Integração sem complicação</h3>
                <p className="text-lg text-slate-600 leading-relaxed">
                  Configure uma vez e automatize todo o fluxo. Nosso assistente de integração conecta suas ferramentas
                  em poucos cliques, sem necessidade de conhecimento técnico.
                </p>
                <div className="space-y-4">
                  <div className="flex items-start space-x-3">
                    <div className="w-6 h-6 bg-green-100 rounded-full flex items-center justify-center mt-1">
                      <CheckCircle className="h-4 w-4 text-green-600" />
                    </div>
                    <div>
                      <h4 className="font-semibold text-slate-900">Configuração Guiada</h4>
                      <p className="text-slate-600">
                        Assistente passo-a-passo para conectar suas ferramentas favoritas
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start space-x-3">
                    <div className="w-6 h-6 bg-green-100 rounded-full flex items-center justify-center mt-1">
                      <CheckCircle className="h-4 w-4 text-green-600" />
                    </div>
                    <div>
                      <h4 className="font-semibold text-slate-900">Sincronização Automática</h4>
                      <p className="text-slate-600">Dados fluem automaticamente entre plataformas em tempo real</p>
                    </div>
                  </div>
                  <div className="flex items-start space-x-3">
                    <div className="w-6 h-6 bg-green-100 rounded-full flex items-center justify-center mt-1">
                      <CheckCircle className="h-4 w-4 text-green-600" />
                    </div>
                    <div>
                      <h4 className="font-semibold text-slate-900">Webhooks Personalizados</h4>
                      <p className="text-slate-600">API completa para integrações customizadas com qualquer sistema</p>
                    </div>
                  </div>
                </div>
                <Button
                  size="lg"
                  className="bg-gradient-to-r from-amber-500 to-yellow-500 hover:from-amber-600 hover:to-yellow-600 text-white font-medium"
                >
                  Ver todas as integrações
                  <ArrowRight className="ml-2 h-5 w-5" />
                </Button>
              </div>

              {/* Integration Flow Visualization */}
              <div className="relative">
                <div className="bg-white rounded-2xl p-8 shadow-xl border border-slate-200">
                  <div className="space-y-6">
                    {/* Step 1 */}
                    <div className="flex items-center space-x-4">
                      <div className="w-12 h-12 bg-gradient-to-br from-amber-500 to-yellow-500 rounded-xl flex items-center justify-center text-white font-bold">
                        1
                      </div>
                      <div className="flex-1">
                        <h4 className="font-semibold text-slate-900">QR Code Escaneado</h4>
                        <p className="text-sm text-slate-600">Cliente escaneia QR Code em material offline</p>
                      </div>
                      <div className="w-10 h-10 bg-amber-100 rounded-lg flex items-center justify-center">
                        <QrCode className="h-5 w-5 text-amber-600" />
                      </div>
                    </div>

                    {/* Arrow */}
                    <div className="flex justify-center">
                      <ArrowRight className="h-5 w-5 text-slate-400" />
                    </div>

                    {/* Step 2 */}
                    <div className="flex items-center space-x-4">
                      <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl flex items-center justify-center text-white font-bold">
                        2
                      </div>
                      <div className="flex-1">
                        <h4 className="font-semibold text-slate-900">Dados Capturados</h4>
                        <p className="text-sm text-slate-600">Informações coletadas automaticamente</p>
                      </div>
                      <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                        <Users className="h-5 w-5 text-blue-600" />
                      </div>
                    </div>

                    {/* Arrow */}
                    <div className="flex justify-center">
                      <ArrowRight className="h-5 w-5 text-slate-400" />
                    </div>

                    {/* Step 3 */}
                    <div className="flex items-center space-x-4">
                      <div className="w-12 h-12 bg-gradient-to-br from-green-500 to-green-600 rounded-xl flex items-center justify-center text-white font-bold">
                        3
                      </div>
                      <div className="flex-1">
                        <h4 className="font-semibold text-slate-900">CRM Atualizado</h4>
                        <p className="text-sm text-slate-600">Lead qualificado adicionado ao pipeline</p>
                      </div>
                      <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
                        <CheckCircle className="h-5 w-5 text-green-600" />
                      </div>
                    </div>

                    {/* Arrow */}
                    <div className="flex justify-center">
                      <ArrowRight className="h-5 w-5 text-slate-400" />
                    </div>

                    {/* Step 4 */}
                    <div className="flex items-center space-x-4">
                      <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-purple-600 rounded-xl flex items-center justify-center text-white font-bold">
                        4
                      </div>
                      <div className="flex-1">
                        <h4 className="font-semibold text-slate-900">Follow-up Automático</h4>
                        <p className="text-sm text-slate-600">Sequência de nutrição iniciada via WhatsApp</p>
                      </div>
                      <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center">
                        <MessageCircle className="h-5 w-5 text-purple-600" />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Floating integration icons */}
                <div className="absolute -top-4 -right-4 w-16 h-16 bg-gradient-to-br from-orange-300 to-red-300 rounded-full opacity-60 animate-float"></div>
                <div
                  className="absolute -bottom-6 -left-6 w-12 h-12 bg-gradient-to-br from-blue-300 to-purple-300 rounded-full opacity-40 animate-float"
                  style={{ animationDelay: "1s" }}
                ></div>
              </div>
            </div>
          </div>

          {/* API Section */}
          <div className="mt-16 bg-slate-900 rounded-3xl p-8 lg:p-12 text-white">
            <div className="grid lg:grid-cols-2 gap-12 items-center">
              <div className="space-y-6">
                <div className="flex items-center space-x-3">
                  <div className="w-12 h-12 bg-white/10 rounded-full flex items-center justify-center">
                    <Globe className="h-6 w-6 text-white" />
                  </div>
                  <Badge className="bg-white/10 text-white border-white/20">Para Desenvolvedores</Badge>
                </div>
                <h3 className="text-2xl lg:text-3xl font-bold">API RESTful Completa</h3>
                <p className="text-lg text-white/80 leading-relaxed">
                  Integre o QR Hub diretamente em seus sistemas com nossa API robusta. Documentação completa, SDKs em
                  múltiplas linguagens e suporte técnico dedicado.
                </p>
                <div className="grid sm:grid-cols-2 gap-4">
                  <div className="bg-white/10 rounded-xl p-4">
                    <h4 className="font-semibold mb-2">Endpoints Completos</h4>
                    <p className="text-sm text-white/70">Criar, editar, deletar e monitorar QR Codes via API</p>
                  </div>
                  <div className="bg-white/10 rounded-xl p-4">
                    <h4 className="font-semibold mb-2">Webhooks em Tempo Real</h4>
                    <p className="text-sm text-white/70">Receba notificações instantâneas de scans e eventos</p>
                  </div>
                  <div className="bg-white/10 rounded-xl p-4">
                    <h4 className="font-semibold mb-2">SDKs Oficiais</h4>
                    <p className="text-sm text-white/70">JavaScript, Python, PHP, Ruby e outras linguagens</p>
                  </div>
                  <div className="bg-white/10 rounded-xl p-4">
                    <h4 className="font-semibold mb-2">Rate Limiting Flexível</h4>
                    <p className="text-sm text-white/70">Limites generosos que crescem com seu negócio</p>
                  </div>
                </div>
                <div className="flex flex-col sm:flex-row gap-4">
                  <Button size="lg" className="bg-white text-slate-900 hover:bg-white/90 font-medium">
                    Ver documentação
                    <ArrowRight className="ml-2 h-5 w-5" />
                  </Button>
                  <Button
                    size="lg"
                    variant="outline"
                    className="border-white/30 text-white hover:bg-white/10 bg-transparent"
                  >
                    Testar API
                  </Button>
                </div>
              </div>

              {/* Code Example */}
              <div className="bg-slate-800 rounded-2xl p-6 border border-slate-700">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center space-x-2">
                    <div className="flex space-x-1">
                      <div className="w-3 h-3 bg-red-500 rounded-full"></div>
                      <div className="w-3 h-3 bg-yellow-500 rounded-full"></div>
                      <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                    </div>
                    <span className="text-sm text-white/60">qr-hub-api.js</span>
                  </div>
                  <Badge className="bg-green-500/20 text-green-400 border-green-500/30">200 OK</Badge>
                </div>
                <div className="space-y-2 text-sm font-mono">
                  <div className="text-blue-400">const</div>
                  <div className="text-white ml-2">qrCode = await qrHub.create({`{`}</div>
                  <div className="text-white ml-4">
                    url: <span className="text-green-400">"https://meusite.com/promo"</span>,
                  </div>
                  <div className="text-white ml-4">
                    campaign: <span className="text-green-400">"Black Friday 2024"</span>,
                  </div>
                  <div className="text-white ml-4">style: {`{`}</div>
                  <div className="text-white ml-6">
                    color: <span className="text-green-400">"#F59E0B"</span>,
                  </div>
                  <div className="text-white ml-6">
                    logo: <span className="text-green-400">"logo.png"</span>
                  </div>
                  <div className="text-white ml-4">{`}`}</div>
                  <div className="text-white ml-2">{`});`}</div>
                  <div className="text-slate-500 mt-4">// QR Code criado com sucesso!</div>
                  <div className="text-white">console.log(qrCode.shortUrl);</div>
                  <div className="text-green-400">// → https://qr.hub/abc123</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Social Proof */}
      <section className="py-20 bg-white">
        <div className="container mx-auto px-4">
          <div className="text-center space-y-4 mb-16">
            <h2 className="text-4xl font-bold text-slate-900">O que nossos clientes dizem</h2>
            <p className="text-xl text-slate-600 max-w-3xl mx-auto">
              Empresas de todos os tamanhos confiam no QR Hub para suas campanhas de marketing
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            <Card className="bg-white border-amber-100 hover:shadow-lg transition-shadow">
              <CardHeader>
                <div className="flex items-center space-x-4 mb-4">
                  <div className="w-12 h-12 bg-amber-100 rounded-full flex items-center justify-center">
                    <span className="text-amber-600 font-bold">MC</span>
                  </div>
                  <div>
                    <h4 className="font-semibold text-slate-900">Maria Clara</h4>
                    <p className="text-sm text-slate-600">Diretora de Marketing</p>
                  </div>
                </div>
                <p className="text-slate-700">
                  "O QR Hub revolucionou nossas campanhas. Conseguimos rastrear cada interação e otimizar nossos
                  resultados em tempo real."
                </p>
              </CardHeader>
            </Card>

            <Card className="bg-white border-amber-100 hover:shadow-lg transition-shadow">
              <CardHeader>
                <div className="flex items-center space-x-4 mb-4">
                  <div className="w-12 h-12 bg-amber-100 rounded-full flex items-center justify-center">
                    <span className="text-amber-600 font-bold">RS</span>
                  </div>
                  <div>
                    <h4 className="font-semibold text-slate-900">Roberto Silva</h4>
                    <p className="text-sm text-slate-600">CEO</p>
                  </div>
                </div>
                <p className="text-slate-700">
                  "A integração com nosso CRM foi perfeita. Agora capturamos leads automaticamente e nossa taxa de
                  conversão aumentou 40%."
                </p>
              </CardHeader>
            </Card>

            <Card className="bg-white border-amber-100 hover:shadow-lg transition-shadow">
              <CardHeader>
                <div className="flex items-center space-x-4 mb-4">
                  <div className="w-12 h-12 bg-amber-100 rounded-full flex items-center justify-center">
                    <span className="text-amber-600 font-bold">AF</span>
                  </div>
                  <div>
                    <h4 className="font-semibold text-slate-900">Ana Ferreira</h4>
                    <p className="text-sm text-slate-600">Gerente de Vendas</p>
                  </div>
                </div>
                <p className="text-slate-700">
                  "O suporte da Valéris é incrível. Ela nos ajuda a otimizar campanhas e sempre tem insights valiosos
                  para melhorar nossos resultados."
                </p>
              </CardHeader>
            </Card>
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section className="py-20 bg-white">
        <div className="container mx-auto px-4">
          <div className="text-center space-y-4 mb-16">
            <h2 className="text-4xl font-bold text-slate-900">Temos o melhor preço do mercado</h2>
            <p className="text-xl text-slate-600 max-w-3xl mx-auto">
              Planos transparentes sem pegadinhas. Cancele quando quiser e mantenha seus QR Codes funcionando.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8 max-w-6xl mx-auto">
            {/* Starter Plan */}
            <Card className="relative bg-white border-slate-200 hover:shadow-lg transition-shadow">
              <CardHeader className="text-center">
                <CardTitle className="text-2xl font-bold text-slate-900">Starter</CardTitle>
                <div className="mt-4">
                  <span className="text-4xl font-bold text-slate-900">R$ 49</span>
                  <span className="text-slate-600">,99</span>
                  <span className="text-slate-500 block text-sm">/mês</span>
                </div>
                <p className="text-slate-600 mt-2">Perfeito para começar</p>
              </CardHeader>
              <div className="px-6 pb-6">
                <ul className="space-y-3">
                  <li className="flex items-center">
                    <CheckCircle className="h-5 w-5 text-green-500 mr-3" />
                    <span className="text-slate-700">10 QR Codes dinâmicos</span>
                  </li>
                  <li className="flex items-center">
                    <CheckCircle className="h-5 w-5 text-green-500 mr-3" />
                    <span className="text-slate-700">5.000 scans/mês</span>
                  </li>
                  <li className="flex items-center">
                    <CheckCircle className="h-5 w-5 text-green-500 mr-3" />
                    <span className="text-slate-700">Analytics básicos</span>
                  </li>
                  <li className="flex items-center">
                    <CheckCircle className="h-5 w-5 text-green-500 mr-3" />
                    <span className="text-slate-700">Suporte por email</span>
                  </li>
                </ul>

                <Button className="w-full mt-6 bg-white text-slate-700 border border-slate-300 hover:bg-slate-50">
                  Começar teste grátis
                </Button>
              </div>
            </Card>

            {/* Enterprise Plan */}
            <Card className="relative">
              <CardHeader className="text-center pb-8">
                <CardTitle className="text-2xl font-bold text-slate-900">Enterprise</CardTitle>
                <div className="mt-4">
                  <span className="text-4xl font-bold text-slate-900">R$ 249</span>
                  <span className="text-slate-600">,99</span>
                  <span className="text-slate-500 text-sm">/mês</span>
                </div>
                <p className="text-slate-600 mt-2">Para grandes empresas</p>
              </CardHeader>
              <div className="px-6 pb-8">
                <ul className="space-y-4">
                  <li className="flex items-center gap-3">
                    <CheckCircle className="h-5 w-5 text-green-500 flex-shrink-0" />
                    <span className="text-slate-700">QR Codes ilimitados</span>
                  </li>
                  <li className="flex items-center gap-3">
                    <CheckCircle className="h-5 w-5 text-green-500 flex-shrink-0" />
                    <span className="text-slate-700">Scans ilimitados</span>
                  </li>
                  <li className="flex items-center gap-3">
                    <CheckCircle className="h-5 w-5 text-green-500 flex-shrink-0" />
                    <span className="text-slate-700">API completa</span>
                  </li>
                  <li className="flex items-center gap-3">
                    <CheckCircle className="h-5 w-5 text-green-500 flex-shrink-0" />
                    <span className="text-slate-700">White-label</span>
                  </li>
                  <li className="flex items-center gap-3">
                    <CheckCircle className="h-5 w-5 text-green-500 flex-shrink-0" />
                    <span className="text-slate-700">Suporte dedicado</span>
                  </li>
                </ul>

                <Button className="w-full mt-6 bg-white text-slate-700 border border-slate-300 hover:bg-slate-50">
                  Falar com vendas
                </Button>
              </div>
            </Card>
          </div>
        </div>
      </section>

      {/* Lead Capture Form */}
      <section className="py-20 bg-gradient-to-br from-amber-50 via-yellow-50 to-orange-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div>
              <Badge className="bg-amber-100 text-amber-800 border-amber-200 mb-6">⚡ Acesso antecipado</Badge>
              <h2 className="text-4xl font-bold text-slate-900 mb-6">Seja um dos primeiros a usar o QR Hub</h2>
              <p className="text-xl text-slate-600 mb-8">
                Cadastre-se agora e receba acesso prioritário quando lançarmos. Além de um desconto especial de 30% nos
                primeiros 3 meses.
              </p>

              <div className="space-y-4">
                <div className="flex items-center gap-3">
                  <CheckCircle className="h-5 w-5 text-green-500" />
                  <span className="text-slate-700">Acesso antecipado gratuito</span>
                </div>
                <div className="flex items-center gap-3">
                  <CheckCircle className="h-5 w-5 text-green-500" />
                  <span className="text-slate-700">30% de desconto nos primeiros 3 meses</span>
                </div>
                <div className="flex items-center gap-3">
                  <CheckCircle className="h-5 w-5 text-green-500" />
                  <span className="text-slate-700">Suporte prioritário no lançamento</span>
                </div>
                <div className="flex items-center gap-3">
                  <CheckCircle className="h-5 w-5 text-green-500" />
                  <span className="text-slate-700">Treinamento exclusivo com nossa equipe</span>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-2xl shadow-xl p-8">
              <form className="space-y-6">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">Nome *</label>
                    <input
                      type="text"
                      placeholder="Seu nome"
                      className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-amber-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">Sobrenome *</label>
                    <input
                      type="text"
                      placeholder="Seu sobrenome"
                      className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-amber-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">Email corporativo *</label>
                  <input
                    type="email"
                    placeholder="seu@empresa.com"
                    className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-amber-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">Empresa *</label>
                  <input
                    type="text"
                    placeholder="Nome da sua empresa"
                    className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-amber-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">WhatsApp</label>
                  <input
                    type="tel"
                    placeholder="(11) 99999-9999"
                    className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-amber-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">Tamanho da empresa</label>
                  <select className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-amber-500">
                    <option>Selecione o tamanho</option>
                    <option>1-10 funcionários</option>
                    <option>11-50 funcionários</option>
                    <option>51-200 funcionários</option>
                    <option>201-1000 funcionários</option>
                    <option>1000+ funcionários</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">Como pretende usar QR Codes?</label>
                  <textarea
                    placeholder="Ex: Captação de leads em eventos, campanhas de marketing offline, cardápios digitais..."
                    rows={3}
                    className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-amber-500"
                  />
                </div>

                <Button className="w-full bg-amber-500 hover:bg-amber-600 text-white py-3 text-lg font-semibold">
                  Garantir meu acesso antecipado
                  <ArrowRight className="ml-2 h-5 w-5" />
                </Button>

                <p className="text-xs text-slate-500 text-center">
                  Ao se cadastrar, você concorda com nossos{" "}
                  <a href="#" className="text-amber-600 hover:text-amber-700">
                    Termos de Uso
                  </a>{" "}
                  e{" "}
                  <a href="#" className="text-amber-600 hover:text-amber-700">
                    Política de Privacidade
                  </a>
                </p>
              </form>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="py-20 bg-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-slate-900 mb-4">
              Perguntas <span className="text-amber-500">Frequentes</span>
            </h2>
            <p className="text-xl text-slate-600">
              Tire suas dúvidas sobre nosso sistema de QR Codes dinâmicos e planos de assinatura.
            </p>
          </div>

          <div className="space-y-4">
            {[
              {
                question: "Posso cancelar a qualquer momento?",
                answer:
                  "Sim! Você pode cancelar sua assinatura a qualquer momento sem multas ou taxas adicionais. Seus QR Codes continuarão funcionando até o final do período pago.",
              },
              {
                question: "Como funciona o upgrade de planos?",
                answer:
                  "O upgrade é instantâneo! Você paga apenas a diferença proporcional e tem acesso imediato aos novos recursos. Sem complicações ou burocracias.",
              },
              {
                question: "Há desconto para pagamento anual?",
                answer:
                  "Sim! Oferecemos 20% de desconto para pagamentos anuais. É uma ótima forma de economizar e garantir seu acesso por um ano completo.",
              },
              {
                question: "Os QR Codes param de funcionar se eu cancelar?",
                answer:
                  "Não! Seus QR Codes continuam funcionando normalmente até o final do período pago. Após isso, eles redirecionam para uma página informando sobre a renovação.",
              },
              {
                question: "Posso integrar com meu CRM atual?",
                answer:
                  "Sim! Temos integrações nativas com os principais CRMs do mercado como HubSpot, Pipedrive, RD Station e muitos outros. Também oferecemos API completa para integrações customizadas.",
              },
              {
                question: "Existe limite de scans nos QR Codes?",
                answer:
                  "Depende do plano escolhido. O Starter tem 5.000 scans/mês, o Profissional 50.000 scans/mês e o Enterprise tem scans ilimitados.",
              },
              {
                question: "Como funciona o suporte técnico?",
                answer:
                  "Oferecemos suporte por email, chat e WhatsApp em horário comercial. Clientes Enterprise têm suporte dedicado 24/7 com gerente de conta exclusivo.",
              },
            ].map((faq, index) => (
              <div key={index} className="bg-white border border-slate-200 rounded-lg">
                <button
                  onClick={() => toggleFaq(index)}
                  className="w-full px-6 py-4 text-left flex items-center justify-between hover:bg-slate-50 transition-colors"
                >
                  <span className="font-semibold text-slate-900">{faq.question}</span>
                  <ChevronDown
                    className={`h-5 w-5 text-slate-500 transition-transform ${openFaq === index ? "rotate-180" : ""}`}
                  />
                </button>
                {openFaq === index && (
                  <div className="px-6 pb-4">
                    <p className="text-slate-600">{faq.answer}</p>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="py-20 bg-gradient-to-r from-amber-500 via-yellow-500 to-orange-500">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-4xl font-bold text-white mb-6">Pronto para revolucionar suas campanhas?</h2>
          <p className="text-xl text-white/90 mb-8">
            Junte-se a milhares de empresas que já estão usando QR Codes dinâmicos para captar mais leads e aumentar
            vendas.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button className="bg-white text-amber-600 hover:bg-slate-50 px-8 py-3 text-lg font-semibold">
              <QrCode className="mr-2 h-5 w-5" />
              Teste grátis por 14 dias
            </Button>
            <Button className="bg-transparent border-2 border-white text-white hover:bg-white hover:text-amber-600 px-8 py-3 text-lg font-semibold">
              Falar com especialista
            </Button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-slate-900 text-white py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div className="col-span-1 md:col-span-1">
              <div className="flex items-center gap-2 mb-4">
                <div className="w-8 h-8 bg-gradient-to-r from-amber-500 to-yellow-500 rounded-lg flex items-center justify-center">
                  <QrCode className="h-5 w-5 text-white" />
                </div>
                <span className="text-xl font-bold">QR Hub</span>
              </div>
              <p className="text-slate-400 mb-6">
                A plataforma completa para criar, personalizar e rastrear QR Codes dinâmicos que impulsionam seus
                resultados.
              </p>
            </div>

            <div>
              <h3 className="font-semibold text-white mb-4">Produto</h3>
              <ul className="space-y-2">
                <li>
                  <a href="#" className="text-slate-400 hover:text-white transition-colors">
                    Recursos
                  </a>
                </li>
                <li>
                  <a href="#" className="text-slate-400 hover:text-white transition-colors">
                    Preços
                  </a>
                </li>
                <li>
                  <a href="#" className="text-slate-400 hover:text-white transition-colors">
                    API
                  </a>
                </li>
                <li>
                  <a href="#" className="text-slate-400 hover:text-white transition-colors">
                    Integrações
                  </a>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="font-semibold text-white mb-4">Empresa</h3>
              <ul className="space-y-2">
                <li>
                  <a href="#" className="text-slate-400 hover:text-white transition-colors">
                    Sobre
                  </a>
                </li>
                <li>
                  <a href="#" className="text-slate-400 hover:text-white transition-colors">
                    Blog
                  </a>
                </li>
                <li>
                  <a href="#" className="text-slate-400 hover:text-white transition-colors">
                    Carreiras
                  </a>
                </li>
                <li>
                  <a href="#" className="text-slate-400 hover:text-white transition-colors">
                    Contato
                  </a>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="font-semibold text-white mb-4">Suporte</h3>
              <ul className="space-y-2">
                <li>
                  <a href="#" className="text-slate-400 hover:text-white transition-colors">
                    Central de Ajuda
                  </a>
                </li>
                <li>
                  <a href="#" className="text-slate-400 hover:text-white transition-colors">
                    Documentação
                  </a>
                </li>
                <li>
                  <a href="#" className="text-slate-400 hover:text-white transition-colors">
                    Status
                  </a>
                </li>
                <li>
                  <a href="#" className="text-slate-400 hover:text-white transition-colors">
                    Privacidade
                  </a>
                </li>
              </ul>
            </div>
          </div>

          <div className="border-t border-slate-800 mt-12 pt-8 text-center">
            <p className="text-slate-400">© 2025 QR Hub. Todos os direitos reservados.</p>
          </div>
        </div>
      </footer>

      {/* Chat Button */}
      <button
        onClick={() => setIsChatOpen(true)}
        className="fixed bottom-6 right-6 bg-amber-500 hover:bg-amber-600 text-white p-4 rounded-full shadow-lg transition-all duration-300 hover:scale-110 animate-bounce-subtle z-50"
      >
        <MessageCircle className="h-6 w-6" />
      </button>

      {/* Chatbot */}
      {isChatOpen && (
        <div className="fixed bottom-6 right-6 w-96 h-[500px] bg-white rounded-2xl shadow-2xl border border-slate-200 flex flex-col z-50">
          {/* Chat Header */}
          <div className="bg-gradient-to-r from-amber-500 to-yellow-500 text-white p-4 rounded-t-2xl flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-white/20 rounded-full flex items-center justify-center">
                <Bot className="h-5 w-5" />
              </div>
              <div>
                <h3 className="font-semibold">Valéris - Assistente IA</h3>
                <p className="text-xs opacity-90">Online</p>
              </div>
            </div>
            <button onClick={() => setIsChatOpen(false)} className="text-white/80 hover:text-white">
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {messages.map((message) => (
              <div key={message.id} className={`flex ${message.sender === "user" ? "justify-end" : "justify-start"}`}>
                <div
                  className={`max-w-[80%] p-3 rounded-2xl ${
                    message.sender === "user" ? "bg-amber-500 text-white" : "bg-slate-100 text-slate-800"
                  }`}
                >
                  <p className="text-sm whitespace-pre-line">{message.text}</p>
                  <p className="text-xs opacity-70 mt-1">{message.time}</p>
                </div>
              </div>
            ))}
          </div>

          {/* Input */}
          <div className="p-4 border-t border-slate-200">
            <div className="flex gap-2">
              <input
                type="text"
                value={inputMessage}
                onChange={(e) => setInputMessage(e.target.value)}
                onKeyPress={(e) => e.key === "Enter" && handleSendMessage()}
                placeholder="Digite sua mensagem..."
                className="flex-1 px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-amber-500 text-sm"
              />
              <Button onClick={handleSendMessage} className="bg-amber-500 hover:bg-amber-600 text-white p-2">
                <ArrowRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Close chat overlay */}
      {isChatOpen && (
        <button
          onClick={() => setIsChatOpen(false)}
          className="fixed bottom-6 left-6 bg-amber-500 hover:bg-amber-600 text-white p-3 rounded-full shadow-lg z-40"
        >
          <X className="h-5 w-5" />
        </button>
      )}
    </div>
  )
}
