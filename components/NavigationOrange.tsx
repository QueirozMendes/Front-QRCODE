"use client"

import { useState } from "react"
import Link from "next/link"
import {
  QrCode,
  ChevronDown,
  Menu,
  X,
  Home,
  BarChart3,
  Users,
  Palette,
  Target,
  Code,
  Zap,
  ArrowRight,
} from "lucide-react"
import { Button } from "@/components/ui/button"

export default function NavigationOrange() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
  const [openDropdown, setOpenDropdown] = useState<string | null>(null)

  const toggleMobileMenu = () => {
    setIsMobileMenuOpen(!isMobileMenuOpen)
    setOpenDropdown(null)
  }

  const toggleDropdown = (dropdown: string) => {
    setOpenDropdown(openDropdown === dropdown ? null : dropdown)
  }

  const closeMobileMenu = () => {
    setIsMobileMenuOpen(false)
    setOpenDropdown(null)
  }

  return (
    <header className="border-b border-slate-200 bg-white backdrop-blur supports-[backdrop-filter]:bg-white/95 sticky top-0 z-50 shadow-sm">
      <div className="container mx-auto px-6 h-16 flex items-center justify-between">
        {/* Logo */}
        <Link href="/" className="flex items-center space-x-3">
          <div className="w-10 h-10 bg-gradient-to-br from-orange-500 to-amber-500 rounded-lg flex items-center justify-center">
            <QrCode className="h-6 w-6 text-white" />
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xl font-bold text-slate-900">QR Flow</span>
            <span className="text-[10px] font-semibold bg-orange-100 text-orange-700 border border-orange-200 rounded-full px-1.5 py-0.5 leading-none tracking-wide">V1.0</span>
          </div>
        </Link>

        {/* Desktop Navigation */}
        <nav className="hidden lg:flex items-center space-x-8">
          <Link
            href="/"
            className="flex items-center space-x-2 text-slate-700 hover:text-orange-600 transition-colors font-medium py-2"
          >
            <Home className="h-4 w-4" />
            <span>Home</span>
          </Link>

          <div className="relative group">
            <button className="flex items-center space-x-1 text-slate-700 hover:text-orange-600 transition-colors font-medium py-2">
              <span>Produtos</span>
              <ChevronDown className="h-4 w-4 transition-transform group-hover:rotate-180" />
            </button>
            <div className="absolute top-full left-0 mt-2 w-64 bg-white rounded-lg shadow-lg border border-slate-200 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-50">
              <div className="p-2">
                <Link
                  href="/produtos/qr-dinamicos"
                  className="flex items-center space-x-3 p-3 rounded-lg hover:bg-orange-50 transition-colors"
                >
                  <QrCode className="h-5 w-5 text-orange-600" />
                  <div>
                    <div className="font-medium text-slate-900">QR Codes Dinâmicos</div>
                    <div className="text-sm text-slate-600">Edite destinos sem reimprimir</div>
                  </div>
                </Link>
                <Link
                  href="/produtos/analytics"
                  className="flex items-center space-x-3 p-3 rounded-lg hover:bg-orange-50 transition-colors"
                >
                  <BarChart3 className="h-5 w-5 text-orange-600" />
                  <div>
                    <div className="font-medium text-slate-900">Analytics Avançados</div>
                    <div className="text-sm text-slate-600">Métricas em tempo real</div>
                  </div>
                </Link>
                <Link
                  href="/produtos/crm"
                  className="flex items-center space-x-3 p-3 rounded-lg hover:bg-orange-50 transition-colors"
                >
                  <Users className="h-5 w-5 text-orange-600" />
                  <div>
                    <div className="font-medium text-slate-900">CRM Integrado</div>
                    <div className="text-sm text-slate-600">Capture leads automaticamente</div>
                  </div>
                </Link>
                <Link
                  href="/produtos/personalizacao"
                  className="flex items-center space-x-3 p-3 rounded-lg hover:bg-orange-50 transition-colors"
                >
                  <Palette className="h-5 w-5 text-orange-600" />
                  <div>
                    <div className="font-medium text-slate-900">Personalização Total</div>
                    <div className="text-sm text-slate-600">Cores e logos infinitos</div>
                  </div>
                </Link>
                <Link
                  href="/produtos"
                  className="flex items-center space-x-3 p-3 rounded-lg hover:bg-orange-50 transition-colors border-t border-slate-100 mt-2 pt-3"
                >
                  <ArrowRight className="h-5 w-5 text-orange-600" />
                  <div>
                    <div className="font-medium text-slate-900">Ver Todos os Produtos</div>
                    <div className="text-sm text-slate-600">Página completa de produtos</div>
                  </div>
                </Link>
              </div>
            </div>
          </div>

          <div className="relative group">
            <button className="flex items-center space-x-1 text-slate-700 hover:text-orange-600 transition-colors font-medium py-2">
              <span>Recursos</span>
              <ChevronDown className="h-4 w-4 transition-transform group-hover:rotate-180" />
            </button>
            <div className="absolute top-full left-0 mt-2 w-64 bg-white rounded-lg shadow-lg border border-slate-200 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-50">
              <div className="p-2">
                <Link
                  href="/recursos/geracao"
                  className="flex items-center space-x-3 p-3 rounded-lg hover:bg-orange-50 transition-colors"
                >
                  <Zap className="h-5 w-5 text-orange-600" />
                  <div>
                    <div className="font-medium text-slate-900">Geração de QR Codes</div>
                    <div className="text-sm text-slate-600">Guias e melhores práticas</div>
                  </div>
                </Link>
                <Link
                  href="/recursos/rastreamento"
                  className="flex items-center space-x-3 p-3 rounded-lg hover:bg-orange-50 transition-colors"
                >
                  <BarChart3 className="h-5 w-5 text-orange-600" />
                  <div>
                    <div className="font-medium text-slate-900">Rastreamento</div>
                    <div className="text-sm text-slate-600">Analytics e métricas</div>
                  </div>
                </Link>
                <Link
                  href="/recursos/campanhas"
                  className="flex items-center space-x-3 p-3 rounded-lg hover:bg-orange-50 transition-colors"
                >
                  <Target className="h-5 w-5 text-orange-600" />
                  <div>
                    <div className="font-medium text-slate-900">Campanhas</div>
                    <div className="text-sm text-slate-600">Estratégias de marketing</div>
                  </div>
                </Link>
                <Link
                  href="/recursos/integracoes"
                  className="flex items-center space-x-3 p-3 rounded-lg hover:bg-orange-50 transition-colors"
                >
                  <Code className="h-5 w-5 text-orange-600" />
                  <div>
                    <div className="font-medium text-slate-900">Integrações</div>
                    <div className="text-sm text-slate-600">APIs e conectores</div>
                  </div>
                </Link>
                <Link
                  href="/recursos"
                  className="flex items-center space-x-3 p-3 rounded-lg hover:bg-orange-50 transition-colors border-t border-slate-100 mt-2 pt-3"
                >
                  <ArrowRight className="h-5 w-5 text-orange-600" />
                  <div>
                    <div className="font-medium text-slate-900">Todos os Recursos</div>
                    <div className="text-sm text-slate-600">Centro de recursos completo</div>
                  </div>
                </Link>
              </div>
            </div>
          </div>

          <Link href="/precos" className="text-slate-700 hover:text-orange-600 transition-colors font-medium py-2">
            Preços
          </Link>
          <Link href="/#suporte" className="text-slate-700 hover:text-orange-600 transition-colors font-medium py-2">
            Suporte
          </Link>
        </nav>

        {/* Desktop Action Buttons */}
        <div className="hidden lg:flex items-center space-x-3">
          <Button
            variant="ghost"
            size="sm"
            className="text-slate-700 hover:text-orange-600 hover:bg-orange-50 font-medium"
          >
            Login
          </Button>
          <Button
            variant="outline"
            size="sm"
            className="border-orange-200 text-orange-600 hover:bg-orange-50 hover:border-orange-300 font-medium bg-transparent"
          >
            Teste grátis
          </Button>
          <Button
            size="sm"
            className="bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white font-medium shadow-sm"
          >
            Fale com especialista
          </Button>
        </div>

        {/* Mobile Menu Button */}
        <button
          onClick={toggleMobileMenu}
          className="lg:hidden p-2 text-slate-600 hover:text-slate-900 transition-colors"
        >
          {isMobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

      {/* Mobile Menu */}
      {isMobileMenuOpen && (
        <div className="lg:hidden bg-white border-t border-slate-200 shadow-lg">
          <div className="px-6 py-4 space-y-4">
            <Link
              href="/"
              onClick={closeMobileMenu}
              className="flex items-center space-x-3 py-2 text-slate-700 hover:text-orange-600 transition-colors"
            >
              <Home className="h-5 w-5" />
              <span className="font-medium">Home</span>
            </Link>

            <div>
              <button
                onClick={() => toggleDropdown("produtos")}
                className="flex items-center justify-between w-full py-2 text-slate-700 hover:text-orange-600 transition-colors"
              >
                <span className="font-medium">Produtos</span>
                <ChevronDown
                  className={`h-4 w-4 transition-transform ${openDropdown === "produtos" ? "rotate-180" : ""}`}
                />
              </button>
              {openDropdown === "produtos" && (
                <div className="ml-4 mt-2 space-y-2">
                  <Link
                    href="/produtos/qr-dinamicos"
                    onClick={closeMobileMenu}
                    className="flex items-center space-x-3 py-2 text-slate-600 hover:text-orange-600 transition-colors"
                  >
                    <QrCode className="h-4 w-4" />
                    <span>QR Codes Dinâmicos</span>
                  </Link>
                  <Link
                    href="/produtos/analytics"
                    onClick={closeMobileMenu}
                    className="flex items-center space-x-3 py-2 text-slate-600 hover:text-orange-600 transition-colors"
                  >
                    <BarChart3 className="h-4 w-4" />
                    <span>Analytics Avançados</span>
                  </Link>
                  <Link
                    href="/produtos/crm"
                    onClick={closeMobileMenu}
                    className="flex items-center space-x-3 py-2 text-slate-600 hover:text-orange-600 transition-colors"
                  >
                    <Users className="h-4 w-4" />
                    <span>CRM Integrado</span>
                  </Link>
                  <Link
                    href="/produtos/personalizacao"
                    onClick={closeMobileMenu}
                    className="flex items-center space-x-3 py-2 text-slate-600 hover:text-orange-600 transition-colors"
                  >
                    <Palette className="h-4 w-4" />
                    <span>Personalização Total</span>
                  </Link>
                </div>
              )}
            </div>

            <div>
              <button
                onClick={() => toggleDropdown("recursos")}
                className="flex items-center justify-between w-full py-2 text-slate-700 hover:text-orange-600 transition-colors"
              >
                <span className="font-medium">Recursos</span>
                <ChevronDown
                  className={`h-4 w-4 transition-transform ${openDropdown === "recursos" ? "rotate-180" : ""}`}
                />
              </button>
              {openDropdown === "recursos" && (
                <div className="ml-4 mt-2 space-y-2">
                  <Link
                    href="/recursos/geracao"
                    onClick={closeMobileMenu}
                    className="flex items-center space-x-3 py-2 text-slate-600 hover:text-orange-600 transition-colors"
                  >
                    <Zap className="h-4 w-4" />
                    <span>Geração de QR Codes</span>
                  </Link>
                  <Link
                    href="/recursos/rastreamento"
                    onClick={closeMobileMenu}
                    className="flex items-center space-x-3 py-2 text-slate-600 hover:text-orange-600 transition-colors"
                  >
                    <BarChart3 className="h-4 w-4" />
                    <span>Rastreamento</span>
                  </Link>
                  <Link
                    href="/recursos/campanhas"
                    onClick={closeMobileMenu}
                    className="flex items-center space-x-3 py-2 text-slate-600 hover:text-orange-600 transition-colors"
                  >
                    <Target className="h-4 w-4" />
                    <span>Campanhas</span>
                  </Link>
                  <Link
                    href="/recursos/integracoes"
                    onClick={closeMobileMenu}
                    className="flex items-center space-x-3 py-2 text-slate-600 hover:text-orange-600 transition-colors"
                  >
                    <Code className="h-4 w-4" />
                    <span>Integrações</span>
                  </Link>
                </div>
              )}
            </div>

            <Link
              href="/precos"
              onClick={closeMobileMenu}
              className="block py-2 text-slate-700 hover:text-orange-600 transition-colors font-medium"
            >
              Preços
            </Link>

            <Link
              href="/#suporte"
              onClick={closeMobileMenu}
              className="block py-2 text-slate-700 hover:text-orange-600 transition-colors font-medium"
            >
              Suporte
            </Link>

            <div className="pt-4 border-t border-slate-200 space-y-3">
              <Button
                variant="ghost"
                size="sm"
                className="w-full justify-start text-slate-700 hover:text-orange-600 hover:bg-orange-50 font-medium"
              >
                Login
              </Button>
              <Button
                variant="outline"
                size="sm"
                className="w-full border-orange-200 text-orange-600 hover:bg-orange-50 font-medium bg-transparent"
              >
                Teste grátis
              </Button>
              <Button
                size="sm"
                className="w-full bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white font-medium"
              >
                Fale com especialista
              </Button>
            </div>
          </div>
        </div>
      )}
    </header>
  )
}
