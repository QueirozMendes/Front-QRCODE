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
  MessageCircle,
  Bot,
  Menu,
  Zap,
  Target,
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
      <header className="border-b border-slate-200 bg-white backdrop-blur supports-[backdrop-filter]:bg-white/95 sticky top-0 z-50 shadow-sm">
        <div className="container mx-auto px-6 h-16 flex items-center justify-between">
          {/* Logo */}
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-violet-500 rounded-lg flex items-center justify-center">
              <QrCode className="h-6 w-6 text-white" />
            </div>
            <span className="text-xl font-bold text-slate-900">QR Hub</span>
          </div>

          {/* Navigation Menu */}
          <nav className="hidden lg:flex items-center space-x-8">
            <div className="relative group">
              <button className="flex items-center space-x-1 text-slate-700 hover:text-purple-600 transition-colors font-medium py-2">
                <span>Produtos</span>
                <ChevronDown className="h-4 w-4" />
              </button>
            </div>
            <div className="relative group">
              <button className="flex items-center space-x-1 text-slate-700 hover:text-purple-600 transition-colors font-medium py-2">
                <span>Recursos</span>
                <ChevronDown className="h-4 w-4" />
              </button>
            </div>
            <a href="#precos" className="text-slate-700 hover:text-purple-600 transition-colors font-medium py-2">
              Preços
            </a>
            <a href="#sobre" className="text-slate-700 hover:text-purple-600 transition-colors font-medium py-2">
              Sobre nós
            </a>
            <a href="#suporte" className="text-slate-700 hover:text-purple-600 transition-colors font-medium py-2">
              Suporte
            </a>
          </nav>

          {/* Action Buttons */}
          <div className="flex items-center space-x-3">
            <div className="relative group hidden md:block">
              <button className="flex items-center space-x-1 text-slate-700 hover:text-purple-600 transition-colors font-medium py-2 px-3 rounded-lg hover:bg-slate-50">
                <span>Login</span>
              </button>
            </div>
            <Button
              variant="outline"
              size="sm"
              className="border-purple-200 text-purple-600 hover:bg-purple-50 hover:border-purple-300 hover:text-black font-medium hidden sm:inline-flex bg-transparent"
            >
              Teste grátis
            </Button>
            <Button
              size="sm"
              className="bg-gradient-to-r from-purple-500 to-violet-500 hover:from-purple-600 hover:to-violet-600 text-white font-medium shadow-sm"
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
      <section className="relative overflow-hidden bg-gradient-to-br from-purple-50 via-white to-violet-50 py-8 lg:py-16">
        <div className="container mx-auto px-4 relative">
          <div className="text-center max-w-4xl mx-auto space-y-8">
            <Badge
              variant="secondary"
              className="bg-purple-100 text-purple-800 border-purple-200 font-medium animate-fade-in"
            >
              <TrendingUp className="w-3 h-3 mr-1" />
              Mais conversões. Menos retrabalho.
            </Badge>
            <h1 className="text-4xl lg:text-6xl font-bold text-balance leading-tight text-slate-900 animate-fade-in-up">
              Mais leads captando.
              <br />
              Menos tempo criando QR Codes.
            </h1>
            <p className="text-xl text-slate-600 text-pretty max-w-3xl mx-auto animate-fade-in-up animation-delay-200">
              Com o QR Hub, sua empresa gera mais leads de campanhas offline com QR Codes dinâmicos que se conectam ao
              seu CRM automaticamente.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center animate-fade-in-up animation-delay-400">
              <Button
                size="lg"
                className="text-lg px-8 bg-gradient-to-r from-purple-500 to-violet-500 hover:from-purple-600 hover:to-violet-600 text-white font-medium transform hover:scale-105 transition-all duration-300 shadow-lg hover:shadow-xl"
              >
                Teste grátis por 14 dias
                <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
              <Button
                variant="outline"
                size="lg"
                className="text-lg px-6 border-slate-300 text-slate-700 hover:bg-slate-50 hover:text-slate-900 font-medium bg-transparent transform hover:scale-105 transition-all duration-300"
              >
                <Play className="mr-2 h-4 w-4" />
                Ver demonstração
              </Button>
            </div>
            <div className="flex items-center justify-center space-x-6 text-sm text-slate-600 animate-fade-in-up animation-delay-600">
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

          {/* Hero Visual - Simplified with system colors */}
          <div className="mt-16 relative max-w-6xl mx-auto">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {/* Analytics Card - Removed dashboard image and standardized layout */}
              <div className="bg-white rounded-3xl p-8 shadow-xl border border-slate-100 hover:shadow-2xl transition-all duration-700 transform hover:-translate-y-3 group animate-fade-in-up">
                <div className="flex items-start justify-between mb-6">
                  <div className="w-14 h-14 bg-purple-100 rounded-2xl flex items-center justify-center group-hover:scale-110 transition-transform duration-500">
                    <BarChart3 className="h-7 w-7 text-purple-600" />
                  </div>
                  <Badge variant="secondary" className="bg-purple-100 text-purple-700 border-purple-200">
                    Em tempo real
                  </Badge>
                </div>
                <div className="space-y-4">
                  <h3 className="text-xl font-bold text-slate-900">Analytics Avançados</h3>
                  <p className="text-slate-600 leading-relaxed">
                    Rastreie cada scan em tempo real com dashboards inteligentes e métricas de conversão.
                  </p>
                  <div className="bg-purple-50 border border-purple-100 rounded-xl p-3">
                    <div className="text-2xl font-bold text-purple-600">5.406</div>
                    <div className="text-xs text-purple-500">visualizações este mês</div>
                  </div>
                </div>
              </div>

              {/* QR Codes Card - Kept purple gradient as main system color */}
              <div className="bg-gradient-to-br from-purple-500 via-purple-600 to-violet-600 rounded-3xl p-8 text-white shadow-xl hover:shadow-2xl hover:shadow-purple-500/25 transition-all duration-700 transform hover:-translate-y-3 group animate-fade-in-up animation-delay-200">
                <div className="flex items-start justify-between mb-6">
                  <div className="w-14 h-14 bg-white/20 backdrop-blur-sm rounded-2xl flex items-center justify-center group-hover:scale-110 group-hover:rotate-12 transition-all duration-500">
                    <QrCode className="h-7 w-7" />
                  </div>
                  <div className="w-3 h-3 bg-white/60 rounded-full animate-pulse"></div>
                </div>
                <div className="space-y-4">
                  <h3 className="text-xl font-bold">QR Codes Dinâmicos</h3>
                  <p className="text-white/90 leading-relaxed">
                    Edite destinos sem reimprimir. Personalize cores, logos e call-to-actions para cada campanha.
                  </p>
                  <div className="flex items-center space-x-2 pt-2">
                    <div className="w-8 h-8 bg-white/30 rounded-lg"></div>
                    <div className="w-8 h-8 bg-white/50 rounded-lg"></div>
                    <div className="w-8 h-8 bg-white/40 rounded-lg"></div>
                    <div className="w-8 h-8 bg-white/60 rounded-lg"></div>
                    <span className="text-xs text-white/70">∞ cores</span>
                  </div>
                </div>
              </div>

              {/* CRM Card - Changed to white background with purple accents */}
              <div className="bg-white rounded-3xl p-8 shadow-xl border border-slate-100 hover:shadow-2xl transition-all duration-700 transform hover:-translate-y-3 group animate-fade-in-up animation-delay-400">
                <div className="flex items-start justify-between mb-6">
                  <div className="w-14 h-14 bg-purple-100 rounded-2xl flex items-center justify-center group-hover:scale-110 transition-transform duration-500">
                    <Users className="h-7 w-7 text-purple-600" />
                  </div>
                  <Badge className="bg-purple-500 text-white">+340%</Badge>
                </div>
                <div className="space-y-4">
                  <h3 className="text-xl font-bold text-slate-900">CRM Integrado</h3>
                  <p className="text-slate-600 leading-relaxed">
                    Capture leads automaticamente e qualifique com scoring inteligente direto no seu pipeline.
                  </p>
                  <div className="bg-purple-50 border border-purple-100 rounded-xl p-3">
                    <div className="text-2xl font-bold">1.847</div>
                    <div className="text-xs text-purple-500">leads este mês</div>
                  </div>
                </div>
              </div>

              {/* Personalization Card - Changed to white background with purple accents */}
              <div className="bg-white rounded-3xl p-8 shadow-xl border border-slate-100 hover:shadow-2xl transition-all duration-700 transform hover:-translate-y-3 group animate-fade-in-up animation-delay-600">
                <div className="flex items-start justify-between mb-6">
                  <div className="w-14 h-14 bg-purple-100 rounded-2xl flex items-center justify-center group-hover:scale-110 group-hover:rotate-12 transition-all duration-500">
                    <Palette className="h-7 w-7 text-purple-600" />
                  </div>
                  <div className="flex space-x-1">
                    <div className="w-3 h-3 bg-purple-400 rounded-full"></div>
                    <div className="w-3 h-3 bg-purple-500 rounded-full"></div>
                    <div className="w-3 h-3 bg-purple-600 rounded-full"></div>
                  </div>
                </div>
                <div className="space-y-4">
                  <h3 className="text-xl font-bold text-slate-900">Personalização Total</h3>
                  <p className="text-slate-600 leading-relaxed">
                    Cores infinitamente personalizáveis, logos e call-to-actions únicos. Rosa, verde, azul - qualquer
                    cor que sua marca precisar.
                  </p>
                  <div className="flex items-center space-x-2 pt-2">
                    <div className="w-6 h-6 bg-slate-200 rounded-lg"></div>
                    <div className="w-6 h-6 bg-purple-400 rounded-lg"></div>
                    <div className="w-6 h-6 bg-purple-500 rounded-lg"></div>
                    <div className="w-6 h-6 bg-purple-600 rounded-lg"></div>
                    <span className="text-xs text-slate-500">∞ cores</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Floating elements for visual interest */}
            <div className="absolute -top-4 -left-4 w-20 h-20 bg-purple-200 rounded-full blur-xl opacity-60 animate-float"></div>
            <div className="absolute -bottom-4 -right-4 w-32 h-32 bg-purple-200 rounded-full blur-xl opacity-40 animate-float animation-delay-1000"></div>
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
            <Card className="bg-gradient-to-br from-slate-900 to-slate-800 text-white border-0 hover:shadow-2xl transition-all duration-500 transform hover:scale-105 hover:-translate-y-1 group">
              <CardHeader>
                <div className="w-12 h-12 bg-white/10 rounded-lg flex items-center justify-center mb-4 group-hover:bg-white/20 transition-all duration-300">
                  <QrCode className="h-6 w-6" />
                </div>
                <CardTitle className="text-white">QR Hub Generator</CardTitle>
                <CardDescription className="text-white/80">
                  Crie QR Codes dinâmicos profissionais com analytics completos e personalização total da marca.
                </CardDescription>
              </CardHeader>
            </Card>

            <Card className="bg-gradient-to-br from-purple-500 to-violet-500 text-white border-0 hover:shadow-2xl transition-all duration-500 transform hover:scale-105 hover:-translate-y-1 group">
              <CardHeader>
                <div className="w-12 h-12 bg-white/10 rounded-lg flex items-center justify-center mb-4 group-hover:bg-white/20 transition-all duration-300">
                  <BarChart3 className="h-6 w-6" />
                </div>
                <CardTitle className="text-white">QR Hub Analytics</CardTitle>
                <CardDescription className="text-white/80">
                  Dashboards inteligentes com métricas de conversão, geolocalização e performance de campanhas.
                </CardDescription>
              </CardHeader>
            </Card>

            <Card className="bg-gradient-to-br from-green-400 to-emerald-500 text-white border-0 hover:shadow-2xl transition-all duration-500 transform hover:scale-105 hover:-translate-y-1 group">
              <CardHeader>
                <div className="w-12 h-12 bg-white/10 rounded-lg flex items-center justify-center mb-4 group-hover:bg-white/20 transition-all duration-300">
                  <Users className="h-6 w-6" />
                </div>
                <CardTitle>QR Hub CRM</CardTitle>
                <CardDescription className="text-white/80">
                  Sistema completo de gestão de leads com scoring automático e funil de vendas integrado.
                </CardDescription>
              </CardHeader>
            </Card>

            <Card className="bg-white border border-slate-200 hover:shadow-2xl transition-all duration-500 transform hover:scale-105 hover:-translate-y-1 group">
              <CardHeader>
                <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center mb-4 group-hover:bg-orange-200 transition-all duration-300">
                  <Link2 className="h-6 w-6 text-orange-600" />
                </div>
                <CardTitle>URLs Inteligentes</CardTitle>
                <CardDescription>
                  Links encurtados personalizados com redirecionamento condicional e proteção anti-spam.
                </CardDescription>
              </CardHeader>
            </Card>

            <Card className="bg-white border border-slate-200 hover:shadow-2xl transition-all duration-500 transform hover:scale-105 hover:-translate-y-1 group">
              <CardHeader>
                <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center mb-4 group-hover:bg-purple-200 transition-all duration-300">
                  <Smartphone className="h-6 w-6 text-purple-600" />
                </div>
                <CardTitle>App Mobile</CardTitle>
                <CardDescription>
                  Aplicativo nativo para criar e gerenciar QR Codes em qualquer lugar, com scanner integrado.
                </CardDescription>
              </CardHeader>
            </Card>

            <Card className="bg-white border border-slate-200 hover:shadow-2xl transition-all duration-500 transform hover:scale-105 hover:-translate-y-1 group">
              <CardHeader>
                <div className="w-12 h-12 bg-indigo-100 rounded-lg flex items-center justify-center mb-4 group-hover:bg-indigo-200 transition-all duration-300">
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

      {/* Features Overview - Redesigned with dynamic grid layout */}

      {/* AI Section - Updated with Valéris */}
      <section className="py-20 bg-gradient-to-br from-purple-500 to-violet-500 text-white">
        <div className="container mx-auto px-4">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div className="space-y-6">
              <div className="flex items-center space-x-3 mb-4">
                <div className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center">
                  <Bot className="h-6 w-6" />
                </div>
                <h3 className="text-2xl font-bold">Conheça a Valéris</h3>
              </div>
              <h2 className="text-3xl lg:text-4xl font-bold text-balance">
                Sua Assistente de IA para QR Codes Inteligentes
              </h2>
              <p className="text-xl text-white/90">
                A Valéris analisa o comportamento dos usuários e sugere otimizações automáticas para aumentar suas
                conversões em tempo real.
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
                  <span>Chatbot inteligente para suporte 24/7</span>
                </li>
              </ul>
              <Button
                size="lg"
                className="bg-white text-purple-600 hover:bg-white/90 font-medium transform hover:scale-105 transition-all duration-300"
              >
                Converse com a Valéris →
              </Button>
            </div>
            <div className="relative">
              <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-8 border border-white/20">
                <div className="space-y-4">
                  <div className="flex items-center space-x-3">
                    <div className="w-8 h-8 bg-white/20 rounded-full flex items-center justify-center">
                      <Bot className="h-4 w-4" />
                    </div>
                    <span className="font-medium">Valéris - Assistente IA</span>
                    <div className="w-3 h-3 bg-green-400 rounded-full animate-pulse"></div>
                  </div>
                  <div className="bg-white/20 rounded-lg p-4">
                    <p className="text-sm font-medium mb-2">💡 Sugestão da Valéris:</p>
                    <p className="text-sm">
                      Sua campanha "Black Friday" pode ter +34% mais conversões se você alterar o call-to-action para
                      "Oferta Limitada". Posso fazer essa alteração automaticamente?
                    </p>
                  </div>
                  <div className="flex space-x-2">
                    <Button size="sm" className="bg-white/20 hover:bg-white/30 text-white border-0">
                      Aplicar sugestão
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      className="border-white/30 text-white hover:bg-white/10 bg-transparent"
                    >
                      Ver mais detalhes
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="py-20 bg-white">
        <div className="container mx-auto px-4">
          <div className="text-center space-y-4 mb-16">
            <Badge variant="secondary" className="bg-purple-100 text-purple-800 border-purple-200 font-medium">
              <Zap className="w-3 h-3 mr-1" />
              Recursos Completos
            </Badge>
            <h2 className="text-3xl lg:text-4xl font-bold text-balance text-slate-900">
              Tudo que você precisa para captar mais leads
            </h2>
            <p className="text-xl text-slate-600 max-w-3xl mx-auto text-pretty">
              Descubra como o QR Hub transforma cada scan em uma oportunidade de negócio com recursos avançados de
              rastreamento, personalização e automação.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {/* QR Code Generation */}
            <div className="group hover:shadow-xl transition-all duration-500 bg-white border border-slate-200 rounded-2xl p-8 hover:-translate-y-2">
              <div className="w-14 h-14 bg-purple-100 rounded-2xl flex items-center justify-center mb-6 group-hover:bg-purple-200 transition-colors duration-300">
                <QrCode className="h-7 w-7 text-purple-600" />
              </div>
              <h3 className="text-xl font-bold text-slate-900 mb-4">Geração Dinâmica</h3>
              <p className="text-slate-600 mb-6 leading-relaxed">
                Crie QR Codes que podem ser editados após impressão. Mude destinos, personalize cores e atualize
                campanhas sem reimprimir.
              </p>
              <ul className="space-y-2 text-sm text-slate-600">
                <li className="flex items-center space-x-2">
                  <CheckCircle className="h-4 w-4 text-green-600" />
                  <span>URLs editáveis em tempo real</span>
                </li>
                <li className="flex items-center space-x-2">
                  <CheckCircle className="h-4 w-4 text-green-600" />
                  <span>Personalização visual completa</span>
                </li>
                <li className="flex items-center space-x-2">
                  <CheckCircle className="h-4 w-4 text-green-600" />
                  <span>Logos e call-to-actions customizados</span>
                </li>
              </ul>
            </div>

            {/* Analytics & Tracking */}
            <div className="group hover:shadow-xl transition-all duration-500 bg-white border border-slate-200 rounded-2xl p-8 hover:-translate-y-2">
              <div className="w-14 h-14 bg-blue-100 rounded-2xl flex items-center justify-center mb-6 group-hover:bg-blue-200 transition-colors duration-300">
                <BarChart3 className="h-7 w-7 text-blue-600" />
              </div>
              <h3 className="text-xl font-bold text-slate-900 mb-4">Analytics Avançados</h3>
              <p className="text-slate-600 mb-6 leading-relaxed">
                Dashboards inteligentes com métricas detalhadas de performance, geolocalização e comportamento do
                usuário.
              </p>
              <ul className="space-y-2 text-sm text-slate-600">
                <li className="flex items-center space-x-2">
                  <CheckCircle className="h-4 w-4 text-green-600" />
                  <span>Rastreamento em tempo real</span>
                </li>
                <li className="flex items-center space-x-2">
                  <CheckCircle className="h-4 w-4 text-green-600" />
                  <span>Geolocalização de scans</span>
                </li>
                <li className="flex items-center space-x-2">
                  <CheckCircle className="h-4 w-4 text-green-600" />
                  <span>Relatórios de conversão</span>
                </li>
              </ul>
            </div>

            {/* CRM Integration */}
            <div className="group hover:shadow-xl transition-all duration-500 bg-white border border-slate-200 rounded-2xl p-8 hover:-translate-y-2">
              <div className="w-14 h-14 bg-green-100 rounded-2xl flex items-center justify-center mb-6 group-hover:bg-green-200 transition-colors duration-300">
                <Users className="h-7 w-7 text-green-600" />
              </div>
              <h3 className="text-xl font-bold text-slate-900 mb-4">CRM Integrado</h3>
              <p className="text-slate-600 mb-6 leading-relaxed">
                Capture leads automaticamente e qualifique com scoring inteligente. Integração nativa com principais
                CRMs do mercado.
              </p>
              <ul className="space-y-2 text-sm text-slate-600">
                <li className="flex items-center space-x-2">
                  <CheckCircle className="h-4 w-4 text-green-600" />
                  <span>Captura automática de leads</span>
                </li>
                <li className="flex items-center space-x-2">
                  <CheckCircle className="h-4 w-4 text-green-600" />
                  <span>Scoring inteligente</span>
                </li>
                <li className="flex items-center space-x-2">
                  <CheckCircle className="h-4 w-4 text-green-600" />
                  <span>Pipeline de vendas</span>
                </li>
              </ul>
            </div>

            {/* Campaign Management */}
            <div className="group hover:shadow-xl transition-all duration-500 bg-white border border-slate-200 rounded-2xl p-8 hover:-translate-y-2">
              <div className="w-14 h-14 bg-orange-100 rounded-2xl flex items-center justify-center mb-6 group-hover:bg-orange-200 transition-colors duration-300">
                <Target className="h-7 w-7 text-orange-600" />
              </div>
              <h3 className="text-xl font-bold text-slate-900 mb-4">Gestão de Campanhas</h3>
              <p className="text-slate-600 mb-6 leading-relaxed">
                Organize e monitore múltiplas campanhas simultaneamente. Segmente audiências e otimize performance
                automaticamente.
              </p>
              <ul className="space-y-2 text-sm text-slate-600">
                <li className="flex items-center space-x-2">
                  <CheckCircle className="h-4 w-4 text-green-600" />
                  <span>Campanhas ilimitadas</span>
                </li>
                <li className="flex items-center space-x-2">
                  <CheckCircle className="h-4 w-4 text-green-600" />
                  <span>Segmentação de audiência</span>
                </li>
                <li className="flex items-center space-x-2">
                  <CheckCircle className="h-4 w-4 text-green-600" />
                  <span>A/B testing automático</span>
                </li>
              </ul>
            </div>

            {/* Link Management */}
            <div className="group hover:shadow-xl transition-all duration-500 bg-white border border-slate-200 rounded-2xl p-8 hover:-translate-y-2">
              <div className="w-14 h-14 bg-indigo-100 rounded-2xl flex items-center justify-center mb-6 group-hover:bg-indigo-200 transition-colors duration-300">
                <Link2 className="h-7 w-7 text-indigo-600" />
              </div>
              <h3 className="text-xl font-bold text-slate-900 mb-4">URLs Inteligentes</h3>
              <p className="text-slate-600 mb-6 leading-relaxed">
                Links encurtados personalizados com redirecionamento condicional baseado em localização, dispositivo e
                horário.
              </p>
              <ul className="space-y-2 text-sm text-slate-600">
                <li className="flex items-center space-x-2">
                  <CheckCircle className="h-4 w-4 text-green-600" />
                  <span>URLs personalizadas</span>
                </li>
                <li className="flex items-center space-x-2">
                  <CheckCircle className="h-4 w-4 text-green-600" />
                  <span>Redirecionamento inteligente</span>
                </li>
                <li className="flex items-center space-x-2">
                  <CheckCircle className="h-4 w-4 text-green-600" />
                  <span>Proteção anti-spam</span>
                </li>
              </ul>
            </div>

            {/* API & Integrations */}
            <div className="group hover:shadow-xl transition-all duration-500 bg-white border border-slate-200 rounded-2xl p-8 hover:-translate-y-2">
              <div className="w-14 h-14 bg-purple-100 rounded-2xl flex items-center justify-center mb-6 group-hover:bg-purple-200 transition-colors duration-300">
                <Globe className="h-7 w-7 text-purple-600" />
              </div>
              <h3 className="text-xl font-bold text-slate-900 mb-4">API & Integrações</h3>
              <p className="text-slate-600 mb-6 leading-relaxed">
                Integre o QR Hub em seus sistemas existentes com nossa API RESTful completa e webhooks em tempo real.
              </p>
              <ul className="space-y-2 text-sm text-slate-600">
                <li className="flex items-center space-x-2">
                  <CheckCircle className="h-4 w-4 text-green-600" />
                  <span>API RESTful completa</span>
                </li>
                <li className="flex items-center space-x-2">
                  <CheckCircle className="h-4 w-4 text-green-600" />
                  <span>Webhooks em tempo real</span>
                </li>
                <li className="flex items-center space-x-2">
                  <CheckCircle className="h-4 w-4 text-green-600" />
                  <span>SDKs para principais linguagens</span>
                </li>
              </ul>
            </div>
          </div>

          {/* Feature Highlight */}
          <div className="mt-16 bg-gradient-to-br from-purple-50 to-violet-50 rounded-3xl p-8 lg:p-12">
            <div className="grid lg:grid-cols-2 gap-8 items-center">
              <div className="space-y-6">
                <div className="flex items-center space-x-3">
                  <div className="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center">
                    <Zap className="h-6 w-6 text-purple-600" />
                  </div>
                  <Badge variant="secondary" className="bg-purple-100 text-purple-800 border-purple-200">
                    Recurso Exclusivo
                  </Badge>
                </div>
                <h3 className="text-2xl lg:text-3xl font-bold text-slate-900">Automação Inteligente com Valéris</h3>
                <p className="text-lg text-slate-600 leading-relaxed">
                  Nossa IA analisa o comportamento dos usuários e otimiza automaticamente suas campanhas para maximizar
                  conversões. Sugestões em tempo real, A/B testing automático e previsões de performance.
                </p>
                <div className="grid sm:grid-cols-2 gap-4">
                  <div className="flex items-center space-x-3">
                    <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center">
                      <CheckCircle className="h-4 w-4 text-green-600" />
                    </div>
                    <span className="text-slate-700">Otimização automática</span>
                  </div>
                  <div className="flex items-center space-x-3">
                    <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center">
                      <CheckCircle className="h-4 w-4 text-green-600" />
                    </div>
                    <span className="text-slate-700">Previsões de performance</span>
                  </div>
                  <div className="flex items-center space-x-3">
                    <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center">
                      <CheckCircle className="h-4 w-4 text-green-600" />
                    </div>
                    <span className="text-slate-700">Sugestões inteligentes</span>
                  </div>
                  <div className="flex items-center space-x-3">
                    <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center">
                      <CheckCircle className="h-4 w-4 text-green-600" />
                    </div>
                    <span className="text-slate-700">Suporte 24/7</span>
                  </div>
                </div>
              </div>
              <div className="relative">
                <div className="bg-white rounded-2xl p-6 shadow-xl border border-slate-200">
                  <div className="flex items-center space-x-3 mb-4">
                    <div className="w-8 h-8 bg-purple-100 rounded-full flex items-center justify-center">
                      <Bot className="h-4 w-4 text-purple-600" />
                    </div>
                    <span className="font-medium text-slate-900">Valéris IA</span>
                    <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                  </div>
                  <div className="space-y-3">
                    <div className="bg-purple-50 rounded-lg p-3">
                      <p className="text-sm text-slate-700">
                        <span className="font-medium">📈 Insight:</span> Sua campanha "Promoção Verão" teve +47% mais
                        conversões após otimização automática.
                      </p>
                    </div>
                    <div className="bg-blue-50 rounded-lg p-3">
                      <p className="text-sm text-slate-700">
                        <span className="font-medium">💡 Sugestão:</span> Recomendo testar um call-to-action mais
                        urgente para aumentar a taxa de cliques.
                      </p>
                    </div>
                    <div className="flex space-x-2">
                      <Button size="sm" className="bg-purple-600 hover:bg-purple-700 text-white">
                        Aplicar
                      </Button>
                      <Button size="sm" variant="outline" className="text-slate-600 bg-transparent">
                        Ver detalhes
                      </Button>
                    </div>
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

      {/* Pricing - Updated colors */}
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
            <Card className="border-2 border-slate-200 bg-white hover:shadow-xl transition-all duration-300">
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

            <Card className="border-2 border-purple-300 shadow-xl scale-105 bg-white relative hover:shadow-2xl transition-all duration-300">
              <div className="absolute -top-4 left-1/2 transform -translate-x-1/2">
                <Badge className="bg-purple-500 text-white px-4 py-1">Mais Popular</Badge>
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
                <Button className="w-full bg-purple-500 hover:bg-purple-600 text-white transform hover:scale-105 transition-all duration-300">
                  Começar teste grátis
                </Button>
              </CardContent>
            </Card>

            <Card className="border-2 border-slate-200 bg-white hover:shadow-xl transition-all duration-300">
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

      <section className="py-20 bg-gradient-to-br from-purple-50 via-white to-violet-50">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto">
            <div className="grid lg:grid-cols-2 gap-12 items-center">
              {/* Left side - Content */}
              <div className="space-y-6">
                <Badge className="bg-purple-100 text-purple-800 border-purple-200">
                  <TrendingUp className="w-3 h-3 mr-1" />
                  Acesso antecipado
                </Badge>
                <h2 className="text-3xl lg:text-4xl font-bold text-slate-900 text-balance">
                  Seja um dos primeiros a usar o QR Hub
                </h2>
                <p className="text-xl text-slate-600 text-pretty">
                  Cadastre-se agora e receba acesso prioritário quando lançarmos. Além de um desconto especial de 30%
                  nos primeiros 3 meses.
                </p>
                <div className="space-y-3">
                  <div className="flex items-center space-x-3">
                    <CheckCircle className="h-5 w-5 text-green-600" />
                    <span className="text-slate-700">Acesso antecipado gratuito</span>
                  </div>
                  <div className="flex items-center space-x-3">
                    <CheckCircle className="h-5 w-5 text-green-600" />
                    <span className="text-slate-700">30% de desconto nos primeiros 3 meses</span>
                  </div>
                  <div className="flex items-center space-x-3">
                    <CheckCircle className="h-5 w-5 text-green-600" />
                    <span className="text-slate-700">Suporte prioritário no lançamento</span>
                  </div>
                  <div className="flex items-center space-x-3">
                    <CheckCircle className="h-5 w-5 text-green-600" />
                    <span className="text-slate-700">Treinamento exclusivo com nossa equipe</span>
                  </div>
                </div>
              </div>

              {/* Right side - Form */}
              <div className="bg-white rounded-2xl shadow-xl border border-slate-100 p-8">
                <div className="space-y-6">
                  <div className="text-center space-y-2">
                    <h3 className="text-2xl font-bold text-slate-900">Garante seu acesso</h3>
                    <p className="text-slate-600">Preencha os dados abaixo e seja notificado primeiro</p>
                  </div>

                  <form className="space-y-4">
                    <div className="grid md:grid-cols-2 gap-4">
                      <div>
                        <label htmlFor="firstName" className="block text-sm font-medium text-slate-700 mb-2">
                          Nome *
                        </label>
                        <input
                          type="text"
                          id="firstName"
                          name="firstName"
                          required
                          className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-colors"
                          placeholder="Seu nome"
                        />
                      </div>
                      <div>
                        <label htmlFor="lastName" className="block text-sm font-medium text-slate-700 mb-2">
                          Sobrenome *
                        </label>
                        <input
                          type="text"
                          id="lastName"
                          name="lastName"
                          required
                          className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-colors"
                          placeholder="Seu sobrenome"
                        />
                      </div>
                    </div>

                    <div>
                      <label htmlFor="email" className="block text-sm font-medium text-slate-700 mb-2">
                        Email corporativo *
                      </label>
                      <input
                        type="email"
                        id="email"
                        name="email"
                        required
                        className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-colors"
                        placeholder="seu@empresa.com"
                      />
                    </div>

                    <div>
                      <label htmlFor="company" className="block text-sm font-medium text-slate-700 mb-2">
                        Empresa *
                      </label>
                      <input
                        type="text"
                        id="company"
                        name="company"
                        required
                        className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-colors"
                        placeholder="Nome da sua empresa"
                      />
                    </div>

                    <div>
                      <label htmlFor="phone" className="block text-sm font-medium text-slate-700 mb-2">
                        WhatsApp
                      </label>
                      <input
                        type="tel"
                        id="phone"
                        name="phone"
                        className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-colors"
                        placeholder="(11) 99999-9999"
                      />
                    </div>

                    <div>
                      <label htmlFor="companySize" className="block text-sm font-medium text-slate-700 mb-2">
                        Tamanho da empresa
                      </label>
                      <select
                        id="companySize"
                        name="companySize"
                        className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-colors"
                      >
                        <option value="">Selecione o tamanho</option>
                        <option value="1-10">1-10 funcionários</option>
                        <option value="11-50">11-50 funcionários</option>
                        <option value="51-200">51-200 funcionários</option>
                        <option value="201-1000">201-1000 funcionários</option>
                        <option value="1000+">Mais de 1000 funcionários</option>
                      </select>
                    </div>

                    <div>
                      <label htmlFor="useCase" className="block text-sm font-medium text-slate-700 mb-2">
                        Como pretende usar QR Codes?
                      </label>
                      <textarea
                        id="useCase"
                        name="useCase"
                        rows={3}
                        className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-colors resize-none"
                        placeholder="Ex: Captação de leads em eventos, campanhas de marketing offline, cardápios digitais..."
                      />
                    </div>

                    <Button
                      type="submit"
                      size="lg"
                      className="w-full bg-gradient-to-r from-purple-500 to-violet-500 hover:from-purple-600 hover:to-violet-600 text-white font-medium transform hover:scale-105 transition-all duration-300 shadow-lg hover:shadow-xl"
                    >
                      Garantir meu acesso antecipado
                      <ArrowRight className="ml-2 h-5 w-5" />
                    </Button>

                    <p className="text-xs text-slate-500 text-center">
                      Ao se cadastrar, você concorda com nossos{" "}
                      <a href="#" className="text-purple-600 hover:underline">
                        Termos de Uso
                      </a>{" "}
                      e{" "}
                      <a href="#" className="text-purple-600 hover:underline">
                        Política de Privacidade
                      </a>
                    </p>
                  </form>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section className="py-20 bg-white">
        <div className="container mx-auto px-4">
          <div className="text-center space-y-4 mb-16">
            <h2 className="text-3xl lg:text-4xl font-bold text-balance text-slate-900">
              Perguntas <span className="text-purple-600">Frequentes</span>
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

      {/* CTA Section - Updated to purple */}
      <section className="py-20 bg-gradient-to-r from-purple-500 via-purple-600 to-violet-500">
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
              <Button
                size="lg"
                className="text-lg px-8 bg-white text-purple-600 hover:bg-white/90 font-medium transform hover:scale-105 transition-all duration-300"
              >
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

      {/* Footer - Updated logo */}
      <footer className="bg-slate-900 py-16">
        <div className="container mx-auto px-4">
          <div className="grid md:grid-cols-4 gap-8">
            <div className="space-y-4">
              <div className="flex items-center space-x-2">
                <div className="w-8 h-8 bg-gradient-to-br from-purple-500 to-violet-500 rounded-lg flex items-center justify-center">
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

      <div className="fixed bottom-6 right-6 z-50">
        <Button
          size="lg"
          className="w-16 h-16 rounded-full bg-gradient-to-r from-purple-500 to-violet-500 hover:from-purple-600 hover:to-violet-600 text-white shadow-2xl hover:shadow-purple-500/25 transform hover:scale-110 transition-all duration-300 animate-bounce-subtle"
          title="Converse com Valéris - Assistente IA"
        >
          <MessageCircle className="h-6 w-6" />
        </Button>
      </div>
    </div>
  )
}
