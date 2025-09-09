import type { Metadata } from "next"
import Link from "next/link"
import {
  ArrowRight,
  QrCode,
  BarChart3,
  Users,
  Palette,
  CheckCircle,
  Star,
  ChevronDown,
  Menu,
  Zap,
  Target,
  Code,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"

export const metadata: Metadata = {
  title: "Produtos QR Hub - QR Codes Dinâmicos, Analytics e CRM Integrado",
  description:
    "Descubra todos os produtos do QR Hub: QR Codes dinâmicos personalizáveis, analytics avançados, CRM integrado e ferramentas de personalização para suas campanhas de marketing.",
  keywords: [
    "QR codes dinâmicos",
    "analytics marketing",
    "CRM integrado",
    "personalização QR codes",
    "rastreamento campanhas",
    "gerador QR code",
    "dashboard QR code",
    "leads automáticos",
    "conversão marketing",
  ],
  openGraph: {
    title: "Produtos QR Hub - Soluções Completas para Marketing Digital",
    description:
      "QR Codes dinâmicos, analytics avançados e CRM integrado para impulsionar suas campanhas de marketing.",
    type: "website",
    url: "https://qrhub.com/produtos",
    images: [
      {
        url: "/og-produtos.jpg",
        width: 1200,
        height: 630,
        alt: "QR Hub - Produtos para Marketing Digital",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Produtos QR Hub - Soluções Completas para Marketing Digital",
    description: "QR Codes dinâmicos, analytics avançados e CRM integrado para suas campanhas.",
    images: ["/twitter-produtos.jpg"],
  },
  alternates: {
    canonical: "https://qrhub.com/produtos",
  },
}

const products = [
  {
    id: "qr-dinamicos",
    title: "QR Codes Dinâmicos",
    description: "Crie QR Codes editáveis que você pode modificar sem reimprimir",
    longDescription:
      "Nossos QR Codes dinâmicos permitem que você altere o destino, personalize cores e acompanhe métricas em tempo real, sem precisar reimprimir materiais.",
    icon: QrCode,
    features: [
      "Edição sem reimpressão",
      "Personalização completa",
      "Rastreamento em tempo real",
      "URLs ilimitadas",
      "Bulk generation",
    ],
    benefits: [
      "Economia de custos de impressão",
      "Flexibilidade total nas campanhas",
      "Dados precisos de performance",
      "Escalabilidade para grandes volumes",
    ],
    href: "/produtos/qr-dinamicos",
    color: "from-amber-500 to-yellow-500",
  },
  {
    id: "analytics",
    title: "Analytics Avançados",
    description: "Dashboards inteligentes com métricas de conversão e performance",
    longDescription:
      "Acompanhe cada scan, analise comportamento do usuário e otimize suas campanhas com dados precisos e insights acionáveis.",
    icon: BarChart3,
    features: [
      "Métricas em tempo real",
      "Geolocalização de scans",
      "Análise de dispositivos",
      "Funil de conversão",
      "Relatórios customizados",
    ],
    benefits: ["Decisões baseadas em dados", "ROI mensurável", "Otimização contínua", "Insights de comportamento"],
    href: "/produtos/analytics",
    color: "from-blue-500 to-cyan-500",
  },
  {
    id: "crm",
    title: "CRM Integrado",
    description: "Capture leads automaticamente e qualifique com scoring inteligente",
    longDescription:
      "Transforme cada scan em uma oportunidade de negócio com captura automática de leads e integração direta ao seu pipeline de vendas.",
    icon: Users,
    features: [
      "Captura automática de leads",
      "Lead scoring inteligente",
      "Integração com CRMs",
      "Segmentação avançada",
      "Automação de follow-up",
    ],
    benefits: [
      "Mais leads qualificados",
      "Processo de vendas otimizado",
      "Nurturing automatizado",
      "Conversão aumentada",
    ],
    href: "/produtos/crm",
    color: "from-green-500 to-emerald-500",
  },
  {
    id: "personalizacao",
    title: "Personalização Total",
    description: "Cores, logos e call-to-actions personalizados para sua marca",
    longDescription:
      "Crie QR Codes que refletem perfeitamente sua identidade visual com personalização completa de cores, logos e elementos visuais.",
    icon: Palette,
    features: [
      "Cores infinitamente personalizáveis",
      "Upload de logos",
      "Frames customizados",
      "Call-to-actions personalizados",
      "Templates profissionais",
    ],
    benefits: ["Consistência de marca", "Maior reconhecimento", "Profissionalismo elevado", "Diferenciação no mercado"],
    href: "/produtos/personalizacao",
    color: "from-purple-500 to-pink-500",
  },
]

const testimonials = [
  {
    name: "Carlos Silva",
    company: "Imobiliária Premium",
    content:
      "Os QR Codes dinâmicos revolucionaram nossas campanhas. Conseguimos rastrear cada visita e otimizar nossos materiais em tempo real.",
    rating: 5,
  },
  {
    name: "Ana Costa",
    company: "Eventos & Cia",
    content:
      "O CRM integrado nos ajudou a capturar 300% mais leads em nossos eventos. A qualificação automática é fantástica.",
    rating: 5,
  },
]

export default function ProdutosPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-50 via-white to-yellow-50">
      {/* Header */}
      <header className="border-b border-slate-200 bg-white backdrop_blur supports-[backdrop-filter]:bg-white/95 sticky top-0 z-50 shadow-sm">
        <div className="container mx-auto px-6 h-16 flex items-center justify-between">
          {/* Logo */}
          <Link href="/" className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-gradient-to-br from-amber-500 to-yellow-500 rounded-lg flex items-center justify-center">
              <QrCode className="h-6 w-6 text-white" />
            </div>
            <span className="text-xl font-bold text-slate-900">QR Hub</span>
          </Link>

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

            <Link href="/#precos" className="text-slate-700 hover:text-amber-600 transition-colors font-medium py-2">
              Preços
            </Link>
            <Link href="/#suporte" className="text-slate-700 hover:text-amber-600 transition-colors font-medium py-2">
              Suporte
            </Link>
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
          <div className="text-center max-w-4xl mx-auto">
            <Badge className="mb-6 bg-amber-100 text-amber-800 border-amber-200">Produtos QR Hub</Badge>
            <h1 className="text-4xl md:text-6xl font-bold text-slate-900 mb-6">
              Soluções Completas para
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-500 to-yellow-500">
                {" "}
                Marketing Digital
              </span>
            </h1>
            <p className="text-xl text-slate-600 mb-8 leading-relaxed">
              Descubra como nossos produtos podem transformar suas campanhas de marketing com QR Codes dinâmicos,
              analytics avançados e integração completa com seu CRM.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button
                size="lg"
                className="bg-gradient-to-r from-amber-500 to-yellow-500 hover:from-amber-600 hover:to-yellow-600"
              >
                Começar Teste Grátis
                <ArrowRight className="ml-2 w-5 h-5" />
              </Button>
              <Button
                size="lg"
                variant="outline"
                className="border-amber-200 text-amber-600 hover:bg-amber-50 bg-transparent"
              >
                Agendar Demonstração
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Products Grid */}
      <section className="py-20 bg-white">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-slate-900 mb-4">Nossos Produtos</h2>
            <p className="text-xl text-slate-600 max-w-3xl mx-auto">
              Cada produto foi desenvolvido para resolver desafios específicos do marketing digital moderno
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-8 max-w-6xl mx-auto">
            {products.map((product, index) => (
              <Card key={product.id} className="group hover:shadow-xl transition-all duration-300 border-0 shadow-lg">
                <CardHeader className="pb-4">
                  <div
                    className={`w-12 h-12 rounded-lg bg-gradient-to-r ${product.color} flex items-center justify-center mb-4`}
                  >
                    <product.icon className="w-6 h-6 text-white" />
                  </div>
                  <CardTitle className="text-2xl text-slate-900 group-hover:text-amber-600 transition-colors">
                    {product.title}
                  </CardTitle>
                  <CardDescription className="text-slate-600 text-base">{product.longDescription}</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div>
                    <h4 className="font-semibold text-slate-900 mb-3">Principais Recursos:</h4>
                    <ul className="space-y-2">
                      {product.features.map((feature, idx) => (
                        <li key={idx} className="flex items-center text-slate-600">
                          <CheckCircle className="w-4 h-4 text-green-500 mr-2 flex-shrink-0" />
                          {feature}
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <h4 className="font-semibold text-slate-900 mb-3">Benefícios:</h4>
                    <ul className="space-y-2">
                      {product.benefits.map((benefit, idx) => (
                        <li key={idx} className="flex items-center text-slate-600">
                          <CheckCircle className="w-4 h-4 text-amber-500 mr-2 flex-shrink-0" />
                          {benefit}
                        </li>
                      ))}
                    </ul>
                  </div>
                  <Link href={product.href}>
                    <Button className="w-full bg-gradient-to-r from-amber-500 to-yellow-500 hover:from-amber-600 hover:to-yellow-600">
                      Saiba Mais
                      <ArrowRight className="ml-2 w-4 h-4" />
                    </Button>
                  </Link>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-20 bg-gradient-to-br from-amber-50 to-yellow-50">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-slate-900 mb-4">O que nossos clientes dizem</h2>
            <p className="text-xl text-slate-600">Resultados reais de empresas que transformaram seu marketing</p>
          </div>

          <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto">
            {testimonials.map((testimonial, index) => (
              <Card key={index} className="border-0 shadow-lg">
                <CardContent className="p-6">
                  <div className="flex mb-4">
                    {[...Array(testimonial.rating)].map((_, i) => (
                      <Star key={i} className="w-5 h-5 text-yellow-400 fill-current" />
                    ))}
                  </div>
                  <p className="text-slate-600 mb-4 italic">"{testimonial.content}"</p>
                  <div>
                    <p className="font-semibold text-slate-900">{testimonial.name}</p>
                    <p className="text-slate-500">{testimonial.company}</p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-gradient-to-r from-amber-500 via-yellow-500 to-orange-500">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-6">Pronto para revolucionar suas campanhas?</h2>
          <p className="text-xl text-white/90 mb-8 max-w-2xl mx-auto">
            Junte-se a milhares de empresas que já estão usando QR Codes dinâmicos para captar mais leads e aumentar
            vendas.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button size="lg" className="bg-white text-amber-600 hover:bg-gray-50">
              Teste grátis por 14 dias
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
