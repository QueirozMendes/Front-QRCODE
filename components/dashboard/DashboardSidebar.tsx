"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { useState, useEffect } from "react"
import {
  LayoutDashboard,
  QrCode,
  BarChart3,
  FolderKanban,
  User,
  LogOut,
  Menu,
  X,
  ChevronRight,
  ChevronDown,
  Crown,
  CreditCard,
  LinkIcon,
  Users,
  Settings,
  TrendingUp,
  FileText,
  List,
  Plug,
  FolderOpen,
  UserPlus,
  Zap,
  MessageCircle,
  Globe,
  Shield,
  Send,
  BookUser,
  Mail,
  MailOpen,
  Bell,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { useAuth } from "@/contexts/AuthContext"
import { ThemeToggle } from "@/components/ThemeToggle"

export default function DashboardSidebar() {
  const pathname = usePathname()
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
  const { user, logout } = useAuth()

  const menuItems = [
    { icon: LayoutDashboard, label: "Dashboard", href: "/dashboard" },
    { icon: QrCode, label: "Criar QR Code", href: "/dashboard/criar" },
    { icon: FolderKanban, label: "Campanhas", href: "/dashboard/campanhas" },
    { icon: LinkIcon, label: "Links", href: "/dashboard/links" },
    { icon: FolderOpen, label: "Pastas", href: "/dashboard/pastas" },
    {
      icon: BarChart3,
      label: "Analytics",
      href: "/dashboard/analytics",
      subItems: [
        { icon: TrendingUp, label: "Visão Geral", href: "/dashboard/analytics" },
        { icon: Settings, label: "Configurar GA", href: "/dashboard/analytics/google" },
      ],
    },
    {
      icon: Users,
      label: "Leads",
      href: "/dashboard/leads",
      subItems: [
        { icon: List, label: "Visão Geral", href: "/dashboard/leads" },
        { icon: FileText, label: "Formulários", href: "/dashboard/leads/formularios" },
        { icon: Plug, label: "Integrações", href: "/dashboard/leads/integracoes" },
      ],
    },
    { icon: UserPlus, label: "Equipe", href: "/dashboard/equipe" },
    { icon: Zap, label: "Automações", href: "/dashboard/automacoes" },
    {
      icon: MessageCircle,
      label: "WhatsApp",
      href: "/dashboard/whatsapp",
      badge: "beta",
      subItems: [
        { icon: Settings, label: "Configurações", href: "/dashboard/whatsapp" },
        { icon: BookUser, label: "Contatos", href: "/dashboard/contatos" },
        { icon: Send, label: "Disparos", href: "/dashboard/disparos" },
      ],
    },
    {
      icon: Mail,
      label: "E-mail Marketing",
      href: "/dashboard/email-marketing",
      badge: "novo",
      subItems: [
        { icon: MailOpen, label: "Campanhas", href: "/dashboard/email-marketing" },
        { icon: Send, label: "Nova Campanha", href: "/dashboard/email-marketing/nova" },
      ],
    },
    { icon: Globe, label: "Domínios", href: "/dashboard/dominios" },
    { icon: Bell, label: "Notificações", href: "/dashboard/notificacoes" },
    { icon: User, label: "Perfil", href: "/dashboard/perfil" },
    { icon: CreditCard, label: "Assinaturas", href: "/dashboard/assinaturas" },
    { icon: Shield, label: "Painel CEO", href: "/dashboard/admin", masterOnly: true },
  ]

  const isAnalyticsSection = pathname.startsWith("/dashboard/analytics")
  const isLeadsSection = pathname.startsWith("/dashboard/leads")
  const isWhatsAppSection =
    pathname.startsWith("/dashboard/whatsapp") ||
    pathname.startsWith("/dashboard/contatos") ||
    pathname.startsWith("/dashboard/disparos")
  const isEmailMarketingSection = pathname.startsWith("/dashboard/email-marketing")

  const [analyticsOpen, setAnalyticsOpen] = useState(isAnalyticsSection)
  const [leadsOpen, setLeadsOpen] = useState(isLeadsSection)
  const [whatsappOpen, setWhatsappOpen] = useState(isWhatsAppSection)
  const [emailMarketingOpen, setEmailMarketingOpen] = useState(isEmailMarketingSection)

  useEffect(() => {
    if (isAnalyticsSection) setAnalyticsOpen(true)
  }, [isAnalyticsSection])

  useEffect(() => {
    if (isLeadsSection) setLeadsOpen(true)
  }, [isLeadsSection])

  useEffect(() => {
    if (isWhatsAppSection) setWhatsappOpen(true)
  }, [isWhatsAppSection])

  useEffect(() => {
    if (isEmailMarketingSection) setEmailMarketingOpen(true)
  }, [isEmailMarketingSection])

  const getSubMenuState = (href: string) => {
    if (href === "/dashboard/analytics") return { open: analyticsOpen, toggle: () => setAnalyticsOpen(!analyticsOpen) }
    if (href === "/dashboard/leads") return { open: leadsOpen, toggle: () => setLeadsOpen(!leadsOpen) }
    if (href === "/dashboard/whatsapp") return { open: whatsappOpen, toggle: () => setWhatsappOpen(!whatsappOpen) }
    if (href === "/dashboard/email-marketing") return { open: emailMarketingOpen, toggle: () => setEmailMarketingOpen(!emailMarketingOpen) }
    return { open: false, toggle: () => {} }
  }

  const isActive = (href: string) => {
    if (href === "/dashboard") return pathname === href
    if (href === "/dashboard/analytics") return pathname === href
    if (href === "/dashboard/leads") return pathname === href
    return pathname.startsWith(href)
  }

  const getUserInitials = () => {
    if (!user?.name) return "U"
    return user.name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .substring(0, 2)
  }

  return (
    <>
      {/* Mobile Header */}
      <div className="lg:hidden fixed top-0 left-0 right-0 z-50 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-700 px-4 flex items-center justify-between"
        style={{ paddingTop: "calc(12px + env(safe-area-inset-top))", paddingBottom: "12px" }}>
        <div className="flex items-center space-x-3">
          <div className="w-8 h-8 bg-gradient-to-br from-purple-600 to-purple-700 rounded-lg flex items-center justify-center">
            <QrCode className="h-5 w-5 text-white" />
          </div>
          <div className="flex items-center gap-1.5">
            <span className="text-lg font-bold text-slate-900 dark:text-white">QR Flow</span>
            <span className="text-[9px] font-semibold bg-purple-100 dark:bg-purple-900/50 text-purple-700 dark:text-purple-300 border border-purple-200 dark:border-purple-700 rounded-full px-1.5 py-0.5 leading-none tracking-wide">V1.0</span>
          </div>
        </div>
        <div className="flex items-center gap-1">
          <ThemeToggle size="sm" />
          <button onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)} className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg text-slate-600 dark:text-slate-400">
            {isMobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu Overlay */}
      {isMobileMenuOpen && (
        <div className="lg:hidden fixed inset-0 bg-black/50 z-40 mt-14" onClick={() => setIsMobileMenuOpen(false)} />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed top-0 left-0 z-40 h-screen w-64 bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-700 transition-transform duration-300 ${
          isMobileMenuOpen ? "translate-x-0" : "-translate-x-full"
        } lg:translate-x-0`}
      >
        {/* Logo + ThemeToggle - Desktop Only */}
        <div className="hidden lg:flex items-center justify-between px-4 py-4 border-b border-slate-200 dark:border-slate-700">
          <div className="flex items-center gap-2 min-w-0">
            <div className="w-9 h-9 flex-shrink-0 bg-gradient-to-br from-purple-600 to-purple-700 rounded-lg flex items-center justify-center">
              <QrCode className="h-5 w-5 text-white" />
            </div>
            <div className="flex items-center gap-1.5 min-w-0">
              <span className="text-lg font-bold text-slate-900 dark:text-white whitespace-nowrap">QR Flow</span>
              <span className="text-[9px] font-semibold bg-purple-100 dark:bg-purple-900/50 text-purple-700 dark:text-purple-300 border border-purple-200 dark:border-purple-700 rounded-full px-1.5 py-0.5 leading-none tracking-wide whitespace-nowrap flex-shrink-0">V1.0</span>
            </div>
          </div>
          <ThemeToggle size="sm" className="flex-shrink-0 ml-1" />
        </div>

        {/* Navigation */}
        <nav className="p-4 space-y-1 mt-14 lg:mt-0 overflow-y-auto" style={{ maxHeight: "calc(100vh - 220px)" }}>
          {menuItems.filter((item: any) => !item.masterOnly || user?.role === "master").map((item: any) => {
            const Icon = item.icon

            if (item.subItems) {
              const sectionActive =
                pathname.startsWith(item.href) ||
                item.subItems.some((sub: any) => pathname === sub.href || pathname.startsWith(sub.href + "/"))
              const { open, toggle } = getSubMenuState(item.href)
              return (
                <div key={item.href}>
                  <button
                    onClick={toggle}
                    className={`w-full flex items-center justify-between px-4 py-3 rounded-lg transition-all ${
                      sectionActive
                        ? "bg-purple-50 dark:bg-purple-900/30 text-purple-600 dark:text-purple-400 font-medium"
                        : "text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white"
                    }`}
                  >
                    <div className="flex items-center space-x-3">
                      <Icon className="h-5 w-5" />
                      <span>{item.label}</span>
                      {item.badge && (
                        <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-semibold tracking-wide bg-purple-600 text-white leading-none">
                          {item.badge}
                        </span>
                      )}
                    </div>
                    {open ? (
                      <ChevronDown className="h-4 w-4" />
                    ) : (
                      <ChevronRight className="h-4 w-4" />
                    )}
                  </button>
                  {open && (
                    <div className="ml-4 mt-1 space-y-1">
                      {item.subItems.map((sub: any) => {
                        const SubIcon = sub.icon
                        const subActive = isActive(sub.href)
                        return (
                          <Link
                            key={sub.href}
                            href={sub.href}
                            onClick={() => setIsMobileMenuOpen(false)}
                            className={`flex items-center space-x-3 px-4 py-2.5 rounded-lg transition-all text-sm ${
                              subActive
                                ? "bg-purple-50 dark:bg-purple-900/30 text-purple-600 dark:text-purple-400 font-medium"
                                : "text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white"
                            }`}
                          >
                            <SubIcon className="h-4 w-4" />
                            <span>{sub.label}</span>
                          </Link>
                        )
                      })}
                    </div>
                  )}
                </div>
              )
            }

            const active = isActive(item.href)
            const isMasterItem = item.masterOnly
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setIsMobileMenuOpen(false)}
                className={`flex items-center justify-between px-4 py-3 rounded-lg transition-all ${
                  isMasterItem
                    ? active
                      ? "bg-yellow-50 dark:bg-yellow-900/20 text-yellow-700 dark:text-yellow-400 font-medium"
                      : "text-yellow-700 dark:text-yellow-500 hover:bg-yellow-50 dark:hover:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 mt-2"
                    : active
                      ? "bg-purple-50 dark:bg-purple-900/30 text-purple-600 dark:text-purple-400 font-medium"
                      : "text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white"
                }`}
              >
                <div className="flex items-center space-x-3">
                  <Icon className={`h-5 w-5 ${isMasterItem ? "text-yellow-600 dark:text-yellow-500" : ""}`} />
                  <span>{item.label}</span>
                </div>
                {isMasterItem && !active && <Crown className="h-3.5 w-3.5 text-yellow-500" />}
                {active && <ChevronRight className="h-4 w-4" />}
              </Link>
            )
          })}
        </nav>

        {/* User Section */}
        <div className="absolute bottom-0 left-0 right-0 p-4 border-t border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900">
          <Link href="/dashboard/perfil" onClick={() => setIsMobileMenuOpen(false)} className="flex items-center space-x-3 px-4 py-3 rounded-lg bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors cursor-pointer">
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-purple-600 to-purple-700 flex items-center justify-center text-white font-semibold relative">
              {getUserInitials()}
              {user?.role === "master" && (
                <div className="absolute -top-1 -right-1 w-5 h-5 bg-amber-400 rounded-full flex items-center justify-center">
                  <Crown className="h-3 w-3 text-amber-900" />
                </div>
              )}
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center space-x-2">
                <div className="text-sm font-medium text-slate-900 dark:text-white truncate">{user?.name || "Usuário"}</div>
                {user?.role === "master" && (
                  <Badge className="bg-amber-100 dark:bg-amber-900/40 text-amber-800 dark:text-amber-400 border-amber-200 dark:border-amber-700 text-xs px-1.5 py-0">Master</Badge>
                )}
              </div>
              <div className="text-xs text-slate-600 dark:text-slate-400 truncate">{user?.email || "usuario@email.com"}</div>
            </div>
          </Link>
          <Button
            variant="ghost"
            onClick={logout}
            className="w-full mt-2 justify-start text-slate-600 dark:text-slate-400 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20"
          >
            <LogOut className="h-4 w-4 mr-2" />
            Sair
          </Button>
        </div>
      </aside>
    </>
  )
}
