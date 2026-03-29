"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { useAuth } from "@/contexts/AuthContext"
import {
  Users,
  TrendingUp,
  QrCode,
  BarChart3,
  UserCheck,
  UserX,
  Clock,
  Crown,
  Search,
  RefreshCw,
  Shield,
  Activity,
  Target,
  Star,
} from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"

interface UserRow {
  id: string
  email: string
  full_name: string
  role: string
  subscription: string
  trial_ends_at: string | null
  trial_campaigns_created: number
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

export default function AdminPage() {
  const { user, accessToken } = useAuth()
  const router = useRouter()
  const [users, setUsers] = useState<UserRow[]>([])
  const [stats, setStats] = useState<AdminStats | null>(null)
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState("")
  const [filter, setFilter] = useState<"all" | "trial" | "active" | "expired" | "master">("all")
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null)

  useEffect(() => {
    if (user && user.role !== "master") {
      router.replace("/dashboard")
    }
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

  const getStatus = (u: UserRow) => {
    if (u.role === "master") return { label: "CEO", color: "bg-yellow-100 text-yellow-800 border-yellow-200" }
    if (["start", "avancado", "master_hub"].includes(u.subscription)) return { label: "Ativo", color: "bg-green-100 text-green-800 border-green-200" }
    if (u.trial_ends_at && new Date(u.trial_ends_at) > new Date()) {
      const days = Math.ceil((new Date(u.trial_ends_at).getTime() - Date.now()) / 86400000)
      return { label: `Trial (${days}d)`, color: "bg-blue-100 text-blue-800 border-blue-200" }
    }
    return { label: "Expirado", color: "bg-red-100 text-red-700 border-red-200" }
  }

  const getPlanLabel = (sub: string) => {
    const plans: Record<string, string> = {
      trial: "Trial",
      start: "Start",
      avancado: "Avançado",
      master_hub: "Master Hub",
    }
    return plans[sub] || sub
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
      (filter === "active" && status.label === "Ativo") ||
      (filter === "expired" && status.label === "Expirado") ||
      (filter === "master" && u.role === "master")

    return matchSearch && matchFilter
  })

  if (user && user.role !== "master") return null

  return (
    <div className="max-w-7xl mx-auto space-y-6">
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
        <Button onClick={fetchData} variant="outline" size="sm" disabled={loading}
          className="gap-2">
          <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
          Atualizar
        </Button>
      </div>

      {/* Stats Grid */}
      {stats && (
        <>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            <StatCard icon={Users} label="Total de usuários" value={stats.total} color="text-purple-600" bg="bg-purple-50" />
            <StatCard icon={TrendingUp} label="Novos esta semana" value={stats.newThisWeek} color="text-blue-600" bg="bg-blue-50" />
            <StatCard icon={UserCheck} label="Planos ativos" value={stats.active} color="text-green-600" bg="bg-green-50" />
            <StatCard icon={UserX} label="Expirados" value={stats.expired} color="text-red-600" bg="bg-red-50" />
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            <StatCard icon={Target} label="Total campanhas" value={stats.totalCampaigns} color="text-indigo-600" bg="bg-indigo-50" />
            <StatCard icon={QrCode} label="Total QR codes" value={stats.totalQrcodes} color="text-violet-600" bg="bg-violet-50" />
            <StatCard icon={BarChart3} label="Total scans" value={stats.totalScans.toLocaleString("pt-BR")} color="text-orange-600" bg="bg-orange-50" />
            <StatCard icon={Activity} label="Total leads" value={stats.totalLeads} color="text-pink-600" bg="bg-pink-50" />
          </div>

          {/* Mini status bar */}
          <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-4 flex flex-wrap gap-4">
            {[
              { label: "Trial ativo", val: stats.trial, color: "text-blue-600" },
              { label: "Pago ativo", val: stats.active, color: "text-green-600" },
              { label: "Expirado", val: stats.expired, color: "text-red-500" },
              { label: "Novos (30d)", val: stats.newThisMonth, color: "text-purple-600" },
            ].map((item) => (
              <div key={item.label} className="flex items-center gap-2">
                <span className="text-xs text-slate-500">{item.label}:</span>
                <span className={`text-sm font-bold ${item.color}`}>{item.val}</span>
              </div>
            ))}
          </div>
        </>
      )}

      {/* Users Table */}
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-100 flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2 flex-1 min-w-[200px]">
            <Search className="h-4 w-4 text-slate-400 shrink-0" />
            <Input
              placeholder="Buscar por nome ou e-mail..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="border-0 bg-slate-50 rounded-lg h-9 text-sm"
            />
          </div>
          <div className="flex gap-1.5 flex-wrap">
            {(["all", "trial", "active", "expired", "master"] as const).map((f) => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                  filter === f
                    ? "bg-purple-600 text-white"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                }`}
              >
                {{ all: "Todos", trial: "Trial", active: "Ativos", expired: "Expirados", master: "CEO" }[f]}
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
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {filtered.map((u) => {
                  const status = getStatus(u)
                  return (
                    <tr key={u.id} className="hover:bg-slate-50/60 transition-colors">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2.5">
                          <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold shrink-0 ${
                            u.role === "master" ? "bg-yellow-100 text-yellow-700" : "bg-purple-100 text-purple-700"
                          }`}>
                            {u.role === "master" ? <Star className="h-4 w-4" /> : (u.full_name?.[0] || u.email[0]).toUpperCase()}
                          </div>
                          <div className="min-w-0">
                            <div className="font-medium text-slate-800 truncate max-w-[160px]">{u.full_name || "—"}</div>
                            <div className="text-xs text-slate-400 truncate max-w-[160px]">{u.email}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium border ${status.color}`}>
                          {status.label}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-slate-600">{getPlanLabel(u.subscription)}</td>
                      <td className="px-4 py-3 text-center font-semibold text-slate-700">{u.campaign_count}</td>
                      <td className="px-4 py-3 text-center font-semibold text-slate-700">{u.qrcode_count}</td>
                      <td className="px-4 py-3 text-center font-semibold text-slate-700">{parseInt(u.total_scans).toLocaleString("pt-BR")}</td>
                      <td className="px-4 py-3 text-center font-semibold text-slate-700">{u.lead_count}</td>
                      <td className="px-4 py-3 text-xs text-slate-500">
                        {new Date(u.created_at).toLocaleDateString("pt-BR")}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}

        {!loading && filtered.length > 0 && (
          <div className="px-5 py-3 border-t border-slate-100 text-xs text-slate-400">
            {filtered.length} de {users.length} usuário{users.length !== 1 ? "s" : ""}
          </div>
        )}
      </div>
    </div>
  )
}

function StatCard({
  icon: Icon,
  label,
  value,
  color,
  bg,
}: {
  icon: any
  label: string
  value: number | string
  color: string
  bg: string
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
