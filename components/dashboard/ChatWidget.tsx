"use client"

import { useState, useEffect, useRef, useCallback } from "react"
import { MessageCircle, X, Send, Loader2, CheckCheck, ChevronDown, FileDown } from "lucide-react"
import { useAuth } from "@/contexts/AuthContext"
import { downloadAttachment, formatFileSize } from "@/components/dashboard/AdminSupportPanel"

function playNotificationSound() {
  try {
    const ctx = new (window.AudioContext || (window as any).webkitAudioContext)()
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.connect(gain)
    gain.connect(ctx.destination)
    osc.frequency.setValueAtTime(880, ctx.currentTime)
    osc.frequency.setValueAtTime(1100, ctx.currentTime + 0.1)
    gain.gain.setValueAtTime(0.3, ctx.currentTime)
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.4)
    osc.start(ctx.currentTime)
    osc.stop(ctx.currentTime + 0.4)
  } catch {}
}

interface Message {
  id: string
  ticket_id: string
  sender_id: string
  sender_role: "user" | "master"
  message: string
  created_at: string
  sender_name?: string
  attachment_name?: string | null
  attachment_size?: number | null
}

export default function ChatWidget() {
  const { accessToken, user, isLoading: authLoading } = useAuth()
  const [open, setOpen] = useState(false)
  const [ticketId, setTicketId] = useState<string | null>(null)
  const [messages, setMessages] = useState<Message[]>([])
  const [input, setInput] = useState("")
  const [sending, setSending] = useState(false)
  const [loading, setLoading] = useState(false)
  const [unread, setUnread] = useState(0)
  const [lastCount, setLastCount] = useState(0)
  const bottomRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const pollRef = useRef<NodeJS.Timeout | null>(null)

  const headers = useCallback(
    () => ({ "Content-Type": "application/json", Authorization: `Bearer ${accessToken}` }),
    [accessToken]
  )

  const scrollToBottom = () => {
    setTimeout(() => bottomRef.current?.scrollIntoView({ behavior: "smooth" }), 50)
  }

  const fetchMessages = useCallback(async (tid: string, silent = false) => {
    if (!accessToken || !tid) return
    try {
      const res = await fetch(`/api/support/messages?ticket_id=${tid}`, { headers: headers() })
      const data = await res.json()
      if (data.messages) {
        setMessages((prev) => {
          if (data.messages.length > prev.length) {
            const newMsgs = data.messages.slice(prev.length)
            const hasNewFromMaster = newMsgs.some((m: Message) => m.sender_role === "master")
            if (hasNewFromMaster && silent) playNotificationSound()
            if (data.messages.length !== prev.length) scrollToBottom()
          }
          return data.messages
        })
      }
    } catch {}
  }, [accessToken, headers])

  const openChat = async () => {
    if (!accessToken) return
    setOpen(true)
    setLoading(true)
    try {
      let tid = ticketId
      if (!tid) {
        const res = await fetch("/api/support/ticket", { headers: headers() })
        const data = await res.json()
        if (data.ticket) {
          tid = data.ticket.id
          setTicketId(tid!)
        } else {
          const create = await fetch("/api/support/ticket", {
            method: "POST",
            headers: headers(),
          })
          const created = await create.json()
          tid = created.ticket?.id
          setTicketId(tid!)
        }
      }
      if (tid) {
        await fetchMessages(tid)
        setUnread(0)
      }
    } catch {}
    setLoading(false)
    setTimeout(() => inputRef.current?.focus(), 200)
  }

  const sendMessage = async () => {
    if (!input.trim() || sending || !ticketId) return
    const text = input.trim()
    setInput("")
    setSending(true)

    const optimistic: Message = {
      id: `tmp-${Date.now()}`,
      ticket_id: ticketId,
      sender_id: user?.id || "",
      sender_role: "user",
      message: text,
      created_at: new Date().toISOString(),
    }
    setMessages((prev) => [...prev, optimistic])
    scrollToBottom()

    try {
      await fetch("/api/support/messages", {
        method: "POST",
        headers: headers(),
        body: JSON.stringify({ ticket_id: ticketId, message: text }),
      })
      await fetchMessages(ticketId)
    } catch {}
    setSending(false)
  }

  useEffect(() => {
    if (!accessToken || user?.role === "master" || authLoading) return

    const checkUnread = async () => {
      try {
        const res = await fetch("/api/support/unread", { headers: { Authorization: `Bearer ${accessToken}` } })
        const data = await res.json()
        const count = data.unread || 0
        if (count > lastCount && !open) {
          setUnread(count)
          playNotificationSound()
        }
        setLastCount(count)
      } catch {}
    }

    const interval = setInterval(checkUnread, 8000)
    checkUnread()
    return () => clearInterval(interval)
  }, [accessToken, user, authLoading, open, lastCount])

  useEffect(() => {
    if (!open || !ticketId || !accessToken) return
    pollRef.current = setInterval(() => fetchMessages(ticketId, true), 3000)
    return () => {
      if (pollRef.current) clearInterval(pollRef.current)
    }
  }, [open, ticketId, accessToken, fetchMessages])

  useEffect(() => {
    if (open && messages.length > 0) scrollToBottom()
  }, [open])

  if (authLoading || !user || user.role === "master") return null

  const formatTime = (iso: string) =>
    new Intl.DateTimeFormat("pt-BR", { hour: "2-digit", minute: "2-digit", timeZone: "America/Sao_Paulo" }).format(new Date(iso))

  return (
    <>
      {open && (
        <div className="fixed bottom-24 right-4 sm:right-6 w-[calc(100vw-2rem)] sm:w-[380px] bg-white rounded-2xl shadow-2xl border border-slate-200 z-[9999] flex flex-col"
          style={{ maxHeight: "520px", minHeight: "320px" }}
        >
          <div className="flex items-center gap-3 px-4 py-3 bg-gradient-to-r from-purple-600 to-violet-600 rounded-t-2xl">
            <div className="relative">
              <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center text-white font-bold text-sm">CEO</div>
              <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-400 rounded-full border-2 border-white" />
            </div>
            <div className="flex-1">
              <p className="text-white font-semibold text-sm">Suporte QR Flow</p>
              <p className="text-purple-200 text-xs">Gabriel · CEO · Online</p>
            </div>
            <button onClick={() => setOpen(false)} className="text-white/80 hover:text-white transition-colors">
              <ChevronDown className="h-5 w-5" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-slate-50" style={{ minHeight: 0 }}>
            {loading ? (
              <div className="flex items-center justify-center h-full">
                <Loader2 className="h-6 w-6 text-purple-600 animate-spin" />
              </div>
            ) : messages.length === 0 ? (
              <div className="text-center py-8">
                <MessageCircle className="h-10 w-10 text-slate-300 mx-auto mb-3" />
                <p className="text-sm text-slate-500 font-medium">Olá! Como posso ajudar?</p>
                <p className="text-xs text-slate-400 mt-1">Envie uma mensagem e o CEO responderá em breve.</p>
              </div>
            ) : (
              messages.map((msg) => {
                const isMe = msg.sender_role === "user"
                return (
                  <div key={msg.id} className={`flex ${isMe ? "justify-end" : "justify-start"}`}>
                    <div className={`max-w-[75%] rounded-2xl px-3 py-2 ${
                      isMe
                        ? "bg-purple-600 text-white rounded-br-md"
                        : "bg-white text-slate-800 rounded-bl-md border border-slate-200 shadow-sm"
                    }`}>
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
                        {!isMe && <span className="font-medium mr-1">CEO</span>}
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

          <div className="p-3 border-t border-slate-200 bg-white rounded-b-2xl">
            <div className="flex gap-2">
              <input
                ref={inputRef}
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && !e.shiftKey && sendMessage()}
                placeholder="Digite sua mensagem..."
                className="flex-1 px-3 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 bg-slate-50"
                maxLength={500}
              />
              <button
                onClick={sendMessage}
                disabled={!input.trim() || sending}
                className="w-10 h-10 rounded-xl bg-purple-600 hover:bg-purple-700 disabled:opacity-50 flex items-center justify-center transition-colors flex-shrink-0"
              >
                {sending ? <Loader2 className="h-4 w-4 text-white animate-spin" /> : <Send className="h-4 w-4 text-white" />}
              </button>
            </div>
            <p className="text-[10px] text-slate-400 mt-1 text-center">Atendimento em horário comercial · Seg-Sex 9h–18h</p>
          </div>
        </div>
      )}

      <button
        onClick={() => (open ? setOpen(false) : openChat())}
        className="fixed bottom-6 right-4 sm:right-6 w-14 h-14 rounded-full bg-gradient-to-br from-purple-600 to-violet-700 shadow-lg hover:shadow-xl hover:scale-105 active:scale-95 transition-all z-[9999] flex items-center justify-center"
        title="Falar com o CEO"
      >
        {open ? (
          <X className="h-6 w-6 text-white" />
        ) : (
          <>
            <MessageCircle className="h-6 w-6 text-white" />
            {unread > 0 && (
              <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 rounded-full text-white text-[10px] font-bold flex items-center justify-center">
                {unread > 9 ? "9+" : unread}
              </span>
            )}
          </>
        )}
      </button>
    </>
  )
}
