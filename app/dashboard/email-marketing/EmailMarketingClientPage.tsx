"use client"

import { useState, useEffect, useCallback } from "react"
import { useRouter } from "next/navigation"
import { useAuth } from "@/contexts/AuthContext"
import { swalSuccess, swalError, swalConfirm } from "@/lib/swal"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import {
  Mail,
  Plus,
  Send,
  BarChart2,
  FileText,
  Trash2,
  Eye,
  TrendingUp,
  Users,
  MousePointerClick,
  RefreshCw,
  Pencil,
} from "lucide-react"

type Campaign = {
  id: string
  name: string
  subject: string
  status: string
  recipient_count: number
  open_count: number
  click_count: number
  sent_at: string | null
  created_at: string
}

type Stats = {
  total_campaigns: number
  sent_campaigns: number
  draft_campaigns: number
  total_sent: number
  total_opens: number
  total_clicks: number
  open_rate: string
  click_rate: string
}

const STATUS_LABELS: Record<string, { label: string; color: string }> = {
  draft: { label: "Rascunho", color: "bg-slate-100 text-slate-600" },
  sending: { label: "Enviando...", color: "bg-blue-100 text-blue-700" },
  sent: { label: "Enviada", color: "bg-green-100 text-green-700" },
  scheduled: { label: "Agendada", color: "bg-amber-100 text-amber-700" },
}

export default function EmailMarketingClientPage() {
  const router = useRouter()
  const { accessToken } = useAuth()
  const authHeader = (): Record<string, string> => (accessToken ? { Authorization: `Bearer ${accessToken}` } : {})

  const [campaigns, setCampaigns] = useState<Campaign[]>([])
  const [stats, setStats] = useState<Stats | null>(null)
  const [loading, setLoading] = useState(true)
  const [initDone, setInitDone] = useState(false)
  const [deletingId, setDeletingId] = useState<string | null>(null)

  const initTables = useCallback(async () => {
    try {
      await fetch("/api/email-marketing/init", {
        method: "POST",
        headers: { "Content-Type": "application/json", ...authHeader() },
      })
      setInitDone(true)
    } catch {
      setInitDone(true)
    }
  }, [accessToken])

  const fetchData = useCallback(async () => {
    if (!accessToken) return
    setLoading(true)
    try {
      const [campRes, statsRes] = await Promise.all([
        fetch("/api/email-marketing/campaigns", { headers: authHeader() }),
        fetch("/api/email-marketing/stats", { headers: authHeader() }),
      ])
      if (campRes.ok) {
        const d = await campRes.json()
        setCampaigns(d.campaigns || [])
      }
      if (statsRes.ok) {
        const d = await statsRes.json()
        setStats(d)
      }
    } finally {
      setLoading(false)
    }
  }, [accessToken])

  useEffect(() => {
    if (!accessToken) return
    initTables().then(() => fetchData())
  }, [accessToken])

  const deleteCampaign = async (id: string) => {
    const result = await swalConfirm("Excluir campanha?", "Esta ação não pode ser desfeita.")
    if (!result.isConfirmed) return
    setDeletingId(id)
    try {
      await fetch(`/api/email-marketing/campaigns/${id}`, {
        method: "DELETE",
        headers: authHeader(),
      })
      setCampaigns((prev) => prev.filter((c) => c.id !== id))
    } finally {
      setDeletingId(null)
    }
  }

  const fmt = (d: string | null) =>
    d ? new Date(d).toLocaleDateString("pt-BR", { day: "2-digit", month: "short", year: "numeric" }) : "—"

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
            <Mail className="w-6 h-6 text-violet-600" />
            E-mail Marketing
          </h1>
          <p className="text-slate-500 text-sm mt-1">
            Crie campanhas profissionais e envie mala direta para seus leads.
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={fetchData} disabled={loading}>
            <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
          </Button>
          <Button
            size="sm"
            className="bg-violet-600 hover:bg-violet-700 text-white gap-2"
            onClick={() => router.push("/dashboard/email-marketing/nova")}
          >
            <Plus className="w-4 h-4" /> Nova Campanha
          </Button>
        </div>
      </div>

      {stats && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { label: "Total de Campanhas", value: stats.total_campaigns, icon: FileText, color: "text-violet-600", bg: "bg-violet-50" },
            { label: "E-mails Enviados", value: stats.total_sent.toLocaleString("pt-BR"), icon: Send, color: "text-blue-600", bg: "bg-blue-50" },
            { label: "Taxa de Abertura", value: `${stats.open_rate}%`, icon: TrendingUp, color: "text-green-600", bg: "bg-green-50" },
            { label: "Taxa de Cliques", value: `${stats.click_rate}%`, icon: MousePointerClick, color: "text-amber-600", bg: "bg-amber-50" },
          ].map((s) => (
            <div key={s.label} className="bg-white rounded-xl border border-slate-200 p-4 flex items-center gap-3">
              <div className={`w-10 h-10 rounded-lg ${s.bg} flex items-center justify-center shrink-0`}>
                <s.icon className={`w-5 h-5 ${s.color}`} />
              </div>
              <div>
                <div className="text-xl font-bold text-slate-800">{s.value}</div>
                <div className="text-xs text-slate-500">{s.label}</div>
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="bg-white rounded-xl border border-slate-200">
        <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
          <h2 className="text-sm font-semibold text-slate-800 flex items-center gap-2">
            <BarChart2 className="w-4 h-4 text-violet-500" />
            Campanhas ({campaigns.length})
          </h2>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-16 text-slate-400">
            <RefreshCw className="w-5 h-5 animate-spin mr-2" /> Carregando...
          </div>
        ) : campaigns.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-center">
            <div className="w-16 h-16 bg-violet-50 rounded-2xl flex items-center justify-center mb-4">
              <Mail className="w-8 h-8 text-violet-400" />
            </div>
            <h3 className="text-slate-700 font-semibold mb-1">Nenhuma campanha criada</h3>
            <p className="text-slate-500 text-sm mb-4 max-w-xs">
              Crie sua primeira campanha de e-mail marketing com nosso editor visual.
            </p>
            <Button
              size="sm"
              className="bg-violet-600 hover:bg-violet-700 text-white gap-2"
              onClick={() => router.push("/dashboard/email-marketing/nova")}
            >
              <Plus className="w-4 h-4" /> Criar Primeira Campanha
            </Button>
          </div>
        ) : (
          <div className="divide-y divide-slate-50">
            {campaigns.map((c) => {
              const st = STATUS_LABELS[c.status] || STATUS_LABELS.draft
              const openRate = c.recipient_count > 0
                ? ((c.open_count / c.recipient_count) * 100).toFixed(1)
                : "0"
              const clickRate = c.recipient_count > 0
                ? ((c.click_count / c.recipient_count) * 100).toFixed(1)
                : "0"

              return (
                <div key={c.id} className="px-5 py-4 flex items-center gap-4 hover:bg-slate-50 transition-colors">
                  <div className="w-10 h-10 bg-violet-100 rounded-lg flex items-center justify-center shrink-0">
                    <Mail className="w-5 h-5 text-violet-600" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-0.5">
                      <span className="font-medium text-slate-800 truncate">{c.name}</span>
                      <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${st.color}`}>
                        {st.label}
                      </span>
                    </div>
                    <div className="text-xs text-slate-500 truncate">{c.subject}</div>
                  </div>
                  <div className="hidden md:flex items-center gap-6 text-xs text-slate-500 shrink-0">
                    <div className="flex items-center gap-1">
                      <Users className="w-3.5 h-3.5" />
                      <span>{c.recipient_count || 0}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <Eye className="w-3.5 h-3.5" />
                      <span>{openRate}%</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <MousePointerClick className="w-3.5 h-3.5" />
                      <span>{clickRate}%</span>
                    </div>
                    <div className="text-slate-400">{fmt(c.sent_at || c.created_at)}</div>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-8 w-8 p-0 text-slate-500 hover:text-violet-600"
                      onClick={() => router.push(`/dashboard/email-marketing/${c.id}`)}
                    >
                      <Eye className="w-4 h-4" />
                    </Button>
                    {c.status === "draft" && (
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-8 w-8 p-0 text-slate-500 hover:text-blue-600"
                        onClick={() => router.push(`/dashboard/email-marketing/nova?edit=${c.id}`)}
                      >
                        <Pencil className="w-4 h-4" />
                      </Button>
                    )}
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-8 w-8 p-0 text-slate-500 hover:text-red-600"
                      onClick={() => deleteCampaign(c.id)}
                      disabled={deletingId === c.id}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>

      <div className="bg-gradient-to-br from-violet-50 to-purple-50 border border-violet-100 rounded-xl p-5">
        <h3 className="text-sm font-semibold text-violet-800 mb-2 flex items-center gap-2">
          💡 Dicas de E-mail Marketing
        </h3>
        <ul className="space-y-1.5 text-xs text-violet-700">
          <li>• Use <code className="bg-violet-100 px-1 rounded">{"{{nome}}"}</code> no assunto e corpo para personalizar cada e-mail automaticamente</li>
          <li>• Campanhas com assunto personalizado têm até 26% mais abertura</li>
          <li>• Prefira enviar às terças ou quintas entre 10h-11h para melhor taxa de abertura</li>
          <li>• Importe listas via CSV com colunas <strong>email</strong> e <strong>nome</strong></li>
        </ul>
      </div>
    </div>
  )
}
