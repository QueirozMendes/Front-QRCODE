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
  Menu,
  Zap,
  Target,
  Code,
} from "lucide-react"
import { useState, useEffect } from "react"
import Link from "next/link"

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
    <div className="min-h-screen bg-background">
      <header className="border-b border-slate-200 backdrop-blur-apple sticky top-0 z-50 shadow-sm">
        <div className="container mx-auto px-6 h-16 flex items-center justify-between">
          {/* Logo */}
          <div className="flex items-center space-x-3 animate-fade-in">
            <div className="w-10 h-10 bg-gradient-to-br from-purple-600 to-purple-700 rounded-lg flex items-center justify-center animate-hover-lift">
              <QrCode className="h-6 w-6 text-white" />
            </div>
            <span className="text-xl font-bold text-slate-900">QR Hub</span>
          </div>

          {/* Navigation Menu */}
          <nav className="hidden lg:flex items-center space-x-8">
            <div className="relative group">
              <button className="flex items-center space-x-1 text-slate-700 hover:text-purple-600 transition-colors font-medium py-2">
                <span>Produtos</span>
                <ChevronDown className="h-4 w-4 transition-transform group-hover:rotate-180" />
              </button>
              <div className="absolute top-full left-0 mt-2 w-64 bg-white rounded-lg shadow-lg border border-slate-200 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-50">
                <div className="p-2">
                  <Link
                    href="/produtos/qr-dinamicos"
                    className="flex items-center space-x-3 p-3 rounded-lg hover:bg-purple-50 transition-colors"
                  >
                    <QrCode className="h-5 w-5 text-purple-600" />
                    <div>
                      <div className="font-medium text-slate-900">QR Codes Dinâmicos</div>
                      <div className="text-sm text-slate-600">Edite destinos sem reimprimir</div>
                    </div>
                  </Link>
                  <Link
                    href="/produtos/analytics"
                    className="flex items-center space-x-3 p-3 rounded-lg hover:bg-purple-50 transition-colors"
                  >
                    <BarChart3 className="h-5 w-5 text-purple-600" />
                    <div>
                      <div className="font-medium text-slate-900">Analytics Avançados</div>
                      <div className="text-sm text-slate-600">Métricas em tempo real</div>
                    </div>
                  </Link>
                  <Link
                    href="/produtos/crm"
                    className="flex items-center space-x-3 p-3 rounded-lg hover:bg-purple-50 transition-colors"
                  >
                    <Users className="h-5 w-5 text-purple-600" />
                    <div>
                      <div className="font-medium text-slate-900">CRM Integrado</div>
                      <div className="text-sm text-slate-600">Capture leads automaticamente</div>
                    </div>
                  </Link>
                  <Link
                    href="/produtos/personalizacao"
                    className="flex items-center space-x-3 p-3 rounded-lg hover:bg-purple-50 transition-colors"
                  >
                    <Palette className="h-5 w-5 text-purple-600" />
                    <div>
                      <div className="font-medium text-slate-900">Personalização Total</div>
                      <div className="text-sm text-slate-600">Cores e logos infinitos</div>
                    </div>
                  </Link>
                  <Link
                    href="/produtos"
                    className="flex items-center space-x-3 p-3 rounded-lg hover:bg-purple-50 transition-colors border-t border-slate-100 mt-2 pt-3"
                  >
                    <ArrowRight className="h-5 w-5 text-purple-600" />
                    <div>
                      <div className="font-medium text-slate-900">Ver Todos os Produtos</div>
                      <div className="text-sm text-slate-600">Página completa de produtos</div>
                    </div>
                  </Link>
                </div>
              </div>
            </div>

            <div className="relative group">
              <button className="flex items-center space-x-1 text-slate-700 hover:text-purple-600 transition-colors font-medium py-2">
                <span>Recursos</span>
                <ChevronDown className="h-4 w-4 transition-transform group-hover:rotate-180" />
              </button>
              <div className="absolute top-full left-0 mt-2 w-64 bg-white rounded-lg shadow-lg border border-slate-200 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-50">
                <div className="p-2">
                  <Link
                    href="/recursos/geracao"
                    className="flex items-center space-x-3 p-3 rounded-lg hover:bg-purple-50 transition-colors"
                  >
                    <Zap className="h-5 w-5 text-purple-600" />
                    <div>
                      <div className="font-medium text-slate-900">Geração de QR Codes</div>
                      <div className="text-sm text-slate-600">Guias e melhores práticas</div>
                    </div>
                  </Link>
                  <Link
                    href="/recursos/rastreamento"
                    className="flex items-center space-x-3 p-3 rounded-lg hover:bg-purple-50 transition-colors"
                  >
                    <BarChart3 className="h-5 w-5 text-purple-600" />
                    <div>
                      <div className="font-medium text-slate-900">Rastreamento</div>
                      <div className="text-sm text-slate-600">Analytics e métricas</div>
                    </div>
                  </Link>
                  <Link
                    href="/recursos/campanhas"
                    className="flex items-center space-x-3 p-3 rounded-lg hover:bg-purple-50 transition-colors"
                  >
                    <Target className="h-5 w-5 text-purple-600" />
                    <div>
                      <div className="font-medium text-slate-900">Campanhas</div>
                      <div className="text-sm text-slate-600">Estratégias de marketing</div>
                    </div>
                  </Link>
                  <Link
                    href="/recursos/integracoes"
                    className="flex items-center space-x-3 p-3 rounded-lg hover:bg-purple-50 transition-colors"
                  >
                    <Code className="h-5 w-5 text-purple-600" />
                    <div>
                      <div className="font-medium text-slate-900">Integrações</div>
                      <div className="text-sm text-slate-600">APIs e conectores</div>
                    </div>
                  </Link>
                  <Link
                    href="/recursos"
                    className="flex items-center space-x-3 p-3 rounded-lg hover:bg-purple-50 transition-colors border-t border-slate-100 mt-2 pt-3"
                  >
                    <ArrowRight className="h-5 w-5 text-purple-600" />
                    <div>
                      <div className="font-medium text-slate-900">Todos os Recursos</div>
                      <div className="text-sm text-slate-600">Centro de recursos completo</div>
                    </div>
                  </Link>
                </div>
              </div>
            </div>

            <a
              href="#precos"
              onClick={(e) => {
                e.preventDefault()
                document.getElementById("precos")?.scrollIntoView({ behavior: "smooth" })
              }}
              className="text-slate-700 hover:text-purple-600 transition-colors font-medium py-2"
            >
              Preços
            </a>
            <a
              href="#suporte"
              onClick={(e) => {
                e.preventDefault()
                document.getElementById("suporte")?.scrollIntoView({ behavior: "smooth" })
              }}
              className="text-slate-700 hover:text-purple-600 transition-colors font-medium py-2"
            >
              Suporte
            </a>
          </nav>

          {/* Action Buttons */}
          <div className="flex items-center space-x-3">
            <div className="relative group hidden md:block">
              <button className="flex items-center space-x-1 text-slate-700 hover:text-purple-600 transition-colors font-medium py-2 px-3 rounded-lg hover:bg-slate-50">
                <span>Login</span>
              </button>
            </div>
            <Button
              variant="outline"
              size="sm"
              className="border-purple-200 text-purple-600 hover:bg-purple-50 hover:border-purple-300 hover:text-black font-medium hidden sm:inline-flex bg-transparent"
            >
              Teste grátis
            </Button>
            <Button size="sm" className="bg-purple-600 hover:bg-purple-700 text-white font-medium">
              Fale com especialista
            </Button>
          </div>

          {/* Mobile Menu Button */}
          <button className="lg:hidden p-2 text-slate-600 hover:text-slate-900">
            <Menu className="h-6 w-6" />
          </button>
        </div>
      </header>

      <section className="relative overflow-hidden bg-gradient-to-br from-purple-50 via-white to-violet-50 py-8 lg:py-16">
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute -top-40 -right-40 w-80 h-80 bg-purple-200 rounded-full blur-3xl opacity-30 animate-float-gentle"></div>
          <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-violet-200 rounded-full blur-3xl opacity-30 animate-float-gentle-delayed"></div>
          <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-gradient-to-r from-purple-100 to-violet-100 rounded-full blur-3xl opacity-20 animate-parallax-slow"></div>
        </div>

        <div className="container mx-auto px-4 relative">
          <div className="text-center max-w-4xl mx-auto space-y-8">
            <Badge
              variant="secondary"
              className="bg-purple-100 text-purple-800 border-purple-200 font-medium animate-scale-in animate-button-press cursor-pointer"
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
                className="text-lg px-8 bg-gradient-to-r from-purple-600 to-violet-600 hover:from-purple-700 hover:to-violet-700 text-white font-medium animate-hover-lift animate-button-press shadow-lg hover:shadow-xl"
              >
                Teste grátis por 7 dias
                <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
              <Button
                variant="outline"
                size="lg"
                className="text-lg px-6 border-slate-300 text-slate-700 hover:bg-slate-50 hover:text-slate-900 font-medium bg-transparent animate-hover-lift animate-button-press"
              >
                <Play className="mr-2 h-4 w-4" />
                Ver demonstração
              </Button>
            </div>
            <div className="flex items-center justify-center space-x-6 text-sm text-slate-600 animate-fade-in-up animation-delay-600">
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

          <div className="mt-16 relative max-w-6xl mx-auto">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <div className="bg-white rounded-3xl p-8 shadow-xl border border-slate-100 animate-hover-lift group animate-fade-in-up animate-on-scroll">
                <div className="flex items-start justify-between mb-6">
                  <div className="w-14 h-14 bg-purple-100 rounded-2xl flex items-center justify-center group-hover:scale-110 transition-transform duration-500">
                    <BarChart3 className="h-7 w-7 text-purple-600" />
                  </div>
                  <Badge variant="secondary" className="bg-purple-100 text-purple-700 border-purple-200">
                    Em tempo real
                  </Badge>
                </div>
                <div className="space-y-4">
                  <h3 className="text-xl font-bold text-slate-900">Analytics Avançados</h3>
                  <p className="text-slate-600 leading-relaxed">
                    Rastreie cada scan em tempo real com dashboards inteligentes e métricas de conversão.
                  </p>
                  <div className="bg-purple-50 border border-purple-100 rounded-xl p-3">
                    <div className="text-2xl font-bold text-purple-600">5.406</div>
                    <div className="text-xs text-purple-500">visualizações este mês</div>
                  </div>
                </div>
              </div>

              <div className="bg-gradient-to-br from-purple-600 via-purple-700 to-violet-700 rounded-3xl p-8 text-white shadow-xl hover:shadow-2xl hover:shadow-purple-500/25 animate-hover-lift group animate-fade-in-up animation-delay-200 animate-on-scroll">
                <div className="flex items-start justify-between mb-6">
                  <div className="w-14 h-14 bg-white/20 backdrop-blur-sm rounded-2xl flex items-center justify-center group-hover:scale-110 group-hover:rotate-12 transition-all duration-500">
                    <QrCode className="h-7 w-7 text-white" />
                  </div>
                  <div className="w-3 h-3 bg-white/60 rounded-full animate-loading-pulse"></div>
                </div>
                <div className="space-y-4">
                  <h3 className="text-xl font-bold text-white drop-shadow-lg">QR Codes Dinâmicos</h3>
                  <p className="text-white drop-shadow-sm leading-relaxed">
                    Edite destinos sem reimprimir. Personalize cores, logos e call-to-actions para cada campanha.
                  </p>
                  <div className="flex items-center space-x-2 pt-2">
                    <div className="w-8 h-8 bg-white/30 rounded-lg animate-float-gentle"></div>
                    <div className="w-8 h-8 bg-white/50 rounded-lg animate-float-gentle animation-delay-200"></div>
                    <div className="w-8 h-8 bg-white/40 rounded-lg animate-float-gentle animation-delay-400"></div>
                    <div className="w-8 h-8 bg-white/60 rounded-lg animate-float-gentle animation-delay-600"></div>
                    <span className="text-xs text-white drop-shadow-sm">∞ cores</span>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-3xl p-8 shadow-xl border border-slate-100 animate-hover-lift group animate-fade-in-up animation-delay-400 animate-on-scroll">
                <div className="flex items-start justify-between mb-6">
                  <div className="w-14 h-14 bg-purple-100 rounded-2xl flex items-center justify-center group-hover:scale-110 transition-transform duration-500">
                    <Users className="h-7 w-7 text-purple-600" />
                  </div>
                  <Badge className="bg-purple-500 text-white">+340%</Badge>
                </div>
                <div className="space-y-4">
                  <h3 className="text-xl font-bold text-slate-900">CRM Integrado</h3>
                  <p className="text-slate-600 leading-relaxed">
                    Capture leads automaticamente e qualifique com scoring inteligente direto no seu pipeline.
                  </p>
                  <div className="bg-purple-50 border border-purple-100 rounded-xl p-3">
                    <div className="text-2xl font-bold">1.847</div>
                    <div className="text-xs text-purple-500">leads este mês</div>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-3xl p-8 shadow-xl border border-slate-100 animate-hover-lift group animate-fade-in-up animation-delay-600 animate-on-scroll">
                <div className="flex items-start justify-between mb-6">
                  <div className="w-14 h-14 bg-purple-100 rounded-2xl flex items-center justify-center group-hover:scale-110 group-hover:rotate-12 transition-all duration-500">
                    <Palette className="h-7 w-7 text-purple-600" />
                  </div>
                  <div className="flex space-x-1">
                    <div className="w-3 h-3 bg-purple-500 rounded-full"></div>
                    <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
                    <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                  </div>
                </div>
                <div className="space-y-4">
                  <h3 className="text-xl font-bold text-slate-900">Personalização Total</h3>
                  <p className="text-slate-600 leading-relaxed">
                    Cores infinitamente personalizáveis, logos e call-to-actions únicos. Rosa, verde, azul - qualquer
                    cor que sua marca precisar.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Integration Flow Section */}
      <section className="py-16 bg-slate-900 animate-on-scroll">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl lg:text-4xl font-bold text-white mb-4 animate-fade-in-up">
              Como Funciona a Integração
            </h2>
            <p className="text-xl text-slate-300 animate-fade-in-up animation-delay-200">
              Fluxo automático de dados do scan até a conversão final
            </p>
          </div>

          <div className="flex flex-col lg:flex-row items-center justify-center gap-8 lg:gap-12 max-w-6xl mx-auto">
            <div className="flex flex-col items-center text-center space-y-4 flex-1 animate-fade-in-up">
              <div className="w-16 h-16 bg-gradient-to-br from-purple-500 to-purple-600 rounded-2xl flex items-center justify-center animate-hover-lift">
                <QrCode className="h-8 w-8 text-white" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-white mb-2">1. Scan</h3>
                <p className="text-slate-300 text-sm">Usuário escaneia QR Code</p>
              </div>
            </div>

            <ArrowRight className="h-6 w-6 text-purple-400 rotate-90 lg:rotate-0 animate-float-gentle" />

            <div className="flex flex-col items-center text-center space-y-4 flex-1 animate-fade-in-up animation-delay-200">
              <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-blue-600 rounded-2xl flex items-center justify-center animate-hover-lift">
                <BarChart3 className="h-8 w-8 text-white" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-white mb-2">2. Captura</h3>
                <p className="text-slate-300 text-sm">Dados são coletados automaticamente</p>
              </div>
            </div>

            <ArrowRight className="h-6 w-6 text-purple-400 rotate-90 lg:rotate-0 animate-float-gentle animation-delay-200" />

            <div className="flex flex-col items-center text-center space-y-4 flex-1 animate-fade-in-up animation-delay-400">
              <div className="w-16 h-16 bg-gradient-to-br from-green-500 to-green-600 rounded-2xl flex items-center justify-center animate-hover-lift">
                <Users className="h-8 w-8 text-white" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-white mb-2">3. Qualifica</h3>
                <p className="text-slate-300 text-sm">Lead é qualificado e enviado ao CRM</p>
              </div>
            </div>

            <ArrowRight className="h-6 w-6 text-purple-400 rotate-90 lg:rotate-0 animate-float-gentle animation-delay-400" />

            <div className="flex flex-col items-center text-center space-y-4 flex-1 animate-fade-in-up animation-delay-600">
              <div className="w-16 h-16 bg-gradient-to-br from-purple-500 to-violet-600 rounded-2xl flex items-center justify-center animate-hover-lift">
                <Target className="h-8 w-8 text-white" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-white mb-2">4. Converte</h3>
                <p className="text-slate-300 text-sm">Automação nutre até conversão</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Rest of the component continues... */}
      <div className="py-16">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-3xl font-bold text-slate-900 mb-8">Mais seções em breve...</h2>
          <p className="text-slate-600">O restante do conteúdo será adicionado nas próximas atualizações.</p>
        </div>
      </div>
    </div>
  )
}
