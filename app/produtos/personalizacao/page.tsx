import type { Metadata } from "next"
import Link from "next/link"
import {
  ArrowRight,
  QrCode,
  Palette,
  ImageIcon,
  Type,
  Sparkles,
  CheckCircle,
  Star,
  Layout,
  Download,
  ChevronDown,
  BarChart3,
  Users,
  Target,
  Zap,
  Code,
  Menu,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"

export const metadata: Metadata = {
  title: "Personalização Total de QR Codes - Cores, Logos e Design | QR Hub",
  description:
    "Personalize completamente seus QR Codes com cores infinitas, logos, frames e call-to-actions. Mantenha sua identidade visual em todas as campanhas.",
  keywords:
    "personalização QR code, QR code customizado, logo QR code, cores QR code, design QR code, branding QR code, identidade visual QR",
  openGraph: {
    title: "Personalização Total - Sua Marca em Destaque",
    description:
      "Cores infinitamente personalizáveis, logos, frames e elementos visuais que refletem perfeitamente sua identidade de marca.",
    type: "website",
  },
}

const features = [
  {
    icon: Palette,
    title: "Cores Infinitamente Personalizáveis",
    description: "Escolha qualquer cor que sua marca precisar - rosa, verde, azul ou qualquer tom específico",
    benefit: "Consistência total com sua identidade visual",
  },
  {
    icon: ImageIcon,
    title: "Upload de Logos",
    description: "Adicione seu logo no centro do QR Code mantendo a funcionalidade de leitura",
    benefit: "Reconhecimento de marca instantâneo",
  },
  {
    icon: Layout,
    title: "Frames Personalizados",
    description: "Escolha entre dezenas de frames ou crie o seu próprio com call-to-actions únicos",
    benefit: "Maior engajamento e conversão",
  },
  {
    icon: Type,
    title: "Tipografia Customizada",
    description: "Use as fontes da sua marca em call-to-actions e elementos textuais",
    benefit: "Coerência visual completa",
  },
  {
    icon: Sparkles,
    title: "Efeitos Visuais",
    description: "Gradientes, sombras e efeitos especiais para QR Codes que chamam atenção",
    benefit: "Destaque visual garantido",
  },
  {
    icon: Download,
    title: "Múltiplos Formatos",
    description: "Baixe em PNG, SVG, PDF ou EPS para qualquer aplicação - digital ou impressa",
    benefit: "Versatilidade total de uso",
  },
]

const templates = [
  {
    name: "Elegante",
    description: "Design minimalista com bordas arredondadas",
    color: "from-slate-600 to-slate-800",
    popular: false,
  },
  {
    name: "Vibrante",
    description: "Cores chamativas com gradientes modernos",
    color: "from-pink-500 to-purple-600",
    popular: true,
  },
  {
    name: "Corporativo",
    description: "Profissional com elementos de negócios",
    color: "from-blue-600 to-indigo-700",
    popular: false,
  },
  {
    name: "Criativo",
    description: "Formas orgânicas e elementos artísticos",
    color: "from-orange-500 to-red-600",
    popular: false,
  },
  {
    name: "Tech",
    description: "Estilo futurista com elementos tecnológicos",
    color: "from-cyan-500 to-blue-600",
    popular: false,
  },
  {
    name: "Natural",
    description: "Inspirado na natureza com tons orgânicos",
    color: "from-green-500 to-emerald-600",
    popular: false,
  },
]

const useCases = [
  {
    title: "Restaurantes",
    description: "QR Codes com cores da marca e call-to-action 'Ver Cardápio' para mesas",
    results: ["45% mais scans", "30% aumento em pedidos", "Brand recall 67% maior"],
    icon: "🍽️",
  },
  {
    title: "Eventos",
    description: "Personalização completa com logo do evento e cores temáticas",
    results: ["78% reconhecimento", "56% mais engajamento", "89% satisfação visual"],
    icon: "🎪",
  },
  {
    title: "Imobiliárias",
    description: "QR Codes elegantes com logo da imobiliária em placas de venda",
    results: ["123% profissionalismo", "67% mais confiança", "34% leads qualificados"],
    icon: "🏠",
  },
  {
    title: "Varejo",
    description: "Cores vibrantes e call-to-actions específicos para cada campanha",
    results: ["89% mais atenção", "45% conversão maior", "156% engajamento"],
    icon: "🛍️",
  },
]

const testimonials = [
  {
    name: "Mariana Costa",
    company: "Restaurante Sabor & Arte",
    content:
      "A personalização completa dos QR Codes nos permitiu manter nossa identidade visual até nos cardápios digitais. Os clientes reconhecem nossa marca instantaneamente.",
    rating: 5,
    result: "67% aumento no brand recall",
  },
  {
    name: "Pedro Santos",
    company: "Eventos Premium",
    content:
      "Cada evento tem sua própria identidade visual nos QR Codes. Isso transmite profissionalismo e atenção aos detalhes que nossos clientes valorizam muito.",
    rating: 5,
    result: "89% satisfação com identidade visual",
  },
]

export default function PersonalizacaoPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-pink-50">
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
                    className="flex items-center space-x-3 p-3 rounded-lg hover:bg-amber-50 transition-colors bg-amber-50"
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
                <Badge className="mb-6 bg-purple-100 text-purple-800 border-purple-200">Personalização Total</Badge>
                <h1 className="text-4xl md:text-5xl font-bold text-slate-900 mb-6">
                  Sua Marca em
                  <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-500 to-pink-500">
                    {" "}
                    Destaque
                  </span>
                  <br />
                  em Cada QR Code
                </h1>
                <p className="text-xl text-slate-600 mb-8 leading-relaxed">
                  Cores infinitamente personalizáveis, logos, frames e call-to-actions que refletem perfeitamente sua
                  identidade visual. Mantenha sua marca consistente em todas as campanhas.
                </p>
                <div className="flex flex-col sm:flex-row gap-4 mb-8">
                  <Button
                    size="lg"
                    className="bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600"
                  >
                    Personalizar Agora
                    <ArrowRight className="ml-2 w-5 h-5" />
                  </Button>
                  <Button
                    size="lg"
                    variant="outline"
                    className="border-purple-200 text-purple-600 hover:bg-purple-50 bg-transparent"
                  >
                    Ver Galeria
                  </Button>
                </div>
                <div className="flex items-center space-x-6 text-sm text-slate-600">
                  <div className="flex items-center">
                    <CheckCircle className="w-4 h-4 text-green-500 mr-2" />
                    Cores infinitas
                  </div>
                  <div className="flex items-center">
                    <CheckCircle className="w-4 h-4 text-green-500 mr-2" />
                    Upload de logos
                  </div>
                  <div className="flex items-center">
                    <CheckCircle className="w-4 h-4 text-green-500 mr-2" />
                    Templates prontos
                  </div>
                </div>
              </div>
              <div className="relative">
                <div className="bg-white rounded-2xl shadow-2xl p-8 border border-purple-100">
                  <div className="text-center mb-6">
                    <h3 className="text-lg font-semibold text-slate-900 mb-4">Editor de Personalização</h3>
                    <div className="grid grid-cols-3 gap-4 mb-6">
                      <div className="w-20 h-20 bg-gradient-to-br from-purple-500 to-pink-500 rounded-xl flex items-center justify-center">
                        <div className="w-16 h-16 bg-white rounded-lg grid grid-cols-4 gap-1 p-1">
                          {[...Array(16)].map((_, i) => (
                            <div
                              key={i}
                              className={`w-2 h-2 ${Math.random() > 0.5 ? "bg-purple-500" : "bg-white"} rounded-sm`}
                            />
                          ))}
                        </div>
                      </div>
                      <div className="w-20 h-20 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-xl flex items-center justify-center">
                        <div className="w-16 h-16 bg-white rounded-lg grid grid-cols-4 gap-1 p-1">
                          {[...Array(16)].map((_, i) => (
                            <div
                              key={i}
                              className={`w-2 h-2 ${Math.random() > 0.5 ? "bg-blue-500" : "bg-white"} rounded-sm`}
                            />
                          ))}
                        </div>
                      </div>
                      <div className="w-20 h-20 bg-gradient-to-br from-green-500 to-emerald-500 rounded-xl flex items-center justify-center">
                        <div className="w-16 h-16 bg-white rounded-lg grid grid-cols-4 gap-1 p-1">
                          {[...Array(16)].map((_, i) => (
                            <div
                              key={i}
                              className={`w-2 h-2 ${Math.random() > 0.5 ? "bg-green-500" : "bg-white"} rounded-sm`}
                            />
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between p-3 bg-purple-50 rounded-lg">
                      <span className="text-slate-700">Cores disponíveis</span>
                      <span className="font-semibold text-purple-600">∞ cores</span>
                    </div>
                    <div className="flex items-center justify-between p-3 bg-blue-50 rounded-lg">
                      <span className="text-slate-700">Templates</span>
                      <span className="font-semibold text-blue-600">50+ designs</span>
                    </div>
                    <div className="flex items-center justify-between p-3 bg-green-50 rounded-lg">
                      <span className="text-slate-700">Formatos</span>
                      <span className="font-semibold text-green-600">PNG, SVG, PDF</span>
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
            <h2 className="text-3xl md:text-4xl font-bold text-slate-900 mb-4">Personalização Sem Limites</h2>
            <p className="text-xl text-slate-600 max-w-3xl mx-auto">
              Cada elemento do seu QR Code pode ser personalizado para refletir perfeitamente sua marca
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8 max-w-6xl mx-auto">
            {features.map((feature, index) => (
              <Card key={index} className="group hover:shadow-xl transition-all duration-300 border-0 shadow-lg">
                <CardHeader className="pb-4">
                  <div className="w-12 h-12 rounded-lg bg-gradient-to-r from-purple-500 to-pink-500 flex items-center justify-center mb-4">
                    <feature.icon className="w-6 h-6 text-white" />
                  </div>
                  <CardTitle className="text-xl text-slate-900 group-hover:text-purple-600 transition-colors">
                    {feature.title}
                  </CardTitle>
                  <CardDescription className="text-slate-600">{feature.description}</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="p-3 bg-purple-50 rounded-lg">
                    <p className="text-sm font-medium text-purple-800">{feature.benefit}</p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Templates Section */}
      <section className="py-20 bg-gradient-to-br from-purple-50 to-pink-50">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-slate-900 mb-4">Templates Profissionais</h2>
            <p className="text-xl text-slate-600 max-w-3xl mx-auto">
              Comece com nossos templates prontos ou crie do zero. Cada design é otimizado para máxima legibilidade
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-4xl mx-auto">
            {templates.map((template, index) => (
              <Card key={index} className="border-0 shadow-lg hover:shadow-xl transition-all duration-300 relative">
                {template.popular && (
                  <Badge className="absolute -top-2 -right-2 bg-amber-500 text-white z-10">Mais Popular</Badge>
                )}
                <CardContent className="p-6 text-center">
                  <div
                    className={`w-20 h-20 mx-auto mb-4 rounded-xl bg-gradient-to-br ${template.color} flex items-center justify-center`}
                  >
                    <div className="w-16 h-16 bg-white rounded-lg grid grid-cols-4 gap-1 p-1">
                      {[...Array(16)].map((_, i) => (
                        <div key={i} className={`w-2 h-2 bg-slate-800 rounded-sm`} />
                      ))}
                    </div>
                  </div>
                  <h3 className="text-lg font-semibold text-slate-900 mb-2">{template.name}</h3>
                  <p className="text-slate-600 text-sm mb-4">{template.description}</p>
                  <Button
                    size="sm"
                    variant="outline"
                    className="border-purple-200 text-purple-600 hover:bg-purple-50 bg-transparent"
                  >
                    Usar Template
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Use Cases Section */}
      <section className="py-20 bg-white">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-slate-900 mb-4">Personalização por Setor</h2>
            <p className="text-xl text-slate-600 max-w-3xl mx-auto">
              Veja como diferentes setores estão usando personalização para fortalecer sua marca
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto">
            {useCases.map((useCase, index) => (
              <Card key={index} className="border-0 shadow-lg">
                <CardContent className="p-6">
                  <div className="flex items-center mb-4">
                    <span className="text-3xl mr-3">{useCase.icon}</span>
                    <h3 className="text-xl font-semibold text-slate-900">{useCase.title}</h3>
                  </div>
                  <p className="text-slate-600 mb-4">{useCase.description}</p>
                  <div className="space-y-2">
                    {useCase.results.map((result, idx) => (
                      <div key={idx} className="flex items-center p-2 bg-purple-50 rounded-lg">
                        <CheckCircle className="w-4 h-4 text-purple-500 mr-2" />
                        <span className="text-sm font-medium text-purple-800">{result}</span>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-20 bg-gradient-to-br from-purple-50 to-pink-50">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-slate-900 mb-4">Marcas em Destaque</h2>
            <p className="text-xl text-slate-600">Empresas que fortaleceram sua identidade visual com personalização</p>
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
                  <div className="mb-4">
                    <p className="font-semibold text-slate-900">{testimonial.name}</p>
                    <p className="text-slate-500">{testimonial.company}</p>
                  </div>
                  <div className="p-3 bg-purple-50 rounded-lg">
                    <p className="text-sm font-medium text-purple-800">Resultado: {testimonial.result}</p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-gradient-to-r from-purple-500 via-pink-500 to-purple-600">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-6">Coloque Sua Marca em Destaque</h2>
          <p className="text-xl text-white/90 mb-8 max-w-2xl mx-auto">
            Personalize completamente seus QR Codes e mantenha sua identidade visual consistente em todas as campanhas.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button size="lg" className="bg-white text-purple-600 hover:bg-gray-50">
              <Palette className="mr-2 w-5 h-5" />
              Começar Personalização
            </Button>
            <Button size="lg" variant="outline" className="border-white text-white hover:bg-white/10 bg-transparent">
              Ver Galeria de Exemplos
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
