"use client"

import { useEffect, useState } from "react"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { MessageSquare, User, Loader2, CheckCircle, Clock, UserCog, XCircle, Phone, ChevronLeft } from "lucide-react"

interface Session {
  id: string
  phone: string
  contact_name: string | null
  status: "active" | "completed" | "handoff" | "cancelled"
  started_at: string
  last_message_at: string
  completed_at: string | null
  lead_id: string | null
  flow_id: string
  flow_name: string | null
  last_message: string | null
}

interface Message {
  id: string
  direction: "in" | "out"
  content: string
  created_at: string
}

interface Props {
  authHeader: () => Record<string, string>
}

const STATUS_META: Record<string, { label: string; color: string; icon: any }> = {
  active:    { label: "Em andamento", color: "bg-blue-100 text-blue-700 border-blue-200",       icon: Clock },
  completed: { label: "Concluída",     color: "bg-emerald-100 text-emerald-700 border-emerald-200", icon: CheckCircle },
  handoff:   { label: "Aguarda você",  color: "bg-amber-100 text-amber-700 border-amber-200",     icon: UserCog },
  cancelled: { label: "Cancelada",     color: "bg-slate-100 text-slate-600 border-slate-200",     icon: XCircle },
}

function formatPhone(raw: string) {
  const d = raw.replace(/\D/g, "")
  if (d.startsWith("55") && d.length >= 12) {
    const r = d.slice(2)
    if (r.length === 11) return `+55 (${r.slice(0, 2)}) ${r.slice(2, 7)}-${r.slice(7)}`
    if (r.length === 10) return `+55 (${r.slice(0, 2)}) ${r.slice(2, 6)}-${r.slice(6)}`
  }
  return raw
}

function timeAgo(iso: string) {
  const diff = Date.now() - new Date(iso).getTime()
  const mins = Math.floor(diff / 60000)
  if (mins < 1) return "agora"
  if (mins < 60) return `há ${mins} min`
  const hrs = Math.floor(mins / 60)
  if (hrs < 24) return `há ${hrs}h`
  const days = Math.floor(hrs / 24)
  if (days < 7) return `há ${days}d`
  return new Date(iso).toLocaleDateString("pt-BR")
}

export default function ConversationsTab({ authHeader }: Props) {
  const [sessions, setSessions] = useState<Session[]>([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState<string>("all")
  const [selected, setSelected] = useState<Session | null>(null)
  const [messages, setMessages] = useState<Message[]>([])
  const [loadingMessages, setLoadingMessages] = useState(false)

  async function load() {
    setLoading(true)
    try {
      const url = filter === "all" ? "/api/whatsapp-bot/sessions" : `/api/whatsapp-bot/sessions?status=${filter}`
      const res = await fetch(url, { headers: authHeader() })
      const data = await res.json()
      setSessions(data.sessions || [])
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load() }, [filter])

  async function loadMessages(s: Session) {
    setSelected(s)
    setLoadingMessages(true)
    try {
      const res = await fetch(`/api/whatsapp-bot/sessions/${s.id}`, { headers: authHeader() })
      const data = await res.json()
      setMessages(data.messages || [])
    } catch (err) {
      console.error(err)
    } finally {
      setLoadingMessages(false)
    }
  }

  if (selected) {
    return (
      <div className="space-y-4">
        <button onClick={() => { setSelected(null); setMessages([]) }} className="flex items-center gap-1 text-sm text-purple-600 hover:text-purple-700 font-medium">
          <ChevronLeft className="h-4 w-4" /> Voltar pras conversas
        </button>

        <Card className="p-5">
          <div className="flex items-start justify-between gap-3 flex-wrap pb-4 border-b border-slate-200">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-full bg-purple-100 flex items-center justify-center">
                <User className="h-6 w-6 text-purple-600" />
              </div>
              <div>
                <h3 className="font-semibold text-slate-900">{selected.contact_name || "Sem nome"}</h3>
                <p className="text-xs text-slate-500 flex items-center gap-1"><Phone className="h-3 w-3" /> {formatPhone(selected.phone)}</p>
                <p className="text-xs text-slate-400 mt-0.5">Bot: {selected.flow_name || "—"}</p>
              </div>
            </div>
            <Badge className={STATUS_META[selected.status].color}>{STATUS_META[selected.status].label}</Badge>
          </div>

          {loadingMessages ? (
            <div className="flex justify-center py-10"><Loader2 className="h-6 w-6 text-purple-500 animate-spin" /></div>
          ) : (
            <div className="mt-4 space-y-3 max-h-[500px] overflow-y-auto">
              {messages.map((m) => (
                <div key={m.id} className={`flex ${m.direction === "out" ? "justify-end" : "justify-start"}`}>
                  <div className={`max-w-[75%] rounded-2xl px-4 py-2.5 ${m.direction === "out" ? "bg-purple-600 text-white" : "bg-slate-100 text-slate-900"}`}>
                    <p className="text-sm whitespace-pre-wrap">{m.content}</p>
                    <p className={`text-xs mt-1 ${m.direction === "out" ? "text-purple-200" : "text-slate-500"}`}>{timeAgo(m.created_at)}</p>
                  </div>
                </div>
              ))}
              {messages.length === 0 && <p className="text-center text-sm text-slate-400 py-8">Sem mensagens</p>}
            </div>
          )}

          {selected.status === "handoff" && (
            <div className="mt-4 p-3 bg-amber-50 border border-amber-200 rounded-lg text-sm text-amber-900">
              <strong>Esse contato pediu atendimento humano.</strong> Responda direto pelo WhatsApp do número conectado. (Inbox de resposta dentro do sistema vem na próxima atualização.)
            </div>
          )}
          {selected.lead_id && (
            <div className="mt-4 p-3 bg-emerald-50 border border-emerald-200 rounded-lg text-sm text-emerald-900">
              ✓ Esse contato virou um <strong>lead no CRM</strong>. Veja em Leads → Visão Geral.
            </div>
          )}
        </Card>
      </div>
    )
  }

  return (
    <div className="space-y-5">
      <Card className="p-5 bg-gradient-to-r from-green-50 to-emerald-50 border-green-200">
        <div className="flex items-start gap-3">
          <MessageSquare className="h-5 w-5 text-green-600 flex-shrink-0 mt-0.5" />
          <div>
            <h3 className="font-semibold text-green-900 text-sm">Conversas do bot</h3>
            <p className="text-xs text-green-900 mt-1">
              Aqui ficam todas as conversas que o bot teve com seus clientes. Marcadas como <strong>"Aguarda você"</strong> são as que pediram atendimento humano — você precisa responder.
            </p>
          </div>
        </div>
      </Card>

      {/* Filters */}
      <div className="flex gap-2 flex-wrap">
        {[
          { v: "all",       label: "Todas" },
          { v: "handoff",   label: "Aguardando você" },
          { v: "active",    label: "Em andamento" },
          { v: "completed", label: "Concluídas" },
        ].map((f) => (
          <button
            key={f.v}
            onClick={() => setFilter(f.v)}
            className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${
              filter === f.v ? "bg-purple-600 text-white" : "bg-white border border-slate-200 text-slate-700 hover:bg-slate-50"
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="flex justify-center py-10"><Loader2 className="h-6 w-6 text-purple-500 animate-spin" /></div>
      ) : sessions.length === 0 ? (
        <Card className="p-10 text-center border-dashed">
          <MessageSquare className="h-12 w-12 text-slate-300 mx-auto mb-3" />
          <p className="text-sm font-medium text-slate-700">Nenhuma conversa ainda</p>
          <p className="text-xs text-slate-500 mt-1">Quando alguém mandar mensagem no WhatsApp conectado, vai aparecer aqui.</p>
        </Card>
      ) : (
        <div className="space-y-2">
          {sessions.map((s) => {
            const meta = STATUS_META[s.status]
            const Icon = meta.icon
            return (
              <button
                key={s.id}
                onClick={() => loadMessages(s)}
                className="w-full text-left"
              >
                <Card className="p-4 hover:shadow-md hover:border-purple-300 transition-all">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-3 min-w-0 flex-1">
                      <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center flex-shrink-0">
                        <User className="h-5 w-5 text-slate-500" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <p className="font-semibold text-sm text-slate-900 truncate">{s.contact_name || formatPhone(s.phone)}</p>
                          <Badge className={`${meta.color} text-xs gap-1`}>
                            <Icon className="h-3 w-3" /> {meta.label}
                          </Badge>
                          {s.lead_id && <Badge className="bg-emerald-100 text-emerald-700 border-emerald-200 text-xs">Lead</Badge>}
                        </div>
                        <p className="text-xs text-slate-500 mt-0.5">{formatPhone(s.phone)} · {s.flow_name || "Bot apagado"}</p>
                        {s.last_message && (
                          <p className="text-sm text-slate-600 mt-1.5 truncate">{s.last_message}</p>
                        )}
                      </div>
                    </div>
                    <span className="text-xs text-slate-400 flex-shrink-0">{timeAgo(s.last_message_at)}</span>
                  </div>
                </Card>
              </button>
            )
          })}
        </div>
      )}
    </div>
  )
}
