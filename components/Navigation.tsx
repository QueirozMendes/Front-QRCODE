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
  CreditCard,
  MessageCircle as MessageCircleIcon,
  MessageSquare,
  Send,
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
      if (!target.closest("[data-dropdown]") && !target.closest("[data-mobile-menu]")) {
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
          <div className="flex items-center gap-2">
            <span className="text-xl font-bold text-slate-900">QR Flow</span>
            <span className="text-[10px] font-semibold bg-purple-100 text-purple-700 border border-purple-200 rounded-full px-1.5 py-0.5 leading-none tracking-wide">V1.0</span>
          </div>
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
            <div className={`absolute top-full left-0 mt-2 w-72 bg-white rounded-lg shadow-lg border border-slate-200 transition-all duration-200 z-50 ${openDropdown === "produtos" ? "opacity-100 visible" : "opacity-0 invisible"}`}>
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
                  href="/produtos/whatsapp"
                  onClick={() => setOpenDropdown(null)}
                  className="flex items-center space-x-3 p-3 rounded-lg hover:bg-purple-50 transition-colors"
                >
                  <MessageSquare className="h-5 w-5 text-green-600" />
                  <div>
                    <div className="font-medium text-slate-900">Disparos WhatsApp</div>
                    <div className="text-sm text-slate-600">Mensagens em massa</div>
                  </div>
                </Link>
                <Link
                  href="/produtos/email-marketing"
                  onClick={() => setOpenDropdown(null)}
                  className="flex items-center space-x-3 p-3 rounded-lg hover:bg-purple-50 transition-colors"
                >
                  <Send className="h-5 w-5 text-rose-600" />
                  <div>
                    <div className="font-medium text-slate-900">E-mail Marketing</div>
                    <div className="text-sm text-slate-600">Editor visual + métricas</div>
                  </div>
                </Link>
                <Link
                  href="/produtos/automacoes"
                  onClick={() => setOpenDropdown(null)}
                  className="flex items-center space-x-3 p-3 rounded-lg hover:bg-purple-50 transition-colors"
                >
                  <Zap className="h-5 w-5 text-violet-600" />
                  <div>
                    <div className="font-medium text-slate-900">Automações</div>
                    <div className="text-sm text-slate-600">Fluxos automáticos de leads</div>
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
          data-mobile-menu
          className="fixed inset-0 z-[999] lg:hidden flex flex-col"
          style={{ height: "100dvh", background: "#fafafa" }}
        >
          {/* Header */}
          <div
            className="shrink-0 flex items-center justify-between px-5 bg-white border-b border-slate-100"
            style={{
              paddingTop: "calc(14px + env(safe-area-inset-top))",
              paddingBottom: "14px",
            }}
          >
            <Link href="/" onClick={() => setIsMobileMenuOpen(false)} className="flex items-center space-x-2.5">
              <div className="w-8 h-8 bg-gradient-to-br from-purple-600 to-purple-700 rounded-lg flex items-center justify-center shadow-sm">
                <QrCode className="h-4.5 w-4.5 text-white" />
              </div>
              <div className="flex items-center gap-1.5">
                <span className="text-base font-bold text-slate-900 tracking-tight">QR Flow</span>
                <span className="text-[9px] font-semibold bg-purple-100 text-purple-700 border border-purple-200 rounded-full px-1.5 py-0.5 leading-none tracking-wide">V1.0</span>
              </div>
            </Link>
            <button
              onClick={() => setIsMobileMenuOpen(false)}
              className="w-8 h-8 flex items-center justify-center rounded-full bg-slate-100 text-slate-500 active:bg-slate-200 transition-colors"
              aria-label="Fechar menu"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Scrollable content */}
          <div className="flex-1 overflow-y-auto">
            {/* Nav items */}
            <div className="px-4 pt-5 pb-3 space-y-2.5">
              <Link href="/" onClick={() => setIsMobileMenuOpen(false)}
                className="flex items-center gap-3 px-3.5 py-3 rounded-2xl bg-white border border-slate-100 shadow-sm active:bg-purple-50 transition-colors">
                <div className="w-8 h-8 rounded-xl bg-purple-50 flex items-center justify-center shrink-0">
                  <Home className="h-4 w-4 text-purple-600" />
                </div>
                <span className="font-semibold text-slate-800 text-[15px]">Home</span>
                <ChevronDown className="h-4 w-4 text-slate-300 ml-auto -rotate-90" />
              </Link>

              {/* Produtos dropdown */}
              <div className="rounded-2xl bg-white border border-slate-100 shadow-sm overflow-hidden">
                <button onClick={() => toggleDropdown("produtos")}
                  className="flex items-center gap-3 w-full px-3.5 py-3 active:bg-purple-50 transition-colors">
                  <div className="w-8 h-8 rounded-xl bg-blue-50 flex items-center justify-center shrink-0">
                    <QrCode className="h-4 w-4 text-blue-600" />
                  </div>
                  <span className="font-semibold text-slate-800 text-[15px]">Produtos</span>
                  <ChevronDown className={`h-4 w-4 text-slate-400 ml-auto transition-transform duration-200 ${openDropdown === "produtos" ? "rotate-180 text-purple-500" : ""}`} />
                </button>
                {openDropdown === "produtos" && (
                  <div className="border-t border-slate-100 bg-slate-50/60 px-3 py-2 space-y-0.5">
                    {[
                      { href: "/produtos/qr-dinamicos", icon: QrCode, label: "QR Codes Dinâmicos", desc: "Edite destinos sem reimprimir", color: "text-purple-600 bg-purple-50" },
                      { href: "/produtos/analytics", icon: BarChart3, label: "Analytics Avançados", desc: "Métricas em tempo real", color: "text-blue-600 bg-blue-50" },
                      { href: "/produtos/crm", icon: Users, label: "CRM Integrado", desc: "Capture leads automaticamente", color: "text-green-600 bg-green-50" },
                      { href: "/produtos/personalizacao", icon: Palette, label: "Personalização Total", desc: "Cores e logos infinitos", color: "text-orange-600 bg-orange-50" },
                      { href: "/produtos/whatsapp", icon: MessageSquare, label: "Disparos WhatsApp", desc: "Mensagens em massa", color: "text-emerald-600 bg-emerald-50" },
                      { href: "/produtos/email-marketing", icon: Send, label: "E-mail Marketing", desc: "Editor visual + métricas", color: "text-rose-600 bg-rose-50" },
                      { href: "/produtos/automacoes", icon: Zap, label: "Automações", desc: "Fluxos automáticos de leads", color: "text-violet-600 bg-violet-50" },
                    ].map(({ href, icon: Icon, label, desc, color }) => (
                      <Link key={href} href={href} onClick={() => setIsMobileMenuOpen(false)}
                        className="flex items-center gap-3 px-2.5 py-2.5 rounded-xl active:bg-white transition-colors">
                        <div className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${color}`}>
                          <Icon className="h-3.5 w-3.5" />
                        </div>
                        <div className="min-w-0">
                          <div className="font-medium text-slate-800 text-sm leading-tight">{label}</div>
                          <div className="text-xs text-slate-400 leading-tight mt-0.5">{desc}</div>
                        </div>
                      </Link>
                    ))}
                  </div>
                )}
              </div>

              {/* Recursos dropdown */}
              <div className="rounded-2xl bg-white border border-slate-100 shadow-sm overflow-hidden">
                <button onClick={() => toggleDropdown("recursos")}
                  className="flex items-center gap-3 w-full px-3.5 py-3 active:bg-purple-50 transition-colors">
                  <div className="w-8 h-8 rounded-xl bg-green-50 flex items-center justify-center shrink-0">
                    <Zap className="h-4 w-4 text-green-600" />
                  </div>
                  <span className="font-semibold text-slate-800 text-[15px]">Recursos</span>
                  <ChevronDown className={`h-4 w-4 text-slate-400 ml-auto transition-transform duration-200 ${openDropdown === "recursos" ? "rotate-180 text-purple-500" : ""}`} />
                </button>
                {openDropdown === "recursos" && (
                  <div className="border-t border-slate-100 bg-slate-50/60 px-3 py-2 space-y-0.5">
                    {[
                      { href: "/recursos/geracao", icon: Zap, label: "Geração de QR Codes", desc: "Guias e melhores práticas", color: "text-yellow-600 bg-yellow-50" },
                      { href: "/recursos/rastreamento", icon: BarChart3, label: "Rastreamento", desc: "Analytics e métricas", color: "text-blue-600 bg-blue-50" },
                      { href: "/recursos/campanhas", icon: Target, label: "Campanhas", desc: "Estratégias de marketing", color: "text-red-600 bg-red-50" },
                      { href: "/recursos/integracoes", icon: Code, label: "Integrações", desc: "APIs e conectores", color: "text-slate-600 bg-slate-100" },
                    ].map(({ href, icon: Icon, label, desc, color }) => (
                      <Link key={href} href={href} onClick={() => setIsMobileMenuOpen(false)}
                        className="flex items-center gap-3 px-2.5 py-2.5 rounded-xl active:bg-white transition-colors">
                        <div className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${color}`}>
                          <Icon className="h-3.5 w-3.5" />
                        </div>
                        <div className="min-w-0">
                          <div className="font-medium text-slate-800 text-sm leading-tight">{label}</div>
                          <div className="text-xs text-slate-400 leading-tight mt-0.5">{desc}</div>
                        </div>
                      </Link>
                    ))}
                  </div>
                )}
              </div>

              <Link href="/precos" onClick={() => setIsMobileMenuOpen(false)}
                className="flex items-center gap-3 px-3.5 py-3 rounded-2xl bg-white border border-slate-100 shadow-sm active:bg-purple-50 transition-colors">
                <div className="w-8 h-8 rounded-xl bg-emerald-50 flex items-center justify-center shrink-0">
                  <CreditCard className="h-4 w-4 text-emerald-600" />
                </div>
                <span className="font-semibold text-slate-800 text-[15px]">Preços</span>
                <ChevronDown className="h-4 w-4 text-slate-300 ml-auto -rotate-90" />
              </Link>

              <Link href="/suporte" onClick={() => setIsMobileMenuOpen(false)}
                className="flex items-center gap-3 px-3.5 py-3 rounded-2xl bg-white border border-slate-100 shadow-sm active:bg-purple-50 transition-colors">
                <div className="w-8 h-8 rounded-xl bg-sky-50 flex items-center justify-center shrink-0">
                  <MessageCircleIcon className="h-4 w-4 text-sky-600" />
                </div>
                <span className="font-semibold text-slate-800 text-[15px]">Suporte</span>
                <ChevronDown className="h-4 w-4 text-slate-300 ml-auto -rotate-90" />
              </Link>
            </div>

            {/* Promo card */}
            <div className="px-4 pt-2 pb-4">
              <div className="rounded-2xl bg-gradient-to-br from-purple-600 to-purple-800 p-4 relative overflow-hidden">
                <div className="absolute top-0 right-0 w-24 h-24 bg-white/10 rounded-full -translate-y-8 translate-x-8" />
                <div className="absolute bottom-0 left-0 w-16 h-16 bg-white/5 rounded-full translate-y-6 -translate-x-4" />
                <p className="text-white/80 text-xs font-medium uppercase tracking-wide mb-1">Oferta especial</p>
                <p className="text-white font-bold text-lg leading-tight mb-0.5">7 dias grátis</p>
                <p className="text-white/70 text-xs mb-3">Sem cartão de crédito necessário</p>
                <Link href="/cadastro" onClick={() => setIsMobileMenuOpen(false)}
                  className="inline-flex items-center gap-1.5 bg-white text-purple-700 font-semibold text-sm px-4 py-2 rounded-xl active:bg-purple-50 transition-colors">
                  Começar agora <ChevronDown className="h-3.5 w-3.5 -rotate-90" />
                </Link>
              </div>
            </div>
          </div>

          {/* Bottom CTAs */}
          <div
            className="shrink-0 bg-white border-t border-slate-100 px-4 pt-3 space-y-2"
            style={{ paddingBottom: "max(16px, env(safe-area-inset-bottom))" }}
          >
            <div className="flex gap-2">
              <Link href="/login" onClick={() => setIsMobileMenuOpen(false)}
                className="flex items-center justify-center flex-1 font-semibold text-[15px] text-slate-700 py-3.5 rounded-2xl border-2 border-slate-200 bg-white active:bg-slate-50 transition-colors">
                Login
              </Link>
              <Link href="/cadastro" onClick={() => setIsMobileMenuOpen(false)}
                className="flex items-center justify-center flex-1 font-semibold text-[15px] text-purple-600 py-3.5 rounded-2xl border-2 border-purple-200 bg-purple-50 active:bg-purple-100 transition-colors">
                Teste grátis
              </Link>
            </div>
            <button
              className="flex items-center justify-center gap-2 w-full font-semibold text-[15px] text-white py-3.5 rounded-2xl bg-gradient-to-r from-purple-600 to-purple-700 shadow-md shadow-purple-200 active:opacity-90 transition-opacity"
              onClick={() => { setIsContactModalOpen(true); setIsMobileMenuOpen(false) }}
            >
              Fale com especialista
            </button>
          </div>
        </div>
      )}

      <ContactSpecialistModal isOpen={isContactModalOpen} onClose={() => setIsContactModalOpen(false)} />
    </header>
  )
}

export default Navigation
export { Navigation }
