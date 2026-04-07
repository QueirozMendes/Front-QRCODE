"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { Navigation } from "@/components/Navigation"
import { LoadingScreen } from "@/components/LoadingScreen"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { ArrowRight, Target, TrendingUp, Users, Calendar, Share2, CheckCircle, QrCode } from "lucide-react"

export default function CampanhasClientPage() {
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsLoading(false)
    }, 2000)

    return () => clearTimeout(timer)
  }, [])

  if (isLoading) {
    return <LoadingScreen text="Carregando Campanhas..." />
  }

  return (
    <div className="min-h-screen bg-white">
      <Navigation />

      {/* Hero Section */}
      <section className="py-20 bg-gradient-to-br from-violet-50 via-white to-purple-50">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto text-center space-y-6">
            <Badge className="bg-violet-100 text-violet-800 border-violet-200">
              <Target className="w-4 h-4 mr-2" />
              Campanhas Estratégicas
            </Badge>
            <h1 className="text-4xl lg:text-5xl font-bold text-slate-900 text-balance">
              Crie Campanhas de QR Code que <span className="text-violet-600">Convertem</span>
            </h1>
            <p className="text-xl text-slate-600 max-w-3xl mx-auto text-pretty">
              Descubra estratégias comprovadas para criar campanhas de QR Code que geram resultados reais. Desde o
              planejamento até a otimização, tudo que você precisa saber.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button asChild className="bg-violet-500 hover:bg-violet-600 text-white">
                <Link href="/cadastro">
                  Começar Campanha Grátis
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
              <Button asChild variant="outline" className="border-violet-300 text-violet-700 hover:bg-violet-50 bg-transparent">
                <Link href="/cadastro">Ver Cases de Sucesso</Link>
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
                <div className="w-12 h-12 bg-violet-100 rounded-lg flex items-center justify-center mb-4">
                  <Users className="h-6 w-6 text-violet-600" />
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
                  <div className="w-12 h-12 bg-violet-100 rounded-full flex items-center justify-center flex-shrink-0">
                    <span className="text-violet-600 font-bold">1</span>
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
                  <div className="w-12 h-12 bg-violet-100 rounded-full flex items-center justify-center flex-shrink-0">
                    <span className="text-violet-600 font-bold">2</span>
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
                  <div className="w-12 h-12 bg-violet-100 rounded-full flex items-center justify-center flex-shrink-0">
                    <span className="text-violet-600 font-bold">3</span>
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
                  <div className="w-12 h-12 bg-violet-100 rounded-lg flex items-center justify-center">
                    <TrendingUp className="h-6 w-6 text-violet-600" />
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
                    <div className="bg-violet-50 p-3 rounded-lg">
                      <div className="text-2xl font-bold text-violet-600">85%</div>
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
      <section className="py-20 bg-gradient-to-r from-violet-500 via-purple-500 to-violet-600">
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
              <Button asChild className="bg-white text-violet-600 hover:bg-slate-50">
                <Link href="/cadastro">
                  Começar Teste Grátis
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
              <Button asChild variant="outline" className="border-white text-white hover:bg-white/10 bg-transparent">
                <Link href="/suporte">Falar com Especialista</Link>
              </Button>
            </div>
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
                  <Link href="/recursos" className="hover:text-purple-300 transition-colors">
                    Todos os Recursos
                  </Link>
                </li>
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
