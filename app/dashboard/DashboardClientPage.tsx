"use client"

import { useState, useEffect } from "react"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import {
  QrCode,
  TrendingUp,
  Users,
  Eye,
  Plus,
  ArrowRight,
  BarChart3,
  MessageSquare,
  Folder,
  UserCheck,
  Zap,
  Link2,
  Crown,
  Clock,
  CheckCircle2,
  AlertCircle,
  Smartphone,
  Globe,
  Mail,
} from "lucide-react"
import Link from "next/link"
import LoadingScreen from "@/components/LoadingScreen"
import DashboardHeader from "@/components/dashboard/DashboardHeader"
import CampaignDetailModal from "@/components/CampaignDetailModal"
import { useAuth } from "@/contexts/AuthContext"

export default function DashboardClientPage() {
  const [isLoading, setIsLoading] = useState(true)
  const { user, accessToken, isLoading: authLoading } = useAuth()
  const [selectedCampaign, setSelectedCampaign] = useState<{ id: string; name: string } | null>(null)
  const [stats, setStats] = useState({ qrcodes: 0, scans: 0, leads: 0, campaigns: 0 })
  const [recentCampaigns, setRecentCampaigns] = useState<any[]>([])
  const [scansByDay, setScansByDay] = useState<{ day: string; label: string; count: number }[]>([])
  const [topQrcodes, setTopQrcodes] = useState<any[]>([])
  const [recentLeads, setRecentLeads] = useState<any[]>([])
  const [profile, setProfile] = useState<any>({})
  const [attribution, setAttribution] = useState<{ leads: { total: number; attributed: number }; qrcodes: Array<{ id: string; name: string; scans: number; attributed_leads: number }> } | null>(null)

  useEffect(() => {
    if (authLoading) return

    const loadDashboard = async () => {
      const token = accessToken

      if (!token) { setIsLoading(false); return }

      try {
        const response = await fetch("/api/dashboard/stats", {
          headers: { Authorization: `Bearer ${token}` },
        })
        if (!response.ok) { setIsLoading(false); return }

        const data = await response.json()
        setStats(data.stats)
        setRecentCampaigns(data.recentCampaigns || [])
        setScansByDay(data.scansByDay || [])
        setTopQrcodes(data.topQrcodes || [])
        setRecentLeads(data.recentLeads || [])
        setProfile(data.profile || {})
        const conversionResponse = await fetch("/api/dashboard/conversions", {
          headers: { Authorization: `Bearer ${token}` },
          cache: "no-store",
        })
        if (conversionResponse.ok) {
          setAttribution(await conversionResponse.json())
        }
      } catch (err) {
        console.error("Error loading dashboard:", err)
      }

      setIsLoading(false)
    }

    loadDashboard()
  }, [authLoading, accessToken])

  if (isLoading) return <LoadingScreen text="Carregando Dashboard..." variant="purple" />

  const statCards = [
    { label: "QR Codes Ativos", value: stats.qrcodes.toString(), icon: QrCode, color: "bg-purple-100 text-purple-600", trend: null },
    { label: "Total de Scans", value: stats.scans.toLocaleString("pt-BR"), icon: Eye, color: "bg-blue-100 text-blue-600", trend: null },
    { label: "Leads Capturados", value: stats.leads.toString(), icon: Users, color: "bg-green-100 text-green-600", trend: null },
    { label: "Campanhas", value: stats.campaigns.toString(), icon: TrendingUp, color: "bg-amber-100 text-amber-600", trend: null },
  ]

  const quickActions = [
    { label: "Criar QR Code", icon: Plus, href: "/dashboard/criar", color: "bg-purple-600 hover:bg-purple-700 text-white" },
    { label: "Analytics", icon: BarChart3, href: "/dashboard/analytics", color: "bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200" },
    { label: "Disparos WA", icon: MessageSquare, href: "/dashboard/disparos", color: "bg-green-50 hover:bg-green-100 text-green-700 border border-green-200" },
    { label: "Leads", icon: UserCheck, href: "/dashboard/leads", color: "bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200" },
    { label: "Pastas", icon: Folder, href: "/dashboard/pastas", color: "bg-amber-50 hover:bg-amber-100 text-amber-700 border border-amber-200" },
    { label: "Automações", icon: Zap, href: "/dashboard/automacoes", color: "bg-violet-50 hover:bg-violet-100 text-violet-700 border border-violet-200" },
  ]

  const last7Scans = scansByDay.reduce((sum, day) => sum + day.count, 0)
  const dailyAverage = scansByDay.length ? last7Scans / scansByDay.length : 0
  const busiestDay = last7Scans > 0
    ? scansByDay.reduce((best, day) => day.count > best.count ? day : best, scansByDay[0])
    : null

  const maxScans = Math.max(...scansByDay.map((d) => d.count), 1)

  const planLabel = (sub: string) => {
    if (sub === "master_hub" || sub === "master") return { name: "Master Hub", color: "bg-yellow-100 text-yellow-800 border-yellow-300" }
    if (sub === "avancado" || sub === "advanced") return { name: "Avançado", color: "bg-purple-100 text-purple-800 border-purple-300" }
    if (sub === "start") return { name: "Start", color: "bg-blue-100 text-blue-800 border-blue-300" }
    return { name: "Trial", color: "bg-slate-100 text-slate-700 border-slate-300" }
  }

  const planInfo = planLabel(profile.subscription || "trial")

  const trialEndDate = profile.trial_ends_at ? new Date(profile.trial_ends_at) : null
  const trialDaysLeft = trialEndDate
    ? Math.max(0, Math.ceil((trialEndDate.getTime() - Date.now()) / 86400000))
    : null

  const subEndDate = profile.subscription_ends_at ? new Date(profile.subscription_ends_at) : null
  const subDaysLeft = subEndDate
    ? Math.max(0, Math.ceil((subEndDate.getTime() - Date.now()) / 86400000))
    : null

  const qrTypeLabel = (type: string) => {
    const map: Record<string, string> = {
      url: "URL", vcard: "vCard", wifi: "WiFi", whatsapp: "WhatsApp",
      email: "E-mail", sms: "SMS", pix: "Pix", location: "Localização",
    }
    return map[type] || type || "URL"
  }

  const leadSourceLabel = (source: string) => source || "Direto"
  const leadStatusColor = (status: string) => {
    if (status === "qualified") return "bg-green-100 text-green-700"
    if (status === "converted") return "bg-blue-100 text-blue-700"
    if (status === "new") return "bg-purple-100 text-purple-700"
    return "bg-slate-100 text-slate-600"
  }
  const leadStatusLabel = (status: string) => {
    const map: Record<string, string> = { new: "Novo", qualified: "Qualificado", converted: "Convertido", lost: "Perdido" }
    return map[status] || status || "Novo"
  }

  return (
    <div>
      <DashboardHeader />

      <div className="p-4 sm:p-6 lg:p-8 space-y-6">

        {/* ── STAT CARDS ── */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {statCards.map((stat, i) => {
            const Icon = stat.icon
            return (
              <Card key={i} className="p-4 sm:p-6 hover:shadow-md transition-shadow">
                <div className={`w-10 h-10 rounded-lg ${stat.color} flex items-center justify-center mb-3`}>
                  <Icon className="h-5 w-5" />
                </div>
                <p className="text-2xl sm:text-3xl font-bold text-slate-900">{stat.value}</p>
                <p className="text-sm text-slate-500 mt-0.5">{stat.label}</p>
              </Card>
            )
          })}
        </div>

        {/* ── AÇÕES RÁPIDAS ── */}
        <div>
          <h2 className="text-sm font-semibold text-slate-500 uppercase tracking-wider mb-3">Ações Rápidas</h2>
          <div className="grid grid-cols-3 sm:grid-cols-6 gap-3">
            {quickActions.map((action, i) => {
              const Icon = action.icon
              return (
                <Link key={i} href={action.href}>
                  <button className={`w-full flex flex-col items-center gap-2 p-3 rounded-xl font-medium text-xs transition-all ${action.color}`}>
                    <Icon className="h-5 w-5" />
                    <span className="text-center leading-tight">{action.label}</span>
                  </button>
                </Link>
              )
            })}
          </div>
        </div>

        {/* Insights descritivos baseados somente nas leituras dos últimos 7 dias. */}
        <Card className="p-5">
          <div className="flex items-start justify-between gap-3 flex-wrap">
            <div>
              <h2 className="text-base font-bold text-slate-900">Resumo dos últimos 7 dias</h2>
              <p className="text-xs text-slate-500 mt-1">Dados de escaneamentos. Não representam vendas ou leads atribuídos.</p>
            </div>
            <Link href="/dashboard/analytics" className="text-xs text-purple-600 hover:underline">
              Ver análise completa
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mt-4">
            <div className="rounded-lg bg-purple-50 p-4">
              <p className="text-xs text-slate-600">Scans no período</p>
              <p className="text-2xl font-bold text-slate-900">{last7Scans.toLocaleString("pt-BR")}</p>
            </div>
            <div className="rounded-lg bg-blue-50 dark:bg-blue-950/50 p-4">
              <p className="text-xs text-slate-600">Média diária</p>
              <p className="text-2xl font-bold text-slate-900">{dailyAverage.toLocaleString("pt-BR", { maximumFractionDigits: 1 })}</p>
            </div>
            <div className="rounded-lg bg-amber-50 dark:bg-amber-950/40 p-4">
              <p className="text-xs text-slate-600">Dia com mais scans</p>
              <p className="text-lg font-bold text-slate-900">{busiestDay ? busiestDay.label : "Sem leituras"}</p>
              {busiestDay && <p className="text-xs text-slate-600">{busiestDay.count.toLocaleString("pt-BR")} scans</p>}
            </div>
          </div>
        </Card>

        <Card className="p-5">
          <h2 className="text-base font-bold text-slate-900">Origem dos leads por QR Code</h2>
          <p className="text-xs text-slate-500 mt-1">
            Apenas leads vinculados explicitamente a um QR Code. Não é uma taxa de conversão por visitante.
          </p>
          {attribution ? (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mt-4">
                <div className="rounded-lg bg-purple-50 dark:bg-purple-950/40 p-3">
                  <p className="text-xs text-slate-600">Leads totais</p>
                  <p className="text-xl font-bold">{attribution.leads.total}</p>
                </div>
                <div className="rounded-lg bg-green-50 dark:bg-green-950/40 p-3">
                  <p className="text-xs text-slate-600">Atribuídos a QR Codes</p>
                  <p className="text-xl font-bold">{attribution.leads.attributed}</p>
                </div>
                <div className="rounded-lg bg-slate-50 dark:bg-slate-900 p-3">
                  <p className="text-xs text-slate-600">Sem QR Code identificado</p>
                  <p className="text-xl font-bold">{Math.max(0, attribution.leads.total - attribution.leads.attributed)}</p>
                </div>
              </div>
              <div className="mt-4 space-y-2">
                {attribution.qrcodes.filter((q) => q.attributed_leads > 0).slice(0, 5).map((q) => (
                  <div key={q.id} className="flex items-center justify-between gap-3 text-sm">
                    <span className="truncate text-slate-700">{q.name || "QR Code sem nome"}</span>
                    <span className="font-semibold shrink-0">{q.attributed_leads} leads</span>
                  </div>
                ))}
                {!attribution.qrcodes.some((q) => q.attributed_leads > 0) && (
                  <p className="text-sm text-slate-500">Nenhum lead atribuído diretamente a QR Codes.</p>
                )}
              </div>
            </>
          ) : (
            <p className="text-sm text-slate-500 mt-3">Dados de atribuição indisponíveis.</p>
          )}
        </Card>

        {/* ── SCANS 7 DIAS + TOP QR CODES ── */}
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">

          {/* Scans dos Últimos 7 Dias */}
          <Card className="lg:col-span-3 p-5">
            <div className="flex items-center justify-between mb-5">
              <div>
                <h2 className="text-base font-bold text-slate-900">Scans dos Últimos 7 Dias</h2>
                <p className="text-xs text-slate-500 mt-0.5">Escaneamentos registrados por dia</p>
              </div>
              <Link href="/dashboard/analytics">
                <Button variant="ghost" size="sm" className="text-purple-600 text-xs h-7">
                  Ver Analytics <ArrowRight className="ml-1 h-3 w-3" />
                </Button>
              </Link>
            </div>
            {scansByDay.every((d) => d.count === 0) ? (
              <div className="flex flex-col items-center justify-center py-10 text-center">
                <BarChart3 className="h-10 w-10 text-slate-200 mb-3" />
                <p className="text-sm text-slate-500">Nenhum scan nos últimos 7 dias</p>
                <p className="text-xs text-slate-400 mt-1">Compartilhe seus QR Codes para começar a ver dados aqui</p>
              </div>
            ) : (
              <div className="flex items-end gap-2 h-36">
                {scansByDay.map((d, i) => {
                  const pct = Math.round((d.count / maxScans) * 100)
                  const isToday = i === scansByDay.length - 1
                  return (
                    <div key={d.day} className="flex-1 flex flex-col items-center gap-1.5 group">
                      <span className="text-[10px] text-slate-500 opacity-0 group-hover:opacity-100 transition-opacity font-medium">
                        {d.count}
                      </span>
                      <div className="w-full flex items-end" style={{ height: "100px" }}>
                        <div
                          className={`w-full rounded-t-md transition-all ${isToday ? "bg-purple-500" : "bg-purple-200 group-hover:bg-purple-400"}`}
                          style={{ height: `${Math.max(pct, 4)}%` }}
                        />
                      </div>
                      <span className={`text-[10px] font-medium ${isToday ? "text-purple-600" : "text-slate-400"} text-center`}>
                        {d.label}
                      </span>
                    </div>
                  )
                })}
              </div>
            )}
          </Card>

          {/* Top QR Codes */}
          <Card className="lg:col-span-2 p-5">
            <div className="flex items-center justify-between mb-5">
              <div>
                <h2 className="text-base font-bold text-slate-900">Top QR Codes</h2>
                <p className="text-xs text-slate-500 mt-0.5">Por número de scans</p>
              </div>
              <Link href="/dashboard/campanhas">
                <Button variant="ghost" size="sm" className="text-purple-600 text-xs h-7">
                  Ver todos <ArrowRight className="ml-1 h-3 w-3" />
                </Button>
              </Link>
            </div>
            {topQrcodes.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-10 text-center">
                <QrCode className="h-10 w-10 text-slate-200 mb-3" />
                <p className="text-sm text-slate-500">Nenhum QR Code ainda</p>
                <Link href="/dashboard/criar">
                  <Button size="sm" className="mt-3 bg-purple-600 hover:bg-purple-700 h-7 text-xs">
                    <Plus className="h-3 w-3 mr-1" /> Criar QR Code
                  </Button>
                </Link>
              </div>
            ) : (
              <div className="space-y-3">
                {topQrcodes.map((qr, i) => (
                  <div key={i} className="flex items-center gap-3">
                    <span className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold flex-shrink-0 ${
                      i === 0 ? "bg-amber-100 text-amber-700" : i === 1 ? "bg-slate-100 text-slate-600" : "bg-orange-50 text-orange-600"
                    }`}>{i + 1}</span>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-slate-800 truncate">{qr.name || `QR Code ${i + 1}`}</p>
                      <p className="text-[11px] text-slate-400 truncate">{qr.campaign_name || "Sem campanha"} · {qrTypeLabel(qr.qr_type)}</p>
                    </div>
                    <div className="text-right flex-shrink-0">
                      <p className="text-sm font-bold text-slate-900">{(qr.scan_count || 0).toLocaleString("pt-BR")}</p>
                      <p className="text-[10px] text-slate-400">scans</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>

        {/* ── LEADS RECENTES + STATUS DO PLANO ── */}
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">

          {/* Leads Recentes */}
          <Card className="lg:col-span-3 p-5">
            <div className="flex items-center justify-between mb-5">
              <div>
                <h2 className="text-base font-bold text-slate-900">Leads Recentes</h2>
                <p className="text-xs text-slate-500 mt-0.5">Últimos contatos capturados</p>
              </div>
              <Link href="/dashboard/leads">
                <Button variant="ghost" size="sm" className="text-purple-600 text-xs h-7">
                  Ver todos <ArrowRight className="ml-1 h-3 w-3" />
                </Button>
              </Link>
            </div>
            {recentLeads.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-10 text-center">
                <Users className="h-10 w-10 text-slate-200 mb-3" />
                <p className="text-sm text-slate-500">Nenhum lead capturado ainda</p>
                <p className="text-xs text-slate-400 mt-1">Configure um formulário de captura para começar</p>
                <Link href="/dashboard/leads/formularios">
                  <Button size="sm" variant="outline" className="mt-3 h-7 text-xs border-purple-200 text-purple-600">
                    Configurar Formulário
                  </Button>
                </Link>
              </div>
            ) : (
              <div className="space-y-2">
                {recentLeads.map((lead, i) => (
                  <div key={i} className="flex items-center gap-3 p-3 rounded-lg border border-slate-100 hover:bg-slate-50 transition-colors">
                    <div className="w-8 h-8 rounded-full bg-purple-100 flex items-center justify-center flex-shrink-0">
                      <span className="text-xs font-bold text-purple-600">
                        {(lead.name || lead.email || "?").charAt(0).toUpperCase()}
                      </span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-slate-800 truncate">{lead.name || "Sem nome"}</p>
                      <div className="flex items-center gap-2 mt-0.5">
                        {lead.email && (
                          <span className="flex items-center gap-1 text-[11px] text-slate-400">
                            <Mail className="h-2.5 w-2.5" /> {lead.email}
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="flex flex-col items-end gap-1 flex-shrink-0">
                      <span className={`text-[10px] font-medium px-1.5 py-0.5 rounded-full ${leadStatusColor(lead.status)}`}>
                        {leadStatusLabel(lead.status)}
                      </span>
                      <span className="text-[10px] text-slate-400">
                        {new Date(lead.created_at).toLocaleDateString("pt-BR")}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Card>

          {/* Status da Conta */}
          <Card className="lg:col-span-2 p-5">
            <h2 className="text-base font-bold text-slate-900 mb-1">Status da Conta</h2>
            <p className="text-xs text-slate-500 mb-5">Seu plano e limites atuais</p>

            <div className="space-y-4">
              {/* Plano atual */}
              <div className="flex items-center justify-between p-3 bg-slate-50 rounded-xl">
                <div className="flex items-center gap-2">
                  <Crown className="h-4 w-4 text-amber-500" />
                  <span className="text-sm font-medium text-slate-700">Plano Atual</span>
                </div>
                <Badge variant="outline" className={`text-xs font-semibold ${planInfo.color}`}>
                  {planInfo.name}
                </Badge>
              </div>

              {/* Validade */}
              {trialDaysLeft !== null && (profile.subscription === "trial" || !profile.subscription) && (
                <div className={`flex items-center justify-between p-3 rounded-xl ${trialDaysLeft <= 2 ? "bg-red-50" : "bg-amber-50"}`}>
                  <div className="flex items-center gap-2">
                    <Clock className={`h-4 w-4 ${trialDaysLeft <= 2 ? "text-red-500" : "text-amber-500"}`} />
                    <span className={`text-sm font-medium ${trialDaysLeft <= 2 ? "text-red-700" : "text-amber-700"}`}>Trial</span>
                  </div>
                  <span className={`text-xs font-bold ${trialDaysLeft <= 2 ? "text-red-600" : "text-amber-600"}`}>
                    {trialDaysLeft === 0 ? "Expirado" : `${trialDaysLeft} dia${trialDaysLeft !== 1 ? "s" : ""} restante${trialDaysLeft !== 1 ? "s" : ""}`}
                  </span>
                </div>
              )}

              {subDaysLeft !== null && profile.subscription !== "trial" && (
                <div className={`flex items-center justify-between p-3 rounded-xl ${subDaysLeft <= 5 ? "bg-orange-50" : "bg-green-50"}`}>
                  <div className="flex items-center gap-2">
                    <Clock className={`h-4 w-4 ${subDaysLeft <= 5 ? "text-orange-500" : "text-green-500"}`} />
                    <span className={`text-sm font-medium ${subDaysLeft <= 5 ? "text-orange-700" : "text-green-700"}`}>Validade</span>
                  </div>
                  <span className={`text-xs font-bold ${subDaysLeft <= 5 ? "text-orange-600" : "text-green-600"}`}>
                    {subDaysLeft === 0 ? "Hoje" : `${subDaysLeft} dias`}
                  </span>
                </div>
              )}

              {/* Métricas de uso */}
              <div className="space-y-2.5">
                {[
                  { label: "QR Codes criados", value: stats.qrcodes, icon: QrCode },
                  { label: "Leads capturados", value: stats.leads, icon: Users },
                  { label: "Campanhas ativas", value: stats.campaigns, icon: TrendingUp },
                ].map((item, i) => {
                  const Icon = item.icon
                  return (
                    <div key={i} className="flex items-center justify-between py-1.5 border-b border-slate-100 last:border-0">
                      <div className="flex items-center gap-2 text-sm text-slate-600">
                        <Icon className="h-3.5 w-3.5 text-slate-400" />
                        {item.label}
                      </div>
                      <span className="text-sm font-bold text-slate-800">{item.value.toLocaleString("pt-BR")}</span>
                    </div>
                  )
                })}
              </div>

              <Link href="/dashboard/assinaturas">
                <Button size="sm" className="w-full bg-purple-600 hover:bg-purple-700 h-8 text-xs mt-1">
                  Gerenciar Plano <ArrowRight className="ml-1.5 h-3 w-3" />
                </Button>
              </Link>
            </div>
          </Card>
        </div>

        {/* ── CAMPANHAS RECENTES ── */}
        <Card className="p-4 sm:p-6">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h2 className="text-base font-bold text-slate-900">Campanhas Recentes</h2>
              <p className="text-xs text-slate-500 mt-0.5">Suas últimas 5 campanhas criadas</p>
            </div>
            <Link href="/dashboard/campanhas">
              <Button variant="ghost" size="sm" className="text-purple-600 text-xs h-7">
                Ver todas <ArrowRight className="ml-1 h-3 w-3" />
              </Button>
            </Link>
          </div>
          {recentCampaigns.length > 0 ? (
            <div className="space-y-3">
              {recentCampaigns.map((campaign) => (
                <div
                  key={campaign.id}
                  onClick={() => setSelectedCampaign({ id: campaign.id, name: campaign.name })}
                  className="flex flex-col sm:flex-row sm:items-center justify-between p-4 rounded-lg border border-slate-200 hover:border-purple-200 hover:bg-purple-50/40 transition-all gap-3 cursor-pointer"
                >
                  <div className="flex items-center gap-3 flex-1 min-w-0">
                    <div className="w-9 h-9 rounded-lg bg-purple-100 flex items-center justify-center flex-shrink-0">
                      <QrCode className="h-4 w-4 text-purple-600" />
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <h3 className="font-medium text-slate-900 truncate text-sm">{campaign.name}</h3>
                        {campaign.status === "active" && (
                          <span className="px-2 py-0.5 text-[10px] font-medium bg-green-100 text-green-700 rounded-full flex-shrink-0">
                            Ativa
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-slate-400 mt-0.5">
                        Criada em {new Date(campaign.created_at).toLocaleDateString("pt-BR")}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-6 text-sm flex-shrink-0">
                    <div className="text-center">
                      <p className="text-xs text-slate-400">Scans</p>
                      <p className="font-bold text-slate-900">{campaign.scans.toLocaleString("pt-BR")}</p>
                    </div>
                    <div className="text-center">
                      <p className="text-xs text-slate-400">QR Codes</p>
                      <p className="font-bold text-slate-900">{campaign.qrcodes}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <QrCode className="h-12 w-12 text-slate-200 mx-auto mb-4" />
              <h3 className="text-base font-semibold text-slate-900 mb-1">Nenhuma campanha ainda</h3>
              <p className="text-sm text-slate-500 mb-4">Crie sua primeira campanha para organizar seus QR Codes</p>
              <Link href="/dashboard/criar">
                <Button className="bg-purple-600 hover:bg-purple-700">
                  <Plus className="h-4 w-4 mr-2" /> Criar Primeira Campanha
                </Button>
              </Link>
            </div>
          )}
        </Card>

        {/* ── DICAS RÁPIDAS ── */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {[
            {
              icon: Smartphone,
              title: "QR Codes Dinâmicos",
              desc: "Mude o destino do QR Code a qualquer hora, sem reimprimir.",
              href: "/dashboard/criar",
              color: "text-purple-600 bg-purple-50",
            },
            {
              icon: Globe,
              title: "Domínio Próprio",
              desc: "Use seu domínio nos links curtos para reforçar sua marca.",
              href: "/dashboard/dominios",
              color: "text-blue-600 bg-blue-50",
            },
            {
              icon: Zap,
              title: "Automações",
              desc: "Configure regras automáticas para responder ao comportamento dos scans.",
              href: "/dashboard/automacoes",
              color: "text-violet-600 bg-violet-50",
            },
          ].map((tip, i) => {
            const Icon = tip.icon
            return (
              <Link key={i} href={tip.href}>
                <div className="flex items-start gap-3 p-4 rounded-xl border border-slate-200 hover:border-purple-200 hover:shadow-sm transition-all bg-white group cursor-pointer">
                  <div className={`w-9 h-9 rounded-lg ${tip.color} flex items-center justify-center flex-shrink-0`}>
                    <Icon className="h-4 w-4" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-slate-800 group-hover:text-purple-700 transition-colors">{tip.title}</p>
                    <p className="text-xs text-slate-500 mt-0.5 leading-relaxed">{tip.desc}</p>
                  </div>
                </div>
              </Link>
            )
          })}
        </div>

      </div>

      {selectedCampaign && (
        <CampaignDetailModal
          campaignId={selectedCampaign.id}
          campaignName={selectedCampaign.name}
          accessToken={accessToken}
          onClose={() => setSelectedCampaign(null)}
        />
      )}
    </div>
  )
}
