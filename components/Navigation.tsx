"use client"

import Link from "next/link"
import { Button } from "@/components/ui/button"
import { QrCode, ChevronDown, Home, BarChart3, Users, Palette, ArrowRight, Zap, Target, Code, Menu } from "lucide-react"

export default function Navigation() {
  return (
    <header className="border-b border-slate-200 backdrop-blur-apple sticky top-0 z-50 shadow-sm">
      <div className="container mx-auto px-6 h-16 flex items-center justify-between">
        {/* Logo */}
        <div className="flex items-center space-x-3 animate-fade-in">
          <div className="w-10 h-10 bg-gradient-to-br from-purple-600 to-purple-700 rounded-lg flex items-center justify-center animate-hover-lift">
            <QrCode className="h-6 w-6 text-white" />
          </div>
          <span className="text-xl font-bold text-slate-900">QR Hub</span>
        </div>

        {/* Navigation Menu */}
        <nav className="hidden lg:flex items-center space-x-8">
          <Link
            href="/"
            className="flex items-center space-x-1 text-slate-700 hover:text-purple-600 transition-colors font-medium py-2"
          >
            <Home className="h-4 w-4" />
            <span>Home</span>
          </Link>

          <div className="relative group">
            <button className="flex items-center space-x-1 text-slate-700 hover:text-purple-600 transition-colors font-medium py-2">
              <span>Produtos</span>
              <ChevronDown className="h-4 w-4 transition-transform group-hover:rotate-180" />
            </button>
            <div className="absolute top-full left-0 mt-2 w-64 bg-white rounded-lg shadow-lg border border-slate-200 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-50">
              <div className="p-2">
                <Link
                  href="/produtos/qr-dinamicos"
                  className="flex items-center space-x-3 p-3 rounded-lg hover:bg-purple-50 transition-colors"
                >
                  <QrCode className="h-5 w-5 text-purple-600" />
                  <div>
                    <div className="font-medium text-slate-900">QR Codes Dinâmicos</div>
                    <div className="text-sm text-slate-600">Edite destinos sem reimprimir</div>
                  </div>
                </Link>
                <Link
                  href="/produtos/analytics"
                  className="flex items-center space-x-3 p-3 rounded-lg hover:bg-purple-50 transition-colors"
                >
                  <BarChart3 className="h-5 w-5 text-purple-600" />
                  <div>
                    <div className="font-medium text-slate-900">Analytics Avançados</div>
                    <div className="text-sm text-slate-600">Métricas em tempo real</div>
                  </div>
                </Link>
                <Link
                  href="/produtos/crm"
                  className="flex items-center space-x-3 p-3 rounded-lg hover:bg-purple-50 transition-colors"
                >
                  <Users className="h-5 w-5 text-purple-600" />
                  <div>
                    <div className="font-medium text-slate-900">CRM Integrado</div>
                    <div className="text-sm text-slate-600">Capture leads automaticamente</div>
                  </div>
                </Link>
                <Link
                  href="/produtos/personalizacao"
                  className="flex items-center space-x-3 p-3 rounded-lg hover:bg-purple-50 transition-colors"
                >
                  <Palette className="h-5 w-5 text-purple-600" />
                  <div>
                    <div className="font-medium text-slate-900">Personalização Total</div>
                    <div className="text-sm text-slate-600">Cores e logos infinitos</div>
                  </div>
                </Link>
                <Link
                  href="/produtos"
                  className="flex items-center space-x-3 p-3 rounded-lg hover:bg-purple-50 transition-colors border-t border-slate-100 mt-2 pt-3"
                >
                  <ArrowRight className="h-5 w-5 text-purple-600" />
                  <div>
                    <div className="font-medium text-slate-900">Ver Todos os Produtos</div>
                    <div className="text-sm text-slate-600">Página completa de produtos</div>
                  </div>
                </Link>
              </div>
            </div>
          </div>

          <div className="relative group">
            <button className="flex items-center space-x-1 text-slate-700 hover:text-purple-600 transition-colors font-medium py-2">
              <span>Recursos</span>
              <ChevronDown className="h-4 w-4 transition-transform group-hover:rotate-180" />
            </button>
            <div className="absolute top-full left-0 mt-2 w-64 bg-white rounded-lg shadow-lg border border-slate-200 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-50">
              <div className="p-2">
                <Link
                  href="/recursos/geracao"
                  className="flex items-center space-x-3 p-3 rounded-lg hover:bg-purple-50 transition-colors"
                >
                  <Zap className="h-5 w-5 text-purple-600" />
                  <div>
                    <div className="font-medium text-slate-900">Geração de QR Codes</div>
                    <div className="text-sm text-slate-600">Guias e melhores práticas</div>
                  </div>
                </Link>
                <Link
                  href="/recursos/rastreamento"
                  className="flex items-center space-x-3 p-3 rounded-lg hover:bg-purple-50 transition-colors"
                >
                  <BarChart3 className="h-5 w-5 text-purple-600" />
                  <div>
                    <div className="font-medium text-slate-900">Rastreamento</div>
                    <div className="text-sm text-slate-600">Analytics e métricas</div>
                  </div>
                </Link>
                <Link
                  href="/recursos/campanhas"
                  className="flex items-center space-x-3 p-3 rounded-lg hover:bg-purple-50 transition-colors"
                >
                  <Target className="h-5 w-5 text-purple-600" />
                  <div>
                    <div className="font-medium text-slate-900">Campanhas</div>
                    <div className="text-sm text-slate-600">Estratégias de marketing</div>
                  </div>
                </Link>
                <Link
                  href="/recursos/integracoes"
                  className="flex items-center space-x-3 p-3 rounded-lg hover:bg-purple-50 transition-colors"
                >
                  <Code className="h-5 w-5 text-purple-600" />
                  <div>
                    <div className="font-medium text-slate-900">Integrações</div>
                    <div className="text-sm text-slate-600">APIs e conectores</div>
                  </div>
                </Link>
                <Link
                  href="/recursos"
                  className="flex items-center space-x-3 p-3 rounded-lg hover:bg-purple-50 transition-colors border-t border-slate-100 mt-2 pt-3"
                >
                  <ArrowRight className="h-5 w-5 text-purple-600" />
                  <div>
                    <div className="font-medium text-slate-900">Todos os Recursos</div>
                    <div className="text-sm text-slate-600">Centro de recursos completo</div>
                  </div>
                </Link>
              </div>
            </div>
          </div>

          <Link href="/precos" className="text-slate-700 hover:text-purple-600 transition-colors font-medium py-2">
            Preços
          </Link>
          <a
            href="#suporte"
            onClick={(e) => {
              e.preventDefault()
              document.getElementById("suporte")?.scrollIntoView({ behavior: "smooth" })
            }}
            className="text-slate-700 hover:text-purple-600 transition-colors font-medium py-2"
          >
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
          <Button size="sm" className="bg-purple-600 hover:bg-purple-700 text-white font-medium">
            Fale com especialista
          </Button>
        </div>

        {/* Mobile Menu Button */}
        <button className="lg:hidden p-2 text-slate-600 hover:text-slate-900">
          <Menu className="h-6 w-6" />
        </button>
      </div>
    </header>
  )
}
