import type { Metadata } from "next"
import Link from "next/link"
import {
  ArrowRight,
  QrCode,
  Edit3,
  BarChart3,
  Smartphone,
  Globe,
  CheckCircle,
  Star,
  Zap,
  Shield,
  Clock,
  ChevronDown,
  Menu,
  Users,
  Palette,
  Target,
  Code,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"

export const metadata: Metadata = {
  title: "QR Codes Dinâmicos - Editáveis e Rastreáveis | QR Hub",
  description:
    "Crie QR Codes dinâmicos que você pode editar sem reimprimir. Rastreie scans em tempo real, personalize cores e destinos. Teste grátis por 14 dias.",
  keywords:
    "QR code dinâmico, QR code editável, gerador QR code, QR code rastreável, QR code personalizado, marketing QR code, campanha QR code",
  openGraph: {
    title: "QR Codes Dinâmicos - A Revolução do Marketing Físico",
    description:
      "Edite destinos sem reimprimir, rastreie performance e personalize completamente seus QR Codes para campanhas mais eficazes.",
    type: "website",
  },
}

const features = [
  {
    icon: Edit3,
    title: "Edição Sem Reimpressão",
    description: "Altere o destino do seu QR Code a qualquer momento sem precisar reimprimir materiais",
    benefit: "Economia de até 80% em custos de reimpressão",
  },
  {
    icon: BarChart3,
    title: "Analytics em Tempo Real",
    description: "Acompanhe cada scan com dados detalhados de localização, dispositivo e horário",
    benefit: "Insights precisos para otimização contínua",
  },
  {
    icon: Smartphone,
    title: "Compatibilidade Universal",
    description: "Funciona em todos os dispositivos móveis e leitores de QR Code do mercado",
    benefit: "Alcance máximo do seu público-alvo",
  },
  {
    icon: Globe,
    title: "URLs Ilimitadas",
    description: "Crie quantos QR Codes precisar sem limitações de volume ou destinos",
    benefit: "Escalabilidade total para suas campanhas",
  },
  {
    icon: Zap,
    title: "Ativação Instantânea",
    description: "Seus QR Codes ficam ativos imediatamente após a criação",
    benefit: "Agilidade máxima no lançamento de campanhas",
  },
  {
    icon: Shield,
    title: "Segurança Avançada",
    description: "Proteção contra fraudes e monitoramento de atividades suspeitas",
    benefit: "Confiança total na segurança dos seus dados",
  },
]

const useCases = [
  {
    title: "Marketing Imobiliário",
    description: "Placas de 'Vende-se' com QR Codes que levam a tours virtuais atualizados",
    results: "45% mais visitas agendadas",
  },
  {
    title: "Eventos e Congressos",
    description: "Materiais impressos com links para programação sempre atualizada",
    results: "60% menos reimpressões",
  },
  {
    title: "Restaurantes",
    description: "Cardápios digitais que podem ser atualizados diariamente",
    results: "30% aumento nas vendas",
  },
  {
    title: "Varejo",
    description: "Etiquetas de produtos com promoções e informações dinâmicas",
    results: "25% mais conversões",
  },
]

const testimonials = [
  {
    name: "Roberto Mendes",
    company: "Imobiliária Sucesso",
    content:
      "Conseguimos atualizar as informações dos imóveis em tempo real. Nossos clientes sempre veem as informações mais recentes, mesmo em placas impressas há meses.",
    rating: 5,
    result: "300% mais leads qualificados",
  },
  {
    name: "Marina Santos",
    company: "Eventos Premium",
    content:
      "A flexibilidade dos QR Codes dinâmicos nos salvou várias vezes quando precisamos alterar a programação de última hora.",
    rating: 5,
    result: "80% redução em custos de reimpressão",
  },
]

export default function QRDinamicosPage() {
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
          <div className="max-w-6xl mx-auto">
            <div className="grid lg:grid-cols-2 gap-12 items-center">
              <div>
                <Badge className="mb-6 bg-amber-100 text-amber-800 border-amber-200">QR Codes Dinâmicos</Badge>
                <h1 className="text-4xl md:text-5xl font-bold text-slate-900 mb-6">
                  QR Codes que
                  <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-500 to-yellow-500">
                    {" "}
                    Evoluem
                  </span>
                  <br />
                  com Suas Campanhas
                </h1>
                <p className="text-xl text-slate-600 mb-8 leading-relaxed">
                  Crie QR Codes editáveis que você pode modificar sem reimprimir materiais. Rastreie cada scan,
                  personalize completamente e otimize suas campanhas em tempo real.
                </p>
                <div className="flex flex-col sm:flex-row gap-4 mb-8">
                  <Button
                    size="lg"
                    className="bg-gradient-to-r from-amber-500 to-yellow-500 hover:from-amber-600 hover:to-yellow-600"
                  >
                    Criar Meu Primeiro QR Code
                    <ArrowRight className="ml-2 w-5 h-5" />
                  </Button>
                  <Button
                    size="lg"
                    variant="outline"
                    className="border-amber-200 text-amber-600 hover:bg-amber-50 bg-transparent"
                  >
                    Ver Demonstração
                  </Button>
                </div>
                <div className="flex items-center space-x-6 text-sm text-slate-600">
                  <div className="flex items-center">
                    <CheckCircle className="w-4 h-4 text-green-500 mr-2" />
                    Teste grátis por 14 dias
                  </div>
                  <div className="flex items-center">
                    <CheckCircle className="w-4 h-4 text-green-500 mr-2" />
                    Sem compromisso
                  </div>
                  <div className="flex items-center">
                    <CheckCircle className="w-4 h-4 text-green-500 mr-2" />
                    Suporte em português
                  </div>
                </div>
              </div>
              <div className="relative">
                <div className="bg-white rounded-2xl shadow-2xl p-8 border border-amber-100">
                  <div className="text-center mb-6">
                    <div className="w-48 h-48 mx-auto bg-gradient-to-br from-amber-500 to-yellow-500 rounded-2xl flex items-center justify-center mb-4">
                      <div className="w-40 h-40 bg-white rounded-xl flex items-center justify-center">
                        <div className="w-32 h-32 bg-slate-900 rounded-lg grid grid-cols-8 gap-1 p-2">
                          {[...Array(64)].map((_, i) => (
                            <div
                              key={i}
                              className={`w-2 h-2 ${Math.random() > 0.5 ? "bg-white" : "bg-slate-900"} rounded-sm`}
                            />
                          ))}
                        </div>
                      </div>
                    </div>
                    <h3 className="text-lg font-semibold text-slate-900 mb-2">QR Code Dinâmico</h3>
                    <p className="text-slate-600">Editável • Rastreável • Personalizável</p>
                  </div>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between p-3 bg-amber-50 rounded-lg">
                      <span className="text-slate-700">Scans hoje</span>
                      <span className="font-semibold text-amber-600">1,247</span>
                    </div>
                    <div className="flex items-center justify-between p-3 bg-green-50 rounded-lg">
                      <span className="text-slate-700">Taxa de conversão</span>
                      <span className="font-semibold text-green-600">23.4%</span>
                    </div>
                    <div className="flex items-center justify-between p-3 bg-blue-50 rounded-lg">
                      <span className="text-slate-700">Destino atual</span>
                      <span className="font-semibold text-blue-600">Promoção Black Friday</span>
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
            <h2 className="text-3xl md:text-4xl font-bold text-slate-900 mb-4">Por que QR Codes Dinâmicos?</h2>
            <p className="text-xl text-slate-600 max-w-3xl mx-auto">
              A diferença entre QR Codes estáticos e dinâmicos pode transformar completamente seus resultados
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8 max-w-6xl mx-auto">
            {features.map((feature, index) => (
              <Card key={index} className="group hover:shadow-xl transition-all duration-300 border-0 shadow-lg">
                <CardHeader className="pb-4">
                  <div className="w-12 h-12 rounded-lg bg-gradient-to-r from-amber-500 to-yellow-500 flex items-center justify-center mb-4">
                    <feature.icon className="w-6 h-6 text-white" />
                  </div>
                  <CardTitle className="text-xl text-slate-900 group-hover:text-amber-600 transition-colors">
                    {feature.title}
                  </CardTitle>
                  <CardDescription className="text-slate-600">{feature.description}</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="p-3 bg-amber-50 rounded-lg">
                    <p className="text-sm font-medium text-amber-800">{feature.benefit}</p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Use Cases Section */}
      <section className="py-20 bg-gradient-to-br from-amber-50 to-yellow-50">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-slate-900 mb-4">Casos de Uso Reais</h2>
            <p className="text-xl text-slate-600 max-w-3xl mx-auto">
              Veja como diferentes setores estão usando QR Codes dinâmicos para revolucionar suas campanhas
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto">
            {useCases.map((useCase, index) => (
              <Card key={index} className="border-0 shadow-lg">
                <CardContent className="p-6">
                  <h3 className="text-xl font-semibold text-slate-900 mb-3">{useCase.title}</h3>
                  <p className="text-slate-600 mb-4">{useCase.description}</p>
                  <div className="p-3 bg-green-50 rounded-lg">
                    <p className="text-sm font-medium text-green-800">Resultado: {useCase.results}</p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-20 bg-white">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-slate-900 mb-4">Resultados Comprovados</h2>
            <p className="text-xl text-slate-600">Empresas reais, resultados reais com QR Codes dinâmicos</p>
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
                  <div className="p-3 bg-amber-50 rounded-lg">
                    <p className="text-sm font-medium text-amber-800">Resultado: {testimonial.result}</p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section className="py-20 bg-gradient-to-br from-amber-50 to-yellow-50">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-slate-900 mb-4">Comece Hoje Mesmo</h2>
            <p className="text-xl text-slate-600">Teste todos os recursos por 14 dias, sem compromisso</p>
          </div>

          <div className="max-w-md mx-auto">
            <Card className="border-2 border-amber-300 shadow-xl">
              <CardHeader className="text-center pb-4">
                <Badge className="mb-4 bg-amber-500 text-white">Mais Popular</Badge>
                <CardTitle className="text-2xl text-slate-900">Profissional</CardTitle>
                <div className="text-4xl font-bold text-slate-900 mb-2">
                  R$ 119<span className="text-lg font-normal text-slate-600">,99/mês</span>
                </div>
                <CardDescription>Para empresas em crescimento</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <ul className="space-y-3">
                  <li className="flex items-center">
                    <CheckCircle className="w-5 h-5 text-green-500 mr-3" />
                    <span className="text-slate-700">100 QR Codes dinâmicos</span>
                  </li>
                  <li className="flex items-center">
                    <CheckCircle className="w-5 h-5 text-green-500 mr-3" />
                    <span className="text-slate-700">50.000 scans/mês</span>
                  </li>
                  <li className="flex items-center">
                    <CheckCircle className="w-5 h-5 text-green-500 mr-3" />
                    <span className="text-slate-700">Analytics avançados</span>
                  </li>
                  <li className="flex items-center">
                    <CheckCircle className="w-5 h-5 text-green-500 mr-3" />
                    <span className="text-slate-700">CRM integrado</span>
                  </li>
                  <li className="flex items-center">
                    <CheckCircle className="w-5 h-5 text-green-500 mr-3" />
                    <span className="text-slate-700">Personalização completa</span>
                  </li>
                  <li className="flex items-center">
                    <CheckCircle className="w-5 h-5 text-green-500 mr-3" />
                    <span className="text-slate-700">Suporte prioritário</span>
                  </li>
                </ul>
                <Button className="w-full bg-gradient-to-r from-amber-500 to-yellow-500 hover:from-amber-600 hover:to-yellow-600">
                  Começar Teste Grátis
                </Button>
                <p className="text-center text-sm text-slate-500">14 dias grátis • Cancele quando quiser</p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-gradient-to-r from-amber-500 via-yellow-500 to-orange-500">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-6">
            Pronto para Criar Seu Primeiro QR Code Dinâmico?
          </h2>
          <p className="text-xl text-white/90 mb-8 max-w-2xl mx-auto">
            Junte-se a milhares de empresas que já descobriram o poder dos QR Codes dinâmicos. Comece seu teste gratuito
            agora mesmo.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button size="lg" className="bg-white text-amber-600 hover:bg-gray-50">
              <Clock className="mr-2 w-5 h-5" />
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
