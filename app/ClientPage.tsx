"use client"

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
} from "lucide-react"
import { useState, useEffect } from "react"
import Navigation from "@/components/Navigation"

export default function ClientPage() {
  const [isChatOpen, setIsChatOpen] = useState(false)
  const [messages, setMessages] = useState([
    {
      id: 1,
      text: "Olá! Sou a Valéris, sua assistente de QR Codes. Como posso ajudar você hoje?",
      sender: "bot",
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    },
  ])
  const [inputMessage, setInputMessage] = useState("")
  const [isLoading, setIsLoading] = useState(true)
  const [openFaq, setOpenFaq] = useState<number | null>(null)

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

  const getValérisResponse = (userMessage: string): string => {
    const message = userMessage.toLowerCase()

    // Produtos específicos - respostas mais detalhadas
    if (message.includes("qr dinâmico") || message.includes("qr code dinâmico")) {
      return "QR Codes Dinâmicos são nossa especialidade! 🔄\n\n✅ **Edite destinos** sem reimprimir\n✅ **Rastreie cada scan** com geolocalização\n✅ **Capture dados** completos dos usuários\n✅ **Personalize** cores, logos e design\n✅ **Integre** com CRM automaticamente\n✅ **Crie campanhas** segmentadas\n\nDiferente dos QR estáticos, você tem controle total! Perfeito para:\n• Marketing offline → online\n• Eventos e check-ins\n• Cardápios digitais\n• Materiais impressos\n• Campanhas promocionais\n\nQuer ver uma demonstração? Temos uma página completa sobre QR Dinâmicos!"
    }

    if (message.includes("analytics") || message.includes("relatório") || message.includes("métricas")) {
      return "Nossos Analytics são incríveis! 📊\n\n🎯 **Métricas em tempo real:**\n• Número de scans por período\n• Geolocalização dos usuários\n• Dispositivos utilizados\n• Horários de maior engajamento\n• Taxa de conversão por campanha\n\n📈 **Dashboards inteligentes:**\n• Gráficos interativos\n• Comparativos de performance\n• ROI por campanha\n• Heatmaps de localização\n• Relatórios personalizados\n\n🔄 **Integração com:**\n• Google Analytics\n• Facebook Pixel\n• Seu CRM atual\n\nTudo para você tomar decisões baseadas em dados reais!"
    }

    if (message.includes("crm") || message.includes("lead") || message.includes("cliente")) {
      return "Nosso CRM é um diferencial incrível! 📊\n\n🎯 **Captura automática de leads:**\n• Nome, email, telefone\n• Localização geográfica\n• Dispositivo utilizado\n• Horário de interação\n• Origem da campanha\n\n⭐ **Scoring inteligente:**\n• Qualificação automática\n• Pontuação por engajamento\n• Segmentação por comportamento\n• Priorização de follow-up\n\n🔄 **Integrações nativas:**\n• Salesforce, HubSpot, Pipedrive\n• RD Station, ActiveCampaign\n• Zapier para outras ferramentas\n\nImaginei: alguém escaneia seu QR Code e já vira lead qualificado na sua base! Sua equipe de vendas vai amar."
    }

    if (message.includes("personalização") || message.includes("design") || message.includes("cores")) {
      return "Personalização Total é nosso forte! 🎨\n\n🌈 **Cores infinitas:**\n• Qualquer cor que sua marca precisar\n• Gradientes personalizados\n• Combinações ilimitadas\n• Preview em tempo real\n\n🏢 **Identidade da marca:**\n• Upload do seu logo\n• Ajuste de tamanho e posição\n• Transparência configurável\n• Múltiplos formatos suportados\n\n✨ **Estilos únicos:**\n• Formatos de módulos diferentes\n• Bordas personalizadas\n• Padrões de fundo\n• Efeitos visuais\n\nSeu QR Code vai ter a cara da sua empresa! Quer ver exemplos na nossa galeria?"
    }

    // Recursos específicos
    if (message.includes("campanha") || message.includes("marketing")) {
      return "Campanhas inteligentes são nossa especialidade! 🚀\n\n📋 **Tipos de campanha:**\n• Geração de leads qualificados\n• Aumento de vendas online\n• Eventos e check-ins\n• Promoções sazonais\n• Pesquisas de satisfação\n\n🎯 **Estratégias comprovadas:**\n• Segmentação de público\n• A/B testing automático\n• Otimização por localização\n• Campanhas multicanal\n\n📈 **Cases de sucesso:**\n• Imobiliária: +340% leads\n• Eventos: -60% custos operacionais\n• Restaurante: +250% pedidos online\n\nTemos uma página completa sobre estratégias de campanhas! Quer que eu te mostre?"
    }

    if (message.includes("integração") || message.includes("api") || message.includes("conectar")) {
      return "Nossas integrações são poderosas! ⚡\n\n🔗 **Conectores nativos:**\n• CRM: Salesforce, HubSpot, Pipedrive\n• Email: Mailchimp, ActiveCampaign\n• Analytics: Google Analytics, Mixpanel\n• Automação: Zapier, Make, Power Automate\n\n💻 **API completa:**\n• RESTful moderna e documentada\n• Webhooks em tempo real\n• Autenticação OAuth 2.0\n• Rate limiting inteligente\n• SDKs para principais linguagens\n\n🛠️ **Casos de uso:**\n• E-commerce + CRM automático\n• Eventos + Email marketing\n• Restaurantes + Analytics\n• Imobiliárias + Lead scoring\n\nQuer ver a documentação da API ou exemplos práticos?"
    }

    if (message.includes("geração") || message.includes("criar qr") || message.includes("gerar")) {
      return "Geração de QR Codes é super fácil! ⚡\n\n🎯 **Processo simples:**\n1. Escolha o tipo de conteúdo\n2. Configure design e cores\n3. Adicione seu logo\n4. Defina configurações de tracking\n5. Gere e baixe em alta qualidade\n\n📱 **Tipos suportados:**\n• URLs e links\n• Textos e mensagens\n• Contatos (vCard)\n• WiFi e redes\n• Eventos de calendário\n• Localização GPS\n\n🎨 **Formatos de saída:**\n• PNG, JPG, SVG, PDF\n• Alta resolução para impressão\n• Tamanhos personalizados\n• Transparência configurável\n\nTudo em poucos cliques! Quer começar agora?"
    }

    if (message.includes("rastreamento") || message.includes("tracking") || message.includes("acompanhar")) {
      return "Rastreamento completo em tempo real! 📍\n\n📊 **Dados capturados:**\n• Localização geográfica precisa\n• Data e horário de cada scan\n• Tipo de dispositivo usado\n• Sistema operacional\n• Navegador utilizado\n• IP e dados de rede\n\n🔍 **Analytics avançados:**\n• Mapas de calor por região\n• Gráficos de engajamento\n• Comparativos temporais\n• Segmentação por público\n• ROI por campanha\n\n⚡ **Tempo real:**\n• Notificações instantâneas\n• Dashboards atualizados\n• Alertas personalizados\n• Webhooks automáticos\n\nVocê sabe exatamente quem, quando e onde escaneou!"
    }

    // Pagamento e preços - resposta mais específica
    if (
      message.includes("preço") ||
      message.includes("valor") ||
      message.includes("custo") ||
      message.includes("plano")
    ) {
      return "Nossos planos são:\n\n🚀 **Start** - R$ 70/mês (R$ 672/ano)\n• 10 usuários inclusos\n• Gerador de QR Code\n• Gerenciamento básico de Links\n• Suporte por email\n• Analytics básico\n\n💼 **Avançado** - R$ 100/mês (R$ 960/ano)\n• 20 usuários inclusos\n• Todas as funcionalidades do Start\n• Gerenciamento avançado de Links\n• QR codes ilimitados\n• Customização avançada\n• Analytics completo\n• Suporte prioritário\n\n🏢 **Master Hub** - R$ 180,99/mês (R$ 1.735,90/ano)\n• 50 usuários inclusos\n• Todas as funcionalidades do Avançado\n• Campanhas avançadas\n• CRM de Leads completo\n• Relatórios detalhados\n• Suporte 24/7\n• Integração API\n• Automação de marketing\n\n⭐ **Custom Hub** - R$ 299,99/mês\n• 80 usuários inclusos\n• +R$ 5/usuário adicional\n• Todas as funcionalidades do Master Hub\n• Usuários ilimitados (R$ 5/usuário adicional)\n• Recursos personalizados\n• Suporte dedicado\n• Treinamento personalizado\n• SLA garantido\n• Integração prioritária\n• Consultoria estratégica\n\nTodos têm 7 dias grátis! Qual plano te interessa mais?"
    }

    // Como funciona - resposta mais detalhada
    if (message.includes("como funciona") || message.includes("funciona") || message.includes("usar")) {
      return "É super simples usar o QR Hub! 🎯\n\n1️⃣ **Crie** seu QR Code personalizado\n• Escolha cores e design\n• Adicione seu logo\n• Configure o destino\n\n2️⃣ **Configure** tracking avançado\n• Defina campanhas\n• Configure integrações\n• Ative notificações\n\n3️⃣ **Compartilhe** em qualquer lugar\n• Materiais impressos\n• Redes sociais\n• Email marketing\n• Sites e apps\n\n4️⃣ **Acompanhe** resultados em tempo real\n• Dashboard completo\n• Relatórios detalhados\n• Insights automáticos\n\n5️⃣ **Edite** quando quiser sem reimprimir\n• Mude destinos\n• Atualize ofertas\n• Teste A/B\n\nO melhor: capturamos dados de quem escaneia automaticamente!"
    }

    // Teste grátis - mais persuasivo
    if (message.includes("teste") || message.includes("grátis") || message.includes("gratuito")) {
      return "Perfeito! Nosso teste é completamente GRÁTIS! 🎉\n\n✅ **7 dias completos** de acesso\n✅ **Todas as funcionalidades** liberadas\n✅ **Sem cartão de crédito** necessário\n✅ **Suporte completo** incluído\n✅ **Sem compromisso** - cancele quando quiser\n✅ **Dados preservados** se decidir continuar\n\n🚀 **O que você pode fazer:**\n• Criar até 10 QR Codes\n• Testar todas as integrações\n• Acessar analytics completos\n• Usar nossa API\n• Personalizar designs\n\nEm 5 minutos você já está criando seus primeiros QR Codes! Posso te ajudar a começar agora mesmo."
    }

    // Empresa e confiança
    if (message.includes("empresa") || message.includes("confiança") || message.includes("seguro")) {
      return "Somos uma empresa 100% brasileira! 🇧🇷\n\n🏢 **Sobre o QR Hub:**\n• Especialistas em QR Codes dinâmicos\n• Fundada em 2023\n• Equipe técnica experiente\n• Foco em resultados para empresas\n\n🛡️ **Segurança garantida:**\n• Dados seguros - LGPD compliant\n• Criptografia end-to-end\n• Backups automáticos\n• Monitoramento 24/7\n\n⚡ **Confiabilidade:**\n• Uptime 99.9% garantido\n• Infraestrutura na AWS\n• CDN global para velocidade\n• Suporte em português\n\n📞 **Suporte dedicado:**\n• Chat ao vivo\n• Email prioritário\n• Documentação completa\n• Treinamentos personalizados\n\nJá ajudamos centenas de empresas a aumentar suas vendas!"
    }

    // Saudações mais calorosas
    if (
      message.includes("oi") ||
      message.includes("olá") ||
      message.includes("bom dia") ||
      message.includes("boa tarde") ||
      message.includes("boa noite")
    ) {
      return "Oi! Que alegria falar com você! 😊\n\nSou a Valéris, assistente de IA do QR Hub. Estou aqui para te ajudar a descobrir como nossos QR Codes dinâmicos podem revolucionar suas campanhas e aumentar suas vendas!\n\n🎯 **Posso te ajudar com:**\n• Como funciona o sistema\n• Preços e planos detalhados\n• Funcionalidades específicas\n• Estratégias de campanhas\n• Integrações disponíveis\n• Cases de sucesso\n• Teste grátis de 7 dias\n\nO que você gostaria de saber primeiro?"
    }

    // Resposta padrão mais engajadora
    return "Ótima pergunta! 🤔\n\nPosso te ajudar com tudo sobre o QR Hub:\n\n🎯 **Produtos:**\n• QR Codes Dinâmicos\n• Analytics Avançados\n• CRM Integrado\n• Personalização Total\n\n📚 **Recursos:**\n• Estratégias de Campanhas\n• Guias de Integração\n• Melhores Práticas\n• Cases de Sucesso\n\n💰 **Comercial:**\n• Preços e planos\n• Teste grátis de 7 dias\n• Demonstrações personalizadas\n\nO que especificamente te interessa mais? Estou aqui para te ajudar a encontrar a melhor solução!"
  }

  const handleSendMessage = () => {
    if (!inputMessage.trim()) return

    const newMessage = {
      id: messages.length + 1,
      sender: "user",
      text: inputMessage,
      time: new Date().toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" }),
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
            <h2 className="text-2xl font-bold text-slate-900">QR Hub</h2>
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
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-purple-50/30 relative overflow-hidden pt-16">
      <Navigation />

      <section className="relative overflow-hidden bg-gradient-to-br from-purple-50 via-white to-violet-50 py-12 sm:py-16 lg:py-20">
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute -top-40 -right-40 w-80 h-80 bg-purple-200 rounded-full blur-3xl opacity-30 animate-float-gentle"></div>
          <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-violet-200 rounded-full blur-3xl opacity-30 animate-float-gentle-delayed"></div>
          <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-gradient-to-r from-purple-100 to-violet-100 rounded-full blur-3xl opacity-20 animate-parallax-slow"></div>
        </div>

        <div className="container mx-auto px-4 sm:px-6 relative">
          <div className="text-center max-w-4xl mx-auto space-y-6 sm:space-y-8">
            <Badge
              variant="secondary"
              className="bg-purple-100 text-purple-800 border-purple-200 font-medium animate-scale-in animate-button-press cursor-pointer text-xs sm:text-sm"
            >
              <TrendingUp className="w-3 h-3 mr-1" />
              Mais conversões. Menos retrabalho.
            </Badge>
            <h1 className="text-3xl sm:text-4xl lg:text-6xl font-bold text-balance leading-tight text-slate-900 animate-fade-in-up px-2">
              Mais leads capturados.
              <br />
              Menos tempo criando QR Codes.
            </h1>
            <p className="text-lg sm:text-xl text-slate-600 text-pretty max-w-3xl mx-auto animate-fade-in-up animation-delay-200 px-4">
              Com o QR Hub, sua empresa gera mais leads de campanhas offline com QR Codes dinâmicos que se conectam ao
              seu CRM automaticamente.
            </p>
            <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 justify-center animate-fade-in-up animation-delay-400 px-4">
              <Button
                size="lg"
                className="text-base sm:text-lg px-6 sm:px-8 py-3 sm:py-4 bg-gradient-to-r from-purple-600 to-violet-600 hover:from-purple-700 hover:to-violet-700 text-white font-medium animate-hover-lift animate-button-press shadow-lg hover:shadow-xl"
              >
                Teste grátis por 7 dias
                <ArrowRight className="ml-2 h-4 w-4 sm:h-5 sm:w-5" />
              </Button>
              <Button
                variant="outline"
                size="lg"
                className="text-base sm:text-lg px-6 py-3 sm:py-4 border-slate-300 text-slate-700 hover:bg-slate-50 hover:text-slate-900 font-medium bg-transparent animate-hover-lift animate-button-press"
              >
                <Play className="mr-2 h-4 w-4" />
                Ver demonstração
              </Button>
            </div>
            <div className="flex flex-col sm:flex-row items-center justify-center space-y-2 sm:space-y-0 sm:space-x-6 text-sm text-slate-600 animate-fade-in-up animation-delay-600 px-4">
              <div className="flex items-center space-x-2">
                <CheckCircle className="h-4 w-4 text-green-600" />
                <span>Teste grátis por 7 dias</span>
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

          <div className="mt-12 sm:mt-16 relative max-w-6xl mx-auto">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 px-4">
              <div className="bg-white rounded-2xl sm:rounded-3xl p-6 sm:p-8 shadow-xl border border-slate-100 animate-hover-lift group animate-fade-in-up animate-on-scroll">
                <div className="flex items-start justify-between mb-4 sm:mb-6">
                  <div className="w-12 h-12 sm:w-14 sm:h-14 bg-purple-100 rounded-xl sm:rounded-2xl flex items-center justify-center group-hover:scale-110 transition-transform duration-500">
                    <BarChart3 className="h-6 w-6 sm:h-7 sm:w-7 text-purple-600" />
                  </div>
                  <Badge variant="secondary" className="bg-purple-100 text-purple-700 border-purple-200 text-xs">
                    Em tempo real
                  </Badge>
                </div>
                <div className="space-y-3 sm:space-y-4">
                  <h3 className="text-lg sm:text-xl font-bold text-slate-900">Analytics Avançados</h3>
                  <p className="text-slate-600 leading-relaxed text-sm sm:text-base">
                    Rastreie cada scan em tempo real com dashboards inteligentes e métricas de conversão.
                  </p>
                  <div className="bg-purple-50 border border-purple-100 rounded-xl p-3">
                    <div className="text-xl sm:text-2xl font-bold text-purple-600">5.406</div>
                    <div className="text-xs text-purple-500">visualizações este mês</div>
                  </div>
                </div>
              </div>

              <div className="bg-gradient-to-br from-purple-600 via-purple-700 to-violet-700 rounded-2xl sm:rounded-3xl p-6 sm:p-8 text-white shadow-xl hover:shadow-2xl hover:shadow-purple-500/25 animate-hover-lift group animate-fade-in-up animation-delay-200 animate-on-scroll">
                <div className="flex items-start justify-between mb-4 sm:mb-6">
                  <div className="w-12 h-12 sm:w-14 sm:h-14 bg-white/20 backdrop-blur-sm rounded-xl sm:rounded-2xl flex items-center justify-center group-hover:scale-110 group-hover:rotate-12 transition-all duration-500">
                    <QrCode className="h-6 w-6 sm:h-7 sm:w-7 text-white" />
                  </div>
                  <div className="w-3 h-3 bg-white/60 rounded-full animate-loading-pulse"></div>
                </div>
                <div className="space-y-3 sm:space-y-4">
                  <h3 className="text-lg sm:text-xl font-bold text-white drop-shadow-lg">QR Codes Dinâmicos</h3>
                  <p className="text-white drop-shadow-sm leading-relaxed text-sm sm:text-base">
                    Edite destinos sem reimprimir. Personalize cores, logos e call-to-actions para cada campanha.
                  </p>
                  <div className="flex items-center space-x-2 pt-2">
                    <div className="w-6 h-6 sm:w-8 sm:h-8 bg-white/30 rounded-lg animate-float-gentle"></div>
                    <div className="w-6 h-6 sm:w-8 sm:h-8 bg-white/50 rounded-lg animate-float-gentle animation-delay-200"></div>
                    <div className="w-6 h-6 sm:w-8 sm:h-8 bg-white/40 rounded-lg animate-float-gentle animation-delay-400"></div>
                    <div className="w-6 h-6 sm:w-8 sm:h-8 bg-white/60 rounded-lg animate-float-gentle animation-delay-600"></div>
                    <span className="text-xs text-white drop-shadow-sm">∞ cores</span>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-2xl sm:rounded-3xl p-6 sm:p-8 shadow-xl border border-slate-100 animate-hover-lift group animate-fade-in-up animation-delay-400 animate-on-scroll">
                <div className="flex items-start justify-between mb-4 sm:mb-6">
                  <div className="w-12 h-12 sm:w-14 sm:h-14 bg-purple-100 rounded-xl sm:rounded-2xl flex items-center justify-center group-hover:scale-110 transition-transform duration-500">
                    <Users className="h-6 w-6 sm:h-7 sm:w-7 text-purple-600" />
                  </div>
                  <Badge className="bg-purple-500 text-white text-xs">+340%</Badge>
                </div>
                <div className="space-y-3 sm:space-y-4">
                  <h3 className="text-lg sm:text-xl font-bold text-slate-900">CRM Integrado</h3>
                  <p className="text-slate-600 leading-relaxed text-sm sm:text-base">
                    Capture leads automaticamente e qualifique com scoring inteligente direto no seu pipeline.
                  </p>
                  <div className="bg-purple-50 border border-purple-100 rounded-xl p-3">
                    <div className="text-xl sm:text-2xl font-bold">1.847</div>
                    <div className="text-xs text-purple-500">leads este mês</div>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-2xl sm:rounded-3xl p-6 sm:p-8 shadow-xl border border-slate-100 animate-hover-lift group animate-fade-in-up animation-delay-600 animate-on-scroll">
                <div className="flex items-start justify-between mb-4 sm:mb-6">
                  <div className="w-12 h-12 sm:w-14 sm:h-14 bg-purple-100 rounded-xl sm:rounded-2xl flex items-center justify-center group-hover:scale-110 group-hover:rotate-12 transition-all duration-500">
                    <Palette className="h-6 w-6 sm:h-7 sm:w-7 text-purple-600" />
                  </div>
                  <div className="flex space-x-1">
                    <div className="w-3 h-3 bg-purple-500 rounded-full"></div>
                    <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
                    <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                  </div>
                </div>
                <div className="space-y-3 sm:space-y-4">
                  <h3 className="text-lg sm:text-xl font-bold text-slate-900">Personalização Total</h3>
                  <p className="text-slate-600 leading-relaxed text-sm sm:text-base">
                    Cores infinitamente personalizáveis, logos e call-to-actions únicos. Rosa, verde, azul - qualquer
                    cor que sua marca precisar.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="py-12 sm:py-16 bg-slate-900 animate-on-scroll">
        <div className="container mx-auto px-4 sm:px-6">
          <div className="text-center mb-8 sm:mb-12">
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-white mb-4 animate-fade-in-up px-4">
              Como Funciona a Integração
            </h2>
            <p className="text-lg sm:text-xl text-slate-300 animate-fade-in-up animation-delay-200 px-4">
              Fluxo automático de dados do scan até a conversão final
            </p>
          </div>

          <div className="flex flex-col lg:flex-row items-center justify-center gap-6 sm:gap-8 lg:gap-12 max-w-6xl mx-auto px-4">
            <div className="flex flex-col items-center text-center space-y-3 sm:space-y-4 flex-1 animate-fade-in-up">
              <div className="w-14 h-14 sm:w-16 sm:h-16 bg-gradient-to-br from-purple-500 to-purple-600 rounded-xl sm:rounded-2xl flex items-center justify-center animate-hover-lift">
                <QrCode className="h-7 w-7 sm:h-8 sm:w-8 text-white" />
              </div>
              <div>
                <h3 className="text-base sm:text-lg font-bold text-white mb-2">1. Scan</h3>
                <p className="text-slate-300 text-sm">Usuário escaneia QR Code</p>
              </div>
            </div>

            <ArrowRight className="h-5 w-5 sm:h-6 sm:w-6 text-purple-400 rotate-90 lg:rotate-0 animate-float-gentle" />

            <div className="flex flex-col items-center text-center space-y-3 sm:space-y-4 flex-1 animate-fade-in-up animation-delay-200">
              <div className="w-14 h-14 sm:w-16 sm:h-16 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl sm:rounded-2xl flex items-center justify-center animate-hover-lift">
                <BarChart3 className="h-7 w-7 sm:h-8 sm:w-8 text-white" />
              </div>
              <div>
                <h3 className="text-base sm:text-lg font-bold text-white mb-2">2. Captura</h3>
                <p className="text-slate-300 text-sm">Dados são coletados automaticamente</p>
              </div>
            </div>

            <ArrowRight className="h-5 w-5 sm:h-6 sm:w-6 text-purple-400 rotate-90 lg:rotate-0 animate-float-gentle animation-delay-200" />

            <div className="flex flex-col items-center text-center space-y-3 sm:space-y-4 flex-1 animate-fade-in-up animation-delay-400">
              <div className="w-14 h-14 sm:w-16 sm:h-16 bg-gradient-to-br from-green-500 to-green-600 rounded-xl sm:rounded-2xl flex items-center justify-center animate-hover-lift">
                <Users className="h-7 w-7 sm:h-8 sm:w-8 text-white" />
              </div>
              <div>
                <h3 className="text-base sm:text-lg font-bold text-white mb-2">3. Qualifica</h3>
                <p className="text-slate-300 text-sm">Lead é qualificado e enviado ao CRM</p>
              </div>
            </div>

            <ArrowRight className="h-5 w-5 sm:h-6 sm:w-6 text-purple-400 rotate-90 lg:rotate-0 animate-float-gentle animation-delay-400" />

            <div className="flex flex-col items-center text-center space-y-3 sm:space-y-4 flex-1 animate-fade-in-up animation-delay-600">
              <div className="w-14 h-14 sm:w-16 sm:h-16 bg-gradient-to-br from-purple-500 to-violet-600 rounded-xl sm:rounded-2xl flex items-center justify-center animate-hover-lift">
                <Target className="h-7 w-7 sm:h-8 sm:w-8 text-white" />
              </div>
              <div>
                <h3 className="text-base sm:text-lg font-bold text-white mb-2">4. Converte</h3>
                <p className="text-slate-300 text-sm">Automação nutre até conversão</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials Section */}
      <section className="py-12 sm:py-16 bg-gradient-to-br from-slate-50 to-purple-50 animate-on-scroll">
        <div className="container mx-auto px-4 sm:px-6">
          <div className="text-center mb-8 sm:mb-12">
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-slate-900 mb-4 animate-fade-in-up px-4">
              Empresas que já aumentaram suas vendas
            </h2>
            <p className="text-lg sm:text-xl text-slate-600 animate-fade-in-up animation-delay-200 px-4">
              Veja como nossos clientes transformaram campanhas offline em leads qualificados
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
                "Aumentamos nossa captação de leads em 340% usando QR Codes dinâmicos em eventos. O melhor é que todos
                os dados vão direto para nosso CRM!"
              </p>
              <div className="flex items-center space-x-1">
                {[...Array(5)].map((_, i) => (
                  <div key={i} className="w-3 h-3 sm:w-4 sm:h-4 bg-purple-400 rounded-full"></div>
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
                "Colocamos QR Codes nas placas dos imóveis e agora sabemos exatamente quantas pessoas visitaram cada
                propriedade. Vendas aumentaram 180%!"
              </p>
              <div className="flex items-center space-x-1">
                {[...Array(5)].map((_, i) => (
                  <div key={i} className="w-3 h-3 sm:w-4 sm:h-4 bg-purple-400 rounded-full"></div>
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
                "Nosso cardápio digital via QR Code não só reduziu custos de impressão, mas também nos deu dados
                valiosos sobre preferências dos clientes."
              </p>
              <div className="flex items-center space-x-1">
                {[...Array(5)].map((_, i) => (
                  <div key={i} className="w-3 h-3 sm:w-4 sm:h-4 bg-purple-400 rounded-full"></div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section id="precos" className="py-12 sm:py-16 bg-white animate-on-scroll">
        <div className="container mx-auto px-4 sm:px-6">
          <div className="text-center mb-8 sm:mb-12">
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-slate-900 mb-4 animate-fade-in-up px-4">
              Planos que crescem com sua empresa
            </h2>
            <p className="text-lg sm:text-xl text-slate-600 animate-fade-in-up animation-delay-200 px-4">
              Escolha o plano ideal para suas necessidades. Todos com 7 dias grátis!
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8 max-w-7xl mx-auto">
            {/* Start Plan */}
            <div className="bg-white rounded-xl sm:rounded-2xl p-6 sm:p-8 border-2 border-slate-200 hover:border-purple-300 transition-colors animate-hover-lift animate-fade-in-up">
              <div className="text-center mb-6 sm:mb-8">
                <h3 className="text-lg sm:text-xl font-bold text-slate-900 mb-2">Start</h3>
                <div className="mb-4">
                  <span className="text-2xl sm:text-3xl font-bold text-slate-900">R$ 70</span>
                  <span className="text-slate-600">/mês</span>
                </div>
                <p className="text-sm text-slate-600">R$ 672/ano (2 meses grátis)</p>
              </div>
              <ul className="space-y-3 mb-6 sm:mb-8">
                <li className="flex items-center space-x-3">
                  <CheckCircle className="h-4 w-4 sm:h-5 sm:w-5 text-green-600 flex-shrink-0" />
                  <span className="text-slate-700 text-sm sm:text-base">10 usuários inclusos</span>
                </li>
                <li className="flex items-center space-x-3">
                  <CheckCircle className="h-4 w-4 sm:h-5 sm:w-5 text-green-600 flex-shrink-0" />
                  <span className="text-slate-700 text-sm sm:text-base">Gerador de QR Code</span>
                </li>
                <li className="flex items-center space-x-3">
                  <CheckCircle className="h-4 w-4 sm:h-5 sm:w-5 text-green-600 flex-shrink-0" />
                  <span className="text-slate-700 text-sm sm:text-base">Gerenciamento básico</span>
                </li>
                <li className="flex items-center space-x-3">
                  <CheckCircle className="h-4 w-4 sm:h-5 sm:w-5 text-green-600 flex-shrink-0" />
                  <span className="text-slate-700 text-sm sm:text-base">Suporte por email</span>
                </li>
              </ul>
              <Button className="w-full bg-purple-600 hover:bg-purple-700 text-white text-sm sm:text-base">
                Começar teste grátis
              </Button>
            </div>

            {/* Advanced Plan */}
            <div className="bg-white rounded-xl sm:rounded-2xl p-6 sm:p-8 border-2 border-slate-200 hover:border-purple-300 transition-colors animate-hover-lift animate-fade-in-up animation-delay-200">
              <div className="text-center mb-6 sm:mb-8">
                <h3 className="text-lg sm:text-xl font-bold text-slate-900 mb-2">Avançado</h3>
                <div className="mb-4">
                  <span className="text-2xl sm:text-3xl font-bold text-slate-900">R$ 100</span>
                  <span className="text-slate-600">/mês</span>
                </div>
                <p className="text-sm text-slate-600">R$ 960/ano (2 meses grátis)</p>
              </div>
              <ul className="space-y-3 mb-6 sm:mb-8">
                <li className="flex items-center space-x-3">
                  <CheckCircle className="h-4 w-4 sm:h-5 sm:w-5 text-green-600 flex-shrink-0" />
                  <span className="text-slate-700 text-sm sm:text-base">20 usuários inclusos</span>
                </li>
                <li className="flex items-center space-x-3">
                  <CheckCircle className="h-4 w-4 sm:h-5 sm:w-5 text-green-600 flex-shrink-0" />
                  <span className="text-slate-700 text-sm sm:text-base">QR codes ilimitados</span>
                </li>
                <li className="flex items-center space-x-3">
                  <CheckCircle className="h-4 w-4 sm:h-5 sm:w-5 text-green-600 flex-shrink-0" />
                  <span className="text-slate-700 text-sm sm:text-base">Customização avançada</span>
                </li>
                <li className="flex items-center space-x-3">
                  <CheckCircle className="h-4 w-4 sm:h-5 sm:w-5 text-green-600 flex-shrink-0" />
                  <span className="text-slate-700 text-sm sm:text-base">Analytics completo</span>
                </li>
              </ul>
              <Button className="w-full bg-purple-600 hover:bg-purple-700 text-white text-sm sm:text-base">
                Começar teste grátis
              </Button>
            </div>

            {/* Master Hub Plan - Most Popular */}
            <div className="bg-gradient-to-br from-purple-600 to-violet-600 rounded-xl sm:rounded-2xl p-6 sm:p-8 text-white relative animate-hover-lift animate-fade-in-up animation-delay-400 sm:col-span-2 lg:col-span-1">
              <div className="absolute -top-3 sm:-top-4 left-1/2 transform -translate-x-1/2">
                <Badge className="bg-purple-500 text-white border-purple-400 text-xs">Mais Popular</Badge>
              </div>
              <div className="text-center mb-6 sm:mb-8">
                <h3 className="text-lg sm:text-xl font-bold mb-2">Master Hub</h3>
                <div className="mb-4">
                  <span className="text-2xl sm:text-3xl font-bold">R$ 180,99</span>
                  <span className="text-purple-100">/mês</span>
                </div>
                <p className="text-sm text-purple-100">R$ 1.735,90/ano (2 meses grátis)</p>
              </div>
              <ul className="space-y-3 mb-6 sm:mb-8">
                <li className="flex items-center space-x-3">
                  <CheckCircle className="h-4 w-4 sm:h-5 sm:w-5 text-green-300 flex-shrink-0" />
                  <span className="text-sm sm:text-base">50 usuários inclusos</span>
                </li>
                <li className="flex items-center space-x-3">
                  <CheckCircle className="h-4 w-4 sm:h-5 sm:w-5 text-green-300 flex-shrink-0" />
                  <span className="text-sm sm:text-base">Campanhas avançadas</span>
                </li>
                <li className="flex items-center space-x-3">
                  <CheckCircle className="h-4 w-4 sm:h-5 sm:w-5 text-green-300 flex-shrink-0" />
                  <span className="text-sm sm:text-base">CRM de Leads completo</span>
                </li>
                <li className="flex items-center space-x-3">
                  <CheckCircle className="h-4 w-4 sm:h-5 sm:w-5 text-green-300 flex-shrink-0" />
                  <span className="text-sm sm:text-base">Suporte 24/7</span>
                </li>
              </ul>
              <Button className="w-full bg-white text-purple-600 hover:bg-purple-50 text-sm sm:text-base">
                Começar teste grátis
              </Button>
            </div>

            {/* Custom Hub Plan */}
            <div className="bg-white rounded-xl sm:rounded-2xl p-6 sm:p-8 border-2 border-slate-200 hover:border-purple-300 transition-colors animate-hover-lift animate-fade-in-up animation-delay-600">
              <div className="text-center mb-6 sm:mb-8">
                <h3 className="text-lg sm:text-xl font-bold text-slate-900 mb-2">Custom Hub</h3>
                <div className="mb-4">
                  <span className="text-2xl sm:text-3xl font-bold text-slate-900">R$ 299,99</span>
                  <span className="text-slate-600">/mês</span>
                </div>
                <p className="text-sm text-slate-600">80 usuários + R$ 5/adicional</p>
              </div>
              <ul className="space-y-3 mb-6 sm:mb-8">
                <li className="flex items-center space-x-3">
                  <CheckCircle className="h-4 w-4 sm:h-5 sm:w-5 text-green-600 flex-shrink-0" />
                  <span className="text-slate-700 text-sm sm:text-base">Usuários ilimitados</span>
                </li>
                <li className="flex items-center space-x-3">
                  <CheckCircle className="h-4 w-4 sm:h-5 sm:w-5 text-green-600 flex-shrink-0" />
                  <span className="text-slate-700 text-sm sm:text-base">Recursos personalizados</span>
                </li>
                <li className="flex items-center space-x-3">
                  <CheckCircle className="h-4 w-4 sm:h-5 sm:w-5 text-green-600 flex-shrink-0" />
                  <span className="text-slate-700 text-sm sm:text-base">Suporte dedicado</span>
                </li>
                <li className="flex items-center space-x-3">
                  <CheckCircle className="h-4 w-4 sm:h-5 sm:w-5 text-green-600 flex-shrink-0" />
                  <span className="text-slate-700 text-sm sm:text-base">Consultoria estratégica</span>
                </li>
              </ul>
              <Button className="w-full bg-purple-600 hover:bg-purple-700 text-white text-sm sm:text-base">
                Falar com especialista
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section className="py-16 bg-slate-50 animate-on-scroll">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl lg:text-4xl font-bold text-slate-900 mb-4 animate-fade-in-up">
              Perguntas Frequentes
            </h2>
            <p className="text-xl text-slate-600 animate-fade-in-up animation-delay-200">
              Tire suas dúvidas sobre o QR Hub
            </p>
          </div>

          <div className="max-w-3xl mx-auto space-y-4">
            {[
              {
                question: "Como funciona o teste grátis de 7 dias?",
                answer:
                  "Você tem acesso completo a todas as funcionalidades por 7 dias, sem precisar inserir cartão de crédito. Pode cancelar a qualquer momento sem custos.",
              },
              {
                question: "Posso integrar com meu CRM atual?",
                answer:
                  "Sim! Temos integrações nativas com Salesforce, HubSpot, Pipedrive, RD Station e muitos outros. Também oferecemos API completa para integrações customizadas.",
              },
              {
                question: "Quantos QR Codes posso criar?",
                answer:
                  "No plano Start você tem limite de QR Codes. Nos planos Avançado e superiores, você pode criar QR Codes ilimitados.",
              },
              {
                question: "Os dados dos leads ficam seguros?",
                answer:
                  "Absolutamente! Somos 100% compatíveis com a LGPD, usamos criptografia end-to-end e nossa infraestrutura fica na AWS com backups automáticos.",
              },
              {
                question: "Posso personalizar completamente os QR Codes?",
                answer:
                  "Sim! Você pode personalizar cores, adicionar seu logo, escolher formatos diferentes e até criar call-to-actions únicos para cada campanha.",
              },
            ].map((faq, index) => (
              <div
                key={index}
                className="bg-white rounded-lg border border-slate-200 animate-fade-in-up"
                style={{ animationDelay: `${index * 100}ms` }}
              >
                <button
                  onClick={() => toggleFaq(index)}
                  className="w-full px-6 py-4 text-left flex items-center justify-between hover:bg-slate-50 transition-colors"
                >
                  <span className="font-medium text-slate-900">{faq.question}</span>
                  <ChevronDown
                    className={`h-5 w-5 text-slate-500 transition-transform ${openFaq === index ? "rotate-180" : ""}`}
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

      {/* Lead Capture Form */}
      <section className="py-16 bg-gradient-to-br from-purple-600 to-violet-600 animate-on-scroll">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto text-center text-white">
            <h2 className="text-3xl lg:text-4xl font-bold mb-4 animate-fade-in-up">
              Pronto para aumentar suas vendas?
            </h2>
            <p className="text-xl text-purple-100 mb-8 animate-fade-in-up animation-delay-200">
              Comece seu teste grátis agora e veja como o QR Hub pode transformar suas campanhas
            </p>

            <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-8 max-w-2xl mx-auto animate-fade-in-up animation-delay-400">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                <input
                  type="text"
                  placeholder="Seu nome completo"
                  className="px-4 py-3 rounded-lg bg-white/20 border border-white/30 text-white placeholder-white/70 focus:outline-none focus:ring-2 focus:ring-white/50"
                />
                <input
                  type="email"
                  placeholder="Seu melhor email"
                  className="px-4 py-3 rounded-lg bg-white/20 border border-white/30 text-white placeholder-white/70 focus:outline-none focus:ring-2 focus:ring-white/50"
                />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                <input
                  type="tel"
                  placeholder="WhatsApp"
                  className="px-4 py-3 rounded-lg bg-white/20 border border-white/30 text-white placeholder-white/70 focus:outline-none focus:ring-2 focus:ring-white/50"
                />
                <input
                  type="text"
                  placeholder="Nome da empresa"
                  className="px-4 py-3 rounded-lg bg-white/20 border border-white/30 text-white placeholder-white/70 focus:outline-none focus:ring-2 focus:ring-white/50"
                />
              </div>
              <Button size="lg" className="w-full bg-white text-purple-600 hover:bg-purple-50 font-medium">
                Começar teste grátis de 7 dias
                <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
              <p className="text-sm text-purple-100 mt-4">
                ✅ Sem cartão de crédito • ✅ Sem compromisso • ✅ Suporte em português
              </p>
            </div>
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
                <span className="text-xl font-bold">QR Hub</span>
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
              <h4 className="font-bold text-lg mb-6">Produtos</h4>
              <ul className="space-y-3">
                <li>
                  <a href="/produtos/qr-dinamicos" className="text-slate-300 hover:text-white transition-colors">
                    QR Codes Dinâmicos
                  </a>
                </li>
                <li>
                  <a href="/produtos/analytics" className="text-slate-300 hover:text-white transition-colors">
                    Analytics Avançados
                  </a>
                </li>
                <li>
                  <a href="/produtos/crm" className="text-slate-300 hover:text-white transition-colors">
                    CRM Integrado
                  </a>
                </li>
                <li>
                  <a href="/produtos/personalizacao" className="text-slate-300 hover:text-white transition-colors">
                    Personalização
                  </a>
                </li>
              </ul>
            </div>

            <div>
              <h4 className="font-bold text-lg mb-6">Recursos</h4>
              <ul className="space-y-3">
                <li>
                  <a href="/recursos/geracao" className="text-slate-300 hover:text-white transition-colors">
                    Geração de QR Codes
                  </a>
                </li>
                <li>
                  <a href="/recursos/rastreamento" className="text-slate-300 hover:text-white transition-colors">
                    Rastreamento
                  </a>
                </li>
                <li>
                  <a href="/recursos/campanhas" className="text-slate-300 hover:text-white transition-colors">
                    Campanhas
                  </a>
                </li>
                <li>
                  <a href="/recursos/integracoes" className="text-slate-300 hover:text-white transition-colors">
                    Integrações
                  </a>
                </li>
              </ul>
            </div>

            <div>
              <h4 className="font-bold text-lg mb-6">Suporte</h4>
              <ul className="space-y-3">
                <li>
                  <a href="/ajuda" className="text-slate-300 hover:text-white transition-colors">
                    Central de Ajuda
                  </a>
                </li>
                <li>
                  <a href="/documentacao" className="text-slate-300 hover:text-white transition-colors">
                    Documentação
                  </a>
                </li>
                <li>
                  <a href="/contato" className="text-slate-300 hover:text-white transition-colors">
                    Contato
                  </a>
                </li>
                <li>
                  <a href="/status" className="text-slate-300 hover:text-white transition-colors">
                    Status do Sistema
                  </a>
                </li>
              </ul>
            </div>
          </div>

          <div className="border-t border-slate-800 pt-8">
            <div className="flex flex-col md:flex-row items-center justify-between">
              <p className="text-slate-400 text-sm">© 2024 QR Hub. Todos os direitos reservados.</p>
              <div className="flex space-x-6 mt-4 md:mt-0">
                <a href="/privacidade" className="text-slate-400 hover:text-white text-sm transition-colors">
                  Privacidade
                </a>
                <a href="/termos" className="text-slate-400 hover:text-white text-sm transition-colors">
                  Termos
                </a>
                <a href="/cookies" className="text-slate-400 hover:text-white text-sm transition-colors">
                  Cookies
                </a>
              </div>
            </div>
          </div>
        </div>
      </footer>

      {isChatOpen && (
        <div className="fixed bottom-20 sm:bottom-24 right-4 sm:right-6 w-[calc(100vw-2rem)] sm:w-96 max-w-sm sm:max-w-none h-[70vh] sm:h-[500px] bg-white rounded-xl sm:rounded-2xl shadow-2xl border border-slate-200 z-50 flex flex-col animate-scale-in">
          <div className="bg-gradient-to-r from-purple-600 to-violet-600 text-white p-3 sm:p-4 rounded-t-xl sm:rounded-t-2xl flex items-center justify-between">
            <div className="flex items-center space-x-2 sm:space-x-3">
              <div className="w-7 h-7 sm:w-8 sm:h-8 bg-white/20 rounded-full flex items-center justify-center">
                <span className="text-xs sm:text-sm font-bold">V</span>
              </div>
              <div>
                <h4 className="font-bold text-sm sm:text-base">Valéris</h4>
                <p className="text-xs text-purple-100">Assistente de QR Codes</p>
              </div>
            </div>
            <button
              onClick={() => setIsChatOpen(false)}
              className="text-white/80 hover:text-white transition-colors text-lg"
            >
              ✕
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

      <button
        onClick={() => setIsChatOpen(!isChatOpen)}
        className="fixed bottom-4 sm:bottom-6 right-4 sm:right-6 w-12 h-12 sm:w-14 sm:h-14 bg-gradient-to-r from-purple-600 to-violet-600 text-white rounded-full shadow-lg hover:shadow-xl transition-all duration-300 flex items-center justify-center z-50 animate-hover-lift animate-button-press text-lg sm:text-xl"
      >
        {isChatOpen ? "✕" : "💬"}
      </button>
    </div>
  )
}
