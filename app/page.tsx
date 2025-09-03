"use client"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import {
  QrCode,
  BarChart3,
  Palette,
  Users,
  ArrowRight,
  CheckCircle,
  Link2,
  ChevronDown,
  Play,
  Star,
  TrendingUp,
  Smartphone,
  Globe,
} from "lucide-react"
import { useState } from "react"

export default function HomePage() {
  const [openFaq, setOpenFaq] = useState<number | null>(null)

  const toggleFaq = (index: number) => {
    setOpenFaq(openFaq === index ? null : index)
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-white backdrop-blur supports-[backdrop-filter]:bg-white/95 sticky top-0 z-50 shadow-sm">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-lg flex items-center justify-center">
              <QrCode className="h-6 w-6 text-white" />
            </div>
            <span className="text-xl font-bold text-slate-900">QR Hub</span>
          </div>
          <nav className="hidden md:flex items-center space-x-8">
            <a href="#produtos" className="text-slate-600 hover:text-slate-900 transition-colors font-medium">
              Produtos
            </a>
            <a href="#precos" className="text-slate-600 hover:text-slate-900 transition-colors font-medium">
              Preços
            </a>
            <a href="#recursos" className="text-slate-600 hover:text-slate-900 transition-colors font-medium">
              Recursos
            </a>
            <a href="#sobre" className="text-slate-600 hover:text-slate-900 transition-colors font-medium">
              Sobre
            </a>
            <Button variant="ghost" size="sm" className="text-slate-600 hover:text-slate-900">
              Entrar
            </Button>
            <Button
              size="sm"
              className="bg-gradient-to-r from-blue-500 to-cyan-500 hover:from-blue-600 hover:to-cyan-600 text-white font-medium"
            >
              Teste Grátis
            </Button>
          </nav>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-blue-50 via-white to-cyan-50 py-20 lg:py-32">
        <div className="container mx-auto px-4 relative">
          <div className="text-center max-w-4xl mx-auto space-y-8">
            <Badge variant="secondary" className="bg-blue-100 text-blue-800 border-blue-200 font-medium">
              <TrendingUp className="w-3 h-3 mr-1" />
              Mais conversões. Menos retrabalho.
            </Badge>
            <h1 className="text-4xl lg:text-6xl font-bold text-balance leading-tight text-slate-900">
              Mais leads captando.
              <br />
              Menos tempo criando QR Codes.
            </h1>
            <p className="text-xl text-slate-600 text-pretty max-w-3xl mx-auto">
              Com o QR Hub, sua empresa gera mais leads de campanhas offline com QR Codes dinâmicos que se conectam ao
              seu CRM automaticamente.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button
                size="lg"
                className="text-lg px-8 bg-gradient-to-r from-blue-500 to-cyan-500 hover:from-blue-600 hover:to-cyan-600 text-white font-medium"
              >
                Teste grátis por 14 dias
                <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
              <Button
                variant="outline"
                size="lg"
                className="text-lg px-6 border-slate-300 text-slate-700 hover:bg-slate-50 font-medium bg-transparent"
              >
                <Play className="mr-2 h-4 w-4" />
                Ver demonstração
              </Button>
            </div>
            <div className="flex items-center justify-center space-x-6 text-sm text-slate-600">
              <div className="flex items-center space-x-2">
                <CheckCircle className="h-4 w-4 text-green-600" />
                <span>Teste grátis por 14 dias</span>
              </div>
              <div className="flex items-center space-x-2">
                <CheckCircle className="h-4 w-4 text-green-600" />
                <span>Sem compromisso</span>
              </div>
              <div className="flex items-center space-x-2">
                <CheckCircle className="h-4 w-4 text-green-600" />
                <span>Suporte em português</span>
              </div>
            </div>
          </div>

          {/* Hero Visual */}
          <div className="mt-16 relative max-w-5xl mx-auto">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="bg-white rounded-2xl p-6 shadow-lg border border-slate-200 hover:shadow-xl transition-all duration-300">
                <img
                  src="https://hebbkx1anhila5yf.public.blob.vercel-storage.com/image-7hNQmriEMLWYC5Z74eRMcPL9LWK5bF.png"
                  alt="Dashboard Analytics"
                  className="w-full h-32 object-cover rounded-lg mb-4"
                />
                <h3 className="font-semibold text-slate-900 mb-2">Analytics Avançados</h3>
                <p className="text-sm text-slate-600">Rastreie cada scan em tempo real</p>
              </div>
              <div className="bg-gradient-to-br from-blue-500 to-cyan-500 rounded-2xl p-6 text-white shadow-lg hover:shadow-xl transition-all duration-300">
                <div className="w-12 h-12 bg-white/20 rounded-lg flex items-center justify-center mb-4">
                  <QrCode className="h-6 w-6" />
                </div>
                <h3 className="font-semibold mb-2">QR Codes Dinâmicos</h3>
                <p className="text-sm text-white/80">Edite destinos sem reimprimir</p>
              </div>
              <div className="bg-white rounded-2xl p-6 shadow-lg border border-slate-200 hover:shadow-xl transition-all duration-300">
                <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center mb-4">
                  <Users className="h-6 w-6 text-green-600" />
                </div>
                <h3 className="font-semibold text-slate-900 mb-2">CRM Integrado</h3>
                <p className="text-sm text-slate-600">Capture leads automaticamente</p>
              </div>
              <div className="bg-gradient-to-br from-purple-500 to-pink-500 rounded-2xl p-6 text-white shadow-lg hover:shadow-xl transition-all duration-300">
                <div className="w-12 h-12 bg-white/20 rounded-lg flex items-center justify-center mb-4">
                  <Palette className="h-6 w-6" />
                </div>
                <h3 className="font-semibold mb-2">Personalização</h3>
                <p className="text-sm text-white/80">Cores, logo e call-to-actions</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Products Section */}
      <section id="produtos" className="py-20 bg-white">
        <div className="container mx-auto px-4">
          <div className="text-center space-y-4 mb-16">
            <h2 className="text-3xl lg:text-4xl font-bold text-balance text-slate-900">
              Conheça os produtos do QR Hub
            </h2>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            <Card className="bg-gradient-to-br from-slate-900 to-slate-800 text-white border-0 hover:shadow-xl transition-all duration-300">
              <CardHeader>
                <div className="w-12 h-12 bg-white/10 rounded-lg flex items-center justify-center mb-4">
                  <QrCode className="h-6 w-6" />
                </div>
                <CardTitle className="text-white">QR Hub Generator</CardTitle>
                <CardDescription className="text-white/80">
                  Crie QR Codes dinâmicos profissionais com analytics completos e personalização total da marca.
                </CardDescription>
              </CardHeader>
            </Card>

            <Card className="bg-gradient-to-br from-cyan-400 to-blue-500 text-white border-0 hover:shadow-xl transition-all duration-300">
              <CardHeader>
                <div className="w-12 h-12 bg-white/10 rounded-lg flex items-center justify-center mb-4">
                  <BarChart3 className="h-6 w-6" />
                </div>
                <CardTitle className="text-white">QR Hub Analytics</CardTitle>
                <CardDescription className="text-white/80">
                  Dashboards inteligentes com métricas de conversão, geolocalização e performance de campanhas.
                </CardDescription>
              </CardHeader>
            </Card>

            <Card className="bg-gradient-to-br from-green-400 to-emerald-500 text-white border-0 hover:shadow-xl transition-all duration-300">
              <CardHeader>
                <div className="w-12 h-12 bg-white/10 rounded-lg flex items-center justify-center mb-4">
                  <Users className="h-6 w-6" />
                </div>
                <CardTitle className="text-white">QR Hub CRM</CardTitle>
                <CardDescription className="text-white/80">
                  Sistema completo de gestão de leads com scoring automático e funil de vendas integrado.
                </CardDescription>
              </CardHeader>
            </Card>

            <Card className="bg-white border border-slate-200 hover:shadow-xl transition-all duration-300">
              <CardHeader>
                <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center mb-4">
                  <Link2 className="h-6 w-6 text-orange-600" />
                </div>
                <CardTitle>URLs Inteligentes</CardTitle>
                <CardDescription>
                  Links encurtados personalizados com redirecionamento condicional e proteção anti-spam.
                </CardDescription>
              </CardHeader>
            </Card>

            <Card className="bg-white border border-slate-200 hover:shadow-xl transition-all duration-300">
              <CardHeader>
                <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center mb-4">
                  <Smartphone className="h-6 w-6 text-purple-600" />
                </div>
                <CardTitle>App Mobile</CardTitle>
                <CardDescription>
                  Aplicativo nativo para criar e gerenciar QR Codes em qualquer lugar, com scanner integrado.
                </CardDescription>
              </CardHeader>
            </Card>

            <Card className="bg-white border border-slate-200 hover:shadow-xl transition-all duration-300">
              <CardHeader>
                <div className="w-12 h-12 bg-indigo-100 rounded-lg flex items-center justify-center mb-4">
                  <Globe className="h-6 w-6 text-indigo-600" />
                </div>
                <CardTitle>API Completa</CardTitle>
                <CardDescription>
                  Integre QR Codes dinâmicos em seus sistemas com nossa API RESTful e webhooks em tempo real.
                </CardDescription>
              </CardHeader>
            </Card>
          </div>
        </div>
      </section>

      {/* Features Overview */}
      <section className="py-20 bg-slate-50">
        <div className="container mx-auto px-4">
          <div className="text-center space-y-4 mb-16">
            <h2 className="text-3xl lg:text-4xl font-bold text-balance text-slate-900">
              Entenda o perfil de cada produto e como começar
            </h2>
          </div>

          <div className="grid lg:grid-cols-3 gap-8">
            <Card className="bg-white border border-slate-200 hover:shadow-lg transition-all duration-300">
              <CardHeader className="text-center">
                <CardTitle className="text-xl">QR Hub Generator</CardTitle>
                <CardDescription>
                  Ideal para empresas que querem começar a usar QR Codes em campanhas de marketing offline.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <ul className="space-y-2">
                  <li className="flex items-center space-x-2">
                    <CheckCircle className="h-4 w-4 text-green-600" />
                    <span className="text-sm">Crie QR Codes em segundos</span>
                  </li>
                  <li className="flex items-center space-x-2">
                    <CheckCircle className="h-4 w-4 text-green-600" />
                    <span className="text-sm">Personalize cores e logo</span>
                  </li>
                  <li className="flex items-center space-x-2">
                    <CheckCircle className="h-4 w-4 text-green-600" />
                    <span className="text-sm">Analytics básicos inclusos</span>
                  </li>
                  <li className="flex items-center space-x-2">
                    <CheckCircle className="h-4 w-4 text-green-600" />
                    <span className="text-sm">Edição de destinos</span>
                  </li>
                </ul>
                <Button className="w-full bg-transparent" variant="outline">
                  Começar agora →
                </Button>
              </CardContent>
            </Card>

            <Card className="bg-white border border-slate-200 hover:shadow-lg transition-all duration-300">
              <CardHeader className="text-center">
                <CardTitle className="text-xl">QR Hub Analytics</CardTitle>
                <CardDescription>
                  Para empresas que precisam medir ROI e otimizar campanhas com dados precisos.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <ul className="space-y-2">
                  <li className="flex items-center space-x-2">
                    <CheckCircle className="h-4 w-4 text-green-600" />
                    <span className="text-sm">Dashboards em tempo real</span>
                  </li>
                  <li className="flex items-center space-x-2">
                    <CheckCircle className="h-4 w-4 text-green-600" />
                    <span className="text-sm">Relatórios personalizados</span>
                  </li>
                  <li className="flex items-center space-x-2">
                    <CheckCircle className="h-4 w-4 text-green-600" />
                    <span className="text-sm">Geolocalização de scans</span>
                  </li>
                  <li className="flex items-center space-x-2">
                    <CheckCircle className="h-4 w-4 text-green-600" />
                    <span className="text-sm">Análise de dispositivos</span>
                  </li>
                </ul>
                <Button className="w-full bg-transparent" variant="outline">
                  Começar agora →
                </Button>
              </CardContent>
            </Card>

            <Card className="bg-white border border-slate-200 hover:shadow-lg transition-all duration-300">
              <CardHeader className="text-center">
                <CardTitle className="text-xl">QR Hub CRM</CardTitle>
                <CardDescription>
                  Solução completa para empresas que querem automatizar a captação e qualificação de leads.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <ul className="space-y-2">
                  <li className="flex items-center space-x-2">
                    <CheckCircle className="h-4 w-4 text-green-600" />
                    <span className="text-sm">Captura automática de leads</span>
                  </li>
                  <li className="flex items-center space-x-2">
                    <CheckCircle className="h-4 w-4 text-green-600" />
                    <span className="text-sm">Scoring de qualificação</span>
                  </li>
                  <li className="flex items-center space-x-2">
                    <CheckCircle className="h-4 w-4 text-green-600" />
                    <span className="text-sm">Funil de vendas visual</span>
                  </li>
                  <li className="flex items-center space-x-2">
                    <CheckCircle className="h-4 w-4 text-green-600" />
                    <span className="text-sm">Integrações nativas</span>
                  </li>
                </ul>
                <Button className="w-full bg-transparent" variant="outline">
                  Começar agora →
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* AI Section */}
      <section className="py-20 bg-gradient-to-br from-cyan-400 to-blue-500 text-white">
        <div className="container mx-auto px-4">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div className="space-y-6">
              <h2 className="text-3xl lg:text-4xl font-bold text-balance">
                Inteligência Artificial para você fazer mais
              </h2>
              <p className="text-xl text-white/90">
                Nossa IA analisa o comportamento dos usuários e sugere otimizações automáticas para aumentar suas
                conversões.
              </p>
              <ul className="space-y-3">
                <li className="flex items-center space-x-3">
                  <CheckCircle className="h-5 w-5 text-white" />
                  <span>Otimização automática de campanhas</span>
                </li>
                <li className="flex items-center space-x-3">
                  <CheckCircle className="h-5 w-5 text-white" />
                  <span>Sugestões de melhorias em tempo real</span>
                </li>
                <li className="flex items-center space-x-3">
                  <CheckCircle className="h-5 w-5 text-white" />
                  <span>Previsão de performance de campanhas</span>
                </li>
                <li className="flex items-center space-x-3">
                  <CheckCircle className="h-5 w-5 text-white" />
                  <span>Segmentação inteligente de leads</span>
                </li>
              </ul>
              <Button size="lg" className="bg-white text-blue-600 hover:bg-white/90 font-medium">
                Saiba mais sobre nossa IA →
              </Button>
            </div>
            <div className="relative">
              <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-8 border border-white/20">
                <div className="space-y-4">
                  <div className="flex items-center space-x-3">
                    <div className="w-3 h-3 bg-green-400 rounded-full animate-pulse"></div>
                    <span className="text-sm">IA analisando campanhas...</span>
                  </div>
                  <div className="bg-white/20 rounded-lg p-4">
                    <p className="text-sm font-medium mb-2">💡 Sugestão da IA:</p>
                    <p className="text-sm">
                      Sua campanha "Black Friday" pode ter +34% mais conversões se você alterar o call-to-action para
                      "Oferta Limitada"
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Social Proof */}
      <section className="py-20 bg-white">
        <div className="container mx-auto px-4">
          <div className="text-center space-y-4 mb-16">
            <h2 className="text-3xl lg:text-4xl font-bold text-balance text-slate-900">
              Quem usa, aprova e comprova resultados
            </h2>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            <Card className="bg-gradient-to-br from-green-50 to-emerald-50 border-green-200">
              <CardHeader>
                <div className="flex items-center space-x-1 mb-2">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                  ))}
                </div>
                <CardDescription className="text-slate-700">
                  "Aumentamos nossa captação de leads em 340% usando QR Codes em nossas placas de obra. O ROI foi
                  impressionante!"
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-green-500 rounded-full flex items-center justify-center text-white font-bold">
                    JM
                  </div>
                  <div>
                    <p className="font-semibold text-slate-900">João Martins</p>
                    <p className="text-sm text-slate-600">Diretor Comercial - Construtora ABC</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-br from-blue-50 to-cyan-50 border-blue-200">
              <CardHeader>
                <div className="flex items-center space-x-1 mb-2">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                  ))}
                </div>
                <CardDescription className="text-slate-700">
                  "O sistema de CRM integrado nos ajudou a qualificar leads automaticamente. Nossa taxa de conversão
                  subiu 280%."
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-blue-500 rounded-full flex items-center justify-center text-white font-bold">
                    MS
                  </div>
                  <div>
                    <p className="font-semibold text-slate-900">Maria Silva</p>
                    <p className="text-sm text-slate-600">CMO - TechStart Solutions</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-br from-purple-50 to-pink-50 border-purple-200">
              <CardHeader>
                <div className="flex items-center space-x-1 mb-2">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                  ))}
                </div>
                <CardDescription className="text-slate-700">
                  "Conseguimos rastrear o ROI de cada campanha offline. Agora sabemos exatamente onde investir nosso
                  budget."
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-purple-500 rounded-full flex items-center justify-center text-white font-bold">
                    RC
                  </div>
                  <div>
                    <p className="font-semibold text-slate-900">Roberto Costa</p>
                    <p className="text-sm text-slate-600">Head de Marketing - Inovação Digital</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section id="precos" className="py-20 bg-slate-50">
        <div className="container mx-auto px-4">
          <div className="text-center space-y-4 mb-16">
            <h2 className="text-3xl lg:text-4xl font-bold text-balance text-slate-900">
              Temos o melhor preço do mercado
            </h2>
            <p className="text-xl text-slate-600 max-w-3xl mx-auto text-pretty">
              Planos transparentes sem pegadinhas. Cancele quando quiser e mantenha seus QR Codes funcionando.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
            <Card className="border-2 border-slate-200 bg-white">
              <CardHeader className="text-center">
                <CardTitle className="text-2xl">Starter</CardTitle>
                <div className="text-4xl font-bold text-slate-900">
                  R$ 49<span className="text-lg font-normal text-slate-600">,99</span>
                </div>
                <p className="text-slate-600">/mês</p>
                <CardDescription>Perfeito para começar</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <ul className="space-y-3">
                  <li className="flex items-center space-x-3">
                    <CheckCircle className="h-5 w-5 text-green-600" />
                    <span>10 QR Codes dinâmicos</span>
                  </li>
                  <li className="flex items-center space-x-3">
                    <CheckCircle className="h-5 w-5 text-green-600" />
                    <span>5.000 scans/mês</span>
                  </li>
                  <li className="flex items-center space-x-3">
                    <CheckCircle className="h-5 w-5 text-green-600" />
                    <span>Analytics básicos</span>
                  </li>
                  <li className="flex items-center space-x-3">
                    <CheckCircle className="h-5 w-5 text-green-600" />
                    <span>Suporte por email</span>
                  </li>
                </ul>
                <Button className="w-full bg-transparent" variant="outline">
                  Começar teste grátis
                </Button>
              </CardContent>
            </Card>

            <Card className="border-2 border-blue-300 shadow-xl scale-105 bg-white relative">
              <div className="absolute -top-4 left-1/2 transform -translate-x-1/2">
                <Badge className="bg-blue-500 text-white px-4 py-1">Mais Popular</Badge>
              </div>
              <CardHeader className="text-center">
                <CardTitle className="text-2xl">Profissional</CardTitle>
                <div className="text-4xl font-bold text-slate-900">
                  R$ 119<span className="text-lg font-normal text-slate-600">,99</span>
                </div>
                <p className="text-slate-600">/mês</p>
                <CardDescription>Para empresas em crescimento</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <ul className="space-y-3">
                  <li className="flex items-center space-x-3">
                    <CheckCircle className="h-5 w-5 text-green-600" />
                    <span>100 QR Codes dinâmicos</span>
                  </li>
                  <li className="flex items-center space-x-3">
                    <CheckCircle className="h-5 w-5 text-green-600" />
                    <span>50.000 scans/mês</span>
                  </li>
                  <li className="flex items-center space-x-3">
                    <CheckCircle className="h-5 w-5 text-green-600" />
                    <span>Analytics avançados</span>
                  </li>
                  <li className="flex items-center space-x-3">
                    <CheckCircle className="h-5 w-5 text-green-600" />
                    <span>CRM integrado</span>
                  </li>
                  <li className="flex items-center space-x-3">
                    <CheckCircle className="h-5 w-5 text-green-600" />
                    <span>Suporte prioritário</span>
                  </li>
                </ul>
                <Button className="w-full bg-blue-500 hover:bg-blue-600 text-white">Começar teste grátis</Button>
              </CardContent>
            </Card>

            <Card className="border-2 border-slate-200 bg-white">
              <CardHeader className="text-center">
                <CardTitle className="text-2xl">Enterprise</CardTitle>
                <div className="text-4xl font-bold text-slate-900">
                  R$ 249<span className="text-lg font-normal text-slate-600">,99</span>
                </div>
                <p className="text-slate-600">/mês</p>
                <CardDescription>Para grandes empresas</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <ul className="space-y-3">
                  <li className="flex items-center space-x-3">
                    <CheckCircle className="h-5 w-5 text-green-600" />
                    <span>QR Codes ilimitados</span>
                  </li>
                  <li className="flex items-center space-x-3">
                    <CheckCircle className="h-5 w-5 text-green-600" />
                    <span>Scans ilimitados</span>
                  </li>
                  <li className="flex items-center space-x-3">
                    <CheckCircle className="h-5 w-5 text-green-600" />
                    <span>API completa</span>
                  </li>
                  <li className="flex items-center space-x-3">
                    <CheckCircle className="h-5 w-5 text-green-600" />
                    <span>White-label</span>
                  </li>
                  <li className="flex items-center space-x-3">
                    <CheckCircle className="h-5 w-5 text-green-600" />
                    <span>Suporte dedicado</span>
                  </li>
                </ul>
                <Button className="w-full bg-transparent" variant="outline">
                  Falar com vendas
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section className="py-20 bg-white">
        <div className="container mx-auto px-4">
          <div className="text-center space-y-4 mb-16">
            <h2 className="text-3xl lg:text-4xl font-bold text-balance text-slate-900">
              Perguntas <span className="text-blue-600">Frequentes</span>
            </h2>
            <p className="text-xl text-slate-600 max-w-3xl mx-auto text-pretty">
              Tire suas dúvidas sobre nosso sistema de QR Codes dinâmicos e planos de assinatura.
            </p>
          </div>

          <div className="max-w-4xl mx-auto space-y-3">
            {[
              {
                question: "Posso cancelar a qualquer momento?",
                answer:
                  "Sim, você pode cancelar sua assinatura a qualquer momento. Após o cancelamento, você manterá acesso aos recursos premium até o final do período pago. Seus QR Codes continuarão funcionando, mas sem analytics detalhados.",
              },
              {
                question: "Como funciona o upgrade?",
                answer:
                  "O upgrade é instantâneo. Você terá acesso imediato aos novos recursos e será cobrado proporcionalmente pelo período restante. Todos os seus QR Codes e dados são preservados durante a mudança de plano.",
              },
              {
                question: "Há desconto para pagamento anual?",
                answer:
                  "Sim! Pagando anualmente você economiza 20% em qualquer plano. O desconto é aplicado automaticamente na finalização da compra anual e você recebe uma nota fiscal completa.",
              },
              {
                question: "Os QR Codes param de funcionar se eu cancelar?",
                answer:
                  "Não! Seus QR Codes continuam redirecionando normalmente mesmo após o cancelamento. Você perde apenas o acesso aos analytics detalhados, edição de destinos e criação de novos QR Codes dinâmicos.",
              },
              {
                question: "Posso integrar com meu CRM atual?",
                answer:
                  "Sim! Oferecemos API completa e integrações nativas com os principais CRMs do mercado (HubSpot, Salesforce, RD Station). No plano Enterprise, também disponibilizamos webhooks personalizados para qualquer sistema.",
              },
              {
                question: "Qual o limite de scans por QR Code?",
                answer:
                  "Não há limite por QR Code individual. O limite é mensal por conta. Se você ultrapassar, os QR Codes continuam funcionando, mas cobramos R$ 0,01 por scan adicional ou você pode fazer upgrade do plano.",
              },
              {
                question: "Vocês oferecem suporte técnico?",
                answer:
                  "Sim! Todos os planos incluem suporte por email em português. Planos Profissional e Enterprise têm suporte prioritário com resposta em até 4 horas. Enterprise inclui suporte dedicado via WhatsApp e telefone.",
              },
            ].map((faq, index) => (
              <div
                key={index}
                className="bg-white border border-slate-200 rounded-lg shadow-sm hover:shadow-md transition-all duration-300"
              >
                <button
                  className="w-full px-5 py-4 text-left flex items-center justify-between hover:bg-slate-50 transition-colors duration-200 rounded-lg"
                  onClick={() => toggleFaq(index)}
                >
                  <h3 className="text-lg font-medium text-slate-900 pr-4">{faq.question}</h3>
                  <ChevronDown
                    className={`h-5 w-5 text-slate-500 transition-transform duration-300 flex-shrink-0 ${
                      openFaq === index ? "rotate-180" : ""
                    }`}
                  />
                </button>
                <div
                  className={`overflow-hidden transition-all duration-300 ${
                    openFaq === index ? "max-h-96 opacity-100" : "max-h-0 opacity-0"
                  }`}
                >
                  <div className="px-5 pb-4">
                    <p className="text-slate-600 leading-relaxed">{faq.answer}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-gradient-to-r from-blue-500 via-blue-600 to-cyan-500">
        <div className="container mx-auto px-4 text-center">
          <div className="max-w-3xl mx-auto space-y-8">
            <h2 className="text-3xl lg:text-4xl font-bold text-white text-balance">
              Pronto para revolucionar suas campanhas?
            </h2>
            <p className="text-xl text-white/90 text-pretty">
              Junte-se a milhares de empresas que já estão usando QR Codes dinâmicos para captar mais leads e aumentar
              vendas.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button size="lg" className="text-lg px-8 bg-white text-blue-600 hover:bg-white/90 font-medium">
                <QrCode className="mr-2 h-5 w-5" />
                Teste grátis por 14 dias
              </Button>
              <Button
                size="lg"
                variant="outline"
                className="text-lg px-8 border-white/30 text-white hover:bg-white/20 transition-all duration-300 bg-transparent"
              >
                Falar com especialista
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-slate-900 py-16">
        <div className="container mx-auto px-4">
          <div className="grid md:grid-cols-4 gap-8">
            <div className="space-y-4">
              <div className="flex items-center space-x-2">
                <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-lg flex items-center justify-center">
                  <QrCode className="h-5 w-5 text-white" />
                </div>
                <span className="text-xl font-bold text-white">QR Hub</span>
              </div>
              <p className="text-slate-400">
                A plataforma completa para criar, personalizar e rastrear QR Codes dinâmicos que impulsionam seus
                resultados.
              </p>
            </div>

            <div>
              <h4 className="font-semibold mb-4 text-white">Produto</h4>
              <ul className="space-y-2 text-slate-400">
                <li>
                  <a href="#" className="hover:text-white transition-colors">
                    Recursos
                  </a>
                </li>
                <li>
                  <a href="#" className="hover:text-white transition-colors">
                    Preços
                  </a>
                </li>
                <li>
                  <a href="#" className="hover:text-white transition-colors">
                    API
                  </a>
                </li>
                <li>
                  <a href="#" className="hover:text-white transition-colors">
                    Integrações
                  </a>
                </li>
              </ul>
            </div>

            <div>
              <h4 className="font-semibold mb-4 text-white">Empresa</h4>
              <ul className="space-y-2 text-slate-400">
                <li>
                  <a href="#" className="hover:text-white transition-colors">
                    Sobre
                  </a>
                </li>
                <li>
                  <a href="#" className="hover:text-white transition-colors">
                    Blog
                  </a>
                </li>
                <li>
                  <a href="#" className="hover:text-white transition-colors">
                    Carreiras
                  </a>
                </li>
                <li>
                  <a href="#" className="hover:text-white transition-colors">
                    Contato
                  </a>
                </li>
              </ul>
            </div>

            <div>
              <h4 className="font-semibold mb-4 text-white">Suporte</h4>
              <ul className="space-y-2 text-slate-400">
                <li>
                  <a href="#" className="hover:text-white transition-colors">
                    Central de Ajuda
                  </a>
                </li>
                <li>
                  <a href="#" className="hover:text-white transition-colors">
                    Documentação
                  </a>
                </li>
                <li>
                  <a href="#" className="hover:text-white transition-colors">
                    Status
                  </a>
                </li>
                <li>
                  <a href="#" className="hover:text-white transition-colors">
                    Privacidade
                  </a>
                </li>
              </ul>
            </div>
          </div>

          <div className="border-t border-slate-700 mt-12 pt-8 text-center text-slate-400">
            <p>&copy; 2025 QR Hub. Todos os direitos reservados.</p>
          </div>
        </div>
      </footer>
    </div>
  )
}
