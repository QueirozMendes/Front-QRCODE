"use client"

import { useState, useEffect, useRef, useCallback } from "react"
import { MessageCircle, Send, Loader2, CheckCheck, X, RefreshCw, CheckCircle, Clock, UserCircle2, ChevronLeft, Paperclip, FileDown } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useAuth } from "@/contexts/AuthContext"

function playPing() {
  try {
    const ctx = new (window.AudioContext || (window as any).webkitAudioContext)()
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.connect(gain); gain.connect(ctx.destination)
    osc.frequency.setValueAtTime(660, ctx.currentTime)
    osc.frequency.setValueAtTime(880, ctx.currentTime + 0.12)
    osc.frequency.setValueAtTime(1100, ctx.currentTime + 0.22)
    gain.gain.setValueAtTime(0.35, ctx.currentTime)
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.5)
    osc.start(); osc.stop(ctx.currentTime + 0.5)
  } catch {}
}

interface Ticket {
  id: string; user_id: string; status: string
  last_message_at: string; unread_by_master: number
  user_name: string; user_email: string; user_plan: string
  last_message: string; message_count: number
}

interface Message {
  id: string; ticket_id: string; sender_id: string
  sender_role: "user" | "master"; message: string
  created_at: string; sender_name: string
  attachment_name?: string | null; attachment_size?: number | null
}

export function formatFileSize(bytes?: number | null) {
  if (!bytes) return ""
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

export async function downloadAttachment(messageId: string, fileName: string, token: string) {
  const res = await fetch(`/api/support/attachment?message_id=${messageId}`, {
    headers: { Authorization: `Bearer ${token}` },
  })
  if (!res.ok) return
  const blob = await res.blob()
  const url = URL.createObjectURL(blob)
  const a = document.createElement("a")
  a.href = url
  a.download = fileName || "arquivo"
  document.body.appendChild(a)
  a.click()
  a.remove()
  URL.revokeObjectURL(url)
}

export default function AdminSupportPanel() {
  const { accessToken } = useAuth()
  const [tickets, setTickets] = useState<Ticket[]>([])
  const [selectedTicket, setSelectedTicket] = useState<Ticket | null>(null)
  const [messages, setMessages] = useState<Message[]>([])
  const [input, setInput] = useState("")
  const [sending, setSending] = useState(false)
  const [loadingTickets, setLoadingTickets] = useState(true)
  const [loadingMsgs, setLoadingMsgs] = useState(false)
  const [statusFilter, setStatusFilter] = useState<"open" | "closed" | "all">("open")
  const [totalUnread, setTotalUnread] = useState(0)
  const [uploading, setUploading] = useState(false)
  const [uploadError, setUploadError] = useState("")
  const bottomRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const prevUnreadRef = useRef(0)
  const pollRef = useRef<NodeJS.Timeout | null>(null)

  const headers = useCallback(() => ({
    "Content-Type": "application/json",
    Authorization: `Bearer ${accessToken}`,
  }), [accessToken])

  const fetchTickets = useCallback(async (silent = false) => {
    if (!accessToken) return
    if (!silent) setLoadingTickets(true)
    try {
      const res = await fetch(`/api/support/tickets?status=${statusFilter}`, { headers: headers() })
      const data = await res.json()
      const list: Ticket[] = data.tickets || []
      const unread = data.total_unread || 0

      if (unread > prevUnreadRef.current && silent) playPing()
      prevUnreadRef.current = unread
      setTotalUnread(unread)
      setTickets(list)

      if (selectedTicket) {
        const updated = list.find(t => t.id === selectedTicket.id)
        if (updated) setSelectedTicket(updated)
      }
    } catch {}
    if (!silent) setLoadingTickets(false)
  }, [accessToken, statusFilter, selectedTicket, headers])

  const fetchMessages = useCallback(async (ticketId: string, silent = false) => {
    if (!accessToken) return
    if (!silent) setLoadingMsgs(true)
    try {
      const res = await fetch(`/api/support/messages?ticket_id=${ticketId}`, { headers: headers() })
      const data = await res.json()
      if (data.messages) {
        setMessages(prev => {
          if (data.messages.length > prev.length && silent) {
            const newMsgs = data.messages.slice(prev.length)
            if (newMsgs.some((m: Message) => m.sender_role === "user")) playPing()
            setTimeout(() => bottomRef.current?.scrollIntoView({ behavior: "smooth" }), 50)
          }
          return data.messages
        })
        setTickets(prev => prev.map(t => t.id === ticketId ? { ...t, unread_by_master: 0 } : t))
        setTotalUnread(prev => Math.max(0, prev - (selectedTicket?.unread_by_master || 0)))
      }
    } catch {}
    if (!silent) setLoadingMsgs(false)
  }, [accessToken, headers, selectedTicket])

  useEffect(() => { fetchTickets() }, [statusFilter, accessToken])

  useEffect(() => {
    const interval = setInterval(() => {
      fetchTickets(true)
      if (selectedTicket) fetchMessages(selectedTicket.id, true)
    }, 4000)
    return () => clearInterval(interval)
  }, [fetchTickets, fetchMessages, selectedTicket])

  const openTicket = async (ticket: Ticket) => {
    setSelectedTicket(ticket)
    setMessages([])
    await fetchMessages(ticket.id)
    setTimeout(() => {
      bottomRef.current?.scrollIntoView({ behavior: "instant" })
      inputRef.current?.focus()
    }, 100)
  }

  const sendReply = async () => {
    if (!input.trim() || sending || !selectedTicket) return
    const text = input.trim()
    setInput("")
    setSending(true)

    const optimistic: Message = {
      id: `tmp-${Date.now()}`,
      ticket_id: selectedTicket.id,
      sender_id: "master",
      sender_role: "master",
      message: text,
      created_at: new Date().toISOString(),
      sender_name: "CEO",
    }
    setMessages(prev => [...prev, optimistic])
    setTimeout(() => bottomRef.current?.scrollIntoView({ behavior: "smooth" }), 50)

    try {
      await fetch("/api/support/messages", {
        method: "POST",
        headers: headers(),
        body: JSON.stringify({ ticket_id: selectedTicket.id, message: text }),
      })
      await fetchMessages(selectedTicket.id, true)
    } catch {}
    setSending(false)
  }

  const sendFile = async (file: File) => {
    if (!selectedTicket || uploading || !accessToken) return
    setUploadError("")
    if (file.size > 10 * 1024 * 1024) {
      setUploadError("Arquivo muito grande (máximo 10 MB)")
      return
    }
    setUploading(true)
    try {
      const form = new FormData()
      form.append("ticket_id", selectedTicket.id)
      form.append("file", file)
      const res = await fetch("/api/support/attachment", {
        method: "POST",
        headers: { Authorization: `Bearer ${accessToken}` },
        body: form,
      })
      if (!res.ok) {
        const data = await res.json().catch(() => ({}))
        setUploadError(data.error || "Falha ao enviar arquivo")
      } else {
        await fetchMessages(selectedTicket.id, true)
        setTimeout(() => bottomRef.current?.scrollIntoView({ behavior: "smooth" }), 50)
      }
    } catch {
      setUploadError("Falha ao enviar arquivo")
    }
    setUploading(false)
    if (fileInputRef.current) fileInputRef.current.value = ""
  }

  const closeTicket = async (ticketId: string) => {
    try {
      await fetch("/api/support/ticket", {
        method: "PATCH",
        headers: headers(),
        body: JSON.stringify({ ticket_id: ticketId, status: "closed" }),
      })
      if (selectedTicket?.id === ticketId) setSelectedTicket(null)
      await fetchTickets()
    } catch {}
  }

  const reopenTicket = async (ticketId: string) => {
    try {
      await fetch("/api/support/ticket", {
        method: "PATCH",
        headers: headers(),
        body: JSON.stringify({ ticket_id: ticketId, status: "open" }),
      })
      await fetchTickets()
    } catch {}
  }

  const formatTime = (iso: string) =>
    new Intl.DateTimeFormat("pt-BR", { hour: "2-digit", minute: "2-digit", timeZone: "America/Sao_Paulo" }).format(new Date(iso))

  const formatDate = (iso: string) =>
    new Intl.DateTimeFormat("pt-BR", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit", timeZone: "America/Sao_Paulo" }).format(new Date(iso))

  const PLAN_COLOR: Record<string, string> = {
    master_hub: "bg-amber-100 text-amber-800",
    avancado: "bg-purple-100 text-purple-800",
    start: "bg-blue-100 text-blue-800",
    trial: "bg-slate-100 text-slate-600",
  }

  return (
    <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden" style={{ minHeight: "520px" }}>
      <div className="flex items-center justify-between px-5 py-4 border-b border-slate-200 bg-gradient-to-r from-slate-50 to-slate-100">
        <div className="flex items-center gap-3">
          <MessageCircle className="h-5 w-5 text-purple-600" />
          <h2 className="font-bold text-slate-900">Suporte ao Vivo</h2>
          {totalUnread > 0 && (
            <span className="px-2 py-0.5 bg-red-500 text-white text-xs font-bold rounded-full animate-pulse">
              {totalUnread} nova{totalUnread !== 1 ? "s" : ""}
            </span>
          )}
        </div>
        <div className="flex gap-1">
          {(["open", "closed", "all"] as const).map(s => (
            <button
              key={s}
              onClick={() => { setStatusFilter(s); setSelectedTicket(null) }}
              className={`px-3 py-1 rounded-lg text-xs font-medium transition-colors ${statusFilter === s ? "bg-purple-600 text-white" : "bg-white text-slate-600 hover:bg-slate-100 border border-slate-200"}`}
            >
              {s === "open" ? "Abertos" : s === "closed" ? "Fechados" : "Todos"}
            </button>
          ))}
        </div>
      </div>

      <div className="flex h-[480px]">
        <div className={`${selectedTicket ? "hidden sm:flex" : "flex"} flex-col w-full sm:w-72 border-r border-slate-200 bg-slate-50 overflow-y-auto flex-shrink-0`}>
          {loadingTickets ? (
            <div className="flex items-center justify-center h-full">
              <Loader2 className="h-5 w-5 text-purple-600 animate-spin" />
            </div>
          ) : tickets.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-center px-6">
              <MessageCircle className="h-10 w-10 text-slate-300 mb-3" />
              <p className="text-sm text-slate-500 font-medium">Nenhum chamado {statusFilter === "open" ? "aberto" : statusFilter === "closed" ? "fechado" : ""}</p>
              <p className="text-xs text-slate-400 mt-1">Os usuários aparecerão aqui quando enviarem mensagens</p>
            </div>
          ) : (
            tickets.map(ticket => (
              <button
                key={ticket.id}
                onClick={() => openTicket(ticket)}
                className={`w-full text-left px-4 py-3 border-b border-slate-200 transition-colors ${selectedTicket?.id === ticket.id ? "bg-purple-50 border-l-4 border-l-purple-600" : "hover:bg-white"}`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 mb-0.5">
                      <p className="text-sm font-semibold text-slate-900 truncate">{ticket.user_name || ticket.user_email}</p>
                      {ticket.unread_by_master > 0 && (
                        <span className="shrink-0 w-5 h-5 bg-red-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center">
                          {ticket.unread_by_master}
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-slate-500 truncate">{ticket.last_message || "Sem mensagens"}</p>
                    <div className="flex items-center gap-2 mt-1">
                      <span className={`text-[10px] px-1.5 py-0.5 rounded font-medium ${PLAN_COLOR[ticket.user_plan] || "bg-slate-100 text-slate-600"}`}>
                        {ticket.user_plan?.replace("_", " ") || "trial"}
                      </span>
                      <span className="text-[10px] text-slate-400">{formatDate(ticket.last_message_at)}</span>
                    </div>
                  </div>
                </div>
              </button>
            ))
          )}
        </div>

        <div className={`${selectedTicket ? "flex" : "hidden sm:flex"} flex-col flex-1 min-w-0`}>
          {!selectedTicket ? (
            <div className="flex flex-col items-center justify-center h-full text-center px-8">
              <div className="w-16 h-16 rounded-full bg-purple-100 flex items-center justify-center mb-4">
                <MessageCircle className="h-8 w-8 text-purple-600" />
              </div>
              <p className="text-base font-semibold text-slate-700">Selecione um chamado</p>
              <p className="text-sm text-slate-400 mt-1">Clique em um usuário para ver a conversa</p>
            </div>
          ) : (
            <>
              <div className="flex items-center gap-3 px-4 py-3 border-b border-slate-200 bg-white">
                <button onClick={() => setSelectedTicket(null)} className="sm:hidden text-slate-500 hover:text-slate-700">
                  <ChevronLeft className="h-5 w-5" />
                </button>
                <div className="w-9 h-9 rounded-full bg-purple-100 flex items-center justify-center flex-shrink-0">
                  <UserCircle2 className="h-5 w-5 text-purple-600" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-slate-900 truncate">{selectedTicket.user_name || selectedTicket.user_email}</p>
                  <p className="text-xs text-slate-500 truncate">{selectedTicket.user_email}</p>
                </div>
                <div className="flex gap-2 flex-shrink-0">
                  {selectedTicket.status === "open" ? (
                    <Button
                      size="sm"
                      variant="outline"
                      className="h-8 text-xs gap-1 border-slate-300 text-slate-600"
                      onClick={() => closeTicket(selectedTicket.id)}
                    >
                      <CheckCircle className="h-3.5 w-3.5" />
                      Resolver
                    </Button>
                  ) : (
                    <Button
                      size="sm"
                      variant="outline"
                      className="h-8 text-xs gap-1 border-slate-300 text-slate-600"
                      onClick={() => reopenTicket(selectedTicket.id)}
                    >
                      <RefreshCw className="h-3.5 w-3.5" />
                      Reabrir
                    </Button>
                  )}
                </div>
              </div>

              <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-slate-50" style={{ minHeight: 0 }}>
                {loadingMsgs ? (
                  <div className="flex items-center justify-center h-full">
                    <Loader2 className="h-5 w-5 text-purple-600 animate-spin" />
                  </div>
                ) : messages.length === 0 ? (
                  <div className="flex items-center justify-center h-full">
                    <p className="text-sm text-slate-400">Nenhuma mensagem ainda</p>
                  </div>
                ) : (
                  messages.map(msg => {
                    const isMe = msg.sender_role === "master"
                    return (
                      <div key={msg.id} className={`flex ${isMe ? "justify-end" : "justify-start"}`}>
                        <div className={`max-w-[75%] rounded-2xl px-3 py-2 ${isMe ? "bg-purple-600 text-white rounded-br-md" : "bg-white text-slate-800 rounded-bl-md border border-slate-200 shadow-sm"}`}>
                          {msg.attachment_name ? (
                            <button
                              onClick={() => downloadAttachment(msg.id, msg.attachment_name!, accessToken || "")}
                              className={`flex items-center gap-2 text-sm font-medium underline-offset-2 hover:underline ${isMe ? "text-white" : "text-purple-700"}`}
                            >
                              <FileDown className="h-4 w-4 flex-shrink-0" />
                              <span className="break-all text-left">{msg.attachment_name}</span>
                              <span className={`text-[10px] ${isMe ? "text-purple-200" : "text-slate-400"}`}>{formatFileSize(msg.attachment_size)}</span>
                            </button>
                          ) : (
                            <p className="text-sm leading-relaxed break-words">{msg.message}</p>
                          )}
                          <p className={`text-[10px] mt-1 ${isMe ? "text-purple-200 text-right" : "text-slate-400"}`}>
                            {!isMe && <span className="font-medium mr-1">{msg.sender_name}</span>}
                            {!msg.id.startsWith("tmp-") ? formatTime(msg.created_at) : "enviando..."}
                            {isMe && !msg.id.startsWith("tmp-") && <CheckCheck className="inline h-3 w-3 ml-1" />}
                          </p>
                        </div>
                      </div>
                    )
                  })
                )}
                <div ref={bottomRef} />
              </div>

              {selectedTicket.status === "open" ? (
                <div className="p-3 border-t border-slate-200 bg-white">
                  {uploadError && <p className="text-xs text-red-600 mb-2">{uploadError}</p>}
                  <div className="flex gap-2">
                    <input
                      ref={fileInputRef}
                      type="file"
                      className="hidden"
                      onChange={e => { const f = e.target.files?.[0]; if (f) sendFile(f) }}
                    />
                    <button
                      onClick={() => fileInputRef.current?.click()}
                      disabled={uploading}
                      title="Anexar arquivo (máx. 10 MB)"
                      className="w-10 h-10 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 disabled:opacity-50 flex items-center justify-center transition-colors flex-shrink-0"
                    >
                      {uploading ? <Loader2 className="h-4 w-4 text-purple-600 animate-spin" /> : <Paperclip className="h-4 w-4 text-slate-600" />}
                    </button>
                    <input
                      ref={inputRef}
                      type="text"
                      value={input}
                      onChange={e => setInput(e.target.value)}
                      onKeyDown={e => e.key === "Enter" && !e.shiftKey && sendReply()}
                      placeholder="Responder..."
                      className="flex-1 px-3 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 bg-slate-50"
                      maxLength={500}
                    />
                    <button
                      onClick={sendReply}
                      disabled={!input.trim() || sending}
                      className="w-10 h-10 rounded-xl bg-purple-600 hover:bg-purple-700 disabled:opacity-50 flex items-center justify-center transition-colors flex-shrink-0"
                    >
                      {sending ? <Loader2 className="h-4 w-4 text-white animate-spin" /> : <Send className="h-4 w-4 text-white" />}
                    </button>
                  </div>
                </div>
              ) : (
                <div className="p-3 border-t border-slate-200 bg-slate-100 text-center">
                  <p className="text-xs text-slate-500 flex items-center justify-center gap-1">
                    <CheckCircle className="h-3.5 w-3.5 text-green-600" /> Chamado resolvido
                  </p>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  )
}
