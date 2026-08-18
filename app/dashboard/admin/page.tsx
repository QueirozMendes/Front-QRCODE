"use client"

import { useEffect, useState, useRef } from "react"
import { useRouter } from "next/navigation"
import { useAuth } from "@/contexts/AuthContext"
import {
  Users, TrendingUp, QrCode, BarChart3, UserCheck, UserX,
  Search, RefreshCw, Crown, Activity, Target, UserPlus,
  X, ChevronDown, ArrowRight, MoveRight, Zap, Settings,
  KeyRound, Shield, Trash2, CalendarDays, BadgeCheck, User2,
  Check, AlertTriangle, Eye, EyeOff, Bell, Send, FileText,
} from "lucide-react"
import Link from "next/link"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import AdminSupportPanel from "@/components/dashboard/AdminSupportPanel"

interface UserRow {
  id: string; email: string; full_name: string; role: string
  subscription: string; trial_ends_at: string | null
  campaign_count: string; qrcode_count: string
  total_scans: string; lead_count: string; created_at: string
}

interface AdminStats {
  total: number; newThisWeek: number; newThisMonth: number
  trial: number; active: number; expired: number
  totalCampaigns: number; totalQrcodes: number; totalScans: number; totalLeads: number
}

const PLAN_LABELS: Record<string, string> = {
  trial: "Trial", start: "Start", avancado: "Avançado", master_hub: "Master Hub",
}

export default function AdminPage() {
  const { user, accessToken } = useAuth()
  const router = useRouter()
  const [users, setUsers] = useState<UserRow[]>([])
  const [stats, setStats] = useState<AdminStats | null>(null)
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState("")
  const [filter, setFilter] = useState<"all" | "trial" | "active" | "expired" | "master">("all")
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null)
  const [showAddModal, setShowAddModal] = useState(false)
  const [addForm, setAddForm] = useState({ full_name: "", email: "", subscription: "trial", trial_days: "7" })
  const [addLoading, setAddLoading] = useState(false)
  const [addError, setAddError] = useState("")
  const [addSuccess, setAddSuccess] = useState(false)
  const [transferFrom, setTransferFrom] = useState("")
  const [transferTo, setTransferTo] = useState("")
  const [transferCampaigns, setTransferCampaigns] = useState<any[]>([])
  const [selectedCampaigns, setSelectedCampaigns] = useState<string[]>([])
  const [transferLoading, setTransferLoading] = useState(false)
  const [transferCampaignsLoading, setTransferCampaignsLoading] = useState(false)
  const [transferSuccess, setTransferSuccess] = useState("")
  const [transferError, setTransferError] = useState("")
  const transferSectionRef = useRef<HTMLDivElement>(null)

  // Notification broadcast state
  const [notifTarget, setNotifTarget] = useState("all")
  const [notifTitle, setNotifTitle] = useState("")
  const [notifMessage, setNotifMessage] = useState("")
  const [notifType, setNotifType] = useState("system")
  const [notifLink, setNotifLink] = useState("/dashboard")
  const [notifLoading, setNotifLoading] = useState(false)
  const [notifFeedback, setNotifFeedback] = useState<{ type: "success" | "error"; text: string } | null>(null)

  // Settings modal state
  const [settingsUser, setSettingsUser] = useState<UserRow | null>(null)
  const [settingsTab, setSettingsTab] = useState<"geral" | "plano" | "acesso" | "perigo">("geral")
  const [settingsLoading, setSettingsLoading] = useState(false)
  const [settingsMsg, setSettingsMsg] = useState<{ type: "success" | "error"; text: string } | null>(null)
  const [settingsPlan, setSettingsPlan] = useState("")
  const [settingsTrialDays, setSettingsTrialDays] = useState("7")
  const [settingsRole, setSettingsRole] = useState("")
  const [settingsName, setSettingsName] = useState("")
  const [resetResult, setResetResult] = useState<string | null>(null)
  const [showResetPass, setShowResetPass] = useState(false)
  const [deleteConfirm, setDeleteConfirm] = useState("")

  useEffect(() => {
    if (user && user.role !== "master") router.replace("/dashboard")
  }, [user, router])

  const fetchData = async () => {
    setLoading(true)
    try {
      const res = await fetch("/api/admin/users", { headers: { Authorization: `Bearer ${accessToken}` } })
      if (!res.ok) { router.replace("/dashboard"); return }
      const data = await res.json()
      setUsers(data.users || [])
      setStats(data.stats || null)
      setLastUpdated(new Date())
    } catch {}
    setLoading(false)
  }

  useEffect(() => {
    if (accessToken && user?.role === "master") fetchData()
  }, [accessToken, user])

  const handleAddUser = async () => {
    setAddError("")
    if (!addForm.full_name.trim() || !addForm.email.trim()) { setAddError("Nome e e-mail são obrigatórios"); return }
    setAddLoading(true)
    try {
      const res = await fetch("/api/admin/create-user", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${accessToken}` },
        body: JSON.stringify(addForm),
      })
      const data = await res.json()
      if (!res.ok) { setAddError(data.error || "Erro ao criar usuário") }
      else {
        setAddSuccess(true)
        setAddForm({ full_name: "", email: "", subscription: "trial", trial_days: "7" })
        await fetchData()
        setTimeout(() => { setAddSuccess(false); setShowAddModal(false) }, 1500)
      }
    } catch { setAddError("Erro de conexão") }
    setAddLoading(false)
  }

  const handleQuickTransfer = async (targetUserId: string) => {
    const ceoUser = users.find(u => u.role === "master")
    if (!ceoUser) return
    setTransferFrom(ceoUser.id); setTransferTo(targetUserId)
    setTransferSuccess(""); setTransferError("")
    await fetchTransferCampaigns(ceoUser.id)
    setTimeout(() => transferSectionRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }), 100)
  }

  const fetchTransferCampaigns = async (userId: string) => {
    if (!userId) { setTransferCampaigns([]); setSelectedCampaigns([]); return }
    setTransferCampaignsLoading(true)
    try {
      const res = await fetch(`/api/admin/transfer-campaigns?userId=${userId}`, { headers: { Authorization: `Bearer ${accessToken}` } })
      const data = await res.json()
      setTransferCampaigns(data.campaigns || [])
      setSelectedCampaigns([])
    } catch {}
    setTransferCampaignsLoading(false)
  }

  const handleTransfer = async () => {
    setTransferError(""); setTransferSuccess("")
    if (!transferFrom || !transferTo || selectedCampaigns.length === 0) {
      setTransferError("Selecione origem, destino e ao menos uma campanha."); return
    }
    if (transferFrom === transferTo) { setTransferError("Origem e destino não podem ser o mesmo."); return }
    setTransferLoading(true)
    try {
      const res = await fetch("/api/admin/transfer-campaigns", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${accessToken}` },
        body: JSON.stringify({ fromUserId: transferFrom, toUserId: transferTo, campaignIds: selectedCampaigns }),
      })
      const data = await res.json()
      if (!res.ok) { setTransferError(data.error || "Erro ao transferir") }
      else {
        setTransferSuccess(`${data.transferred} campanha(s) transferida(s) com sucesso!`)
        setSelectedCampaigns([])
        await fetchTransferCampaigns(transferFrom)
        await fetchData()
      }
    } catch { setTransferError("Erro de conexão") }
    setTransferLoading(false)
  }

  const handleSendNotification = async () => {
    if (!notifTitle.trim() || !notifMessage.trim()) {
      setNotifFeedback({ type: "error", text: "Título e mensagem são obrigatórios." })
      return
    }
    setNotifLoading(true)
    setNotifFeedback(null)
    try {
      const res = await fetch("/api/admin/broadcast-notification", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${accessToken}` },
        body: JSON.stringify({
          title: notifTitle.trim(),
          message: notifMessage.trim(),
          type: notifType,
          link: notifLink.trim() || "/dashboard",
          target_user_id: notifTarget,
        }),
      })
      const data = await res.json()
      if (!res.ok) {
        setNotifFeedback({ type: "error", text: data.error || "Erro ao enviar notificação." })
      } else {
        const dest = notifTarget === "all" ? "todos os usuários" : users.find(u => u.id === notifTarget)?.full_name || "usuário selecionado"
        setNotifFeedback({ type: "success", text: `Notificação enviada para ${dest} (${data.sent} conta${data.sent !== 1 ? "s" : ""})!` })
        setNotifTitle("")
        setNotifMessage("")
        setNotifTarget("all")
        setNotifType("system")
        setNotifLink("/dashboard")
      }
    } catch {
      setNotifFeedback({ type: "error", text: "Erro de conexão. Tente novamente." })
    }
    setNotifLoading(false)
  }

  const openSettings = (u: UserRow) => {
    setSettingsUser(u)
    setSettingsTab("geral")
    setSettingsMsg(null)
    setSettingsPlan(u.subscription)
    setSettingsTrialDays("7")
    setSettingsRole(u.role === "admin" ? "admin" : "user")
    setSettingsName(u.full_name || "")
    setResetResult(null)
    setShowResetPass(false)
    setDeleteConfirm("")
  }

  const callSettingsApi = async (action: string, data?: Record<string, any>) => {
    if (!settingsUser) return
    setSettingsLoading(true)
    setSettingsMsg(null)
    try {
      const res = await fetch("/api/admin/update-user", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${accessToken}` },
        body: JSON.stringify({ userId: settingsUser.id, action, data }),
      })
      const json = await res.json()
      if (!res.ok) {
        setSettingsMsg({ type: "error", text: json.error || "Erro ao executar ação" })
      } else {
        setSettingsMsg({ type: "success", text: json.message || "Ação concluída com sucesso" })
        if (action === "force_reset_password" && json.tempPassword) setResetResult(json.tempPassword)
        // Update local row
        setSettingsUser(prev => prev ? { ...prev,
          subscription: action === "change_subscription" ? data?.subscription : prev.subscription,
          role: action === "change_role" ? data?.role : prev.role,
          full_name: action === "change_name" ? data?.full_name : prev.full_name,
        } : null)
        if (action === "delete_user") {
          setSettingsUser(null)
          await fetchData()
        } else {
          await fetchData()
        }
      }
    } catch {
      setSettingsMsg({ type: "error", text: "Erro de conexão. Tente novamente." })
    }
    setSettingsLoading(false)
  }

  const getStatus = (u: UserRow) => {
    if (u.role === "master") return { label: "CEO", color: "bg-amber-100 text-amber-800 border-amber-200", dot: "bg-amber-500" }
    if (["start", "avancado", "master_hub"].includes(u.subscription))
      return { label: "Ativo", color: "bg-emerald-100 text-emerald-800 border-emerald-200", dot: "bg-emerald-500" }
    if (u.trial_ends_at && new Date(u.trial_ends_at) > new Date()) {
      const days = Math.ceil((new Date(u.trial_ends_at).getTime() - Date.now()) / 86400000)
      return { label: `Trial ${days}d`, color: "bg-blue-100 text-blue-800 border-blue-200", dot: "bg-blue-500" }
    }
    return { label: "Expirado", color: "bg-red-100 text-red-700 border-red-200", dot: "bg-red-500" }
  }

  const filtered = users.filter((u) => {
    const matchSearch = !search || u.email.toLowerCase().includes(search.toLowerCase()) || (u.full_name || "").toLowerCase().includes(search.toLowerCase())
    const status = getStatus(u)
    const matchFilter =
      filter === "all" ||
      (filter === "trial" && status.label.startsWith("Trial")) ||
      (filter === "active" && status.label === "Ativo") ||
      (filter === "expired" && status.label === "Expirado") ||
      (filter === "master" && u.role === "master")
    return matchSearch && matchFilter
  })

  if (user && user.role !== "master") return null

  return (
    <div className="max-w-7xl mx-auto space-y-6 pb-8">

      {/* ── Header ── */}
      <div className="rounded-2xl p-6" style={{ background: "linear-gradient(135deg, #1e1b4b 0%, #312e81 50%, #1e1b4b 100%)" }}>
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-full flex items-center justify-center shrink-0"
              style={{ background: "linear-gradient(135deg, #f59e0b, #ea580c)" }}>
              <Crown className="h-6 w-6 text-white" />
            </div>
            <div>
              <div className="flex items-center gap-3 mb-1">
                <h1 className="text-2xl font-bold text-white">Painel CEO</h1>
                <span className="px-2 py-0.5 rounded-md text-xs font-bold tracking-wider"
                  style={{ background: "rgba(255,255,255,0.15)", color: "rgba(255,255,255,0.8)", border: "1px solid rgba(255,255,255,0.2)" }}>
                  MASTER
                </span>
              </div>
              <p className="text-sm" style={{ color: "rgba(255,255,255,0.5)" }}>
                {lastUpdated ? `Atualizado às ${lastUpdated.toLocaleTimeString("pt-BR")}` : "Carregando..."}
              </p>
            </div>
          </div>
          <div className="flex gap-3">
            <Link href="/admin/documentos">
              <Button size="sm" className="gap-2 text-white border-0 h-9" style={{ background: "#0ea5e9" }}>
                <FileText className="h-4 w-4" /> Documentos
              </Button>
            </Link>
            <Button
              onClick={() => { setShowAddModal(true); setAddError(""); setAddSuccess(false) }}
              size="sm"
              className="gap-2 text-white border-0 h-9"
              style={{ background: "#7c3aed" }}>
              <UserPlus className="h-4 w-4" /> Novo usuário
            </Button>
            <Button onClick={fetchData} variant="outline" size="sm" disabled={loading}
              className="gap-2 h-9 text-white border-white/25 hover:bg-white/10 hover:text-white bg-transparent">
              <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} /> Atualizar
            </Button>
          </div>
        </div>
      </div>

      {/* ── Stats ── */}
      {stats && (
        <>
          <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
            {[
              { value: stats.total, label: "Usuários totais", sub: `+${stats.newThisWeek} esta semana`, icon: Users, from: "#7c3aed", to: "#6d28d9" },
              { value: stats.newThisMonth, label: "Novos (30 dias)", sub: "crescimento mensal", icon: TrendingUp, from: "#2563eb", to: "#1d4ed8" },
              { value: stats.active, label: "Pagos ativos", sub: `${stats.trial} em trial`, icon: UserCheck, from: "#059669", to: "#047857" },
              { value: stats.expired, label: "Expirados", sub: "precisam reativar", icon: UserX, from: "#dc2626", to: "#b91c1c" },
            ].map(({ value, label, sub, icon: Icon, from, to }) => (
              <div key={label} className="rounded-2xl p-5 text-white relative overflow-hidden"
                style={{ background: `linear-gradient(135deg, ${from}, ${to})` }}>
                <div className="absolute -top-4 -right-4 w-20 h-20 rounded-full" style={{ background: "rgba(255,255,255,0.08)" }} />
                <div className="w-10 h-10 rounded-full flex items-center justify-center mb-4" style={{ background: "rgba(255,255,255,0.2)" }}>
                  <Icon className="h-5 w-5 text-white" />
                </div>
                <div className="text-3xl font-bold mb-1">{typeof value === "number" ? value.toLocaleString("pt-BR") : value}</div>
                <div className="text-sm font-semibold text-white">{label}</div>
                <div className="text-xs mt-0.5" style={{ color: "rgba(255,255,255,0.65)" }}>{sub}</div>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
            {[
              { value: stats.totalCampaigns, label: "Campanhas", sub: "ativas na plataforma", icon: Target, from: "#4f46e5", to: "#4338ca" },
              { value: stats.totalQrcodes, label: "QR Codes", sub: "gerados", icon: QrCode, from: "#7c3aed", to: "#6d28d9" },
              { value: stats.totalScans.toLocaleString("pt-BR"), label: "Total scans", sub: "rastreados", icon: Activity, from: "#d97706", to: "#b45309" },
              { value: stats.totalLeads, label: "Leads", sub: "capturados", icon: Zap, from: "#db2777", to: "#be185d" },
            ].map(({ value, label, sub, icon: Icon, from, to }) => (
              <div key={label} className="rounded-2xl p-5 text-white relative overflow-hidden"
                style={{ background: `linear-gradient(135deg, ${from}, ${to})` }}>
                <div className="absolute -top-4 -right-4 w-20 h-20 rounded-full" style={{ background: "rgba(255,255,255,0.08)" }} />
                <div className="w-10 h-10 rounded-full flex items-center justify-center mb-4" style={{ background: "rgba(255,255,255,0.2)" }}>
                  <Icon className="h-5 w-5 text-white" />
                </div>
                <div className="text-3xl font-bold mb-1">{typeof value === "number" ? value.toLocaleString("pt-BR") : value}</div>
                <div className="text-sm font-semibold text-white">{label}</div>
                <div className="text-xs mt-0.5" style={{ color: "rgba(255,255,255,0.65)" }}>{sub}</div>
              </div>
            ))}
          </div>
        </>
      )}

      {/* ── Tabela de Usuários ── */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        {/* Barra de busca + filtros */}
        <div className="px-6 py-4 border-b border-slate-100 flex flex-wrap items-center gap-4">
          <div className="flex items-center gap-3 flex-1 min-w-[200px] bg-slate-50 rounded-xl px-4 h-10 border border-slate-200">
            <Search className="h-4 w-4 text-slate-400 shrink-0" />
            <input
              placeholder="Buscar por nome ou e-mail..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="flex-1 bg-transparent outline-none text-sm text-slate-700 placeholder:text-slate-400"
            />
          </div>
          <div className="flex items-center gap-2">
            {(["all", "trial", "active", "expired", "master"] as const).map((f) => (
              <button key={f} onClick={() => setFilter(f)}
                className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all whitespace-nowrap ${
                  filter === f
                    ? "bg-purple-600 text-white shadow-sm"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                }`}>
                {{ all: "Todos", trial: "Trial", active: "Pagos", expired: "Expirados", master: "CEO" }[f]}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <div className="flex flex-col items-center justify-center py-20 gap-3">
            <div className="w-8 h-8 rounded-full border-2 border-purple-200 border-t-purple-600 animate-spin" />
            <p className="text-sm text-slate-400">Carregando usuários...</p>
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-20">
            <Users className="h-10 w-10 text-slate-200 mx-auto mb-3" />
            <p className="text-sm text-slate-400 font-medium">Nenhum usuário encontrado</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-100">
                  {["Usuário", "Status", "Plano", "Campanhas", "QR Codes", "Scans", "Leads", "Cadastro", ""].map((h, i) => (
                    <th key={i}
                      className={`px-5 py-3 text-[11px] font-bold text-slate-400 uppercase tracking-widest ${i >= 3 && i <= 6 ? "text-center" : "text-left"}`}>
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.map((u) => {
                  const status = getStatus(u)
                  const isCEO = u.role === "master"
                  const initials = (u.full_name?.[0] || u.email[0]).toUpperCase()
                  return (
                    <tr key={u.id}
                      className={`border-b border-slate-50 last:border-0 transition-colors hover:bg-slate-50/60 ${isCEO ? "bg-amber-50/30" : ""}`}>
                      {/* Usuário */}
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <div
                            className="w-9 h-9 rounded-full flex items-center justify-center text-xs font-bold text-white shrink-0"
                            style={{ background: isCEO ? "linear-gradient(135deg, #f59e0b, #ea580c)" : "linear-gradient(135deg, #7c3aed, #6d28d9)" }}>
                            {isCEO ? <Crown className="h-4 w-4" /> : initials}
                          </div>
                          <div className="min-w-0">
                            <div className="font-semibold text-slate-800 text-sm truncate max-w-[160px]">{u.full_name || "—"}</div>
                            <div className="text-xs text-slate-400 truncate max-w-[160px] mt-0.5">{u.email}</div>
                          </div>
                        </div>
                      </td>
                      {/* Status */}
                      <td className="px-5 py-4">
                        <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border ${status.color}`}>
                          <span className={`w-1.5 h-1.5 rounded-full ${status.dot}`} />
                          {status.label}
                        </span>
                      </td>
                      {/* Plano */}
                      <td className="px-5 py-4">
                        <span className="text-sm text-slate-700 font-medium">{PLAN_LABELS[u.subscription] || u.subscription}</span>
                      </td>
                      {/* Números */}
                      <td className="px-5 py-4 text-center"><span className="text-sm font-bold text-slate-700">{u.campaign_count}</span></td>
                      <td className="px-5 py-4 text-center"><span className="text-sm font-bold text-slate-700">{u.qrcode_count}</span></td>
                      <td className="px-5 py-4 text-center"><span className="text-sm font-bold text-slate-700">{parseInt(u.total_scans).toLocaleString("pt-BR")}</span></td>
                      <td className="px-5 py-4 text-center"><span className="text-sm font-bold text-slate-700">{u.lead_count}</span></td>
                      {/* Cadastro */}
                      <td className="px-5 py-4">
                        <span className="text-xs text-slate-400 whitespace-nowrap">{new Date(u.created_at).toLocaleDateString("pt-BR")}</span>
                      </td>
                      {/* Ação */}
                      <td className="px-5 py-4">
                        {!isCEO && (
                          <div className="flex items-center gap-2">
                            <button onClick={() => handleQuickTransfer(u.id)}
                              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap"
                              style={{ background: "#ede9fe", color: "#5b21b6" }}
                              onMouseEnter={e => (e.currentTarget.style.background = "#ddd6fe")}
                              onMouseLeave={e => (e.currentTarget.style.background = "#ede9fe")}>
                              <MoveRight className="h-3.5 w-3.5" /> Importar
                            </button>
                            <button
                              onClick={() => openSettings(u)}
                              title="Configurações da conta"
                              className="w-8 h-8 flex items-center justify-center rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 hover:border-slate-300 text-slate-500 hover:text-slate-700 transition-all"
                            >
                              <Settings className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        )}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}

        {!loading && (
          <div className="px-6 py-3 border-t border-slate-100 bg-slate-50/50 text-xs text-slate-400 font-medium">
            Mostrando {filtered.length} de {users.length} usuário{users.length !== 1 ? "s" : ""}
          </div>
        )}
      </div>

      {/* ── Transferir Campanhas ── */}
      <div ref={transferSectionRef} className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="px-6 py-5 border-b border-slate-100 flex items-center gap-4">
          <div className="w-10 h-10 rounded-full flex items-center justify-center shrink-0"
            style={{ background: "linear-gradient(135deg, #4f46e5, #4338ca)" }}>
            <MoveRight className="h-5 w-5 text-white" />
          </div>
          <div>
            <h2 className="font-bold text-slate-800 text-base">Transferir campanhas</h2>
            <p className="text-sm text-slate-500 mt-0.5">Mova campanhas e QR codes de uma conta para outra</p>
          </div>
        </div>

        <div className="p-6 space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {[
              {
                label: "DE (origem)", value: transferFrom,
                onChange: (v: string) => { setTransferFrom(v); fetchTransferCampaigns(v); setTransferSuccess(""); setTransferError("") },
                options: users,
              },
              {
                label: "PARA (destino)", value: transferTo,
                onChange: (v: string) => { setTransferTo(v); setTransferSuccess(""); setTransferError("") },
                options: users.filter(u => u.id !== transferFrom),
              },
            ].map(({ label, value, onChange, options }) => (
              <div key={label}>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wide mb-2">{label}</label>
                <div className="relative">
                  <select value={value} onChange={(e) => onChange(e.target.value)}
                    className="w-full h-11 px-4 pr-10 rounded-xl border border-slate-200 bg-white text-sm text-slate-700 appearance-none focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent">
                    <option value="">Selecionar usuário...</option>
                    {options.map(u => (
                      <option key={u.id} value={u.id}>{u.full_name || u.email}</option>
                    ))}
                  </select>
                  <ChevronDown className="absolute right-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 pointer-events-none" />
                </div>
              </div>
            ))}
          </div>

          {transferFrom && (
            <div>
              <div className="flex items-center justify-between mb-3">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wide">Campanhas disponíveis</label>
                {transferCampaigns.length > 0 && (
                  <button onClick={() => setSelectedCampaigns(
                    selectedCampaigns.length === transferCampaigns.length ? [] : transferCampaigns.map(c => c.id)
                  )} className="text-xs font-semibold text-indigo-600 hover:text-indigo-800 transition-colors">
                    {selectedCampaigns.length === transferCampaigns.length ? "Desmarcar todos" : "Selecionar todos"}
                  </button>
                )}
              </div>

              {transferCampaignsLoading ? (
                <div className="flex items-center justify-center py-8 bg-slate-50 rounded-xl border border-slate-100">
                  <RefreshCw className="h-4 w-4 animate-spin text-indigo-400" />
                </div>
              ) : transferCampaigns.length === 0 ? (
                <div className="text-center py-8 bg-slate-50 rounded-xl border border-slate-100">
                  <Target className="h-8 w-8 text-slate-200 mx-auto mb-2" />
                  <p className="text-sm text-slate-400">Este usuário não tem campanhas</p>
                </div>
              ) : (
                <div className="space-y-2 max-h-52 overflow-y-auto">
                  {transferCampaigns.map(c => {
                    const checked = selectedCampaigns.includes(c.id)
                    return (
                      <label key={c.id} className={`flex items-center gap-3 p-3.5 rounded-xl border cursor-pointer transition-all ${
                        checked ? "border-indigo-300 bg-indigo-50" : "border-slate-100 bg-slate-50 hover:border-slate-200"
                      }`}>
                        <input type="checkbox" checked={checked}
                          onChange={() => setSelectedCampaigns(prev => checked ? prev.filter(id => id !== c.id) : [...prev, c.id])}
                          className="w-4 h-4 accent-indigo-600 shrink-0" />
                        <div className="flex-1 min-w-0">
                          <div className="text-sm font-semibold text-slate-800 truncate">{c.name}</div>
                          <div className="text-xs text-slate-400 mt-0.5">{c.qr_count} QR code{c.qr_count !== 1 ? "s" : ""} · {parseInt(c.scan_count).toLocaleString("pt-BR")} scans</div>
                        </div>
                        {c.status && c.status !== "active" && (
                          <span className="text-xs bg-red-100 text-red-600 px-2 py-0.5 rounded-full font-medium shrink-0">Inativa</span>
                        )}
                      </label>
                    )
                  })}
                </div>
              )}
            </div>
          )}

          {transferError && (
            <div className="text-sm text-red-700 bg-red-50 border border-red-200 rounded-xl px-4 py-3">{transferError}</div>
          )}
          {transferSuccess && (
            <div className="flex items-center gap-2 text-sm text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-xl px-4 py-3 font-medium">
              <UserCheck className="h-4 w-4 shrink-0" /> {transferSuccess}
            </div>
          )}

          <Button onClick={handleTransfer}
            disabled={transferLoading || selectedCampaigns.length === 0 || !transferTo}
            className="w-full h-11 rounded-xl text-white gap-2 border-0"
            style={{ background: "#4f46e5" }}>
            {transferLoading
              ? <><RefreshCw className="h-4 w-4 animate-spin" /> Transferindo...</>
              : <><ArrowRight className="h-4 w-4" /> Transferir {selectedCampaigns.length > 0 ? `${selectedCampaigns.length} campanha(s)` : "campanhas"}</>}
          </Button>
        </div>
      </div>

      {/* ── Enviar Notificação ── */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="px-6 py-5 border-b border-slate-100 flex items-center gap-4"
          style={{ background: "linear-gradient(135deg, #0f172a 0%, #1e293b 100%)" }}>
          <div className="w-10 h-10 rounded-full flex items-center justify-center shrink-0"
            style={{ background: "linear-gradient(135deg, #f59e0b, #d97706)" }}>
            <Bell className="h-5 w-5 text-white" />
          </div>
          <div>
            <h2 className="font-bold text-white text-base">Enviar notificação</h2>
            <p className="text-sm mt-0.5" style={{ color: "rgba(255,255,255,0.5)" }}>
              Escreva uma mensagem e escolha quem vai receber
            </p>
          </div>
        </div>

        <div className="p-6 space-y-5">
          {/* Destinatário */}
          <div>
            <label className="block text-xs font-bold text-slate-500 uppercase tracking-wide mb-2">Destinatário</label>
            <div className="relative">
              <select
                value={notifTarget}
                onChange={(e) => setNotifTarget(e.target.value)}
                className="w-full h-11 px-4 pr-10 rounded-xl border border-slate-200 bg-white text-sm text-slate-700 appearance-none focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-transparent">
                <option value="all">🌐 Todos os usuários</option>
                {users.map(u => (
                  <option key={u.id} value={u.id}>
                    {u.role === "master" ? "👑 " : "👤 "}
                    {u.full_name ? `${u.full_name} (${u.email})` : u.email}
                  </option>
                ))}
              </select>
              <ChevronDown className="absolute right-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 pointer-events-none" />
            </div>
          </div>

          {/* Tipo e título na mesma linha */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase tracking-wide mb-2">Tipo</label>
              <div className="relative">
                <select
                  value={notifType}
                  onChange={(e) => setNotifType(e.target.value)}
                  className="w-full h-11 px-4 pr-10 rounded-xl border border-slate-200 bg-white text-sm text-slate-700 appearance-none focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-transparent">
                  <option value="system">⚙️ Sistema</option>
                  <option value="info">ℹ️ Informação</option>
                  <option value="success">✅ Sucesso</option>
                  <option value="warning">⚠️ Aviso</option>
                </select>
                <ChevronDown className="absolute right-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 pointer-events-none" />
              </div>
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-bold text-slate-500 uppercase tracking-wide mb-2">Título *</label>
              <Input
                placeholder="Ex: Nova funcionalidade disponível!"
                value={notifTitle}
                onChange={(e) => setNotifTitle(e.target.value)}
                className="h-11 rounded-xl"
              />
            </div>
          </div>

          {/* Mensagem */}
          <div>
            <label className="block text-xs font-bold text-slate-500 uppercase tracking-wide mb-2">Mensagem *</label>
            <textarea
              rows={3}
              placeholder="Escreva aqui o conteúdo da notificação que os usuários verão..."
              value={notifMessage}
              onChange={(e) => setNotifMessage(e.target.value)}
              className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-white text-sm text-slate-700 resize-none focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-transparent"
            />
          </div>

          {/* Link */}
          <div>
            <label className="block text-xs font-bold text-slate-500 uppercase tracking-wide mb-2">
              Link ao clicar <span className="text-slate-400 font-normal normal-case">(opcional)</span>
            </label>
            <Input
              placeholder="/dashboard"
              value={notifLink}
              onChange={(e) => setNotifLink(e.target.value)}
              className="h-11 rounded-xl font-mono text-sm"
            />
          </div>

          {/* Feedback */}
          {notifFeedback && (
            <div className={`flex items-start gap-3 px-4 py-3 rounded-xl border text-sm font-medium ${
              notifFeedback.type === "success"
                ? "bg-emerald-50 border-emerald-200 text-emerald-800"
                : "bg-red-50 border-red-200 text-red-800"
            }`}>
              {notifFeedback.type === "success"
                ? <Check className="h-4 w-4 shrink-0 mt-0.5" />
                : <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />}
              {notifFeedback.text}
            </div>
          )}

          {/* Botão */}
          <Button
            onClick={handleSendNotification}
            disabled={notifLoading || !notifTitle.trim() || !notifMessage.trim()}
            className="w-full h-11 rounded-xl text-white gap-2 border-0"
            style={{ background: notifLoading ? "#92400e" : "linear-gradient(135deg, #f59e0b, #d97706)" }}>
            {notifLoading
              ? <><RefreshCw className="h-4 w-4 animate-spin" /> Enviando...</>
              : <><Send className="h-4 w-4" /> Enviar notificação{notifTarget !== "all" ? " para usuário selecionado" : " para todos"}</>}
          </Button>
        </div>
      </div>

      {/* ── Settings Modal ── */}
      {settingsUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4"
          style={{ background: "rgba(0,0,0,0.55)" }}
          onClick={(e) => { if (e.target === e.currentTarget) setSettingsUser(null) }}>
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden flex flex-col"
            style={{ maxHeight: "90vh" }}>

            {/* Header */}
            <div className="px-6 py-5 border-b border-slate-100 flex items-center gap-4 shrink-0">
              <div className="w-11 h-11 rounded-full flex items-center justify-center shrink-0 text-sm font-bold text-white"
                style={{ background: "linear-gradient(135deg,#7c3aed,#6d28d9)" }}>
                {(settingsUser.full_name?.[0] || settingsUser.email[0]).toUpperCase()}
              </div>
              <div className="flex-1 min-w-0">
                <div className="font-bold text-slate-800 truncate">{settingsUser.full_name || "—"}</div>
                <div className="text-xs text-slate-400 truncate">{settingsUser.email}</div>
              </div>
              <button onClick={() => setSettingsUser(null)}
                className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-slate-100 text-slate-400 hover:text-slate-600 transition-colors shrink-0">
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Tabs */}
            <div className="flex border-b border-slate-100 shrink-0 px-2">
              {([
                { id: "geral", label: "Geral", icon: User2 },
                { id: "plano", label: "Plano", icon: BadgeCheck },
                { id: "acesso", label: "Acesso", icon: Shield },
                { id: "perigo", label: "Perigo", icon: Trash2 },
              ] as const).map(({ id, label, icon: Icon }) => (
                <button key={id} onClick={() => { setSettingsTab(id); setSettingsMsg(null) }}
                  className={`flex-1 flex items-center justify-center gap-1.5 py-3 text-xs font-semibold border-b-2 transition-all ${
                    settingsTab === id
                      ? id === "perigo" ? "border-red-500 text-red-600" : "border-purple-600 text-purple-700"
                      : "border-transparent text-slate-400 hover:text-slate-600"
                  }`}>
                  <Icon className="h-3.5 w-3.5" />
                  {label}
                </button>
              ))}
            </div>

            {/* Body */}
            <div className="overflow-y-auto flex-1 px-6 py-5 space-y-4">
              {/* Feedback */}
              {settingsMsg && (
                <div className={`flex items-start gap-3 px-4 py-3 rounded-xl text-sm border ${
                  settingsMsg.type === "success"
                    ? "bg-emerald-50 border-emerald-200 text-emerald-800"
                    : "bg-red-50 border-red-200 text-red-700"
                }`}>
                  {settingsMsg.type === "success" ? <Check className="h-4 w-4 shrink-0 mt-0.5" /> : <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />}
                  <span>{settingsMsg.text}</span>
                </div>
              )}

              {/* ─ Aba Geral ─ */}
              {settingsTab === "geral" && (
                <div className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase tracking-wide mb-2">Nome completo</label>
                    <input value={settingsName} onChange={(e) => setSettingsName(e.target.value)}
                      className="w-full h-11 px-4 rounded-xl border border-slate-200 text-sm text-slate-800 outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                      placeholder="Nome completo" />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase tracking-wide mb-2">E-mail (somente leitura)</label>
                    <input value={settingsUser.email} readOnly
                      className="w-full h-11 px-4 rounded-xl border border-slate-100 text-sm text-slate-400 bg-slate-50 outline-none cursor-not-allowed" />
                  </div>
                  <button
                    disabled={settingsLoading || !settingsName.trim()}
                    onClick={() => callSettingsApi("change_name", { full_name: settingsName })}
                    className="w-full h-11 rounded-xl text-white text-sm font-bold flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                    style={{ background: "linear-gradient(135deg,#7c3aed,#6d28d9)" }}>
                    {settingsLoading ? <RefreshCw className="h-4 w-4 animate-spin" /> : <Check className="h-4 w-4" />}
                    Salvar nome
                  </button>
                </div>
              )}

              {/* ─ Aba Plano ─ */}
              {settingsTab === "plano" && (
                <div className="space-y-5">
                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase tracking-wide mb-2">Alterar plano</label>
                    <div className="relative">
                      <select value={settingsPlan} onChange={(e) => setSettingsPlan(e.target.value)}
                        className="w-full h-11 px-4 pr-10 rounded-xl border border-slate-200 bg-white text-sm text-slate-700 appearance-none focus:outline-none focus:ring-2 focus:ring-purple-500">
                        <option value="trial">Trial</option>
                        <option value="start">Start — R$29/mês</option>
                        <option value="avancado">Avançado — R$79/mês</option>
                        <option value="master_hub">Master Hub — R$199/mês</option>
                      </select>
                      <ChevronDown className="absolute right-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 pointer-events-none" />
                    </div>
                    <button
                      disabled={settingsLoading || settingsPlan === settingsUser.subscription}
                      onClick={() => callSettingsApi("change_subscription", { subscription: settingsPlan })}
                      className="w-full h-11 rounded-xl text-white text-sm font-bold flex items-center justify-center gap-2 mt-3 disabled:opacity-50 disabled:cursor-not-allowed"
                      style={{ background: "linear-gradient(135deg,#2563eb,#1d4ed8)" }}>
                      {settingsLoading ? <RefreshCw className="h-4 w-4 animate-spin" /> : <BadgeCheck className="h-4 w-4" />}
                      Alterar plano
                    </button>
                  </div>

                  <div className="border-t border-slate-100 pt-4">
                    <label className="block text-xs font-bold text-slate-500 uppercase tracking-wide mb-2">Estender trial</label>
                    <div className="relative">
                      <select value={settingsTrialDays} onChange={(e) => setSettingsTrialDays(e.target.value)}
                        className="w-full h-11 px-4 pr-10 rounded-xl border border-slate-200 bg-white text-sm text-slate-700 appearance-none focus:outline-none focus:ring-2 focus:ring-purple-500">
                        {[7, 14, 30, 60, 90].map(d => (
                          <option key={d} value={d}>{d} dias adicionais</option>
                        ))}
                      </select>
                      <ChevronDown className="absolute right-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 pointer-events-none" />
                    </div>
                    <button
                      disabled={settingsLoading}
                      onClick={() => callSettingsApi("extend_trial", { days: parseInt(settingsTrialDays) })}
                      className="w-full h-11 rounded-xl text-white text-sm font-bold flex items-center justify-center gap-2 mt-3 disabled:opacity-50"
                      style={{ background: "linear-gradient(135deg,#059669,#047857)" }}>
                      {settingsLoading ? <RefreshCw className="h-4 w-4 animate-spin" /> : <CalendarDays className="h-4 w-4" />}
                      Estender trial
                    </button>
                  </div>
                </div>
              )}

              {/* ─ Aba Acesso ─ */}
              {settingsTab === "acesso" && (
                <div className="space-y-5">
                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase tracking-wide mb-2">Cargo / Permissão</label>
                    <div className="relative">
                      <select value={settingsRole} onChange={(e) => setSettingsRole(e.target.value)}
                        className="w-full h-11 px-4 pr-10 rounded-xl border border-slate-200 bg-white text-sm text-slate-700 appearance-none focus:outline-none focus:ring-2 focus:ring-purple-500">
                        <option value="user">Usuário padrão</option>
                        <option value="admin">Administrador</option>
                      </select>
                      <ChevronDown className="absolute right-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 pointer-events-none" />
                    </div>
                    <button
                      disabled={settingsLoading || settingsRole === settingsUser.role}
                      onClick={() => callSettingsApi("change_role", { role: settingsRole })}
                      className="w-full h-11 rounded-xl text-white text-sm font-bold flex items-center justify-center gap-2 mt-3 disabled:opacity-50 disabled:cursor-not-allowed"
                      style={{ background: "linear-gradient(135deg,#4f46e5,#4338ca)" }}>
                      {settingsLoading ? <RefreshCw className="h-4 w-4 animate-spin" /> : <Shield className="h-4 w-4" />}
                      Alterar cargo
                    </button>
                  </div>

                  <div className="border-t border-slate-100 pt-4">
                    <label className="block text-xs font-bold text-slate-500 uppercase tracking-wide mb-1">Redefinir senha</label>
                    <p className="text-xs text-slate-400 mb-3 leading-relaxed">Gera uma nova senha temporária e obriga o usuário a criar uma senha pessoal no próximo login.</p>
                    <button
                      disabled={settingsLoading}
                      onClick={() => callSettingsApi("force_reset_password")}
                      className="w-full h-11 rounded-xl text-white text-sm font-bold flex items-center justify-center gap-2 disabled:opacity-50"
                      style={{ background: "linear-gradient(135deg,#d97706,#b45309)" }}>
                      {settingsLoading ? <RefreshCw className="h-4 w-4 animate-spin" /> : <KeyRound className="h-4 w-4" />}
                      Forçar redefinição de senha
                    </button>
                    {resetResult && (
                      <div className="mt-3 bg-amber-50 border border-amber-200 rounded-xl p-4">
                        <p className="text-xs font-bold text-amber-700 mb-1.5">Nova senha temporária gerada:</p>
                        <div className="flex items-center gap-2">
                          <code className="flex-1 font-mono text-base font-bold text-amber-800 tracking-widest select-all"
                            style={{ filter: showResetPass ? "none" : "blur(5px)", transition: "filter 0.2s" }}>
                            {resetResult}
                          </code>
                          <button onClick={() => setShowResetPass(v => !v)}
                            className="p-1.5 rounded-lg hover:bg-amber-100 text-amber-600 transition-colors">
                            {showResetPass ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                          </button>
                        </div>
                        <p className="text-[11px] text-amber-600 mt-2">Anote essa senha e envie ao usuário. Ele deverá criar uma nova ao fazer login.</p>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* ─ Aba Perigo ─ */}
              {settingsTab === "perigo" && (
                <div className="space-y-4">
                  <div className="bg-red-50 border border-red-200 rounded-xl p-4">
                    <div className="flex items-start gap-3 mb-4">
                      <AlertTriangle className="h-5 w-5 text-red-500 shrink-0 mt-0.5" />
                      <div>
                        <p className="text-sm font-bold text-red-700">Excluir conta permanentemente</p>
                        <p className="text-xs text-red-600 mt-1 leading-relaxed">
                          Esta ação é irreversível. Todos os dados do usuário, campanhas, QR codes e scans serão excluídos.
                        </p>
                      </div>
                    </div>
                    <label className="block text-xs font-bold text-red-600 mb-2">
                      Digite <span className="font-mono bg-red-100 px-1.5 py-0.5 rounded">EXCLUIR</span> para confirmar
                    </label>
                    <input value={deleteConfirm} onChange={(e) => setDeleteConfirm(e.target.value)}
                      placeholder="EXCLUIR"
                      className="w-full h-11 px-4 rounded-xl border border-red-300 text-sm text-red-800 bg-white outline-none focus:ring-2 focus:ring-red-400 focus:border-transparent mb-3" />
                    <button
                      disabled={settingsLoading || deleteConfirm !== "EXCLUIR"}
                      onClick={() => callSettingsApi("delete_user")}
                      className="w-full h-11 rounded-xl text-white text-sm font-bold flex items-center justify-center gap-2 disabled:opacity-40 disabled:cursor-not-allowed"
                      style={{ background: "linear-gradient(135deg,#dc2626,#b91c1c)" }}>
                      {settingsLoading ? <RefreshCw className="h-4 w-4 animate-spin" /> : <Trash2 className="h-4 w-4" />}
                      Excluir conta permanentemente
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ── Modal Adicionar Usuário ── */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden">
            {/* Modal header */}
            <div className="px-6 py-5 border-b border-slate-100 flex items-center justify-between"
              style={{ background: "linear-gradient(135deg, #1e1b4b, #312e81)" }}>
              <div>
                <h2 className="text-lg font-bold text-white">Novo usuário</h2>
                <p className="text-sm mt-0.5" style={{ color: "rgba(255,255,255,0.55)" }}>Registre manualmente uma conta</p>
              </div>
              <button onClick={() => setShowAddModal(false)}
                className="w-8 h-8 flex items-center justify-center rounded-full text-white transition-colors"
                style={{ background: "rgba(255,255,255,0.15)" }}>
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="p-6">
              {addSuccess ? (
                <div className="text-center py-8">
                  <div className="w-16 h-16 rounded-full bg-emerald-100 flex items-center justify-center mx-auto mb-4">
                    <UserCheck className="h-8 w-8 text-emerald-600" />
                  </div>
                  <p className="font-bold text-slate-800 text-lg">Usuário adicionado!</p>
                  <p className="text-sm text-slate-500 mt-1">A conta foi criada com sucesso.</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {[
                    { label: "Nome completo *", key: "full_name", type: "text", placeholder: "Nome completo" },
                    { label: "E-mail *", key: "email", type: "email", placeholder: "email@exemplo.com" },
                  ].map(({ label, key, type, placeholder }) => (
                    <div key={key}>
                      <label className="text-sm font-semibold text-slate-700 block mb-1.5">{label}</label>
                      <Input type={type} placeholder={placeholder}
                        value={(addForm as any)[key]}
                        onChange={(e) => setAddForm(f => ({ ...f, [key]: e.target.value }))}
                        className="h-11 rounded-xl" />
                    </div>
                  ))}

                  <div>
                    <label className="text-sm font-semibold text-slate-700 block mb-1.5">Plano</label>
                    <div className="relative">
                      <select value={addForm.subscription} onChange={(e) => setAddForm(f => ({ ...f, subscription: e.target.value }))}
                        className="w-full h-11 px-4 pr-10 rounded-xl border border-slate-200 bg-white text-sm text-slate-700 appearance-none focus:outline-none focus:ring-2 focus:ring-purple-500">
                        <option value="trial">Trial (gratuito)</option>
                        <option value="start">Start — R$29/mês</option>
                        <option value="avancado">Avançado — R$79/mês</option>
                        <option value="master_hub">Master Hub — R$199/mês</option>
                      </select>
                      <ChevronDown className="absolute right-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 pointer-events-none" />
                    </div>
                  </div>

                  {addForm.subscription === "trial" && (
                    <div>
                      <label className="text-sm font-semibold text-slate-700 block mb-1.5">Dias de trial</label>
                      <Input type="number" min="1" max="365"
                        value={addForm.trial_days}
                        onChange={(e) => setAddForm(f => ({ ...f, trial_days: e.target.value }))}
                        className="h-11 rounded-xl" />
                    </div>
                  )}

                  {addError && (
                    <div className="text-sm text-red-700 bg-red-50 border border-red-200 rounded-xl px-4 py-3">{addError}</div>
                  )}

                  <div className="flex gap-3 pt-1">
                    <Button variant="outline" className="flex-1 h-11 rounded-xl" onClick={() => setShowAddModal(false)} disabled={addLoading}>
                      Cancelar
                    </Button>
                    <Button className="flex-1 h-11 rounded-xl text-white gap-2 border-0"
                      style={{ background: "#7c3aed" }}
                      onClick={handleAddUser} disabled={addLoading}>
                      {addLoading ? <RefreshCw className="h-4 w-4 animate-spin" /> : <UserPlus className="h-4 w-4" />}
                      {addLoading ? "Adicionando..." : "Adicionar"}
                    </Button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
      <AdminSupportPanel />

    </div>
  )
}
