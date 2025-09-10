import type { Metadata } from "next"
import Link from "next/link"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import {
  ArrowRight,
  Target,
  TrendingUp,
  Users,
  Calendar,
  Share2,
  CheckCircle,
  QrCode,
  ChevronDown,
  BarChart3,
  Palette,
  Zap,
  Code,
  Menu,
} from "lucide-react"

export const metadata: Metadata = {
  title: "Campanhas de QR Code - Estratégias e Melhores Práticas | QR Hub",
  description:
    "Aprenda a criar campanhas de QR Code eficazes que geram resultados. Guias completos, estratégias comprovadas e cases de sucesso para maximizar suas conversões.",
  keywords:
    "campanhas QR code, marketing com QR code, estratégias QR code, campanhas offline, marketing digital, conversão QR code, ROI campanhas",
}

export default function CampanhasPage() {
  return (
    <div className="min-h-screen bg-white">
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
                    className="flex items-center space-x-3 p-3 rounded-lg hover:bg-amber-50 transition-colors bg-amber-50"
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
      <section className="py-20 bg-gradient-to-br from-amber-50 via-white to-yellow-50">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto text-center space-y-6">
            <Badge className="bg-amber-100 text-amber-800 border-amber-200">
              <Target className="w-4 h-4 mr-2" />
              Campanhas Estratégicas
            </Badge>
            <h1 className="text-4xl lg:text-5xl font-bold text-slate-900 text-balance">
              Crie Campanhas de QR Code que <span className="text-amber-600">Convertem</span>
            </h1>
            <p className="text-xl text-slate-600 max-w-3xl mx-auto text-pretty">
              Descubra estratégias comprovadas para criar campanhas de QR Code que geram resultados reais. Desde o
              planejamento até a otimização, tudo que você precisa saber.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button className="bg-amber-500 hover:bg-amber-600 text-white">
                Começar Campanha Grátis
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
              <Button variant="outline" className="border-amber-300 text-amber-700 hover:bg-amber-50 bg-transparent">
                Ver Cases de Sucesso
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Campaign Types */}
      <section className="py-20">
        <div className="container mx-auto px-4">
          <div className="text-center space-y-4 mb-16">
            <h2 className="text-3xl lg:text-4xl font-bold text-slate-900">Tipos de Campanhas</h2>
            <p className="text-xl text-slate-600 max-w-3xl mx-auto">
              Explore diferentes tipos de campanhas e escolha a estratégia ideal para seu objetivo
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            <Card className="hover:shadow-lg transition-shadow">
              <CardHeader>
                <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mb-4">
                  <Users className="h-6 w-6 text-blue-600" />
                </div>
                <CardTitle>Geração de Leads</CardTitle>
                <CardDescription>Capture informações de contato e qualifique prospects automaticamente</CardDescription>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2 text-sm text-slate-600">
                  <li className="flex items-center gap-2">
                    <CheckCircle className="h-4 w-4 text-green-500" />
                    Formulários inteligentes
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle className="h-4 w-4 text-green-500" />
                    Scoring automático
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle className="h-4 w-4 text-green-500" />
                    Integração CRM
                  </li>
                </ul>
              </CardContent>
            </Card>

            <Card className="hover:shadow-lg transition-shadow">
              <CardHeader>
                <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center mb-4">
                  <TrendingUp className="h-6 w-6 text-green-600" />
                </div>
                <CardTitle>Aumento de Vendas</CardTitle>
                <CardDescription>Direcione tráfego qualificado para páginas de conversão otimizadas</CardDescription>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2 text-sm text-slate-600">
                  <li className="flex items-center gap-2">
                    <CheckCircle className="h-4 w-4 text-green-500" />
                    Landing pages otimizadas
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle className="h-4 w-4 text-green-500" />
                    Ofertas personalizadas
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle className="h-4 w-4 text-green-500" />
                    Tracking de conversões
                  </li>
                </ul>
              </CardContent>
            </Card>

            <Card className="hover:shadow-lg transition-shadow">
              <CardHeader>
                <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center mb-4">
                  <Calendar className="h-6 w-6 text-purple-600" />
                </div>
                <CardTitle>Eventos e Promoções</CardTitle>
                <CardDescription>Promova eventos, workshops e ofertas especiais com QR Codes dinâmicos</CardDescription>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2 text-sm text-slate-600">
                  <li className="flex items-center gap-2">
                    <CheckCircle className="h-4 w-4 text-green-500" />
                    Inscrições automáticas
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle className="h-4 w-4 text-green-500" />
                    Check-in digital
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle className="h-4 w-4 text-green-500" />
                    Feedback em tempo real
                  </li>
                </ul>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Strategy Guide */}
      <section className="py-20 bg-slate-50">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto">
            <div className="text-center space-y-4 mb-16">
              <h2 className="text-3xl lg:text-4xl font-bold text-slate-900">Guia Estratégico</h2>
              <p className="text-xl text-slate-600">Passo a passo para criar campanhas que geram resultados</p>
            </div>

            <div className="space-y-8">
              <Card className="p-8">
                <div className="flex items-start gap-6">
                  <div className="w-12 h-12 bg-amber-100 rounded-full flex items-center justify-center flex-shrink-0">
                    <span className="text-amber-600 font-bold">1</span>
                  </div>
                  <div>
                    <h3 className="text-xl font-semibold text-slate-900 mb-3">Definição de Objetivos</h3>
                    <p className="text-slate-600 mb-4">
                      Estabeleça metas claras e mensuráveis para sua campanha. Defina KPIs específicos como número de
                      leads, taxa de conversão ou ROI esperado.
                    </p>
                    <ul className="grid md:grid-cols-2 gap-2 text-sm text-slate-600">
                      <li className="flex items-center gap-2">
                        <CheckCircle className="h-4 w-4 text-green-500" />
                        Metas SMART definidas
                      </li>
                      <li className="flex items-center gap-2">
                        <CheckCircle className="h-4 w-4 text-green-500" />
                        KPIs mensuráveis
                      </li>
                      <li className="flex items-center gap-2">
                        <CheckCircle className="h-4 w-4 text-green-500" />
                        Timeline estabelecido
                      </li>
                      <li className="flex items-center gap-2">
                        <CheckCircle className="h-4 w-4 text-green-500" />
                        Orçamento definido
                      </li>
                    </ul>
                  </div>
                </div>
              </Card>

              <Card className="p-8">
                <div className="flex items-start gap-6">
                  <div className="w-12 h-12 bg-amber-100 rounded-full flex items-center justify-center flex-shrink-0">
                    <span className="text-amber-600 font-bold">2</span>
                  </div>
                  <div>
                    <h3 className="text-xl font-semibold text-slate-900 mb-3">Segmentação de Público</h3>
                    <p className="text-slate-600 mb-4">
                      Identifique e segmente seu público-alvo para criar mensagens personalizadas que ressoem com cada
                      grupo específico.
                    </p>
                    <ul className="grid md:grid-cols-2 gap-2 text-sm text-slate-600">
                      <li className="flex items-center gap-2">
                        <CheckCircle className="h-4 w-4 text-green-500" />
                        Personas definidas
                      </li>
                      <li className="flex items-center gap-2">
                        <CheckCircle className="h-4 w-4 text-green-500" />
                        Comportamento mapeado
                      </li>
                      <li className="flex items-center gap-2">
                        <CheckCircle className="h-4 w-4 text-green-500" />
                        Canais identificados
                      </li>
                      <li className="flex items-center gap-2">
                        <CheckCircle className="h-4 w-4 text-green-500" />
                        Mensagens personalizadas
                      </li>
                    </ul>
                  </div>
                </div>
              </Card>

              <Card className="p-8">
                <div className="flex items-start gap-6">
                  <div className="w-12 h-12 bg-amber-100 rounded-full flex items-center justify-center flex-shrink-0">
                    <span className="text-amber-600 font-bold">3</span>
                  </div>
                  <div>
                    <h3 className="text-xl font-semibold text-slate-900 mb-3">Criação e Design</h3>
                    <p className="text-slate-600 mb-4">
                      Desenvolva QR Codes visualmente atraentes e landing pages otimizadas para conversão, mantendo
                      consistência com sua marca.
                    </p>
                    <ul className="grid md:grid-cols-2 gap-2 text-sm text-slate-600">
                      <li className="flex items-center gap-2">
                        <CheckCircle className="h-4 w-4 text-green-500" />
                        Design responsivo
                      </li>
                      <li className="flex items-center gap-2">
                        <CheckCircle className="h-4 w-4 text-green-500" />
                        Identidade visual
                      </li>
                      <li className="flex items-center gap-2">
                        <CheckCircle className="h-4 w-4 text-green-500" />
                        CTA otimizado
                      </li>
                      <li className="flex items-center gap-2">
                        <CheckCircle className="h-4 w-4 text-green-500" />
                        Teste A/B
                      </li>
                    </ul>
                  </div>
                </div>
              </Card>
            </div>
          </div>
        </div>
      </section>

      {/* Success Cases */}
      <section className="py-20">
        <div className="container mx-auto px-4">
          <div className="text-center space-y-4 mb-16">
            <h2 className="text-3xl lg:text-4xl font-bold text-slate-900">Cases de Sucesso</h2>
            <p className="text-xl text-slate-600">Veja como empresas reais alcançaram resultados extraordinários</p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            <Card className="hover:shadow-lg transition-shadow">
              <CardHeader>
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                    <TrendingUp className="h-6 w-6 text-blue-600" />
                  </div>
                  <div>
                    <h3 className="font-semibold">Imobiliária Premium</h3>
                    <p className="text-sm text-slate-600">Setor Imobiliário</p>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <p className="text-slate-600 text-sm">
                    Aumentou leads qualificados em 340% usando QR Codes em placas de "Vende-se"
                  </p>
                  <div className="grid grid-cols-2 gap-4 text-center">
                    <div className="bg-green-50 p-3 rounded-lg">
                      <div className="text-2xl font-bold text-green-600">+340%</div>
                      <div className="text-xs text-slate-600">Leads</div>
                    </div>
                    <div className="bg-blue-50 p-3 rounded-lg">
                      <div className="text-2xl font-bold text-blue-600">85%</div>
                      <div className="text-xs text-slate-600">Conversão</div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="hover:shadow-lg transition-shadow">
              <CardHeader>
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
                    <Calendar className="h-6 w-6 text-purple-600" />
                  </div>
                  <div>
                    <h3 className="font-semibold">Eventos & Cia</h3>
                    <p className="text-sm text-slate-600">Organização de Eventos</p>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <p className="text-slate-600 text-sm">
                    Automatizou inscrições e check-in, reduzindo custos operacionais em 60%
                  </p>
                  <div className="grid grid-cols-2 gap-4 text-center">
                    <div className="bg-purple-50 p-3 rounded-lg">
                      <div className="text-2xl font-bold text-purple-600">-60%</div>
                      <div className="text-xs text-slate-600">Custos</div>
                    </div>
                    <div className="bg-green-50 p-3 rounded-lg">
                      <div className="text-2xl font-bold text-green-600">95%</div>
                      <div className="text-xs text-slate-600">Satisfação</div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="hover:shadow-lg transition-shadow">
              <CardHeader>
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center">
                    <Share2 className="h-6 w-6 text-orange-600" />
                  </div>
                  <div>
                    <h3 className="font-semibold">Restaurante Gourmet</h3>
                    <p className="text-sm text-slate-600">Alimentação</p>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <p className="text-slate-600 text-sm">
                    Digitalizou cardápio e aumentou pedidos online em 250% durante a pandemia
                  </p>
                  <div className="grid grid-cols-2 gap-4 text-center">
                    <div className="bg-orange-50 p-3 rounded-lg">
                      <div className="text-2xl font-bold text-orange-600">+250%</div>
                      <div className="text-xs text-slate-600">Pedidos</div>
                    </div>
                    <div className="bg-green-50 p-3 rounded-lg">
                      <div className="text-2xl font-bold text-green-600">40%</div>
                      <div className="text-xs text-slate-600">Economia</div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-gradient-to-r from-amber-500 via-yellow-500 to-orange-500">
        <div className="container mx-auto px-4 text-center">
          <div className="max-w-3xl mx-auto space-y-6">
            <h2 className="text-3xl lg:text-4xl font-bold text-white text-balance">
              Pronto para criar sua primeira campanha?
            </h2>
            <p className="text-xl text-white/90 text-pretty">
              Comece hoje mesmo com nosso teste gratuito de 7 dias e veja os resultados que QR Codes dinâmicos podem
              trazer para seu negócio.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button className="bg-white text-amber-600 hover:bg-slate-50">
                Começar Teste Grátis
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
              <Button variant="outline" className="border-white text-white hover:bg-white/10 bg-transparent">
                Falar com Especialista
              </Button>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
