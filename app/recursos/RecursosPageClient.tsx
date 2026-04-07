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
  MessageSquare,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { useState, useEffect } from "react"
import LoadingScreen from "@/components/LoadingScreen"
import Navigation from "@/components/Navigation"

const resourceCategories = [
  {
    icon: Zap,
    title: "Geração de QR Codes",
    description: "Crie QR Codes dinâmicos com 8 tipos diferentes e 20 templates de design profissional em 8 categorias",
    href: "/recursos/geracao",
    color: "from-amber-500 to-yellow-500",
    topics: ["8 tipos: URL, vCard, WiFi, WhatsApp, Email, SMS, Pix, Localização", "20 templates de design em 8 categorias", "Organização por pastas", "Personalização com logo e gradientes"],
  },
  {
    icon: BarChart3,
    title: "Rastreamento e Analytics",
    description: "Monitore scans em tempo real com dados de dispositivo, navegador, localização e UTM",
    href: "/recursos/rastreamento",
    color: "from-blue-500 to-cyan-500",
    topics: ["Rastreamento por dispositivo, navegador e SO", "Geolocalização e horários de pico", "Parâmetros UTM e integração Google Analytics", "Relatórios em PDF e dashboards em tempo real"],
  },
  {
    icon: Target,
    title: "Campanhas Eficazes",
    description: "Gerencie campanhas com QR Codes dinâmicos, automações e WhatsApp integrado",
    href: "/recursos/campanhas",
    color: "from-green-500 to-emerald-500",
    topics: ["Campanhas ilimitadas (plano Avançado)", "Automações de marketing", "Integração com WhatsApp", "Ativação/desativação de QR Codes"],
  },
  {
    icon: Settings,
    title: "Integrações",
    description: "Conecte com CRM, capture leads, exporte dados e integre com 11 plataformas",
    href: "/recursos/integracoes",
    color: "from-purple-500 to-pink-500",
    topics: ["CRM integrado com captura de leads", "11 integrações com plataformas externas", "API de acesso e webhooks", "Exportação CSV e formulários personalizados"],
  },
  {
    icon: MessageSquare,
    title: "Disparos WhatsApp",
    description: "Envie mensagens personalizadas em massa pelo WhatsApp com imagens e variáveis por contato",
    href: "/recursos/whatsapp",
    color: "from-emerald-500 to-green-500",
    topics: ["Listas de contatos e importação via CSV", "Mensagens com {nome}, {telefone} e {email}", "Envio de imagens junto com a mensagem", "Controle de intervalo anti-bloqueio"],
  },
]

const guides = [
  {
    title: "Geração de QR Codes: 8 Tipos para Cada Necessidade",
    description: "Conheça os 8 tipos de QR Codes disponíveis: URL, vCard, WiFi, WhatsApp, Email, SMS, Pix e Localização",
    duration: "10 min de leitura",
    level: "Iniciante",
    topics: ["8 tipos de QR Code dinâmico", "Quando usar cada tipo", "20 templates em 8 categorias", "Organização por pastas"],
    href: "/recursos/geracao",
  },
  {
    title: "Analytics Avançados: Rastreie Cada Scan",
    description: "Monitore dispositivos, navegadores, geolocalização, UTM e integre com Google Analytics",
    duration: "15 min de leitura",
    level: "Avançado",
    topics: ["Rastreamento de dispositivo e SO", "Geolocalização dos scans", "Parâmetros UTM", "Relatórios em PDF"],
    href: "/recursos/rastreamento",
  },
  {
    title: "Campanhas de Marketing com QR Codes",
    description: "Crie campanhas eficazes com automações, WhatsApp e ativação dinâmica de QR Codes",
    duration: "12 min de leitura",
    level: "Intermediário",
    topics: ["Criar e gerenciar campanhas", "Automações de marketing", "Integração WhatsApp", "Ativar/desativar QR Codes"],
    href: "/recursos/campanhas",
  },
  {
    title: "Integrações: Conecte com seu Ecossistema",
    description: "Integre QR Codes com CRM, capture leads, use API e conecte com 11 plataformas",
    duration: "15 min de leitura",
    level: "Intermediário",
    topics: ["CRM integrado e captura de leads", "Formulários personalizados", "API e webhooks", "Exportação CSV"],
    href: "/recursos/integracoes",
  },
  {
    title: "Disparos WhatsApp: Mensagens em Massa com Personalização",
    description: "Crie listas de contatos, importe via CSV e dispare mensagens com imagens e variáveis personalizadas",
    duration: "10 min de leitura",
    level: "Intermediário",
    topics: ["Criar listas e importar contatos via CSV", "Usar {nome} e outras variáveis", "Enviar imagens com legenda", "Controlar intervalo anti-bloqueio"],
    href: "/recursos/whatsapp",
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
  {
    title: "Rede de franquias alcança 2.000 clientes via WhatsApp",
    industry: "Franquias",
    challenge: "Comunicar promoções para toda a base de clientes rapidamente",
    solution: "Disparos WhatsApp com mensagens personalizadas e imagem da promoção",
    results: ["2.000 mensagens em 35 min", "38% de taxa de resposta", "Custo zero por mensagem"],
    icon: "📲",
  },
]

const tools = [
  {
    name: "Teste Grátis por 7 Dias",
    description: "Crie até 5 QR Codes dinâmicos gratuitamente durante o período de teste de 7 dias",
    type: "Ferramenta Online",
    href: "/cadastro",
  },
  {
    name: "Demonstração Interativa",
    description: "Veja na prática como funciona a plataforma QR Flow",
    type: "Ferramenta Online",
    href: "/cadastro",
  },
  {
    name: "28 Templates de Design",
    description: "Templates profissionais em 8 categorias: corporativo, eventos, restaurantes, varejo, imobiliárias, saúde, educação e criativo",
    type: "Ferramenta Online",
    href: "/cadastro",
  },
  {
    name: "Conheça os Planos",
    description: "Compare os planos Start, Avançado e Master Hub e escolha o ideal para você",
    type: "Ferramenta Online",
    href: "/precos",
  },
]

export default function RecursosPageClient() {
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const timer = setTimeout(() => setIsLoading(false), 1500)
    return () => clearTimeout(timer)
  }, [])

  if (isLoading) {
    return <LoadingScreen title="Centro de Recursos" subtitle="Carregando guias e tutoriais..." variant="purple" />
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-50 via-white to-yellow-50">
      <Navigation />

      {/* Hero Section */}
      <section className="py-20">
        <div className="container mx-auto px-4">
          <div className="text-center max-w-4xl mx-auto">
            <Badge className="mb-6 bg-amber-100 text-amber-800 border-amber-200">Centro de Recursos</Badge>
            <h1 className="text-4xl md:text-6xl font-bold text-slate-900 mb-6">
              Domine o Marketing com
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-500 to-yellow-500">
                {" "}
                QR Codes e WhatsApp
              </span>
            </h1>
            <p className="text-xl text-slate-600 mb-8 leading-relaxed">
              Guias completos, tutoriais práticos, casos de uso reais e melhores práticas para transformar QR Codes
              dinâmicos e disparos de WhatsApp em massa em resultados concretos para seu negócio.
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

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8 max-w-6xl mx-auto">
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

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8 max-w-6xl mx-auto">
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
            <Link href="/cadastro">
              <Button size="lg" className="bg-white text-amber-600 hover:bg-gray-50">
                <Zap className="mr-2 w-5 h-5" />
                Começar Agora
              </Button>
            </Link>
            <Link href="/suporte">
              <Button size="lg" variant="outline" className="border-white text-white hover:bg-white/10 bg-transparent">
                Falar com Especialista
              </Button>
            </Link>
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
                  <Link href="/produtos" className="hover:text-purple-300 transition-colors">
                    Produtos
                  </Link>
                </li>
                <li>
                  <Link href="/precos" className="hover:text-purple-300 transition-colors">
                    Preços
                  </Link>
                </li>
                <li>
                  <Link href="/recursos" className="hover:text-purple-300 transition-colors">
                    Recursos
                  </Link>
                </li>
              </ul>
            </div>
            <div>
              <h3 className="font-semibold mb-4">Legal</h3>
              <ul className="space-y-2 text-slate-400">
                <li>
                  <Link href="/termos" className="hover:text-purple-300 transition-colors">
                    Termos de Uso
                  </Link>
                </li>
                <li>
                  <Link href="/privacidade" className="hover:text-purple-300 transition-colors">
                    Privacidade
                  </Link>
                </li>
              </ul>
            </div>
            <div>
              <h3 className="font-semibold mb-4">Suporte</h3>
              <ul className="space-y-2 text-slate-400">
                <li>
                  <Link href="/suporte" className="hover:text-purple-300 transition-colors">
                    Central de Suporte
                  </Link>
                </li>
                <li>
                  <Link href="/precos" className="hover:text-purple-300 transition-colors">
                    Planos e Preços
                  </Link>
                </li>
                <li>
                  <Link href="/cadastro" className="hover:text-purple-300 transition-colors">
                    Criar Conta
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
