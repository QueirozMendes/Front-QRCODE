"use client"

import { useEffect, useState, useRef } from "react"
import { useRouter } from "next/navigation"
import { useAuth } from "@/contexts/AuthContext"
import {
  Users,
  TrendingUp,
  QrCode,
  BarChart3,
  UserCheck,
  UserX,
  Search,
  RefreshCw,
  Crown,
  Activity,
  Target,
  Star,
  UserPlus,
  X,
  ChevronDown,
  ArrowRight,
  MoveRight,
  Zap,
  Globe,
} from "lucide-react"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"

interface UserRow {
  id: string
  email: string
  full_name: string
  role: string
  subscription: string
  trial_ends_at: string | null
  campaign_count: string
  qrcode_count: string
  total_scans: string
  lead_count: string
  created_at: string
}

interface AdminStats {
  total: number
  newThisWeek: number
  newThisMonth: number
  trial: number
  active: number
  expired: number
  totalCampaigns: number
  totalQrcodes: number
  totalScans: number
  totalLeads: number
}

const PLAN_LABELS: Record<string, string> = {
  trial: "Trial",
  start: "Start",
  avancado: "Avançado",
  master_hub: "Master Hub",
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
    setTransferFrom(ceoUser.id)
    setTransferTo(targetUserId)
    setTransferSuccess("")
    setTransferError("")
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
    setTransferError("")
    setTransferSuccess("")
    if (!transferFrom || !transferTo || selectedCampaigns.length === 0) {
      setTransferError("Selecione origem, destino e ao menos uma campanha.")
      return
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

  const getStatus = (u: UserRow) => {
    if (u.role === "master") return { label: "CEO", color: "bg-amber-100 text-amber-700 border-amber-200", dot: "bg-amber-400" }
    if (["start", "avancado", "master_hub"].includes(u.subscription))
      return { label: "Ativo", color: "bg-emerald-100 text-emerald-700 border-emerald-200", dot: "bg-emerald-400" }
    if (u.trial_ends_at && new Date(u.trial_ends_at) > new Date()) {
      const days = Math.ceil((new Date(u.trial_ends_at).getTime() - Date.now()) / 86400000)
      return { label: `Trial ${days}d`, color: "bg-blue-100 text-blue-700 border-blue-200", dot: "bg-blue-400" }
    }
    return { label: "Expirado", color: "bg-red-100 text-red-600 border-red-200", dot: "bg-red-400" }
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
    <div className="max-w-7xl mx-auto space-y-6">

      {/* ── Hero Header ── */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-slate-900 via-purple-950 to-slate-900 p-6 shadow-xl">
        <div className="absolute inset-0 opacity-20"
          style={{ backgroundImage: "radial-gradient(circle at 20% 50%, #a855f7 0%, transparent 60%), radial-gradient(circle at 80% 20%, #f59e0b 0%, transparent 50%)" }} />
        <div className="relative flex items-center justify-between flex-wrap gap-4">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center shadow-lg shadow-amber-500/30">
              <Crown className="h-7 w-7 text-white" />
            </div>
            <div>
              <div className="flex items-center gap-2 mb-0.5">
                <h1 className="text-2xl font-bold text-white tracking-tight">Painel CEO</h1>
                <span className="px-2 py-0.5 rounded-md bg-white/10 text-white/70 text-xs font-medium border border-white/20">MASTER</span>
              </div>
              <p className="text-sm text-white/50">
                {lastUpdated ? `Atualizado às ${lastUpdated.toLocaleTimeString("pt-BR")}` : "Carregando plataforma..."}
              </p>
            </div>
          </div>
          <div className="flex gap-2">
            <Button onClick={() => { setShowAddModal(true); setAddError(""); setAddSuccess(false) }}
              className="gap-2 bg-purple-500 hover:bg-purple-400 text-white border-0 shadow-lg shadow-purple-500/30" size="sm">
              <UserPlus className="h-4 w-4" /> Novo usuário
            </Button>
            <Button onClick={fetchData} variant="outline" size="sm" disabled={loading}
              className="gap-2 border-white/20 text-white bg-white/10 hover:bg-white/20 hover:text-white">
              <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} /> Atualizar
            </Button>
          </div>
        </div>
      </div>

      {/* ── Stats Grid ── */}
      {stats && (
        <>
          <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
            <MetricCard value={stats.total} label="Usuários totais" sublabel={`+${stats.newThisWeek} esta semana`}
              icon={Users} gradient="from-purple-500 to-violet-600" glow="shadow-purple-500/20" />
            <MetricCard value={stats.newThisMonth} label="Novos (30 dias)" sublabel="crescimento mensal"
              icon={TrendingUp} gradient="from-blue-500 to-cyan-600" glow="shadow-blue-500/20" />
            <MetricCard value={stats.active} label="Pagos ativos" sublabel={`${stats.trial} em trial`}
              icon={UserCheck} gradient="from-emerald-500 to-green-600" glow="shadow-emerald-500/20" />
            <MetricCard value={stats.expired} label="Expirados" sublabel="precisam reativar"
              icon={UserX} gradient="from-red-500 to-rose-600" glow="shadow-red-500/20" />
          </div>

          <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
            <MetricCard value={stats.totalCampaigns} label="Campanhas" sublabel="na plataforma"
              icon={Target} gradient="from-indigo-500 to-blue-600" glow="shadow-indigo-500/20" />
            <MetricCard value={stats.totalQrcodes} label="QR Codes" sublabel="gerados"
              icon={QrCode} gradient="from-violet-500 to-purple-600" glow="shadow-violet-500/20" />
            <MetricCard value={stats.totalScans.toLocaleString("pt-BR")} label="Total scans" sublabel="rastreados"
              icon={Activity} gradient="from-orange-500 to-amber-600" glow="shadow-orange-500/20" />
            <MetricCard value={stats.totalLeads} label="Leads" sublabel="capturados"
              icon={Zap} gradient="from-pink-500 to-rose-500" glow="shadow-pink-500/20" />
          </div>
        </>
      )}

      {/* ── Users Table ── */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
        {/* Table Header */}
        <div className="px-5 py-4 border-b border-slate-100 flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2 flex-1 min-w-[200px] bg-slate-50 rounded-xl px-3 h-10 border border-slate-200/60">
            <Search className="h-4 w-4 text-slate-400 shrink-0" />
            <input placeholder="Buscar por nome ou e-mail..."
              value={search} onChange={(e) => setSearch(e.target.value)}
              className="flex-1 bg-transparent outline-none text-sm text-slate-700 placeholder:text-slate-400" />
          </div>
          <div className="flex gap-1.5 flex-wrap">
            {(["all", "trial", "active", "expired", "master"] as const).map((f) => (
              <button key={f} onClick={() => setFilter(f)}
                className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-all ${
                  filter === f
                    ? "bg-purple-600 text-white shadow-sm shadow-purple-500/30"
                    : "bg-slate-100 text-slate-500 hover:bg-slate-200 hover:text-slate-700"
                }`}>
                {{ all: "Todos", trial: "Trial", active: "Pagos", expired: "Expirados", master: "CEO" }[f]}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <div className="flex flex-col items-center justify-center py-20 gap-3">
            <div className="w-10 h-10 rounded-full border-2 border-purple-200 border-t-purple-600 animate-spin" />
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
                <tr className="border-b border-slate-100">
                  <th className="px-5 py-3.5 text-left text-[11px] font-bold text-slate-400 uppercase tracking-widest">Usuário</th>
                  <th className="px-4 py-3.5 text-left text-[11px] font-bold text-slate-400 uppercase tracking-widest">Status</th>
                  <th className="px-4 py-3.5 text-left text-[11px] font-bold text-slate-400 uppercase tracking-widest">Plano</th>
                  <th className="px-4 py-3.5 text-center text-[11px] font-bold text-slate-400 uppercase tracking-widest">Campanhas</th>
                  <th className="px-4 py-3.5 text-center text-[11px] font-bold text-slate-400 uppercase tracking-widest">QR Codes</th>
                  <th className="px-4 py-3.5 text-center text-[11px] font-bold text-slate-400 uppercase tracking-widest">Scans</th>
                  <th className="px-4 py-3.5 text-center text-[11px] font-bold text-slate-400 uppercase tracking-widest">Leads</th>
                  <th className="px-4 py-3.5 text-left text-[11px] font-bold text-slate-400 uppercase tracking-widest">Cadastro</th>
                  <th className="px-4 py-3.5" />
                </tr>
              </thead>
              <tbody>
                {filtered.map((u, i) => {
                  const status = getStatus(u)
                  const isCEO = u.role === "master"
                  const initials = (u.full_name?.[0] || u.email[0]).toUpperCase()
                  return (
                    <tr key={u.id}
                      className={`border-b border-slate-50 last:border-0 transition-colors hover:bg-slate-50/70 ${isCEO ? "bg-amber-50/40" : ""}`}>
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <div className={`w-9 h-9 rounded-xl flex items-center justify-center text-xs font-bold shrink-0 ${
                            isCEO
                              ? "bg-gradient-to-br from-amber-400 to-orange-500 text-white shadow-sm shadow-amber-500/30"
                              : "bg-gradient-to-br from-purple-500 to-violet-600 text-white shadow-sm shadow-purple-500/20"
                          }`}>
                            {isCEO ? <Crown className="h-4 w-4" /> : initials}
                          </div>
                          <div className="min-w-0">
                            <div className="font-semibold text-slate-800 text-sm truncate max-w-[150px]">
                              {u.full_name || "—"}
                            </div>
                            <div className="text-xs text-slate-400 truncate max-w-[150px]">{u.email}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-4">
                        <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border ${status.color}`}>
                          <span className={`w-1.5 h-1.5 rounded-full ${status.dot}`} />
                          {status.label}
                        </span>
                      </td>
                      <td className="px-4 py-4">
                        <span className="text-sm text-slate-600 font-medium">
                          {PLAN_LABELS[u.subscription] || u.subscription}
                        </span>
                      </td>
                      <td className="px-4 py-4 text-center">
                        <span className="text-sm font-bold text-slate-700">{u.campaign_count}</span>
                      </td>
                      <td className="px-4 py-4 text-center">
                        <span className="text-sm font-bold text-slate-700">{u.qrcode_count}</span>
                      </td>
                      <td className="px-4 py-4 text-center">
                        <span className="text-sm font-bold text-slate-700">{parseInt(u.total_scans).toLocaleString("pt-BR")}</span>
                      </td>
                      <td className="px-4 py-4 text-center">
                        <span className="text-sm font-bold text-slate-700">{u.lead_count}</span>
                      </td>
                      <td className="px-4 py-4">
                        <span className="text-xs text-slate-400">
                          {new Date(u.created_at).toLocaleDateString("pt-BR")}
                        </span>
                      </td>
                      <td className="px-4 py-4">
                        {!isCEO && (
                          <button onClick={() => handleQuickTransfer(u.id)}
                            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-violet-50 text-violet-700 text-xs font-semibold hover:bg-violet-100 transition-colors border border-violet-100 whitespace-nowrap">
                            <MoveRight className="h-3.5 w-3.5" /> Importar
                          </button>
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
          <div className="px-5 py-3 bg-slate-50/60 border-t border-slate-100 text-xs text-slate-400 font-medium">
            Mostrando {filtered.length} de {users.length} usuário{users.length !== 1 ? "s" : ""}
          </div>
        )}
      </div>

      {/* ── Transfer Section ── */}
      <div ref={transferSectionRef} className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-100 flex items-center gap-3 bg-gradient-to-r from-indigo-50 to-white">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 to-blue-600 flex items-center justify-center shadow-sm shadow-indigo-500/30 shrink-0">
            <MoveRight className="h-5 w-5 text-white" />
          </div>
          <div>
            <h2 className="font-bold text-slate-800">Transferir campanhas</h2>
            <p className="text-xs text-slate-500 mt-0.5">Mova campanhas e QR codes de uma conta para outra</p>
          </div>
        </div>

        <div className="p-5 space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {[
              { label: "DE (origem)", value: transferFrom, onChange: (v: string) => { setTransferFrom(v); fetchTransferCampaigns(v); setTransferSuccess(""); setTransferError("") }, options: users },
              { label: "PARA (destino)", value: transferTo, onChange: (v: string) => { setTransferTo(v); setTransferSuccess(""); setTransferError("") }, options: users.filter(u => u.id !== transferFrom) },
            ].map(({ label, value, onChange, options }) => (
              <div key={label}>
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wide block mb-2">{label}</label>
                <div className="relative">
                  <select value={value} onChange={(e) => onChange(e.target.value)}
                    className="w-full h-11 px-3.5 pr-9 rounded-xl border border-slate-200 bg-white text-sm text-slate-800 appearance-none focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent">
                    <option value="">Selecionar usuário...</option>
                    {options.map(u => (
                      <option key={u.id} value={u.id}>{u.full_name || u.email}</option>
                    ))}
                  </select>
                  <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 pointer-events-none" />
                </div>
              </div>
            ))}
          </div>

          {transferFrom && (
            <div>
              <div className="flex items-center justify-between mb-2.5">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wide">
                  Campanhas disponíveis
                </label>
                {transferCampaigns.length > 0 && (
                  <button onClick={() => setSelectedCampaigns(
                    selectedCampaigns.length === transferCampaigns.length ? [] : transferCampaigns.map(c => c.id)
                  )} className="text-xs font-semibold text-indigo-600 hover:text-indigo-800">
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
                <div className="space-y-2 max-h-52 overflow-y-auto pr-1">
                  {transferCampaigns.map(c => {
                    const checked = selectedCampaigns.includes(c.id)
                    return (
                      <label key={c.id} className={`flex items-center gap-3 p-3.5 rounded-xl border cursor-pointer transition-all ${
                        checked ? "border-indigo-300 bg-indigo-50 shadow-sm" : "border-slate-100 bg-white hover:border-slate-200 hover:bg-slate-50"
                      }`}>
                        <input type="checkbox" checked={checked}
                          onChange={() => setSelectedCampaigns(prev =>
                            checked ? prev.filter(id => id !== c.id) : [...prev, c.id]
                          )}
                          className="w-4 h-4 accent-indigo-600 shrink-0" />
                        <div className="flex-1 min-w-0">
                          <div className="text-sm font-semibold text-slate-800 truncate">{c.name}</div>
                          <div className="text-xs text-slate-400">{c.qr_count} QR code{c.qr_count !== 1 ? "s" : ""} · {parseInt(c.scan_count).toLocaleString("pt-BR")} scans</div>
                        </div>
                        {c.status && c.status !== "active" && (
                          <span className="text-xs bg-red-100 text-red-600 px-2 py-0.5 rounded-full shrink-0 font-medium">Inativa</span>
                        )}
                      </label>
                    )
                  })}
                </div>
              )}
            </div>
          )}

          {transferError && (
            <div className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-xl px-4 py-3">{transferError}</div>
          )}
          {transferSuccess && (
            <div className="text-sm text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-xl px-4 py-3 flex items-center gap-2 font-medium">
              <UserCheck className="h-4 w-4 shrink-0" /> {transferSuccess}
            </div>
          )}

          <Button onClick={handleTransfer} disabled={transferLoading || selectedCampaigns.length === 0 || !transferTo}
            className="w-full bg-indigo-600 hover:bg-indigo-700 text-white gap-2 h-11 rounded-xl shadow-sm shadow-indigo-500/30">
            {transferLoading
              ? <><RefreshCw className="h-4 w-4 animate-spin" /> Transferindo...</>
              : <><ArrowRight className="h-4 w-4" /> Transferir {selectedCampaigns.length > 0 ? `${selectedCampaigns.length} campanha(s)` : "campanhas"}</>
            }
          </Button>
        </div>
      </div>

      {/* ── Add User Modal ── */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden">
            <div className="bg-gradient-to-r from-purple-600 to-violet-700 px-6 pt-6 pb-5">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-lg font-bold text-white">Novo usuário</h2>
                  <p className="text-sm text-purple-200 mt-0.5">Registre manualmente uma conta</p>
                </div>
                <button onClick={() => setShowAddModal(false)}
                  className="w-8 h-8 flex items-center justify-center rounded-full bg-white/20 text-white hover:bg-white/30 transition-colors">
                  <X className="h-4 w-4" />
                </button>
              </div>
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
                  <div>
                    <label className="text-sm font-semibold text-slate-700 block mb-1.5">Nome completo *</label>
                    <Input placeholder="Nome completo"
                      value={addForm.full_name}
                      onChange={(e) => setAddForm(f => ({ ...f, full_name: e.target.value }))}
                      className="h-11 rounded-xl" />
                  </div>
                  <div>
                    <label className="text-sm font-semibold text-slate-700 block mb-1.5">E-mail *</label>
                    <Input type="email" placeholder="email@exemplo.com"
                      value={addForm.email}
                      onChange={(e) => setAddForm(f => ({ ...f, email: e.target.value }))}
                      className="h-11 rounded-xl" />
                  </div>
                  <div>
                    <label className="text-sm font-semibold text-slate-700 block mb-1.5">Plano</label>
                    <div className="relative">
                      <select value={addForm.subscription} onChange={(e) => setAddForm(f => ({ ...f, subscription: e.target.value }))}
                        className="w-full h-11 px-3.5 pr-9 rounded-xl border border-slate-200 bg-white text-sm text-slate-800 appearance-none focus:outline-none focus:ring-2 focus:ring-purple-500">
                        <option value="trial">Trial (gratuito)</option>
                        <option value="start">Start — R$29/mês</option>
                        <option value="avancado">Avançado — R$79/mês</option>
                        <option value="master_hub">Master Hub — R$199/mês</option>
                      </select>
                      <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 pointer-events-none" />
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
                    <div className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-xl px-4 py-3">{addError}</div>
                  )}
                  <div className="flex gap-3 pt-1">
                    <Button variant="outline" className="flex-1 h-11 rounded-xl" onClick={() => setShowAddModal(false)} disabled={addLoading}>
                      Cancelar
                    </Button>
                    <Button className="flex-1 h-11 rounded-xl bg-purple-600 hover:bg-purple-700 text-white gap-2 shadow-sm shadow-purple-500/30"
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
    </div>
  )
}

function MetricCard({ value, label, sublabel, icon: Icon, gradient, glow }: {
  value: number | string; label: string; sublabel: string; icon: any; gradient: string; glow: string
}) {
  return (
    <div className={`relative overflow-hidden rounded-2xl bg-gradient-to-br ${gradient} p-5 text-white shadow-lg ${glow}`}>
      <div className="absolute top-0 right-0 w-24 h-24 rounded-full bg-white/10 -translate-y-8 translate-x-8" />
      <div className="absolute bottom-0 left-0 w-16 h-16 rounded-full bg-black/10 translate-y-6 -translate-x-6" />
      <div className="relative">
        <div className="flex items-center justify-between mb-3">
          <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center">
            <Icon className="h-5 w-5 text-white" />
          </div>
        </div>
        <div className="text-3xl font-bold tracking-tight mb-0.5">{value}</div>
        <div className="text-sm font-semibold text-white/90">{label}</div>
        <div className="text-xs text-white/60 mt-0.5">{sublabel}</div>
      </div>
    </div>
  )
}
