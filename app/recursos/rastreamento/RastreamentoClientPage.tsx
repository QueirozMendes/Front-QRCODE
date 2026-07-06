"use client"

import Link from "next/link"
import { QrCode, BarChart3, TrendingUp, MapPin, Clock, Users, CheckCircle, Target, Eye, Smartphone } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { useState, useEffect } from "react"
import Navigation from "@/components/Navigation"
import { LoadingScreen } from "@/components/LoadingScreen"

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
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsLoading(false)
    }, 2000)

    return () => clearTimeout(timer)
  }, [])

  if (isLoading) {
    return <LoadingScreen text="Carregando Rastreamento..." />
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-violet-50 via-white to-purple-50 pt-[calc(4rem+env(safe-area-inset-top))]">
      <Navigation />

      {/* Breadcrumb */}
      <div className="bg-white border-b">
        <div className="container mx-auto px-4 py-3">
          <div className="flex items-center space-x-2 text-sm text-slate-600">
            <Link href="/recursos" className="hover:text-violet-600">
              Recursos
            </Link>
            <span>/</span>
            <span className="text-violet-600">Rastreamento e Analytics</span>
          </div>
        </div>
      </div>

      {/* Hero Section */}
      <section className="py-20">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto text-center">
            <Badge className="mb-6 bg-violet-100 text-violet-800 border-violet-200">Rastreamento e Analytics</Badge>
            <h1 className="text-4xl md:text-5xl font-bold text-slate-900 mb-6">
              Transforme
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-violet-500 to-purple-500">
                {" "}
                Dados
              </span>
              <br />
              em Resultados
            </h1>
            <p className="text-xl text-slate-600 mb-8 leading-relaxed">
              Aprenda a monitorar, analisar e otimizar suas campanhas com QR Codes usando métricas avançadas, dashboards
              inteligentes e insights acionáveis que geram resultados reais.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button
                asChild
                size="lg"
                className="bg-gradient-to-r from-violet-500 to-purple-500 hover:from-violet-600 hover:to-purple-600"
              >
                <Link href="/cadastro">
                  <BarChart3 className="mr-2 w-5 h-5" />
                  Ver Dashboard Demo
                </Link>
              </Button>
              <Button
                asChild
                size="lg"
                variant="outline"
                className="border-violet-200 text-violet-600 hover:bg-violet-50 bg-transparent"
              >
                <Link href="/cadastro">
                  <Target className="mr-2 w-5 h-5" />
                  Calcular ROI
                </Link>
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
                  <div className="w-12 h-12 rounded-lg bg-gradient-to-r from-violet-500 to-purple-500 flex items-center justify-center mb-4">
                    <metric.icon className="w-6 h-6 text-white" />
                  </div>
                  <CardTitle className="text-xl text-slate-900">{metric.title}</CardTitle>
                  <CardDescription className="text-slate-600">{metric.description}</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="p-3 bg-violet-50 rounded-lg">
                    <p className="text-sm font-medium text-violet-800">{metric.importance}</p>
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
      <section className="py-20 bg-gradient-to-br from-violet-50 to-purple-50">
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
                    <Badge className="bg-violet-100 text-violet-800">{report.frequency}</Badge>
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
                  <div className="p-3 bg-violet-50 rounded-lg">
                    <p className="text-sm font-medium text-violet-800">Público: {report.audience}</p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Optimization Tips */}
      <section className="py-20 bg-gradient-to-br from-violet-50 to-purple-50">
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
      <section className="py-20 bg-gradient-to-r from-violet-500 via-purple-500 to-violet-600">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-6">Comece a Rastrear Hoje Mesmo</h2>
          <p className="text-xl text-white/90 mb-8 max-w-2xl mx-auto">
            Transforme dados em insights acionáveis. Monitore, analise e otimize suas campanhas com dashboards
            inteligentes e relatórios automáticos.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button asChild size="lg" className="bg-white text-violet-600 hover:bg-gray-50">
              <Link href="/cadastro">
                <BarChart3 className="mr-2 w-5 h-5" />
                Ver Dashboard Demo
              </Link>
            </Button>
            <Button asChild size="lg" variant="outline" className="border-white text-white hover:bg-white/10 bg-transparent">
              <Link href="/cadastro">Começar Rastreamento</Link>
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
                <div className="w-8 h-8 bg-gradient-to-br from-violet-500 to-purple-500 rounded-lg flex items-center justify-center">
                  <QrCode className="w-5 h-5 text-white" />
                </div>
                <span className="text-xl font-bold">QR Flow</span>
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
                  <Link href="/produtos/qr-dinamicos" className="hover:text-purple-300 transition-colors">
                    QR Codes Dinâmicos
                  </Link>
                </li>
                <li>
                  <Link href="/produtos/analytics" className="hover:text-purple-300 transition-colors">
                    Analytics
                  </Link>
                </li>
                <li>
                  <Link href="/produtos/crm" className="hover:text-purple-300 transition-colors">
                    CRM Integrado
                  </Link>
                </li>
                <li>
                  <Link href="/produtos/personalizacao" className="hover:text-purple-300 transition-colors">
                    Personalização
                  </Link>
                </li>
              </ul>
            </div>
            <div>
              <h3 className="font-semibold mb-4">Recursos</h3>
              <ul className="space-y-2 text-slate-400">
                <li>
                  <Link href="/recursos/geracao" className="hover:text-purple-300 transition-colors">
                    Geração
                  </Link>
                </li>
                <li>
                  <Link href="/recursos/rastreamento" className="hover:text-purple-300 transition-colors">
                    Rastreamento
                  </Link>
                </li>
                <li>
                  <Link href="/recursos/campanhas" className="hover:text-purple-300 transition-colors">
                    Campanhas
                  </Link>
                </li>
                <li>
                  <Link href="/recursos/integracoes" className="hover:text-purple-300 transition-colors">
                    Integrações
                  </Link>
                </li>
              </ul>
            </div>
            <div>
              <h3 className="font-semibold mb-4">Suporte</h3>
              <ul className="space-y-2 text-slate-400">
                <li>
                  <Link href="/suporte" className="hover:text-purple-300 transition-colors">
                    Central de Ajuda
                  </Link>
                </li>
                <li>
                  <Link href="/suporte" className="hover:text-purple-300 transition-colors">
                    Documentação
                  </Link>
                </li>
                <li>
                  <Link href="/suporte" className="hover:text-purple-300 transition-colors">
                    Contato
                  </Link>
                </li>
              </ul>
            </div>
          </div>
          <div className="border-t border-slate-800 mt-12 pt-8 text-center text-slate-400">
            <p>© 2026 QR Flow. Todos os direitos reservados.</p>
          </div>
        </div>
      </footer>
    </div>
  )
}
