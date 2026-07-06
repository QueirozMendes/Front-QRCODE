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
          ? "bg-white/95 dark:bg-slate-900/95 backdrop-blur-md shadow-lg border-b border-slate-200 dark:border-slate-700"
          : "bg-white/95 dark:bg-slate-900/95 backdrop-blur-sm border-b border-slate-200 dark:border-slate-700"
      }`}
      style={{ paddingTop: "env(safe-area-inset-top)" }}
    >
      <div className="container mx-auto px-6 h-16 flex items-center justify-between">
        <Link href="/" className="flex items-center space-x-3">
          <div className="w-10 h-10 bg-gradient-to-br from-purple-600 to-purple-700 rounded-lg flex items-center justify-center">
            <QrCode className="h-6 w-6 text-white" />
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xl font-bold text-slate-900 dark:text-white">QR Flow</span>
            <span className="text-[10px] font-semibold bg-purple-100 dark:bg-purple-900/50 text-purple-700 dark:text-purple-300 border border-purple-200 dark:border-purple-700 rounded-full px-1.5 py-0.5 leading-none tracking-wide">V1.0</span>
          </div>
        </Link>

        <nav className="hidden lg:flex items-center space-x-8">
          <Link
            href="/"
            className="flex items-center space-x-1 text-slate-700 dark:text-slate-300 hover:text-purple-600 dark:hover:text-purple-400 transition-colors font-medium py-2"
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
              className="flex items-center space-x-1 text-slate-700 dark:text-slate-300 hover:text-purple-600 dark:hover:text-purple-400 transition-colors font-medium py-2"
            >
              <span>Produtos</span>
              <ChevronDown className={`h-4 w-4 transition-transform ${openDropdown === "produtos" ? "rotate-180" : ""}`} />
            </button>
            <div className={`absolute top-full left-0 mt-2 w-72 bg-white dark:bg-slate-800 rounded-lg shadow-lg border border-slate-200 dark:border-slate-700 transition-all duration-200 z-50 ${openDropdown === "produtos" ? "opacity-100 visible" : "opacity-0 invisible"}`}>
              <div className="p-2">
                {[
                  { href: "/produtos/qr-dinamicos", Icon: QrCode, iconClass: "text-purple-600", label: "QR Codes Dinâmicos", desc: "Edite destinos sem reimprimir" },
                  { href: "/produtos/analytics", Icon: BarChart3, iconClass: "text-purple-600", label: "Analytics Avançados", desc: "Métricas em tempo real" },
                  { href: "/produtos/crm", Icon: Users, iconClass: "text-purple-600", label: "CRM Integrado", desc: "Capture leads automaticamente" },
                  { href: "/produtos/personalizacao", Icon: Palette, iconClass: "text-purple-600", label: "Personalização Total", desc: "Cores e logos infinitos" },
                  { href: "/produtos/whatsapp", Icon: MessageSquare, iconClass: "text-green-600", label: "Disparos WhatsApp", desc: "Mensagens em massa" },
                  { href: "/produtos/email-marketing", Icon: Send, iconClass: "text-rose-600", label: "E-mail Marketing", desc: "Editor visual + métricas" },
                  { href: "/produtos/automacoes", Icon: Zap, iconClass: "text-violet-600", label: "Automações", desc: "Fluxos automáticos de leads" },
                ].map(({ href, Icon, iconClass, label, desc }) => (
                  <Link
                    key={href}
                    href={href}
                    onClick={() => setOpenDropdown(null)}
                    className="flex items-center space-x-3 p-3 rounded-lg hover:bg-purple-50 dark:hover:bg-purple-900/20 transition-colors"
                  >
                    <Icon className={`h-5 w-5 ${iconClass}`} />
                    <div>
                      <div className="font-medium text-slate-900 dark:text-slate-100">{label}</div>
                      <div className="text-sm text-slate-600 dark:text-slate-400">{desc}</div>
                    </div>
                  </Link>
                ))}
                <Link
                  href="/produtos"
                  onClick={() => setOpenDropdown(null)}
                  className="flex items-center space-x-3 p-3 rounded-lg hover:bg-purple-50 dark:hover:bg-purple-900/20 transition-colors border-t border-slate-100 dark:border-slate-700 mt-2 pt-3"
                >
                  <ArrowRight className="h-5 w-5 text-purple-600" />
                  <div>
                    <div className="font-medium text-slate-900 dark:text-slate-100">Ver Todos os Produtos</div>
                    <div className="text-sm text-slate-600 dark:text-slate-400">Página completa de produtos</div>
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
              className="flex items-center space-x-1 text-slate-700 dark:text-slate-300 hover:text-purple-600 dark:hover:text-purple-400 transition-colors font-medium py-2"
            >
              <span>Recursos</span>
              <ChevronDown className={`h-4 w-4 transition-transform ${openDropdown === "recursos" ? "rotate-180" : ""}`} />
            </button>
            <div className={`absolute top-full left-0 mt-2 w-64 bg-white dark:bg-slate-800 rounded-lg shadow-lg border border-slate-200 dark:border-slate-700 transition-all duration-200 z-50 ${openDropdown === "recursos" ? "opacity-100 visible" : "opacity-0 invisible"}`}>
              <div className="p-2">
                {[
                  { href: "/recursos/geracao", Icon: Zap, label: "Geração de QR Codes", desc: "Guias e melhores práticas" },
                  { href: "/recursos/rastreamento", Icon: BarChart3, label: "Rastreamento", desc: "Analytics e métricas" },
                  { href: "/recursos/campanhas", Icon: Target, label: "Campanhas", desc: "Estratégias de marketing" },
                  { href: "/recursos/integracoes", Icon: Code, label: "Integrações", desc: "APIs e conectores" },
                ].map(({ href, Icon, label, desc }) => (
                  <Link
                    key={href}
                    href={href}
                    onClick={() => setOpenDropdown(null)}
                    className="flex items-center space-x-3 p-3 rounded-lg hover:bg-purple-50 dark:hover:bg-purple-900/20 transition-colors"
                  >
                    <Icon className="h-5 w-5 text-purple-600" />
                    <div>
                      <div className="font-medium text-slate-900 dark:text-slate-100">{label}</div>
                      <div className="text-sm text-slate-600 dark:text-slate-400">{desc}</div>
                    </div>
                  </Link>
                ))}
                <Link
                  href="/recursos"
                  onClick={() => setOpenDropdown(null)}
                  className="flex items-center space-x-3 p-3 rounded-lg hover:bg-purple-50 dark:hover:bg-purple-900/20 transition-colors border-t border-slate-100 dark:border-slate-700 mt-2 pt-3"
                >
                  <ArrowRight className="h-5 w-5 text-purple-600" />
                  <div>
                    <div className="font-medium text-slate-900 dark:text-slate-100">Todos os Recursos</div>
                    <div className="text-sm text-slate-600 dark:text-slate-400">Centro de recursos completo</div>
                  </div>
                </Link>
              </div>
            </div>
          </div>

          <Link href="/solucoes" className="text-slate-700 dark:text-slate-300 hover:text-purple-600 dark:hover:text-purple-400 transition-colors font-medium py-2">
            Soluções
          </Link>
          <Link href="/precos" className="text-slate-700 dark:text-slate-300 hover:text-purple-600 dark:hover:text-purple-400 transition-colors font-medium py-2">
            Preços
          </Link>
          <Link href="/suporte" className="text-slate-700 dark:text-slate-300 hover:text-purple-600 dark:hover:text-purple-400 transition-colors font-medium py-2">
            Suporte
          </Link>
          <Link href="/demonstracao" className="text-slate-700 dark:text-slate-300 hover:text-purple-600 dark:hover:text-purple-400 transition-colors font-medium py-2">
            Demonstração
          </Link>
        </nav>

        <div className="hidden lg:flex items-center space-x-2">
          <Link
            href="/login"
            className="flex items-center space-x-1 text-slate-700 dark:text-slate-300 hover:text-purple-600 dark:hover:text-purple-400 transition-colors font-medium py-2 px-3 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800"
          >
            <span>Login</span>
          </Link>
          <Link href="/cadastro">
            <Button
              variant="outline"
              size="sm"
              className="border-purple-200 dark:border-purple-700 text-purple-600 dark:text-purple-400 hover:bg-purple-50 dark:hover:bg-purple-900/30 hover:border-purple-300 dark:hover:border-purple-600 font-medium bg-transparent"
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

        <div className="flex items-center gap-2 lg:hidden">
          <button
            onClick={toggleMobileMenu}
            className="p-2 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition-colors"
            aria-label="Menu"
          >
            {isMobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>
      </div>

      {isMobileMenuOpen && (
        <div
          data-mobile-menu
          className="fixed inset-0 z-[999] lg:hidden flex flex-col bg-slate-50 dark:bg-slate-900"
          style={{ height: "100dvh" }}
        >
          {/* Header */}
          <div
            className="shrink-0 flex items-center justify-between px-5 bg-white dark:bg-slate-900 border-b border-slate-100 dark:border-slate-800"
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
                <span className="text-base font-bold text-slate-900 dark:text-white tracking-tight">QR Flow</span>
                <span className="text-[9px] font-semibold bg-purple-100 dark:bg-purple-900/50 text-purple-700 dark:text-purple-300 border border-purple-200 dark:border-purple-700 rounded-full px-1.5 py-0.5 leading-none tracking-wide">V1.0</span>
              </div>
            </Link>
            <button
              onClick={() => setIsMobileMenuOpen(false)}
              className="w-8 h-8 flex items-center justify-center rounded-full bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 active:bg-slate-200 dark:active:bg-slate-700 transition-colors"
              aria-label="Fechar menu"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Scrollable content */}
          <div className="flex-1 overflow-y-auto">
            <div className="px-4 pt-5 pb-3 space-y-2.5">
              <Link href="/" onClick={() => setIsMobileMenuOpen(false)}
                className="flex items-center gap-3 px-3.5 py-3 rounded-2xl bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 shadow-sm active:bg-purple-50 dark:active:bg-purple-900/20 transition-colors">
                <div className="w-8 h-8 rounded-xl bg-purple-50 dark:bg-purple-900/30 flex items-center justify-center shrink-0">
                  <Home className="h-4 w-4 text-purple-600 dark:text-purple-400" />
                </div>
                <span className="font-semibold text-slate-800 dark:text-slate-100 text-[15px]">Home</span>
                <ChevronDown className="h-4 w-4 text-slate-300 dark:text-slate-600 ml-auto -rotate-90" />
              </Link>

              {/* Produtos dropdown */}
              <div className="rounded-2xl bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 shadow-sm overflow-hidden">
                <button onClick={() => toggleDropdown("produtos")}
                  className="flex items-center gap-3 w-full px-3.5 py-3 active:bg-purple-50 dark:active:bg-purple-900/20 transition-colors">
                  <div className="w-8 h-8 rounded-xl bg-blue-50 dark:bg-blue-900/30 flex items-center justify-center shrink-0">
                    <QrCode className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                  </div>
                  <span className="font-semibold text-slate-800 dark:text-slate-100 text-[15px]">Produtos</span>
                  <ChevronDown className={`h-4 w-4 text-slate-400 dark:text-slate-500 ml-auto transition-transform duration-200 ${openDropdown === "produtos" ? "rotate-180 text-purple-500" : ""}`} />
                </button>
                {openDropdown === "produtos" && (
                  <div className="border-t border-slate-100 dark:border-slate-700 bg-slate-50/60 dark:bg-slate-900/40 px-3 py-2 space-y-0.5">
                    {[
                      { href: "/produtos/qr-dinamicos", icon: QrCode, label: "QR Codes Dinâmicos", desc: "Edite destinos sem reimprimir", color: "text-purple-600 bg-purple-50 dark:text-purple-400 dark:bg-purple-900/30" },
                      { href: "/produtos/analytics", icon: BarChart3, label: "Analytics Avançados", desc: "Métricas em tempo real", color: "text-blue-600 bg-blue-50 dark:text-blue-400 dark:bg-blue-900/30" },
                      { href: "/produtos/crm", icon: Users, label: "CRM Integrado", desc: "Capture leads automaticamente", color: "text-green-600 bg-green-50 dark:text-green-400 dark:bg-green-900/30" },
                      { href: "/produtos/personalizacao", icon: Palette, label: "Personalização Total", desc: "Cores e logos infinitos", color: "text-orange-600 bg-orange-50 dark:text-orange-400 dark:bg-orange-900/30" },
                      { href: "/produtos/whatsapp", icon: MessageSquare, label: "Disparos WhatsApp", desc: "Mensagens em massa", color: "text-emerald-600 bg-emerald-50 dark:text-emerald-400 dark:bg-emerald-900/30" },
                      { href: "/produtos/email-marketing", icon: Send, label: "E-mail Marketing", desc: "Editor visual + métricas", color: "text-rose-600 bg-rose-50 dark:text-rose-400 dark:bg-rose-900/30" },
                      { href: "/produtos/automacoes", icon: Zap, label: "Automações", desc: "Fluxos automáticos de leads", color: "text-violet-600 bg-violet-50 dark:text-violet-400 dark:bg-violet-900/30" },
                    ].map(({ href, icon: Icon, label, desc, color }) => (
                      <Link key={href} href={href} onClick={() => setIsMobileMenuOpen(false)}
                        className="flex items-center gap-3 px-2.5 py-2.5 rounded-xl active:bg-white dark:active:bg-slate-700 transition-colors">
                        <div className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${color}`}>
                          <Icon className="h-3.5 w-3.5" />
                        </div>
                        <div className="min-w-0">
                          <div className="font-medium text-slate-800 dark:text-slate-100 text-sm leading-tight">{label}</div>
                          <div className="text-xs text-slate-400 dark:text-slate-500 leading-tight mt-0.5">{desc}</div>
                        </div>
                      </Link>
                    ))}
                  </div>
                )}
              </div>

              {/* Recursos dropdown */}
              <div className="rounded-2xl bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 shadow-sm overflow-hidden">
                <button onClick={() => toggleDropdown("recursos")}
                  className="flex items-center gap-3 w-full px-3.5 py-3 active:bg-purple-50 dark:active:bg-purple-900/20 transition-colors">
                  <div className="w-8 h-8 rounded-xl bg-green-50 dark:bg-green-900/30 flex items-center justify-center shrink-0">
                    <Zap className="h-4 w-4 text-green-600 dark:text-green-400" />
                  </div>
                  <span className="font-semibold text-slate-800 dark:text-slate-100 text-[15px]">Recursos</span>
                  <ChevronDown className={`h-4 w-4 text-slate-400 dark:text-slate-500 ml-auto transition-transform duration-200 ${openDropdown === "recursos" ? "rotate-180 text-purple-500" : ""}`} />
                </button>
                {openDropdown === "recursos" && (
                  <div className="border-t border-slate-100 dark:border-slate-700 bg-slate-50/60 dark:bg-slate-900/40 px-3 py-2 space-y-0.5">
                    {[
                      { href: "/recursos/geracao", icon: Zap, label: "Geração de QR Codes", desc: "Guias e melhores práticas", color: "text-yellow-600 bg-yellow-50 dark:text-yellow-400 dark:bg-yellow-900/30" },
                      { href: "/recursos/rastreamento", icon: BarChart3, label: "Rastreamento", desc: "Analytics e métricas", color: "text-blue-600 bg-blue-50 dark:text-blue-400 dark:bg-blue-900/30" },
                      { href: "/recursos/campanhas", icon: Target, label: "Campanhas", desc: "Estratégias de marketing", color: "text-red-600 bg-red-50 dark:text-red-400 dark:bg-red-900/30" },
                      { href: "/recursos/integracoes", icon: Code, label: "Integrações", desc: "APIs e conectores", color: "text-slate-600 bg-slate-100 dark:text-slate-400 dark:bg-slate-700" },
                    ].map(({ href, icon: Icon, label, desc, color }) => (
                      <Link key={href} href={href} onClick={() => setIsMobileMenuOpen(false)}
                        className="flex items-center gap-3 px-2.5 py-2.5 rounded-xl active:bg-white dark:active:bg-slate-700 transition-colors">
                        <div className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${color}`}>
                          <Icon className="h-3.5 w-3.5" />
                        </div>
                        <div className="min-w-0">
                          <div className="font-medium text-slate-800 dark:text-slate-100 text-sm leading-tight">{label}</div>
                          <div className="text-xs text-slate-400 dark:text-slate-500 leading-tight mt-0.5">{desc}</div>
                        </div>
                      </Link>
                    ))}
                  </div>
                )}
              </div>

              <Link href="/solucoes" onClick={() => setIsMobileMenuOpen(false)}
                className="flex items-center gap-3 px-3.5 py-3 rounded-2xl bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 shadow-sm active:bg-purple-50 dark:active:bg-purple-900/20 transition-colors">
                <div className="w-8 h-8 rounded-xl bg-purple-50 dark:bg-purple-900/30 flex items-center justify-center shrink-0">
                  <QrCode className="h-4 w-4 text-purple-600 dark:text-purple-400" />
                </div>
                <span className="font-semibold text-slate-800 dark:text-slate-100 text-[15px]">Soluções</span>
                <ChevronDown className="h-4 w-4 text-slate-300 dark:text-slate-600 ml-auto -rotate-90" />
              </Link>

              <Link href="/precos" onClick={() => setIsMobileMenuOpen(false)}
                className="flex items-center gap-3 px-3.5 py-3 rounded-2xl bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 shadow-sm active:bg-purple-50 dark:active:bg-purple-900/20 transition-colors">
                <div className="w-8 h-8 rounded-xl bg-emerald-50 dark:bg-emerald-900/30 flex items-center justify-center shrink-0">
                  <CreditCard className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                </div>
                <span className="font-semibold text-slate-800 dark:text-slate-100 text-[15px]">Preços</span>
                <ChevronDown className="h-4 w-4 text-slate-300 dark:text-slate-600 ml-auto -rotate-90" />
              </Link>

              <Link href="/suporte" onClick={() => setIsMobileMenuOpen(false)}
                className="flex items-center gap-3 px-3.5 py-3 rounded-2xl bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 shadow-sm active:bg-purple-50 dark:active:bg-purple-900/20 transition-colors">
                <div className="w-8 h-8 rounded-xl bg-sky-50 dark:bg-sky-900/30 flex items-center justify-center shrink-0">
                  <MessageCircleIcon className="h-4 w-4 text-sky-600 dark:text-sky-400" />
                </div>
                <span className="font-semibold text-slate-800 dark:text-slate-100 text-[15px]">Suporte</span>
                <ChevronDown className="h-4 w-4 text-slate-300 dark:text-slate-600 ml-auto -rotate-90" />
              </Link>

              <Link href="/demonstracao" onClick={() => setIsMobileMenuOpen(false)}
                className="flex items-center gap-3 px-3.5 py-3 rounded-2xl bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 shadow-sm active:bg-purple-50 dark:active:bg-purple-900/20 transition-colors">
                <div className="w-8 h-8 rounded-xl bg-violet-50 dark:bg-violet-900/30 flex items-center justify-center shrink-0">
                  <Send className="h-4 w-4 text-violet-600 dark:text-violet-400" />
                </div>
                <span className="font-semibold text-slate-800 dark:text-slate-100 text-[15px]">Demonstração</span>
                <ChevronDown className="h-4 w-4 text-slate-300 dark:text-slate-600 ml-auto -rotate-90" />
              </Link>
            </div>

            {/* Promo card */}
            <div className="px-4 pt-2 pb-4">
              <div className="rounded-2xl bg-gradient-to-br from-purple-600 to-purple-800 p-4 relative overflow-hidden">
                <div className="absolute top-0 right-0 w-24 h-24 bg-white/10 rounded-full -translate-y-8 translate-x-8" />
                <div className="absolute bottom-0 left-0 w-16 h-16 bg-white/5 rounded-full translate-y-6 -translate-x-6" />
                <p className="text-white font-bold text-sm relative z-10">🚀 Comece grátis por 7 dias</p>
                <p className="text-purple-200 text-xs mt-0.5 relative z-10">Sem cartão de crédito necessário</p>
                <Link href="/cadastro" onClick={() => setIsMobileMenuOpen(false)}>
                  <button className="mt-3 w-full bg-white text-purple-700 font-bold text-sm py-2.5 rounded-xl relative z-10 active:bg-purple-50 transition-colors">
                    Criar conta grátis
                  </button>
                </Link>
              </div>
            </div>

            {/* Login link */}
            <div className="px-4 pb-8">
              <p className="text-center text-sm text-slate-500 dark:text-slate-400">
                Já tem conta?{" "}
                <Link href="/login" onClick={() => setIsMobileMenuOpen(false)} className="text-purple-600 dark:text-purple-400 font-semibold">
                  Fazer login
                </Link>
              </p>
            </div>
          </div>
        </div>
      )}

      <ContactSpecialistModal isOpen={isContactModalOpen} onClose={() => setIsContactModalOpen(false)} />
    </header>
  )
}

export default Navigation
