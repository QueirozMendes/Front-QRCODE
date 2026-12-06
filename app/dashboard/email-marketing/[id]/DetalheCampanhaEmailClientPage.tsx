"use client"

import { useState, useEffect, useCallback } from "react"
import { useRouter } from "next/navigation"
import { useAuth } from "@/contexts/AuthContext"
import { Button } from "@/components/ui/button"
import EmailCanvasEditor, { type Block, blocksToHtml } from "@/components/email-marketing/EmailCanvasEditor"
import {
  Mail,
  ArrowLeft,
  Users,
  Eye,
  MousePointerClick,
  Send,
  RefreshCw,
  CheckCircle,
  XCircle,
  Clock,
} from "lucide-react"

type CampaignDetail = {
  id: string
  name: string
  subject: string
  from_name: string
  status: string
  recipient_count: number
  open_count: number
  click_count: number
  bounce_count: number
  sent_at: string | null
  created_at: string
  body_blocks: Block[]
}

type Recipient = {
  id: string
  email: string
  name: string | null
  status: string
  sent_at: string | null
  opened_at: string | null
  error_message: string | null
}

const STATUS_LABELS: Record<string, { label: string; color: string; icon: React.ElementType }> = {
  draft: { label: "Rascunho", color: "text-slate-600 bg-slate-100", icon: Clock },
  sending: { label: "Enviando", color: "text-blue-600 bg-blue-100", icon: RefreshCw },
  sent: { label: "Enviada", color: "text-green-600 bg-green-100", icon: CheckCircle },
}

const RECIPIENT_STATUS_ICON: Record<string, React.ElementType> = {
  sent: CheckCircle,
  bounced: XCircle,
  pending: Clock,
}

export default function DetalheCampanhaEmailClientPage({ id }: { id: string }) {
  const router = useRouter()
  const { accessToken } = useAuth()
  const authHeader = (): Record<string, string> => (accessToken ? { Authorization: `Bearer ${accessToken}` } : {})

  const [campaign, setCampaign] = useState<CampaignDetail | null>(null)
  const [recipients, setRecipients] = useState<Recipient[]>([])
  const [loading, setLoading] = useState(true)
  const [showHtmlPreview, setShowHtmlPreview] = useState(false)

  const fetchData = useCallback(async () => {
    if (!accessToken) return
    setLoading(true)
    try {
      const res = await fetch(`/api/email-marketing/campaigns/${id}`, { headers: authHeader() })
      const d = await res.json()
      if (d.campaign) {
        setCampaign({ ...d.campaign, body_blocks: Array.isArray(d.campaign.body_blocks) ? d.campaign.body_blocks : [] })
        setRecipients(d.recipients || [])
      }
    } finally {
      setLoading(false)
    }
  }, [accessToken, id])

  useEffect(() => {
    fetchData()
  }, [fetchData])

  const fmt = (d: string | null) =>
    d ? new Date(d).toLocaleDateString("pt-BR", { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" }) : "—"

  if (loading) {
    return (
      <div className="flex items-center justify-center py-24 text-slate-400">
        <RefreshCw className="w-5 h-5 animate-spin mr-2" /> Carregando...
      </div>
    )
  }

  if (!campaign) {
    return (
      <div className="text-center py-24">
        <p className="text-slate-500">Campanha não encontrada.</p>
        <Button variant="outline" size="sm" className="mt-4" onClick={() => router.push("/dashboard/email-marketing")}>
          Voltar
        </Button>
      </div>
    )
  }

  const status = STATUS_LABELS[campaign.status] || STATUS_LABELS.draft
  const StatusIcon = status.icon
  const openRate = campaign.recipient_count > 0
    ? ((campaign.open_count / campaign.recipient_count) * 100).toFixed(1)
    : "0"
  const clickRate = campaign.recipient_count > 0
    ? ((campaign.click_count / campaign.recipient_count) * 100).toFixed(1)
    : "0"
  const bounceRate = campaign.recipient_count > 0
    ? ((campaign.bounce_count / campaign.recipient_count) * 100).toFixed(1)
    : "0"

  return (
    <div className="space-y-6 max-w-5xl">
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="sm" onClick={() => router.push("/dashboard/email-marketing")} className="gap-1 text-slate-500 hover:text-slate-700">
          <ArrowLeft className="w-4 h-4" /> Voltar
        </Button>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold text-slate-800 truncate">{campaign.name}</h1>
            <span className={`text-xs font-semibold px-2 py-0.5 rounded-full flex items-center gap-1 ${status.color}`}>
              <StatusIcon className="w-3 h-3" /> {status.label}
            </span>
          </div>
          <p className="text-slate-500 text-xs mt-0.5">Enviada em {fmt(campaign.sent_at)}</p>
        </div>
        <Button variant="outline" size="sm" onClick={fetchData}>
          <RefreshCw className="w-4 h-4" />
        </Button>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: "Enviados", value: campaign.recipient_count, icon: Send, color: "text-blue-600", bg: "bg-blue-50" },
          { label: "Aberturas", value: `${openRate}%`, icon: Eye, color: "text-green-600", bg: "bg-green-50" },
          { label: "Cliques", value: `${clickRate}%`, icon: MousePointerClick, color: "text-violet-600", bg: "bg-violet-50" },
          { label: "Bounces", value: `${bounceRate}%`, icon: XCircle, color: "text-red-500", bg: "bg-red-50" },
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

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="bg-white rounded-xl border border-slate-200 p-5 space-y-3">
          <h2 className="text-sm font-semibold text-slate-800 flex items-center gap-2">
            <Mail className="w-4 h-4 text-violet-500" /> Informações
          </h2>
          {[
            { label: "Assunto", value: campaign.subject },
            { label: "Remetente", value: campaign.from_name },
          ].map((row) => (
            <div key={row.label} className="flex gap-3 py-2 border-b border-slate-50 text-sm">
              <div className="w-28 text-slate-500 shrink-0">{row.label}</div>
              <div className="font-medium text-slate-800">{row.value}</div>
            </div>
          ))}
          <Button
            variant="outline"
            size="sm"
            className="w-full gap-1.5 text-xs mt-2"
            onClick={() => setShowHtmlPreview(!showHtmlPreview)}
          >
            <Eye className="w-3.5 h-3.5" /> {showHtmlPreview ? "Fechar Preview" : "Ver E-mail"}
          </Button>
          {showHtmlPreview && campaign.body_blocks.length > 0 && (
            <div className="rounded-lg overflow-hidden border border-slate-200 mt-2" style={{ height: 300 }}>
              <iframe
                srcDoc={blocksToHtml(campaign.body_blocks)}
                title="Preview do E-mail"
                style={{ width: "100%", height: "100%", border: "none" }}
              />
            </div>
          )}
        </div>

        <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-100">
            <h2 className="text-sm font-semibold text-slate-800 flex items-center gap-2">
              <Users className="w-4 h-4 text-violet-500" /> Destinatários ({recipients.length})
            </h2>
          </div>
          {recipients.length === 0 ? (
            <div className="py-8 text-center text-sm text-slate-400">Nenhum registro ainda</div>
          ) : (
            <div className="divide-y divide-slate-50 max-h-64 overflow-y-auto">
              {recipients.map((r) => {
                const RIcon = RECIPIENT_STATUS_ICON[r.status] || Clock
                return (
                  <div key={r.id} className="px-5 py-2.5 flex items-center gap-3">
                    <RIcon className={`w-4 h-4 shrink-0 ${r.status === "sent" ? "text-green-500" : r.status === "bounced" ? "text-red-400" : "text-slate-400"}`} />
                    <div className="flex-1 min-w-0">
                      <div className="text-sm text-slate-700 truncate">{r.email}</div>
                      {r.name && <div className="text-xs text-slate-400 truncate">{r.name}</div>}
                    </div>
                    <div className="text-xs text-slate-400 shrink-0">{fmt(r.sent_at)}</div>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
