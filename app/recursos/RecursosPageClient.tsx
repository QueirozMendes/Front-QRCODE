"use client"

import Link from "next/link"
import {
  ArrowRight,
  QrCode,
  BookOpen,
  Target,
  TrendingUp,
  Zap,
  CheckCircle,
  Play,
  Download,
  ExternalLink,
  Lightbulb,
  BarChart3,
  Settings,
  ChevronDown,
  Users,
  Palette,
  Code,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"

const resourceCategories = [
  {
    icon: Zap,
    title: "Geração de QR Codes",
    description: "Aprenda a criar QR Codes otimizados para diferentes objetivos e campanhas",
    href: "/recursos/geracao",
    color: "from-amber-500 to-yellow-500",
    topics: ["Tipos de QR Codes", "Configurações avançadas", "Bulk generation", "APIs e integrações"],
  },
  {
    icon: BarChart3,
    title: "Rastreamento e Analytics",
    description: "Monitore performance e otimize campanhas com dados precisos",
    href: "/recursos/rastreamento",
    color: "from-blue-500 to-cyan-500",
    topics: ["Métricas importantes", "Dashboards", "Relatórios", "Análise de ROI"],
  },
  {
    icon: Target,
    title: "Campanhas Eficazes",
    description: "Estratégias comprovadas para campanhas de marketing com QR Codes",
    href: "/recursos/campanhas",
    color: "from-green-500 to-emerald-500",
    topics: ["Planejamento", "Execução", "Otimização", "Casos de sucesso"],
  },
  {
    icon: Settings,
    title: "Integrações",
    description: "Conecte QR Codes com suas ferramentas de marketing e vendas",
    href: "/recursos/integracoes",
    color: "from-purple-500 to-pink-500",
    topics: ["CRM", "E-mail marketing", "Analytics", "Automação"],
  },
]

const guides = [
  {
    title: "Guia Completo: QR Codes para Iniciantes",
    description: "Tudo que você precisa saber para começar a usar QR Codes no seu negócio",
    duration: "15 min de leitura",
    level: "Iniciante",
    topics: ["O que são QR Codes", "Como funcionam", "Primeiros passos", "Ferramentas necessárias"],
    href: "/guias/iniciantes",
  },
  {
    title: "Estratégias Avançadas de Marketing com QR Codes",
    description: "Técnicas profissionais para maximizar conversões e engajamento",
    duration: "25 min de leitura",
    level: "Avançado",
    topics: ["Segmentação", "Personalização", "Automação", "Análise de dados"],
    href: "/guias/estrategias-avancadas",
  },
  {
    title: "QR Codes para E-commerce: Guia Prático",
    description: "Como usar QR Codes para aumentar vendas online e offline",
    duration: "20 min de leitura",
    level: "Intermediário",
    topics: ["Catálogos digitais", "Checkout rápido", "Reviews", "Remarketing"],
    href: "/guias/ecommerce",
  },
  {
    title: "Medindo ROI de Campanhas com QR Codes",
    description: "Métricas essenciais e como calcular o retorno do investimento",
    duration: "18 min de leitura",
    level: "Intermediário",
    topics: ["KPIs importantes", "Ferramentas de análise", "Relatórios", "Otimização"],
    href: "/guias/roi",
  },
]

const bestPractices = [
  {
    icon: Target,
    title: "Posicionamento Estratégico",
    description: "Onde e como posicionar QR Codes para máxima visibilidade e conversão",
    tips: [
      "Altura dos olhos para melhor visibilidade",
      "Contraste adequado com o fundo",
      "Tamanho mínimo de 2x2cm para impressão",
      "Call-to-action claro e atrativo",
    ],
  },
  {
    icon: Lightbulb,
    title: "Design e Usabilidade",
    description: "Princípios de design que aumentam a taxa de scan e engajamento",
    tips: [
      "Margem branca ao redor do código",
      "Cores que mantêm legibilidade",
      "Logo centralizado sem comprometer leitura",
      "Teste em diferentes dispositivos",
    ],
  },
  {
    icon: TrendingUp,
    title: "Otimização de Conversão",
    description: "Técnicas para transformar scans em ações concretas",
    tips: [
      "Landing pages otimizadas para mobile",
      "Carregamento rápido (menos de 3s)",
      "CTA claro na página de destino",
      "Formulários simples e objetivos",
    ],
  },
  {
    icon: BarChart3,
    title: "Análise e Melhoria",
    description: "Como usar dados para otimizar continuamente suas campanhas",
    tips: [
      "Monitore métricas diariamente",
      "Teste A/B diferentes designs",
      "Analise horários de maior atividade",
      "Segmente por localização e dispositivo",
    ],
  },
]

const useCaseStudies = [
  {
    title: "Restaurante aumenta vendas em 45% com cardápios digitais",
    industry: "Alimentação",
    challenge: "Reduzir custos de impressão e atualizar cardápios rapidamente",
    solution: "QR Codes em mesas levando a cardápio digital personalizado",
    results: ["45% aumento nas vendas", "80% redução em custos de impressão", "92% satisfação dos clientes"],
    icon: "🍽️",
  },
  {
    title: "Imobiliária triplica leads qualificados com QR Codes",
    industry: "Imobiliário",
    challenge: "Capturar leads interessados em imóveis específicos",
    solution: "QR Codes em placas levando a tours virtuais e formulários",
    results: ["300% mais leads", "67% leads mais qualificados", "23% vendas aceleradas"],
    icon: "🏠",
  },
  {
    title: "Evento corporativo alcança 89% de engajamento",
    industry: "Eventos",
    challenge: "Aumentar participação e networking entre participantes",
    solution: "QR Codes para check-in, agenda e troca de contatos",
    results: ["89% taxa de participação", "156% mais networking", "95% satisfação geral"],
    icon: "🎪",
  },
]

const tools = [
  {
    name: "Gerador de QR Code Gratuito",
    description: "Crie QR Codes básicos gratuitamente para testar",
    type: "Ferramenta Online",
    href: "/ferramentas/gerador-gratuito",
  },
  {
    name: "Calculadora de ROI",
    description: "Calcule o retorno potencial das suas campanhas",
    type: "Calculadora",
    href: "/ferramentas/calculadora-roi",
  },
  {
    name: "Templates de Campanha",
    description: "Modelos prontos para diferentes tipos de campanha",
    type: "Download",
    href: "/ferramentas/templates",
  },
  {
    name: "Checklist de Melhores Práticas",
    description: "Lista completa para otimizar suas campanhas",
    type: "PDF",
    href: "/ferramentas/checklist",
  },
]

export default function RecursosPageClient() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-50 via-white to-yellow-50">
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
                    className="flex items-center space-x-3 p-3 rounded-lg bg-amber-50 transition-colors border-t border-slate-100 mt-2 pt-3"
                  >
                    <ArrowRight className="h-5 w-5 text-amber-600" />
                    <div>
                      <div className="font-medium text-amber-600">Todos os Recursos</div>
                      <div className="text-sm text-amber-500">Centro de recursos completo</div>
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

      {/* Hero Section */}
      <section className="py-20">
        <div className="container mx-auto px-4">
          <div className="text-center max-w-4xl mx-auto">
            <Badge className="mb-6 bg-amber-100 text-amber-800 border-amber-200">Centro de Recursos</Badge>
            <h1 className="text-4xl md:text-6xl font-bold text-slate-900 mb-6">
              Domine o Marketing com
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-500 to-yellow-500">
                {" "}
                QR Codes
              </span>
            </h1>
            <p className="text-xl text-slate-600 mb-8 leading-relaxed">
              Guias completos, tutoriais práticos, casos de uso reais e melhores práticas para transformar QR Codes em
              resultados concretos para seu negócio.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button
                size="lg"
                className="bg-gradient-to-r from-amber-500 to-yellow-500 hover:from-amber-600 hover:to-yellow-600"
              >
                <BookOpen className="mr-2 w-5 h-5" />
                Explorar Guias
              </Button>
              <Button
                size="lg"
                variant="outline"
                className="border-amber-200 text-amber-600 hover:bg-amber-50 bg-transparent"
              >
                <Play className="mr-2 w-5 h-5" />
                Ver Tutoriais
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Resource Categories */}
      <section className="py-20 bg-white">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-slate-900 mb-4">Categorias de Recursos</h2>
            <p className="text-xl text-slate-600 max-w-3xl mx-auto">
              Explore nossos recursos organizados por área de conhecimento
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto">
            {resourceCategories.map((category, index) => (
              <Card key={index} className="group hover:shadow-xl transition-all duration-300 border-0 shadow-lg">
                <CardHeader className="pb-4">
                  <div
                    className={`w-12 h-12 rounded-lg bg-gradient-to-r ${category.color} flex items-center justify-center mb-4`}
                  >
                    <category.icon className="w-6 h-6 text-white" />
                  </div>
                  <CardTitle className="text-2xl text-slate-900 group-hover:text-amber-600 transition-colors">
                    {category.title}
                  </CardTitle>
                  <CardDescription className="text-slate-600 text-base">{category.description}</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <h4 className="font-semibold text-slate-900 mb-3">Tópicos inclusos:</h4>
                    <ul className="space-y-2">
                      {category.topics.map((topic, idx) => (
                        <li key={idx} className="flex items-center text-slate-600">
                          <CheckCircle className="w-4 h-4 text-green-500 mr-2 flex-shrink-0" />
                          {topic}
                        </li>
                      ))}
                    </ul>
                  </div>
                  <Link href={category.href}>
                    <Button className="w-full bg-gradient-to-r from-amber-500 to-yellow-500 hover:from-amber-600 hover:to-yellow-600">
                      Explorar Recursos
                      <ArrowRight className="ml-2 w-4 h-4" />
                    </Button>
                  </Link>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Guides */}
      <section className="py-20 bg-gradient-to-br from-amber-50 to-yellow-50">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-slate-900 mb-4">Guias em Destaque</h2>
            <p className="text-xl text-slate-600 max-w-3xl mx-auto">
              Conteúdo aprofundado para dominar todas as estratégias de QR Codes
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-8 max-w-6xl mx-auto">
            {guides.map((guide, index) => (
              <Card key={index} className="border-0 shadow-lg hover:shadow-xl transition-all duration-300">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between mb-4">
                    <Badge
                      className={`${
                        guide.level === "Iniciante"
                          ? "bg-green-100 text-green-800"
                          : guide.level === "Intermediário"
                            ? "bg-yellow-100 text-yellow-800"
                            : "bg-red-100 text-red-800"
                      }`}
                    >
                      {guide.level}
                    </Badge>
                    <span className="text-sm text-slate-500">{guide.duration}</span>
                  </div>
                  <h3 className="text-xl font-semibold text-slate-900 mb-3">{guide.title}</h3>
                  <p className="text-slate-600 mb-4">{guide.description}</p>
                  <div className="mb-4">
                    <h4 className="font-medium text-slate-900 mb-2">Você vai aprender:</h4>
                    <ul className="space-y-1">
                      {guide.topics.map((topic, idx) => (
                        <li key={idx} className="flex items-center text-sm text-slate-600">
                          <CheckCircle className="w-3 h-3 text-green-500 mr-2 flex-shrink-0" />
                          {topic}
                        </li>
                      ))}
                    </ul>
                  </div>
                  <Link href={guide.href}>
                    <Button className="w-full bg-gradient-to-r from-amber-500 to-yellow-500 hover:from-amber-600 hover:to-yellow-600">
                      <BookOpen className="mr-2 w-4 h-4" />
                      Ler Guia
                    </Button>
                  </Link>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Best Practices */}
      <section className="py-20 bg-white">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-slate-900 mb-4">Melhores Práticas</h2>
            <p className="text-xl text-slate-600 max-w-3xl mx-auto">
              Dicas essenciais para maximizar a eficácia dos seus QR Codes
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-8 max-w-6xl mx-auto">
            {bestPractices.map((practice, index) => (
              <Card key={index} className="border-0 shadow-lg">
                <CardHeader className="pb-4">
                  <div className="w-12 h-12 rounded-lg bg-gradient-to-r from-amber-500 to-yellow-500 flex items-center justify-center mb-4">
                    <practice.icon className="w-6 h-6 text-white" />
                  </div>
                  <CardTitle className="text-xl text-slate-900">{practice.title}</CardTitle>
                  <CardDescription className="text-slate-600">{practice.description}</CardDescription>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-3">
                    {practice.tips.map((tip, idx) => (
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

      {/* Case Studies */}
      <section className="py-20 bg-gradient-to-br from-amber-50 to-yellow-50">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-slate-900 mb-4">Casos de Sucesso</h2>
            <p className="text-xl text-slate-600 max-w-3xl mx-auto">
              Aprenda com empresas reais que transformaram seus negócios com QR Codes
            </p>
          </div>

          <div className="grid lg:grid-cols-3 gap-8 max-w-6xl mx-auto">
            {useCaseStudies.map((study, index) => (
              <Card key={index} className="border-0 shadow-lg">
                <CardContent className="p-6">
                  <div className="flex items-center mb-4">
                    <span className="text-3xl mr-3">{study.icon}</span>
                    <div>
                      <Badge className="mb-2 bg-amber-100 text-amber-800">{study.industry}</Badge>
                      <h3 className="text-lg font-semibold text-slate-900">{study.title}</h3>
                    </div>
                  </div>
                  <div className="space-y-4">
                    <div>
                      <h4 className="font-medium text-slate-900 mb-2">Desafio:</h4>
                      <p className="text-sm text-slate-600">{study.challenge}</p>
                    </div>
                    <div>
                      <h4 className="font-medium text-slate-900 mb-2">Solução:</h4>
                      <p className="text-sm text-slate-600">{study.solution}</p>
                    </div>
                    <div>
                      <h4 className="font-medium text-slate-900 mb-2">Resultados:</h4>
                      <ul className="space-y-1">
                        {study.results.map((result, idx) => (
                          <li key={idx} className="flex items-center text-sm text-green-700">
                            <CheckCircle className="w-3 h-3 text-green-500 mr-2 flex-shrink-0" />
                            {result}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Tools and Downloads */}
      <section className="py-20 bg-white">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-slate-900 mb-4">Ferramentas Gratuitas</h2>
            <p className="text-xl text-slate-600 max-w-3xl mx-auto">
              Recursos práticos para acelerar suas campanhas com QR Codes
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-6 max-w-4xl mx-auto">
            {tools.map((tool, index) => (
              <Card key={index} className="border-0 shadow-lg hover:shadow-xl transition-all duration-300">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-lg font-semibold text-slate-900">{tool.name}</h3>
                    <Badge className="bg-green-100 text-green-800">{tool.type}</Badge>
                  </div>
                  <p className="text-slate-600 mb-4">{tool.description}</p>
                  <Link href={tool.href}>
                    <Button className="w-full bg-gradient-to-r from-amber-500 to-yellow-500 hover:from-amber-600 hover:to-yellow-600">
                      {tool.type === "Download" || tool.type === "PDF" ? (
                        <Download className="mr-2 w-4 h-4" />
                      ) : (
                        <ExternalLink className="mr-2 w-4 h-4" />
                      )}
                      {tool.type === "Download" || tool.type === "PDF" ? "Baixar" : "Acessar"}
                    </Button>
                  </Link>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-gradient-to-r from-amber-500 via-yellow-500 to-orange-500">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-6">Pronto para Aplicar o Conhecimento?</h2>
          <p className="text-xl text-white/90 mb-8 max-w-2xl mx-auto">
            Coloque em prática tudo que aprendeu. Crie suas primeiras campanhas com QR Codes dinâmicos e comece a ver
            resultados hoje mesmo.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button size="lg" className="bg-white text-amber-600 hover:bg-gray-50">
              <Zap className="mr-2 w-5 h-5" />
              Começar Agora
            </Button>
            <Button size="lg" variant="outline" className="border-white text-white hover:bg-white/10 bg-transparent">
              Falar com Especialista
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
