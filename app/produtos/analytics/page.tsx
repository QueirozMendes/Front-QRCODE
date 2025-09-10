import type { Metadata } from "next"
import Link from "next/link"
import {
  ArrowRight,
  QrCode,
  BarChart3,
  TrendingUp,
  MapPin,
  Smartphone,
  Users,
  CheckCircle,
  Clock,
  Target,
  ChevronDown,
  Palette,
  Zap,
  Code,
  Menu,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"

export const metadata: Metadata = {
  title: "Analytics Avançados para QR Codes - Métricas e Insights | QR Hub",
  description:
    "Dashboards inteligentes com métricas de conversão, geolocalização e performance em tempo real. Otimize suas campanhas com dados precisos.",
  keywords:
    "analytics QR code, métricas QR code, dashboard QR code, rastreamento campanhas, geolocalização QR, conversão QR code, ROI marketing",
  openGraph: {
    title: "Analytics Avançados - Transforme Dados em Resultados",
    description:
      "Acompanhe cada scan, analise comportamento e otimize campanhas com dashboards inteligentes e insights acionáveis.",
    type: "website",
  },
}

const metrics = [
  {
    icon: BarChart3,
    title: "Scans em Tempo Real",
    description: "Monitore cada interação com seus QR Codes instantaneamente",
    value: "1.247",
    change: "+23%",
    period: "últimas 24h",
  },
  {
    icon: TrendingUp,
    title: "Taxa de Conversão",
    description: "Acompanhe quantos scans se transformam em ações",
    value: "23.4%",
    change: "+5.2%",
    period: "vs. mês anterior",
  },
  {
    icon: MapPin,
    title: "Geolocalização",
    description: "Veja onde seus QR Codes estão sendo mais escaneados",
    value: "15",
    change: "cidades",
    period: "esta semana",
  },
  {
    icon: Smartphone,
    title: "Dispositivos",
    description: "Analise quais dispositivos seu público mais utiliza",
    value: "78%",
    change: "mobile",
    period: "predominância",
  },
]

const features = [
  {
    icon: BarChart3,
    title: "Dashboard em Tempo Real",
    description: "Visualize todas as métricas importantes em um painel intuitivo e atualizado constantemente",
    benefits: ["Dados atualizados a cada segundo", "Visualizações interativas", "Filtros personalizáveis"],
  },
  {
    icon: MapPin,
    title: "Geolocalização Precisa",
    description: "Descubra onde seus QR Codes têm melhor performance e otimize sua estratégia regional",
    benefits: ["Mapas de calor interativos", "Análise por cidade/região", "Insights geográficos"],
  },
  {
    icon: TrendingUp,
    title: "Funil de Conversão",
    description: "Acompanhe a jornada completa do usuário desde o scan até a conversão final",
    benefits: ["Análise de abandono", "Pontos de otimização", "Taxa de conversão por etapa"],
  },
  {
    icon: Users,
    title: "Segmentação Avançada",
    description: "Analise diferentes grupos de usuários e personalize estratégias para cada segmento",
    benefits: ["Perfis de usuário", "Comportamento por segmento", "Campanhas direcionadas"],
  },
  {
    icon: Target,
    title: "Relatórios Customizados",
    description: "Crie relatórios personalizados com as métricas que mais importam para seu negócio",
    benefits: ["Templates prontos", "Exportação automática", "Agendamento de relatórios"],
  },
  {
    icon: Clock,
    title: "Análise Temporal",
    description: "Entenda padrões de comportamento ao longo do tempo e identifique os melhores momentos",
    benefits: ["Análise por horário", "Tendências sazonais", "Picos de atividade"],
  },
]

const useCases = [
  {
    title: "E-commerce",
    description: "Rastreie campanhas offline e meça o impacto no tráfego online",
    metrics: ["45% aumento no tráfego", "23% mais conversões", "ROI 340% maior"],
  },
  {
    title: "Eventos",
    description: "Monitore engajamento e otimize a experiência dos participantes",
    metrics: ["89% taxa de participação", "67% mais networking", "92% satisfação"],
  },
  {
    title: "Varejo",
    description: "Conecte experiência física e digital com dados precisos",
    metrics: ["156% mais leads", "34% aumento em vendas", "28% retenção maior"],
  },
  {
    title: "Imobiliário",
    description: "Qualifique leads e otimize estratégias de marketing imobiliário",
    metrics: ["78% leads qualificados", "45% mais visitas", "23% vendas aceleradas"],
  },
]

export default function AnalyticsPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-cyan-50">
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
                <ChevronDown className="h-4 w-4 transition-transform group-hover:rotate-180" />
              </button>
              <div className="absolute top-full left-0 mt-2 w-64 bg-white rounded-lg shadow-lg border border-slate-200 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-50">
                <div className="p-2">
                  <Link
                    href="/produtos/qr-dinamicos"
                    className="flex items-center space-x-3 p-3 rounded-lg hover:bg-amber-50 transition-colors"
                  >
                    <QrCode className="h-5 w-5 text-amber-600" />
                    <div>
                      <div className="font-medium text-slate-900">QR Codes Dinâmicos</div>
                      <div className="text-sm text-slate-600">Edite destinos sem reimprimir</div>
                    </div>
                  </Link>
                  <Link
                    href="/produtos/analytics"
                    className="flex items-center space-x-3 p-3 rounded-lg hover:bg-amber-50 transition-colors bg-amber-50"
                  >
                    <BarChart3 className="h-5 w-5 text-amber-600" />
                    <div>
                      <div className="font-medium text-slate-900">Analytics Avançados</div>
                      <div className="text-sm text-slate-600">Métricas em tempo real</div>
                    </div>
                  </Link>
                  <Link
                    href="/produtos/crm"
                    className="flex items-center space-x-3 p-3 rounded-lg hover:bg-amber-50 transition-colors"
                  >
                    <Users className="h-5 w-5 text-amber-600" />
                    <div>
                      <div className="font-medium text-slate-900">CRM Integrado</div>
                      <div className="text-sm text-slate-600">Capture leads automaticamente</div>
                    </div>
                  </Link>
                  <Link
                    href="/produtos/personalizacao"
                    className="flex items-center space-x-3 p-3 rounded-lg hover:bg-amber-50 transition-colors"
                  >
                    <Palette className="h-5 w-5 text-amber-600" />
                    <div>
                      <div className="font-medium text-slate-900">Personalização Total</div>
                      <div className="text-sm text-slate-600">Cores e logos infinitos</div>
                    </div>
                  </Link>
                  <Link
                    href="/produtos"
                    className="flex items-center space-x-3 p-3 rounded-lg hover:bg-amber-50 transition-colors border-t border-slate-100 mt-2 pt-3"
                  >
                    <ArrowRight className="h-5 w-5 text-amber-600" />
                    <div>
                      <div className="font-medium text-slate-900">Ver Todos os Produtos</div>
                      <div className="text-sm text-slate-600">Página completa de produtos</div>
                    </div>
                  </Link>
                </div>
              </div>
            </div>

            <div className="relative group">
              <button className="flex items-center space-x-1 text-slate-700 hover:text-amber-600 transition-colors font-medium py-2">
                <span>Recursos</span>
                <ChevronDown className="h-4 w-4 transition-transform group-hover:rotate-180" />
              </button>
              <div className="absolute top-full left-0 mt-2 w-64 bg-white rounded-lg shadow-lg border border-slate-200 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-50">
                <div className="p-2">
                  <Link
                    href="/recursos/geracao"
                    className="flex items-center space-x-3 p-3 rounded-lg hover:bg-amber-50 transition-colors"
                  >
                    <Zap className="h-5 w-5 text-amber-600" />
                    <div>
                      <div className="font-medium text-slate-900">Geração de QR Codes</div>
                      <div className="text-sm text-slate-600">Guias e melhores práticas</div>
                    </div>
                  </Link>
                  <Link
                    href="/recursos/rastreamento"
                    className="flex items-center space-x-3 p-3 rounded-lg hover:bg-amber-50 transition-colors"
                  >
                    <BarChart3 className="h-5 w-5 text-amber-600" />
                    <div>
                      <div className="font-medium text-slate-900">Rastreamento</div>
                      <div className="text-sm text-slate-600">Analytics e métricas</div>
                    </div>
                  </Link>
                  <Link
                    href="/recursos/campanhas"
                    className="flex items-center space-x-3 p-3 rounded-lg hover:bg-amber-50 transition-colors"
                  >
                    <Target className="h-5 w-5 text-amber-600" />
                    <div>
                      <div className="font-medium text-slate-900">Campanhas</div>
                      <div className="text-sm text-slate-600">Estratégias de marketing</div>
                    </div>
                  </Link>
                  <Link
                    href="/recursos/integracoes"
                    className="flex items-center space-x-3 p-3 rounded-lg hover:bg-amber-50 transition-colors"
                  >
                    <Code className="h-5 w-5 text-amber-600" />
                    <div>
                      <div className="font-medium text-slate-900">Integrações</div>
                      <div className="text-sm text-slate-600">APIs e conectores</div>
                    </div>
                  </Link>
                  <Link
                    href="/recursos"
                    className="flex items-center space-x-3 p-3 rounded-lg hover:bg-amber-50 transition-colors border-t border-slate-100 mt-2 pt-3"
                  >
                    <ArrowRight className="h-5 w-5 text-amber-600" />
                    <div>
                      <div className="font-medium text-slate-900">Todos os Recursos</div>
                      <div className="text-sm text-slate-600">Centro de recursos completo</div>
                    </div>
                  </Link>
                </div>
              </div>
            </div>

            <a href="/#precos" className="text-slate-700 hover:text-amber-600 transition-colors font-medium py-2">
              Preços
            </a>
            <a href="/#suporte" className="text-slate-700 hover:text-amber-600 transition-colors font-medium py-2">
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
      <section className="py-20">
        <div className="container mx-auto px-4">
          <div className="max-w-6xl mx-auto">
            <div className="grid lg:grid-cols-2 gap-12 items-center">
              <div>
                <Badge className="mb-6 bg-blue-100 text-blue-800 border-blue-200">Analytics Avançados</Badge>
                <h1 className="text-4xl md:text-5xl font-bold text-slate-900 mb-6">
                  Transforme
                  <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-500 to-cyan-500">
                    {" "}
                    Dados
                  </span>
                  <br />
                  em Resultados
                </h1>
                <p className="text-xl text-slate-600 mb-8 leading-relaxed">
                  Dashboards inteligentes com métricas de conversão, geolocalização e performance em tempo real. Tome
                  decisões baseadas em dados e otimize suas campanhas continuamente.
                </p>
                <div className="flex flex-col sm:flex-row gap-4 mb-8">
                  <Button
                    size="lg"
                    className="bg-gradient-to-r from-blue-500 to-cyan-500 hover:from-blue-600 hover:to-cyan-600"
                  >
                    Ver Dashboard Demo
                    <ArrowRight className="ml-2 w-5 h-5" />
                  </Button>
                  <Button
                    size="lg"
                    variant="outline"
                    className="border-blue-200 text-blue-600 hover:bg-blue-50 bg-transparent"
                  >
                    Agendar Apresentação
                  </Button>
                </div>
                <div className="flex items-center space-x-6 text-sm text-slate-600">
                  <div className="flex items-center">
                    <CheckCircle className="w-4 h-4 text-green-500 mr-2" />
                    Dados em tempo real
                  </div>
                  <div className="flex items-center">
                    <CheckCircle className="w-4 h-4 text-green-500 mr-2" />
                    Relatórios automáticos
                  </div>
                  <div className="flex items-center">
                    <CheckCircle className="w-4 h-4 text-green-500 mr-2" />
                    Insights acionáveis
                  </div>
                </div>
              </div>
              <div className="relative">
                <div className="bg-white rounded-2xl shadow-2xl p-6 border border-blue-100">
                  <div className="grid grid-cols-2 gap-4 mb-6">
                    {metrics.map((metric, index) => (
                      <div key={index} className="p-4 bg-gradient-to-br from-blue-50 to-cyan-50 rounded-xl">
                        <div className="flex items-center justify-between mb-2">
                          <metric.icon className="w-5 h-5 text-blue-600" />
                          <span className="text-xs text-green-600 font-medium">{metric.change}</span>
                        </div>
                        <div className="text-2xl font-bold text-slate-900 mb-1">{metric.value}</div>
                        <div className="text-xs text-slate-600">{metric.period}</div>
                      </div>
                    ))}
                  </div>
                  <div className="h-32 bg-gradient-to-r from-blue-100 to-cyan-100 rounded-xl flex items-center justify-center">
                    <div className="text-center">
                      <BarChart3 className="w-8 h-8 text-blue-600 mx-auto mb-2" />
                      <p className="text-sm text-slate-600">Dashboard Interativo</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-white">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-slate-900 mb-4">Analytics que Fazem a Diferença</h2>
            <p className="text-xl text-slate-600 max-w-3xl mx-auto">
              Não basta coletar dados. É preciso transformá-los em insights que geram resultados reais
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8 max-w-6xl mx-auto">
            {features.map((feature, index) => (
              <Card key={index} className="group hover:shadow-xl transition-all duration-300 border-0 shadow-lg">
                <CardHeader className="pb-4">
                  <div className="w-12 h-12 rounded-lg bg-gradient-to-r from-blue-500 to-cyan-500 flex items-center justify-center mb-4">
                    <feature.icon className="w-6 h-6 text-white" />
                  </div>
                  <CardTitle className="text-xl text-slate-900 group-hover:text-blue-600 transition-colors">
                    {feature.title}
                  </CardTitle>
                  <CardDescription className="text-slate-600">{feature.description}</CardDescription>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-2">
                    {feature.benefits.map((benefit, idx) => (
                      <li key={idx} className="flex items-center text-sm text-slate-600">
                        <CheckCircle className="w-4 h-4 text-green-500 mr-2 flex-shrink-0" />
                        {benefit}
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Use Cases Section */}
      <section className="py-20 bg-gradient-to-br from-blue-50 to-cyan-50">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-slate-900 mb-4">Resultados por Setor</h2>
            <p className="text-xl text-slate-600 max-w-3xl mx-auto">
              Veja como diferentes setores estão usando nossos analytics para otimizar campanhas e aumentar ROI
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto">
            {useCases.map((useCase, index) => (
              <Card key={index} className="border-0 shadow-lg">
                <CardContent className="p-6">
                  <h3 className="text-xl font-semibold text-slate-900 mb-3">{useCase.title}</h3>
                  <p className="text-slate-600 mb-4">{useCase.description}</p>
                  <div className="space-y-2">
                    {useCase.metrics.map((metric, idx) => (
                      <div key={idx} className="flex items-center p-2 bg-green-50 rounded-lg">
                        <CheckCircle className="w-4 h-4 text-green-500 mr-2" />
                        <span className="text-sm font-medium text-green-800">{metric}</span>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-gradient-to-r from-blue-500 via-cyan-500 to-blue-600">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-6">Comece a Tomar Decisões Baseadas em Dados</h2>
          <p className="text-xl text-white/90 mb-8 max-w-2xl mx-auto">
            Acesse dashboards completos, relatórios automáticos e insights que transformam suas campanhas. Teste grátis
            por 14 dias.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button size="lg" className="bg-white text-blue-600 hover:bg-gray-50">
              <BarChart3 className="mr-2 w-5 h-5" />
              Ver Dashboard Demo
            </Button>
            <Button size="lg" variant="outline" className="border-white text-white hover:bg-white/10 bg-transparent">
              Falar com especialista
            </Button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-slate-900 text-white py-16">
        <div className="container mx-auto px-4">
          <div className="grid md:grid-cols-4 gap-8">
            <div>
              <div className="flex items-center space-x-2 mb-4">
                <div className="w-8 h-8 bg-gradient-to-br from-amber-500 to-yellow-500 rounded-lg flex items-center justify-center">
                  <QrCode className="w-5 h-5 text-white" />
                </div>
                <span className="text-xl font-bold">QR Hub</span>
              </div>
              <p className="text-slate-400">
                A plataforma completa para criar, personalizar e rastrear QR Codes dinâmicos que impulsionam seus
                resultados.
              </p>
            </div>
            <div>
              <h3 className="font-semibold mb-4">Produto</h3>
              <ul className="space-y-2 text-slate-400">
                <li>
                  <Link href="/produtos/qr-dinamicos" className="hover:text-white transition-colors">
                    QR Codes Dinâmicos
                  </Link>
                </li>
                <li>
                  <Link href="/produtos/analytics" className="hover:text-white transition-colors">
                    Analytics
                  </Link>
                </li>
                <li>
                  <Link href="/produtos/crm" className="hover:text-white transition-colors">
                    CRM Integrado
                  </Link>
                </li>
                <li>
                  <Link href="/produtos/personalizacao" className="hover:text-white transition-colors">
                    Personalização
                  </Link>
                </li>
              </ul>
            </div>
            <div>
              <h3 className="font-semibold mb-4">Recursos</h3>
              <ul className="space-y-2 text-slate-400">
                <li>
                  <Link href="/recursos" className="hover:text-white transition-colors">
                    Todos os Recursos
                  </Link>
                </li>
                <li>
                  <Link href="/recursos/geracao" className="hover:text-white transition-colors">
                    Geração
                  </Link>
                </li>
                <li>
                  <Link href="/recursos/rastreamento" className="hover:text-white transition-colors">
                    Rastreamento
                  </Link>
                </li>
                <li>
                  <Link href="/recursos/campanhas" className="hover:text-white transition-colors">
                    Campanhas
                  </Link>
                </li>
                <li>
                  <Link href="/recursos/integracoes" className="hover:text-white transition-colors">
                    Integrações
                  </Link>
                </li>
              </ul>
            </div>
            <div>
              <h3 className="font-semibold mb-4">Suporte</h3>
              <ul className="space-y-2 text-slate-400">
                <li>
                  <Link href="/ajuda" className="hover:text-white transition-colors">
                    Central de Ajuda
                  </Link>
                </li>
                <li>
                  <Link href="/documentacao" className="hover:text-white transition-colors">
                    Documentação
                  </Link>
                </li>
                <li>
                  <Link href="/contato" className="hover:text-white transition-colors">
                    Contato
                  </Link>
                </li>
              </ul>
            </div>
          </div>
          <div className="border-t border-slate-800 mt-12 pt-8 text-center text-slate-400">
            <p>© 2025 QR Hub. Todos os direitos reservados.</p>
          </div>
        </div>
      </footer>
    </div>
  )
}
