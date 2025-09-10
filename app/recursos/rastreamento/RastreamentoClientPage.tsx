"use client"

import Link from "next/link"
import {
  QrCode,
  BarChart3,
  TrendingUp,
  MapPin,
  Clock,
  Users,
  CheckCircle,
  Target,
  Eye,
  Smartphone,
  ChevronDown,
  ArrowRight,
  Zap,
  Code,
  Palette,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"

const keyMetrics = [
  {
    icon: Eye,
    title: "Total de Scans",
    description: "Número total de vezes que seus QR Codes foram escaneados",
    importance: "Métrica fundamental para medir alcance",
    benchmarks: ["100+ scans/mês: Bom início", "1000+ scans/mês: Performance sólida", "10000+ scans/mês: Excelente"],
  },
  {
    icon: TrendingUp,
    title: "Taxa de Conversão",
    description: "Percentual de scans que resultaram na ação desejada",
    importance: "Indica eficácia da campanha",
    benchmarks: ["5-10%: Média do mercado", "15-20%: Boa performance", "25%+: Excelente otimização"],
  },
  {
    icon: MapPin,
    title: "Geolocalização",
    description: "Localização geográfica dos scans",
    importance: "Otimiza estratégias regionais",
    benchmarks: ["Concentração urbana", "Dispersão geográfica", "Padrões sazonais"],
  },
  {
    icon: Clock,
    title: "Horários de Pico",
    description: "Momentos de maior atividade de scans",
    importance: "Otimiza timing de campanhas",
    benchmarks: ["Manhã: 9h-11h", "Almoço: 12h-14h", "Noite: 19h-21h"],
  },
  {
    icon: Smartphone,
    title: "Dispositivos",
    description: "Tipos de dispositivos usados para escanear",
    importance: "Otimiza experiência mobile",
    benchmarks: ["Mobile: 85-95%", "Tablet: 3-8%", "Desktop: 2-7%"],
  },
  {
    icon: Users,
    title: "Usuários Únicos",
    description: "Número de pessoas diferentes que escanearam",
    importance: "Mede alcance real da campanha",
    benchmarks: ["Ratio scan/usuário: 1.2-2.5", "Reescaneamento: 15-30%", "Novos usuários: 70-85%"],
  },
]

const dashboardFeatures = [
  {
    title: "Visão Geral em Tempo Real",
    description: "Dashboard principal com métricas atualizadas constantemente",
    features: [
      "Scans das últimas 24h",
      "Comparação com período anterior",
      "Alertas de performance",
      "Resumo executivo",
    ],
  },
  {
    title: "Análise Geográfica",
    description: "Mapas interativos mostrando origem dos scans",
    features: ["Mapa de calor mundial", "Ranking por países/cidades", "Análise de densidade", "Padrões regionais"],
  },
  {
    title: "Análise Temporal",
    description: "Gráficos de tendências e sazonalidade",
    features: [
      "Gráficos de linha temporal",
      "Comparação de períodos",
      "Identificação de picos",
      "Previsões de tendência",
    ],
  },
  {
    title: "Funil de Conversão",
    description: "Acompanhamento da jornada completa do usuário",
    features: ["Etapas do funil", "Taxa de abandono", "Pontos de otimização", "Análise de comportamento"],
  },
]

const reportTypes = [
  {
    title: "Relatório Executivo",
    description: "Resumo de alto nível para tomadores de decisão",
    frequency: "Mensal",
    includes: ["KPIs principais", "Tendências", "Recomendações", "ROI"],
    audience: "C-Level, Diretores",
  },
  {
    title: "Relatório de Performance",
    description: "Análise detalhada de métricas e campanhas",
    frequency: "Semanal",
    includes: ["Métricas detalhadas", "Comparações", "Análises", "Insights"],
    audience: "Gerentes de Marketing",
  },
  {
    title: "Relatório Operacional",
    description: "Dados técnicos e operacionais das campanhas",
    frequency: "Diário",
    includes: ["Dados brutos", "Status técnico", "Erros", "Logs"],
    audience: "Equipe Técnica",
  },
  {
    title: "Relatório de ROI",
    description: "Análise financeira do retorno sobre investimento",
    frequency: "Trimestral",
    includes: ["Custos", "Receitas", "ROI", "Projeções"],
    audience: "Financeiro, C-Level",
  },
]

const optimizationTips = [
  {
    category: "Posicionamento",
    tips: [
      "Analise mapas de calor para otimizar localização",
      "Teste diferentes alturas e ângulos",
      "Monitore performance por local",
      "Ajuste baseado em dados geográficos",
    ],
  },
  {
    category: "Timing",
    tips: [
      "Identifique horários de pico",
      "Ajuste campanhas para momentos ideais",
      "Considere fusos horários diferentes",
      "Monitore sazonalidade",
    ],
  },
  {
    category: "Design",
    tips: [
      "Teste A/B diferentes designs",
      "Monitore taxa de scan por versão",
      "Otimize cores baseado em performance",
      "Ajuste tamanho conforme distância",
    ],
  },
  {
    category: "Conteúdo",
    tips: [
      "Analise taxa de conversão por destino",
      "Otimize landing pages baseado em dados",
      "Teste diferentes call-to-actions",
      "Monitore tempo de permanência",
    ],
  },
]

export default function RastreamentoClientPage() {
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
                    className="flex items-center space-x-3 p-3 rounded-lg hover:bg-amber-50 transition-colors"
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
              <button className="flex items-center space-x-1 text-amber-600 font-medium py-2">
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
                    className="flex items-center space-x-3 p-3 rounded-lg bg-amber-50 transition-colors"
                  >
                    <BarChart3 className="h-5 w-5 text-amber-600" />
                    <div>
                      <div className="font-medium text-amber-600">Rastreamento</div>
                      <div className="text-sm text-amber-500">Analytics e métricas</div>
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

            <a
              href="#precos"
              onClick={(e) => {
                e.preventDefault()
                document.getElementById("precos")?.scrollIntoView({ behavior: "smooth" })
              }}
              className="text-slate-700 hover:text-amber-600 transition-colors font-medium py-2"
            >
              Preços
            </a>
            <a
              href="#suporte"
              onClick={(e) => {
                e.preventDefault()
                document.getElementById("suporte")?.scrollIntoView({ behavior: "smooth" })
              }}
              className="text-slate-700 hover:text-amber-600 transition-colors font-medium py-2"
            >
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
            <ChevronDown className="h-6 w-6" />
          </button>
        </div>
      </header>

      {/* Breadcrumb */}
      <div className="bg-white border-b">
        <div className="container mx-auto px-4 py-3">
          <div className="flex items-center space-x-2 text-sm text-slate-600">
            <Link href="/recursos" className="hover:text-amber-600">
              Recursos
            </Link>
            <span>/</span>
            <span className="text-blue-600">Rastreamento e Analytics</span>
          </div>
        </div>
      </div>

      {/* Hero Section */}
      <section className="py-20">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto text-center">
            <Badge className="mb-6 bg-blue-100 text-blue-800 border-blue-200">Rastreamento e Analytics</Badge>
            <h1 className="text-4xl md:text-5xl font-bold text-slate-900 mb-6">
              Transforme
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-500 to-cyan-500"> Dados</span>
              <br />
              em Resultados
            </h1>
            <p className="text-xl text-slate-600 mb-8 leading-relaxed">
              Aprenda a monitorar, analisar e otimizar suas campanhas com QR Codes usando métricas avançadas, dashboards
              inteligentes e insights acionáveis que geram resultados reais.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button
                size="lg"
                className="bg-gradient-to-r from-blue-500 to-cyan-500 hover:from-blue-600 hover:to-cyan-600"
              >
                <BarChart3 className="mr-2 w-5 h-5" />
                Ver Dashboard Demo
              </Button>
              <Button
                size="lg"
                variant="outline"
                className="border-blue-200 text-blue-600 hover:bg-blue-50 bg-transparent"
              >
                <Target className="mr-2 w-5 h-5" />
                Calcular ROI
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Key Metrics */}
      <section className="py-20 bg-white">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-slate-900 mb-4">Métricas Essenciais</h2>
            <p className="text-xl text-slate-600 max-w-3xl mx-auto">
              Conheça as métricas mais importantes para medir o sucesso das suas campanhas com QR Codes
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8 max-w-6xl mx-auto">
            {keyMetrics.map((metric, index) => (
              <Card key={index} className="border-0 shadow-lg hover:shadow-xl transition-all duration-300">
                <CardHeader className="pb-4">
                  <div className="w-12 h-12 rounded-lg bg-gradient-to-r from-blue-500 to-cyan-500 flex items-center justify-center mb-4">
                    <metric.icon className="w-6 h-6 text-white" />
                  </div>
                  <CardTitle className="text-xl text-slate-900">{metric.title}</CardTitle>
                  <CardDescription className="text-slate-600">{metric.description}</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="p-3 bg-blue-50 rounded-lg">
                    <p className="text-sm font-medium text-blue-800">{metric.importance}</p>
                  </div>
                  <div>
                    <h4 className="font-semibold text-slate-900 mb-2">Benchmarks:</h4>
                    <ul className="space-y-1">
                      {metric.benchmarks.map((benchmark, idx) => (
                        <li key={idx} className="flex items-center text-sm text-slate-600">
                          <CheckCircle className="w-3 h-3 text-green-500 mr-2 flex-shrink-0" />
                          {benchmark}
                        </li>
                      ))}
                    </ul>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Dashboard Features */}
      <section className="py-20 bg-gradient-to-br from-blue-50 to-cyan-50">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-slate-900 mb-4">Dashboards Inteligentes</h2>
            <p className="text-xl text-slate-600 max-w-3xl mx-auto">
              Visualize seus dados de forma clara e tome decisões baseadas em insights precisos
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-8 max-w-6xl mx-auto">
            {dashboardFeatures.map((feature, index) => (
              <Card key={index} className="border-0 shadow-lg">
                <CardHeader className="pb-4">
                  <CardTitle className="text-xl text-slate-900">{feature.title}</CardTitle>
                  <CardDescription className="text-slate-600">{feature.description}</CardDescription>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-2">
                    {feature.features.map((item, idx) => (
                      <li key={idx} className="flex items-center text-slate-600">
                        <CheckCircle className="w-4 h-4 text-green-500 mr-2 flex-shrink-0" />
                        {item}
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Report Types */}
      <section className="py-20 bg-white">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-slate-900 mb-4">Tipos de Relatórios</h2>
            <p className="text-xl text-slate-600 max-w-3xl mx-auto">
              Relatórios personalizados para diferentes níveis organizacionais e necessidades
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-8 max-w-6xl mx-auto">
            {reportTypes.map((report, index) => (
              <Card key={index} className="border-0 shadow-lg">
                <CardHeader className="pb-4">
                  <div className="flex items-center justify-between mb-4">
                    <CardTitle className="text-xl text-slate-900">{report.title}</CardTitle>
                    <Badge className="bg-blue-100 text-blue-800">{report.frequency}</Badge>
                  </div>
                  <CardDescription className="text-slate-600">{report.description}</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <h4 className="font-semibold text-slate-900 mb-2">Inclui:</h4>
                    <ul className="space-y-1">
                      {report.includes.map((item, idx) => (
                        <li key={idx} className="flex items-center text-sm text-slate-600">
                          <CheckCircle className="w-3 h-3 text-green-500 mr-2 flex-shrink-0" />
                          {item}
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div className="p-3 bg-blue-50 rounded-lg">
                    <p className="text-sm font-medium text-blue-800">Público: {report.audience}</p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Optimization Tips */}
      <section className="py-20 bg-gradient-to-br from-blue-50 to-cyan-50">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-slate-900 mb-4">Otimização Baseada em Dados</h2>
            <p className="text-xl text-slate-600 max-w-3xl mx-auto">
              Use insights dos seus dados para otimizar continuamente suas campanhas
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-8 max-w-6xl mx-auto">
            {optimizationTips.map((category, index) => (
              <Card key={index} className="border-0 shadow-lg">
                <CardHeader className="pb-4">
                  <CardTitle className="text-xl text-slate-900">{category.category}</CardTitle>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-3">
                    {category.tips.map((tip, idx) => (
                      <li key={idx} className="flex items-start text-slate-600">
                        <CheckCircle className="w-4 h-4 text-green-500 mr-3 mt-0.5 flex-shrink-0" />
                        <span className="text-sm">{tip}</span>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-gradient-to-r from-blue-500 via-cyan-500 to-blue-600">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-6">Comece a Rastrear Hoje Mesmo</h2>
          <p className="text-xl text-white/90 mb-8 max-w-2xl mx-auto">
            Transforme dados em insights acionáveis. Monitore, analise e otimize suas campanhas com dashboards
            inteligentes e relatórios automáticos.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button size="lg" className="bg-white text-blue-600 hover:bg-gray-50">
              <BarChart3 className="mr-2 w-5 h-5" />
              Ver Dashboard Demo
            </Button>
            <Button size="lg" variant="outline" className="border-white text-white hover:bg-white/10 bg-transparent">
              Começar Rastreamento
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
