"use client"

import { useEffect, useRef, useState } from "react"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { MessageSquare, User, Loader2, CheckCircle, Clock, UserCog, XCircle, Phone, ChevronLeft, Send, RefreshCw, Bot, ImageIcon, X, Smartphone, Mic, Square } from "lucide-react"
import { swalConfirm, swalError } from "@/lib/swal"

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
  image_url: string | null
  audio_url: string | null
  source: "bot" | "dashboard" | "phone" | null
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
  const [replyText, setReplyText] = useState("")
  const [sending, setSending] = useState(false)
  const [updatingStatus, setUpdatingStatus] = useState(false)
  const [pendingImage, setPendingImage] = useState<{ dataUrl: string; name: string } | null>(null)
  const [pendingAudio, setPendingAudio] = useState<{ dataUrl: string; name: string; size: number } | null>(null)
  const [recording, setRecording] = useState(false)
  const recorderRef = useRef<MediaRecorder | null>(null)
  const recordedChunksRef = useRef<Blob[]>([])
  const recorderStreamRef = useRef<MediaStream | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const messagesEndRef = useRef<HTMLDivElement>(null)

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

  // Poll for new messages every 2s when a conversation is open (near-realtime
  // mirror of the user's phone — captures both bot replies and messages the
  // user sends from their own WhatsApp app).
  useEffect(() => {
    if (!selected) return
    const interval = setInterval(() => loadMessages(selected, true), 2000)
    return () => clearInterval(interval)
  }, [selected?.id])

  // Also refresh the sessions list periodically so new conversations show up
  // without manual refresh.
  useEffect(() => {
    if (selected) return
    const interval = setInterval(() => load(), 5000)
    return () => clearInterval(interval)
  }, [selected, filter])

  // Auto-scroll to bottom when messages change
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }, [messages.length])

  const requestedSessionRef = useRef<string | null>(null)
  async function loadMessages(s: Session, silent = false) {
    if (!silent) {
      setSelected(s)
      setLoadingMessages(true)
      requestedSessionRef.current = s.id
    }
    const reqId = s.id
    try {
      const res = await fetch(`/api/whatsapp-bot/sessions/${s.id}`, { headers: authHeader() })
      const data = await res.json()
      // Drop stale responses if the user switched conversations
      if (requestedSessionRef.current !== reqId) return
      setMessages(data.messages || [])
      if (data.session && silent) {
        // Keep status in sync if it changed server-side
        setSelected((prev) => prev && prev.id === reqId ? { ...prev, status: data.session.status } : prev)
      }
    } catch (err) {
      console.error(err)
    } finally {
      if (!silent && requestedSessionRef.current === reqId) setLoadingMessages(false)
    }
  }

  async function handleImagePick(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    e.target.value = "" // permite re-selecionar o mesmo arquivo
    if (!file) return
    if (!file.type.startsWith("image/")) {
      swalError("Arquivo inválido", "Selecione uma imagem (jpg, png, webp).")
      return
    }
    if (file.size > 5 * 1024 * 1024) {
      swalError("Imagem muito grande", "O limite é 5MB.")
      return
    }
    const reader = new FileReader()
    reader.onload = () => setPendingImage({ dataUrl: String(reader.result), name: file.name })
    reader.onerror = () => swalError("Erro", "Não consegui ler o arquivo.")
    reader.readAsDataURL(file)
  }

  async function startRecording() {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      // PTT do WhatsApp só toca confiável em Opus (OGG/WebM). Se o navegador
      // do operador não suporta nenhum, abortamos com mensagem clara em vez
      // de gravar num formato que o servidor vai rejeitar depois.
      const candidates = ["audio/ogg;codecs=opus", "audio/webm;codecs=opus", "audio/webm"]
      const mimeType = candidates.find(
        (c) => typeof MediaRecorder !== "undefined" && MediaRecorder.isTypeSupported(c)
      )
      if (!mimeType) {
        stream.getTracks().forEach((t) => t.stop())
        swalError("Navegador incompatível", "Seu navegador não suporta gravar em Opus. Tente o Chrome ou Firefox.")
        return
      }
      const rec = new MediaRecorder(stream, { mimeType })
      recordedChunksRef.current = []
      recorderStreamRef.current = stream
      rec.ondataavailable = (e) => { if (e.data && e.data.size > 0) recordedChunksRef.current.push(e.data) }
      rec.onstop = () => {
        stream.getTracks().forEach((t) => t.stop())
        recorderStreamRef.current = null
        const blob = new Blob(recordedChunksRef.current, { type: rec.mimeType || "audio/webm" })
        recordedChunksRef.current = []
        if (blob.size === 0) { setRecording(false); return }
        if (blob.size > 5 * 1024 * 1024) {
          swalError("Áudio muito longo", "O limite é 5MB.")
          setRecording(false)
          return
        }
        const reader = new FileReader()
        reader.onload = () => {
          setPendingAudio({ dataUrl: String(reader.result), name: "gravacao", size: blob.size })
          setRecording(false)
        }
        reader.onerror = () => { swalError("Erro", "Falha ao processar gravação."); setRecording(false) }
        reader.readAsDataURL(blob)
      }
      recorderRef.current = rec
      rec.start()
      setRecording(true)
    } catch (err: any) {
      swalError("Sem acesso ao microfone", err?.message || "Permita o uso do microfone no navegador.")
    }
  }

  function stopRecording() {
    if (recorderRef.current && recorderRef.current.state !== "inactive") {
      recorderRef.current.stop()
    }
  }

  // Cleanup ao desmontar: garante que microfone e MediaRecorder são liberados
  // mesmo se o usuário sair da página/aba no meio de uma gravação.
  useEffect(() => {
    return () => {
      try {
        if (recorderRef.current && recorderRef.current.state !== "inactive") {
          recorderRef.current.stop()
        }
      } catch {}
      try {
        recorderStreamRef.current?.getTracks().forEach((t) => t.stop())
      } catch {}
      recorderStreamRef.current = null
      recorderRef.current = null
      recordedChunksRef.current = []
    }
  }, [])

  async function sendReply() {
    if (!selected) return
    const text = replyText.trim()
    if (!text && !pendingImage && !pendingAudio) return
    setSending(true)
    try {
      const res = await fetch(`/api/whatsapp-bot/sessions/${selected.id}/reply`, {
        method: "POST",
        headers: { "Content-Type": "application/json", ...authHeader() },
        body: JSON.stringify({
          text,
          imageUrl: pendingImage?.dataUrl || null,
          audioUrl: pendingAudio?.dataUrl || null,
        }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || "Erro ao enviar")
      setReplyText("")
      setPendingImage(null)
      setPendingAudio(null)
      // Optimistic update + refetch
      await loadMessages(selected, true)
      setSelected((prev) => prev ? { ...prev, status: "handoff" } : prev)
      load() // refresh list
    } catch (err: any) {
      swalError("Não consegui enviar", err.message || "Verifique se o WhatsApp está conectado.")
    } finally {
      setSending(false)
    }
  }

  async function changeStatus(status: "completed" | "handoff") {
    if (!selected) return
    if (status === "completed") {
      const result = await swalConfirm("Encerrar conversa?", "A conversa será marcada como concluída. Se o cliente mandar nova mensagem, um novo bot pode ser iniciado.")
      if (!result.isConfirmed) return
    }
    setUpdatingStatus(true)
    try {
      const res = await fetch(`/api/whatsapp-bot/sessions/${selected.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json", ...authHeader() },
        body: JSON.stringify({ status }),
      })
      if (!res.ok) throw new Error("Falha ao atualizar")
      setSelected((prev) => prev ? { ...prev, status } : prev)
      load()
    } catch (err: any) {
      swalError("Erro", err.message)
    } finally {
      setUpdatingStatus(false)
    }
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault()
      sendReply()
    }
  }

  if (selected) {
    const canReply = selected.status === "handoff" || selected.status === "active"
    return (
      <div className="space-y-4">
        <button onClick={() => { requestedSessionRef.current = null; setSelected(null); setMessages([]); setReplyText("") }} className="flex items-center gap-1 text-sm text-purple-600 hover:text-purple-700 font-medium">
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
            <div className="flex items-center gap-2 flex-wrap">
              <Badge className={STATUS_META[selected.status].color}>{STATUS_META[selected.status].label}</Badge>
              <Button variant="outline" size="sm" onClick={() => loadMessages(selected)} disabled={loadingMessages}>
                <RefreshCw className={`h-3.5 w-3.5 ${loadingMessages ? "animate-spin" : ""}`} />
              </Button>
              {(selected.status === "handoff" || selected.status === "active") && (
                <Button variant="outline" size="sm" onClick={() => changeStatus("completed")} disabled={updatingStatus}>
                  <CheckCircle className="h-3.5 w-3.5 mr-1" /> Encerrar
                </Button>
              )}
            </div>
          </div>

          {selected.status === "active" && (
            <div className="mt-4 p-3 bg-blue-50 border border-blue-200 rounded-lg text-xs text-blue-900 flex items-start gap-2">
              <Bot className="h-4 w-4 mt-0.5 flex-shrink-0" />
              <p>O bot está conversando com esse contato. Se você mandar uma mensagem agora, o bot pausa e você assume o atendimento.</p>
            </div>
          )}

          {loadingMessages ? (
            <div className="flex justify-center py-10"><Loader2 className="h-6 w-6 text-purple-500 animate-spin" /></div>
          ) : (
            <div className="mt-4 space-y-3 max-h-[450px] overflow-y-auto pr-1">
              {messages.map((m) => {
                const isOut = m.direction === "out"
                const showText = m.content && m.content !== "[imagem]" && m.content !== "[áudio]"
                return (
                  <div key={m.id} className={`flex ${isOut ? "justify-end" : "justify-start"}`}>
                    <div className={`max-w-[75%] rounded-2xl px-4 py-2.5 ${isOut ? "bg-purple-600 text-white" : "bg-slate-100 text-slate-900"}`}>
                      {m.image_url && (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={m.image_url} alt="" className="rounded-lg mb-2 max-h-64 max-w-full object-contain bg-black/10" />
                      )}
                      {m.audio_url && (
                        <audio controls src={m.audio_url} className="mb-2 max-w-full" preload="metadata" />
                      )}
                      {showText && <p className="text-sm whitespace-pre-wrap break-words">{m.content}</p>}
                      <div className={`flex items-center gap-1.5 text-xs mt-1 ${isOut ? "text-purple-200" : "text-slate-500"}`}>
                        {isOut && m.source === "phone" && (
                          <span className="flex items-center gap-0.5" title="Enviada do seu celular">
                            <Smartphone className="h-3 w-3" /> celular
                          </span>
                        )}
                        {/* source NULL em mensagens antigas era sempre bot — tratamos como bot */}
                        {isOut && (m.source === "bot" || m.source === null) && (
                          <span className="flex items-center gap-0.5" title="Resposta automática do bot">
                            <Bot className="h-3 w-3" /> bot
                          </span>
                        )}
                        <span>{timeAgo(m.created_at)}</span>
                      </div>
                    </div>
                  </div>
                )
              })}
              {messages.length === 0 && <p className="text-center text-sm text-slate-400 py-8">Sem mensagens</p>}
              <div ref={messagesEndRef} />
            </div>
          )}

          {canReply && (
            <div className="mt-4 pt-4 border-t border-slate-200">
              {pendingImage && (
                <div className="mb-2 flex items-center gap-2 p-2 bg-slate-50 border border-slate-200 rounded-lg">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={pendingImage.dataUrl} alt="" className="h-14 w-14 object-cover rounded" />
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-medium text-slate-700 truncate">{pendingImage.name}</p>
                    <p className="text-[11px] text-slate-500">Pronto pra enviar. Adicione uma legenda se quiser.</p>
                  </div>
                  <button onClick={() => setPendingImage(null)} className="p-1.5 hover:bg-slate-200 rounded" title="Remover">
                    <X className="h-4 w-4 text-slate-600" />
                  </button>
                </div>
              )}
              {pendingAudio && (
                <div className="mb-2 flex items-center gap-2 p-2 bg-slate-50 border border-slate-200 rounded-lg">
                  <div className="h-10 w-10 rounded bg-purple-100 flex items-center justify-center flex-shrink-0">
                    <Mic className="h-5 w-5 text-purple-600" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-medium text-slate-700 truncate">{pendingAudio.name}</p>
                    <audio controls src={pendingAudio.dataUrl} className="h-8 mt-1 max-w-full" />
                  </div>
                  <button onClick={() => setPendingAudio(null)} className="p-1.5 hover:bg-slate-200 rounded" title="Remover">
                    <X className="h-4 w-4 text-slate-600" />
                  </button>
                </div>
              )}
              {recording && (
                <div className="mb-2 flex items-center gap-2 p-2 bg-red-50 border border-red-200 rounded-lg">
                  <span className="h-2.5 w-2.5 rounded-full bg-red-500 animate-pulse" />
                  <p className="text-sm text-red-700 font-medium flex-1">Gravando áudio…</p>
                  <Button type="button" size="sm" variant="outline" onClick={stopRecording}>
                    <Square className="h-3.5 w-3.5 mr-1" /> Parar
                  </Button>
                </div>
              )}
              <div className="flex gap-2 items-end">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleImagePick}
                  className="hidden"
                />
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={sending || recording}
                  className="h-[60px] px-3"
                  title="Enviar imagem"
                >
                  <ImageIcon className="h-4 w-4" />
                </Button>
                <Button
                  type="button"
                  variant={recording ? "destructive" : "outline"}
                  size="sm"
                  onClick={recording ? stopRecording : startRecording}
                  disabled={sending}
                  className="h-[60px] px-3"
                  title={recording ? "Parar gravação" : "Gravar áudio"}
                >
                  {recording ? <Square className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
                </Button>
                <Textarea
                  value={replyText}
                  onChange={(e) => setReplyText(e.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder={pendingImage
                    ? "Legenda da imagem (opcional)…"
                    : pendingAudio
                      ? "Áudio pronto pra enviar"
                      : recording
                        ? "Gravando…"
                        : selected.status === "active"
                          ? "Digite pra assumir o atendimento (o bot vai pausar)…"
                          : "Sua resposta…"}
                  rows={2}
                  className="resize-none flex-1"
                  disabled={sending || recording}
                />
                <Button
                  onClick={sendReply}
                  disabled={sending || recording || (!replyText.trim() && !pendingImage && !pendingAudio)}
                  className="bg-purple-600 hover:bg-purple-700 h-[60px] px-4"
                >
                  {sending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
                </Button>
              </div>
              <p className="text-[11px] text-slate-400 mt-1.5">Enter envia · Shift+Enter quebra linha · Mensagens, fotos e áudios que você enviar pelo celular aparecem aqui automaticamente</p>
            </div>
          )}

          {(selected.status === "completed" || selected.status === "cancelled") && (
            <div className="mt-4 p-3 bg-slate-50 border border-slate-200 rounded-lg text-sm text-slate-700 flex items-center justify-between gap-3">
              <span>Conversa {selected.status === "completed" ? "encerrada" : "cancelada"}. Pra responder de novo, reabra.</span>
              <Button variant="outline" size="sm" onClick={() => changeStatus("handoff")} disabled={updatingStatus}>
                Reabrir
              </Button>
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
              Todas as conversas que o bot teve com seus clientes. As marcadas como <strong>"Aguarda você"</strong> pediram atendimento humano — clique e responda direto daqui. Quando você escreve numa conversa em andamento, o bot pausa automaticamente e você assume.
            </p>
          </div>
        </div>
      </Card>

      {/* Filters */}
      <div className="flex gap-2 flex-wrap items-center">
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
        <Button variant="outline" size="sm" onClick={load} disabled={loading} className="ml-auto">
          <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
        </Button>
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
