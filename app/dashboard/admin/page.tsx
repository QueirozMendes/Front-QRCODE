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
  CheckSquare,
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
  start: "Start (R$29)",
  avancado: "Avançado (R$79)",
  master_hub: "Master Hub (R$199)",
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
  const [addForm, setAddForm] = useState({
    full_name: "",
    email: "",
    subscription: "trial",
    trial_days: "7",
  })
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
      const res = await fetch("/api/admin/users", {
        headers: { Authorization: `Bearer ${accessToken}` },
      })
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
    if (!addForm.full_name.trim() || !addForm.email.trim()) {
      setAddError("Nome e e-mail são obrigatórios")
      return
    }
    setAddLoading(true)
    try {
      const res = await fetch("/api/admin/create-user", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${accessToken}`,
        },
        body: JSON.stringify(addForm),
      })
      const data = await res.json()
      if (!res.ok) {
        setAddError(data.error || "Erro ao criar usuário")
      } else {
        setAddSuccess(true)
        setAddForm({ full_name: "", email: "", subscription: "trial", trial_days: "7" })
        await fetchData()
        setTimeout(() => {
          setAddSuccess(false)
          setShowAddModal(false)
        }, 1500)
      }
    } catch {
      setAddError("Erro de conexão")
    }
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
      const res = await fetch(`/api/admin/transfer-campaigns?userId=${userId}`, {
        headers: { Authorization: `Bearer ${accessToken}` },
      })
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
      setTransferError("Selecione o usuário de origem, destino e ao menos uma campanha.")
      return
    }
    if (transferFrom === transferTo) {
      setTransferError("Usuário de origem e destino não podem ser o mesmo.")
      return
    }
    setTransferLoading(true)
    try {
      const res = await fetch("/api/admin/transfer-campaigns", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${accessToken}` },
        body: JSON.stringify({ fromUserId: transferFrom, toUserId: transferTo, campaignIds: selectedCampaigns }),
      })
      const data = await res.json()
      if (!res.ok) { setTransferError(data.error || "Erro ao transferir"); }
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
    if (u.role === "master") return { label: "CEO", color: "bg-yellow-100 text-yellow-800 border-yellow-200" }
    if (["start", "avancado", "master_hub"].includes(u.subscription))
      return { label: "Pago ativo", color: "bg-green-100 text-green-800 border-green-200" }
    if (u.trial_ends_at && new Date(u.trial_ends_at) > new Date()) {
      const days = Math.ceil((new Date(u.trial_ends_at).getTime() - Date.now()) / 86400000)
      return { label: `Trial (${days}d)`, color: "bg-blue-100 text-blue-800 border-blue-200" }
    }
    return { label: "Expirado", color: "bg-red-100 text-red-700 border-red-200" }
  }

  const filtered = users.filter((u) => {
    const matchSearch =
      !search ||
      u.email.toLowerCase().includes(search.toLowerCase()) ||
      (u.full_name || "").toLowerCase().includes(search.toLowerCase())
    const status = getStatus(u)
    const matchFilter =
      filter === "all" ||
      (filter === "trial" && status.label.startsWith("Trial")) ||
      (filter === "active" && status.label === "Pago ativo") ||
      (filter === "expired" && status.label === "Expirado") ||
      (filter === "master" && u.role === "master")
    return matchSearch && matchFilter
  })

  if (user && user.role !== "master") return null

  return (
    <div className="max-w-7xl mx-auto space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-yellow-400 to-orange-500 flex items-center justify-center shadow-sm">
            <Crown className="h-5 w-5 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-900">Painel CEO</h1>
            <p className="text-sm text-slate-500">
              {lastUpdated ? `Atualizado às ${lastUpdated.toLocaleTimeString("pt-BR")}` : "Carregando..."}
            </p>
          </div>
        </div>
        <div className="flex gap-2">
          <Button onClick={() => { setShowAddModal(true); setAddError(""); setAddSuccess(false) }}
            className="gap-2 bg-purple-600 hover:bg-purple-700 text-white" size="sm">
            <UserPlus className="h-4 w-4" />
            Adicionar usuário
          </Button>
          <Button onClick={fetchData} variant="outline" size="sm" disabled={loading} className="gap-2">
            <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
            Atualizar
          </Button>
        </div>
      </div>

      {/* Stats */}
      {stats && (
        <>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            <StatCard icon={Users} label="Total usuários" value={stats.total} color="text-purple-600" bg="bg-purple-50" />
            <StatCard icon={TrendingUp} label="Novos esta semana" value={stats.newThisWeek} color="text-blue-600" bg="bg-blue-50" />
            <StatCard icon={UserCheck} label="Pagos ativos" value={stats.active} color="text-green-600" bg="bg-green-50" />
            <StatCard icon={UserX} label="Expirados" value={stats.expired} color="text-red-600" bg="bg-red-50" />
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            <StatCard icon={Target} label="Total campanhas" value={stats.totalCampaigns} color="text-indigo-600" bg="bg-indigo-50" />
            <StatCard icon={QrCode} label="Total QR codes" value={stats.totalQrcodes} color="text-violet-600" bg="bg-violet-50" />
            <StatCard icon={BarChart3} label="Total scans" value={stats.totalScans.toLocaleString("pt-BR")} color="text-orange-600" bg="bg-orange-50" />
            <StatCard icon={Activity} label="Total leads" value={stats.totalLeads} color="text-pink-600" bg="bg-pink-50" />
          </div>

          <div className="bg-white rounded-2xl border border-slate-100 shadow-sm px-5 py-3.5 flex flex-wrap gap-5">
            {[
              { label: "Trial ativo", val: stats.trial, color: "text-blue-600" },
              { label: "Pago ativo", val: stats.active, color: "text-green-600" },
              { label: "Expirado", val: stats.expired, color: "text-red-500" },
              { label: "Novos (30d)", val: stats.newThisMonth, color: "text-purple-600" },
            ].map((item) => (
              <div key={item.label} className="flex items-center gap-2">
                <span className="text-sm text-slate-500">{item.label}:</span>
                <span className={`text-sm font-bold ${item.color}`}>{item.val}</span>
              </div>
            ))}
          </div>
        </>
      )}

      {/* Table */}
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-100 flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2 flex-1 min-w-[200px]">
            <Search className="h-4 w-4 text-slate-400 shrink-0" />
            <Input placeholder="Buscar por nome ou e-mail..."
              value={search} onChange={(e) => setSearch(e.target.value)}
              className="border-0 bg-slate-50 rounded-lg h-9 text-sm" />
          </div>
          <div className="flex gap-1.5 flex-wrap">
            {(["all", "trial", "active", "expired", "master"] as const).map((f) => (
              <button key={f} onClick={() => setFilter(f)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                  filter === f ? "bg-purple-600 text-white" : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                }`}>
                {{ all: "Todos", trial: "Trial", active: "Pagos", expired: "Expirados", master: "CEO" }[f]}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-16">
            <RefreshCw className="h-6 w-6 text-purple-400 animate-spin" />
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-16 text-slate-400 text-sm">Nenhum usuário encontrado</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-slate-50 text-left">
                  <th className="px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">Usuário</th>
                  <th className="px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">Status</th>
                  <th className="px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">Plano</th>
                  <th className="px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide text-center">Campanhas</th>
                  <th className="px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide text-center">QR Codes</th>
                  <th className="px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide text-center">Scans</th>
                  <th className="px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide text-center">Leads</th>
                  <th className="px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">Cadastro</th>
                  <th className="px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {filtered.map((u) => {
                  const status = getStatus(u)
                  return (
                    <tr key={u.id} className="hover:bg-slate-50/60 transition-colors">
                      <td className="px-4 py-3.5">
                        <div className="flex items-center gap-2.5">
                          <div className={`w-9 h-9 rounded-full flex items-center justify-center text-xs font-bold shrink-0 ${
                            u.role === "master" ? "bg-yellow-100 text-yellow-700" : "bg-purple-100 text-purple-700"
                          }`}>
                            {u.role === "master" ? <Star className="h-4 w-4" /> : (u.full_name?.[0] || u.email[0]).toUpperCase()}
                          </div>
                          <div className="min-w-0">
                            <div className="font-semibold text-slate-800 truncate max-w-[160px]">{u.full_name || "—"}</div>
                            <div className="text-xs text-slate-400 truncate max-w-[160px]">{u.email}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3.5">
                        <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium border ${status.color}`}>
                          {status.label}
                        </span>
                      </td>
                      <td className="px-4 py-3.5 text-slate-600 text-sm">
                        {PLAN_LABELS[u.subscription] || u.subscription}
                      </td>
                      <td className="px-4 py-3.5 text-center font-semibold text-slate-700">{u.campaign_count}</td>
                      <td className="px-4 py-3.5 text-center font-semibold text-slate-700">{u.qrcode_count}</td>
                      <td className="px-4 py-3.5 text-center font-semibold text-slate-700">{parseInt(u.total_scans).toLocaleString("pt-BR")}</td>
                      <td className="px-4 py-3.5 text-center font-semibold text-slate-700">{u.lead_count}</td>
                      <td className="px-4 py-3.5 text-xs text-slate-500 whitespace-nowrap">
                        {new Date(u.created_at).toLocaleDateString("pt-BR")}
                      </td>
                      <td className="px-4 py-3.5">
                        {u.role !== "master" && (
                          <button onClick={() => handleQuickTransfer(u.id)}
                            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-indigo-50 text-indigo-700 text-xs font-medium hover:bg-indigo-100 transition-colors whitespace-nowrap">
                            <MoveRight className="h-3.5 w-3.5" />
                            Importar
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
          <div className="px-5 py-3 border-t border-slate-100 text-xs text-slate-400">
            {filtered.length} de {users.length} usuário{users.length !== 1 ? "s" : ""}
          </div>
        )}
      </div>

      {/* Transfer Campaigns Section */}
      <div ref={transferSectionRef} className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-100 flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-indigo-50 flex items-center justify-center shrink-0">
            <MoveRight className="h-4 w-4 text-indigo-600" />
          </div>
          <div>
            <h2 className="font-bold text-slate-800 text-sm">Transferir campanhas entre usuários</h2>
            <p className="text-xs text-slate-500">Mova campanhas e QR codes de uma conta para outra</p>
          </div>
        </div>

        <div className="p-5 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-semibold text-slate-600 block mb-1.5">DE (origem)</label>
              <div className="relative">
                <select value={transferFrom}
                  onChange={(e) => { setTransferFrom(e.target.value); fetchTransferCampaigns(e.target.value); setTransferSuccess(""); setTransferError("") }}
                  className="w-full h-10 px-3 pr-8 rounded-lg border border-slate-200 bg-white text-sm text-slate-800 appearance-none focus:outline-none focus:ring-2 focus:ring-indigo-500">
                  <option value="">Selecionar usuário...</option>
                  {users.map(u => (
                    <option key={u.id} value={u.id}>{u.full_name || u.email} ({u.email})</option>
                  ))}
                </select>
                <ChevronDown className="absolute right-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 pointer-events-none" />
              </div>
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-600 block mb-1.5">PARA (destino)</label>
              <div className="relative">
                <select value={transferTo}
                  onChange={(e) => { setTransferTo(e.target.value); setTransferSuccess(""); setTransferError("") }}
                  className="w-full h-10 px-3 pr-8 rounded-lg border border-slate-200 bg-white text-sm text-slate-800 appearance-none focus:outline-none focus:ring-2 focus:ring-indigo-500">
                  <option value="">Selecionar usuário...</option>
                  {users.filter(u => u.id !== transferFrom).map(u => (
                    <option key={u.id} value={u.id}>{u.full_name || u.email} ({u.email})</option>
                  ))}
                </select>
                <ChevronDown className="absolute right-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 pointer-events-none" />
              </div>
            </div>
          </div>

          {transferFrom && (
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="text-xs font-semibold text-slate-600">
                  Campanhas do usuário selecionado
                </label>
                {transferCampaigns.length > 0 && (
                  <button onClick={() => setSelectedCampaigns(
                    selectedCampaigns.length === transferCampaigns.length ? [] : transferCampaigns.map(c => c.id)
                  )} className="text-xs text-indigo-600 hover:underline">
                    {selectedCampaigns.length === transferCampaigns.length ? "Desmarcar todos" : "Selecionar todos"}
                  </button>
                )}
              </div>

              {transferCampaignsLoading ? (
                <div className="flex items-center justify-center py-6 bg-slate-50 rounded-xl">
                  <RefreshCw className="h-4 w-4 animate-spin text-indigo-400" />
                </div>
              ) : transferCampaigns.length === 0 ? (
                <div className="text-center py-6 bg-slate-50 rounded-xl text-slate-400 text-sm">
                  Este usuário não tem campanhas
                </div>
              ) : (
                <div className="space-y-2 max-h-52 overflow-y-auto pr-1">
                  {transferCampaigns.map(c => {
                    const checked = selectedCampaigns.includes(c.id)
                    return (
                      <label key={c.id} className={`flex items-center gap-3 p-3 rounded-xl border cursor-pointer transition-colors ${
                        checked ? "border-indigo-300 bg-indigo-50" : "border-slate-100 bg-slate-50 hover:border-slate-200"
                      }`}>
                        <input type="checkbox" checked={checked}
                          onChange={() => setSelectedCampaigns(prev =>
                            checked ? prev.filter(id => id !== c.id) : [...prev, c.id]
                          )}
                          className="w-4 h-4 accent-indigo-600 shrink-0" />
                        <div className="flex-1 min-w-0">
                          <div className="text-sm font-medium text-slate-800 truncate">{c.name}</div>
                          <div className="text-xs text-slate-400">{c.qr_count} QR code{c.qr_count !== 1 ? "s" : ""} · {parseInt(c.scan_count).toLocaleString("pt-BR")} scans</div>
                        </div>
                        {c.status && c.status !== "active" && (
                          <span className="text-xs bg-red-100 text-red-600 px-2 py-0.5 rounded-full shrink-0">Inativa</span>
                        )}
                      </label>
                    )
                  })}
                </div>
              )}
            </div>
          )}

          {transferError && (
            <div className="text-sm text-red-600 bg-red-50 border border-red-100 rounded-lg px-3 py-2">{transferError}</div>
          )}
          {transferSuccess && (
            <div className="text-sm text-green-700 bg-green-50 border border-green-100 rounded-lg px-3 py-2 flex items-center gap-2">
              <UserCheck className="h-4 w-4 shrink-0" /> {transferSuccess}
            </div>
          )}

          <Button onClick={handleTransfer} disabled={transferLoading || selectedCampaigns.length === 0 || !transferTo}
            className="w-full bg-indigo-600 hover:bg-indigo-700 text-white gap-2">
            {transferLoading
              ? <><RefreshCw className="h-4 w-4 animate-spin" /> Transferindo...</>
              : <><ArrowRight className="h-4 w-4" /> Transferir {selectedCampaigns.length > 0 ? `${selectedCampaigns.length} campanha(s)` : "campanhas"}</>
            }
          </Button>
        </div>
      </div>

      {/* Add User Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md p-6">
            <div className="flex items-center justify-between mb-5">
              <div>
                <h2 className="text-lg font-bold text-slate-900">Adicionar usuário</h2>
                <p className="text-sm text-slate-500 mt-0.5">Registre manualmente um usuário no sistema</p>
              </div>
              <button onClick={() => setShowAddModal(false)}
                className="w-8 h-8 flex items-center justify-center rounded-full bg-slate-100 text-slate-500 hover:bg-slate-200 transition-colors">
                <X className="h-4 w-4" />
              </button>
            </div>

            {addSuccess ? (
              <div className="text-center py-8">
                <div className="w-14 h-14 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-3">
                  <UserCheck className="h-7 w-7 text-green-600" />
                </div>
                <p className="font-semibold text-slate-800">Usuário adicionado com sucesso!</p>
              </div>
            ) : (
              <div className="space-y-4">
                <div>
                  <label className="text-sm font-medium text-slate-700 block mb-1.5">Nome completo *</label>
                  <Input placeholder="Nome completo do usuário"
                    value={addForm.full_name}
                    onChange={(e) => setAddForm(f => ({ ...f, full_name: e.target.value }))}
                    className="h-10" />
                </div>

                <div>
                  <label className="text-sm font-medium text-slate-700 block mb-1.5">E-mail *</label>
                  <Input type="email" placeholder="email@exemplo.com.br"
                    value={addForm.email}
                    onChange={(e) => setAddForm(f => ({ ...f, email: e.target.value }))}
                    className="h-10" />
                </div>

                <div>
                  <label className="text-sm font-medium text-slate-700 block mb-1.5">Plano</label>
                  <div className="relative">
                    <select
                      value={addForm.subscription}
                      onChange={(e) => setAddForm(f => ({ ...f, subscription: e.target.value }))}
                      className="w-full h-10 px-3 pr-8 rounded-lg border border-slate-200 bg-white text-sm text-slate-800 appearance-none focus:outline-none focus:ring-2 focus:ring-purple-500">
                      <option value="trial">Trial (gratuito)</option>
                      <option value="start">Start — R$29/mês</option>
                      <option value="avancado">Avançado — R$79/mês</option>
                      <option value="master_hub">Master Hub — R$199/mês</option>
                    </select>
                    <ChevronDown className="absolute right-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 pointer-events-none" />
                  </div>
                </div>

                {addForm.subscription === "trial" && (
                  <div>
                    <label className="text-sm font-medium text-slate-700 block mb-1.5">Dias de trial</label>
                    <Input type="number" min="1" max="365"
                      value={addForm.trial_days}
                      onChange={(e) => setAddForm(f => ({ ...f, trial_days: e.target.value }))}
                      className="h-10" />
                  </div>
                )}

                {addError && (
                  <div className="text-sm text-red-600 bg-red-50 border border-red-100 rounded-lg px-3 py-2">
                    {addError}
                  </div>
                )}

                <div className="flex gap-2 pt-1">
                  <Button variant="outline" className="flex-1" onClick={() => setShowAddModal(false)} disabled={addLoading}>
                    Cancelar
                  </Button>
                  <Button className="flex-1 bg-purple-600 hover:bg-purple-700 text-white gap-2"
                    onClick={handleAddUser} disabled={addLoading}>
                    {addLoading ? <RefreshCw className="h-4 w-4 animate-spin" /> : <UserPlus className="h-4 w-4" />}
                    {addLoading ? "Adicionando..." : "Adicionar"}
                  </Button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}

function StatCard({ icon: Icon, label, value, color, bg }: {
  icon: any; label: string; value: number | string; color: string; bg: string
}) {
  return (
    <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-4 flex items-center gap-3">
      <div className={`w-10 h-10 rounded-xl ${bg} flex items-center justify-center shrink-0`}>
        <Icon className={`h-5 w-5 ${color}`} />
      </div>
      <div className="min-w-0">
        <div className="text-xl font-bold text-slate-900">{value}</div>
        <div className="text-xs text-slate-500 leading-tight">{label}</div>
      </div>
    </div>
  )
}
