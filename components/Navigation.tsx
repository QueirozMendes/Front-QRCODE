"use client"

import Link from "next/link"
import { useState, useEffect, useRef } from "react"
import { Button } from "@/components/ui/button"
import {
  QrCode,
  ChevronDown,
  Home,
  BarChart3,
  Users,
  Palette,
  ArrowRight,
  Zap,
  Target,
  Code,
  Menu,
  X,
} from "lucide-react"
import ContactSpecialistModal from "@/components/ContactSpecialistModal"

function Navigation() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
  const [openDropdown, setOpenDropdown] = useState<string | null>(null)
  const [isScrolled, setIsScrolled] = useState(false)
  const [isContactModalOpen, setIsContactModalOpen] = useState(false)
  const dropdownTimeoutRef = useRef<NodeJS.Timeout | null>(null)

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 10)
    }
    window.addEventListener("scroll", handleScroll)
    return () => window.removeEventListener("scroll", handleScroll)
  }, [])

  useEffect(() => {
    if (isMobileMenuOpen) {
      document.body.style.overflow = "hidden"
    } else {
      document.body.style.overflow = ""
    }
    return () => { document.body.style.overflow = "" }
  }, [isMobileMenuOpen])

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      const target = e.target as HTMLElement
      if (!target.closest("[data-dropdown]")) {
        setOpenDropdown(null)
      }
    }
    document.addEventListener("click", handleClickOutside)
    return () => document.removeEventListener("click", handleClickOutside)
  }, [])

  const toggleMobileMenu = () => {
    setIsMobileMenuOpen(!isMobileMenuOpen)
    setOpenDropdown(null)
  }

  const toggleDropdown = (dropdown: string) => {
    setOpenDropdown(openDropdown === dropdown ? null : dropdown)
  }

  const handleDropdownEnter = (dropdown: string) => {
    if (dropdownTimeoutRef.current) {
      clearTimeout(dropdownTimeoutRef.current)
      dropdownTimeoutRef.current = null
    }
    setOpenDropdown(dropdown)
  }

  const handleDropdownLeave = () => {
    dropdownTimeoutRef.current = setTimeout(() => {
      setOpenDropdown(null)
    }, 150)
  }

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        isScrolled
          ? "bg-white/95 backdrop-blur-md shadow-lg border-b border-slate-200"
          : "bg-white/95 backdrop-blur-sm border-b border-slate-200"
      }`}
      style={{ paddingTop: "env(safe-area-inset-top)" }}
    >
      <div className="container mx-auto px-6 h-16 flex items-center justify-between">
        <Link href="/" className="flex items-center space-x-3">
          <div className="w-10 h-10 bg-gradient-to-br from-purple-600 to-purple-700 rounded-lg flex items-center justify-center">
            <QrCode className="h-6 w-6 text-white" />
          </div>
          <span className="text-xl font-bold text-slate-900">QR Flow</span>
        </Link>

        <nav className="hidden lg:flex items-center space-x-8">
          <Link
            href="/"
            className="flex items-center space-x-1 text-slate-700 hover:text-purple-600 transition-colors font-medium py-2"
          >
            <Home className="h-4 w-4" />
            <span>Home</span>
          </Link>

          <div
            className="relative"
            data-dropdown="produtos"
            onMouseEnter={() => handleDropdownEnter("produtos")}
            onMouseLeave={handleDropdownLeave}
          >
            <button
              onClick={() => toggleDropdown("produtos")}
              className="flex items-center space-x-1 text-slate-700 hover:text-purple-600 transition-colors font-medium py-2"
            >
              <span>Produtos</span>
              <ChevronDown className={`h-4 w-4 transition-transform ${openDropdown === "produtos" ? "rotate-180" : ""}`} />
            </button>
            <div className={`absolute top-full left-0 mt-2 w-64 bg-white rounded-lg shadow-lg border border-slate-200 transition-all duration-200 z-50 ${openDropdown === "produtos" ? "opacity-100 visible" : "opacity-0 invisible"}`}>
              <div className="p-2">
                <Link
                  href="/produtos/qr-dinamicos"
                  onClick={() => setOpenDropdown(null)}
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
                  onClick={() => setOpenDropdown(null)}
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
                  onClick={() => setOpenDropdown(null)}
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
                  onClick={() => setOpenDropdown(null)}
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
                  onClick={() => setOpenDropdown(null)}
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

          <div
            className="relative"
            data-dropdown="recursos"
            onMouseEnter={() => handleDropdownEnter("recursos")}
            onMouseLeave={handleDropdownLeave}
          >
            <button
              onClick={() => toggleDropdown("recursos")}
              className="flex items-center space-x-1 text-slate-700 hover:text-purple-600 transition-colors font-medium py-2"
            >
              <span>Recursos</span>
              <ChevronDown className={`h-4 w-4 transition-transform ${openDropdown === "recursos" ? "rotate-180" : ""}`} />
            </button>
            <div className={`absolute top-full left-0 mt-2 w-64 bg-white rounded-lg shadow-lg border border-slate-200 transition-all duration-200 z-50 ${openDropdown === "recursos" ? "opacity-100 visible" : "opacity-0 invisible"}`}>
              <div className="p-2">
                <Link
                  href="/recursos/geracao"
                  onClick={() => setOpenDropdown(null)}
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
                  onClick={() => setOpenDropdown(null)}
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
                  onClick={() => setOpenDropdown(null)}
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
                  onClick={() => setOpenDropdown(null)}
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
                  onClick={() => setOpenDropdown(null)}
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
          <Link href="/suporte" className="text-slate-700 hover:text-purple-600 transition-colors font-medium py-2">
            Suporte
          </Link>
        </nav>

        <div className="hidden lg:flex items-center space-x-3">
          <Link
            href="/login"
            className="flex items-center space-x-1 text-slate-700 hover:text-purple-600 transition-colors font-medium py-2 px-3 rounded-lg hover:bg-slate-50"
          >
            <span>Login</span>
          </Link>
          <Link href="/cadastro">
            <Button
              variant="outline"
              size="sm"
              className="border-purple-200 text-purple-600 hover:bg-purple-50 hover:border-purple-300 hover:text-black font-medium bg-transparent"
            >
              Teste grátis
            </Button>
          </Link>
          <Button
            size="sm"
            className="bg-purple-600 hover:bg-purple-700 text-white font-medium"
            onClick={() => setIsContactModalOpen(true)}
          >
            Fale com especialista
          </Button>
        </div>

        <button
          onClick={toggleMobileMenu}
          className="lg:hidden p-2 text-slate-600 hover:text-slate-900 transition-colors"
          aria-label="Menu"
        >
          {isMobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

      {isMobileMenuOpen && (
        <div
          className="fixed inset-0 z-[999] lg:hidden flex flex-col bg-white"
          style={{ height: "100dvh" }}
        >
          <div className="flex items-center justify-between px-5 h-16 border-b border-slate-200 shrink-0">
            <Link href="/" onClick={() => setIsMobileMenuOpen(false)} className="flex items-center space-x-3">
              <div className="w-9 h-9 bg-gradient-to-br from-purple-600 to-purple-700 rounded-lg flex items-center justify-center">
                <QrCode className="h-5 w-5 text-white" />
              </div>
              <span className="text-lg font-bold text-slate-900">QR Flow</span>
            </Link>
            <button
              onClick={() => setIsMobileMenuOpen(false)}
              className="p-2 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition-colors"
              aria-label="Fechar menu"
            >
              <X className="h-6 w-6" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto px-4 py-3 space-y-1">
            <Link href="/" onClick={() => setIsMobileMenuOpen(false)}
              className="flex items-center space-x-3 px-3 py-3 rounded-xl text-slate-700 hover:text-purple-600 hover:bg-purple-50 transition-colors font-medium">
              <Home className="h-5 w-5" />
              <span>Home</span>
            </Link>

            <div>
              <button onClick={() => toggleDropdown("produtos")}
                className="flex items-center justify-between w-full px-3 py-3 rounded-xl text-slate-700 hover:text-purple-600 hover:bg-purple-50 transition-colors font-medium">
                <span>Produtos</span>
                <ChevronDown className={`h-5 w-5 transition-transform duration-200 ${openDropdown === "produtos" ? "rotate-180 text-purple-600" : ""}`} />
              </button>
              {openDropdown === "produtos" && (
                <div className="ml-3 mt-1 space-y-1 pl-3 border-l-2 border-purple-100">
                  {[
                    { href: "/produtos/qr-dinamicos", icon: QrCode, label: "QR Codes Dinâmicos", desc: "Edite destinos sem reimprimir" },
                    { href: "/produtos/analytics", icon: BarChart3, label: "Analytics Avançados", desc: "Métricas em tempo real" },
                    { href: "/produtos/crm", icon: Users, label: "CRM Integrado", desc: "Capture leads automaticamente" },
                    { href: "/produtos/personalizacao", icon: Palette, label: "Personalização Total", desc: "Cores e logos infinitos" },
                  ].map(({ href, icon: Icon, label, desc }) => (
                    <Link key={href} href={href} onClick={() => setIsMobileMenuOpen(false)}
                      className="flex items-center space-x-3 px-3 py-2.5 rounded-lg hover:bg-purple-50 transition-colors">
                      <Icon className="h-4 w-4 text-purple-600 shrink-0" />
                      <div>
                        <div className="font-medium text-slate-800 text-sm">{label}</div>
                        <div className="text-xs text-slate-500">{desc}</div>
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </div>

            <div>
              <button onClick={() => toggleDropdown("recursos")}
                className="flex items-center justify-between w-full px-3 py-3 rounded-xl text-slate-700 hover:text-purple-600 hover:bg-purple-50 transition-colors font-medium">
                <span>Recursos</span>
                <ChevronDown className={`h-5 w-5 transition-transform duration-200 ${openDropdown === "recursos" ? "rotate-180 text-purple-600" : ""}`} />
              </button>
              {openDropdown === "recursos" && (
                <div className="ml-3 mt-1 space-y-1 pl-3 border-l-2 border-purple-100">
                  {[
                    { href: "/recursos/geracao", icon: Zap, label: "Geração de QR Codes", desc: "Guias e melhores práticas" },
                    { href: "/recursos/rastreamento", icon: BarChart3, label: "Rastreamento", desc: "Analytics e métricas" },
                    { href: "/recursos/campanhas", icon: Target, label: "Campanhas", desc: "Estratégias de marketing" },
                    { href: "/recursos/integracoes", icon: Code, label: "Integrações", desc: "APIs e conectores" },
                  ].map(({ href, icon: Icon, label, desc }) => (
                    <Link key={href} href={href} onClick={() => setIsMobileMenuOpen(false)}
                      className="flex items-center space-x-3 px-3 py-2.5 rounded-lg hover:bg-purple-50 transition-colors">
                      <Icon className="h-4 w-4 text-purple-600 shrink-0" />
                      <div>
                        <div className="font-medium text-slate-800 text-sm">{label}</div>
                        <div className="text-xs text-slate-500">{desc}</div>
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </div>

            <Link href="/precos" onClick={() => setIsMobileMenuOpen(false)}
              className="block px-3 py-3 rounded-xl text-slate-700 hover:text-purple-600 hover:bg-purple-50 transition-colors font-medium">
              Preços
            </Link>
            <Link href="/suporte" onClick={() => setIsMobileMenuOpen(false)}
              className="block px-3 py-3 rounded-xl text-slate-700 hover:text-purple-600 hover:bg-purple-50 transition-colors font-medium">
              Suporte
            </Link>
          </div>

          <div className="shrink-0 px-4 py-4 border-t border-slate-200 space-y-3"
            style={{ paddingBottom: "max(16px, env(safe-area-inset-bottom))" }}>
            <Link href="/login" onClick={() => setIsMobileMenuOpen(false)}
              className="block w-full text-center text-slate-700 font-medium py-3 rounded-xl border border-slate-200 hover:bg-slate-50 transition-colors">
              Login
            </Link>
            <Link href="/cadastro" onClick={() => setIsMobileMenuOpen(false)}>
              <Button variant="outline" className="w-full border-purple-200 text-purple-600 hover:bg-purple-50 font-medium bg-transparent">
                Teste grátis
              </Button>
            </Link>
            <Button className="w-full bg-purple-600 hover:bg-purple-700 text-white font-medium"
              onClick={() => { setIsContactModalOpen(true); setIsMobileMenuOpen(false) }}>
              Fale com especialista
            </Button>
          </div>
        </div>
      )}

      <ContactSpecialistModal isOpen={isContactModalOpen} onClose={() => setIsContactModalOpen(false)} />
    </header>
  )
}

export default Navigation
export { Navigation }
