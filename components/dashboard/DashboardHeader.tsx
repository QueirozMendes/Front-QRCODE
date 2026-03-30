"use client"

import { useState, useEffect, useCallback } from "react"
import {
  Bell, Plus, X, CheckCheck, Trash2, RefreshCw,
  CheckCircle, XCircle, AlertTriangle, Info, Sparkles,
  MessageSquare, QrCode, Users, Zap, FolderOpen,
  Globe, Megaphone, Send, ArrowRight,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import Link from "next/link"
import { useAuth } from "@/contexts/AuthContext"

interface Notification {
  id: string
  title: string
  message: string
  type: string
  link: string
  read: boolean
  created_at: string
}

function formatTimeAgo(dateStr: string): string {
  const date = new Date(dateStr)
  const diffMs = Date.now() - date.getTime()
  const diffMin = Math.floor(diffMs / 60000)
  const diffHours = Math.floor(diffMs / 3600000)
  const diffDays = Math.floor(diffMs / 86400000)
  if (diffMin < 1) return "agora"
  if (diffMin < 60) return `${diffMin}min`
  if (diffHours < 24) return `${diffHours}h`
  if (diffDays === 1) return "1d"
  return `${diffDays}d`
}

const TYPE_CONFIG: Record<string, { icon: any; gradient: string; color: string }> = {
  success:          { icon: CheckCircle,  gradient: "from-emerald-400 to-green-500",  color: "#10b981" },
  error:            { icon: XCircle,      gradient: "from-red-400 to-rose-500",        color: "#ef4444" },
  warning:          { icon: AlertTriangle,gradient: "from-amber-400 to-orange-500",    color: "#f59e0b" },
  system:           { icon: Sparkles,     gradient: "from-violet-500 to-purple-600",   color: "#7c3aed" },
  signup:           { icon: Sparkles,     gradient: "from-violet-500 to-purple-600",   color: "#7c3aed" },
  campaign_created: { icon: Megaphone,    gradient: "from-blue-400 to-indigo-500",     color: "#3b82f6" },
  qr_created:       { icon: QrCode,       gradient: "from-blue-400 to-cyan-500",       color: "#06b6d4" },
  new_lead:         { icon: Users,        gradient: "from-emerald-400 to-teal-500",    color: "#10b981" },
  scan_milestone:   { icon: Zap,          gradient: "from-yellow-400 to-amber-500",    color: "#f59e0b" },
  team:             { icon: Users,        gradient: "from-teal-400 to-emerald-500",    color: "#14b8a6" },
  folder:           { icon: FolderOpen,   gradient: "from-orange-400 to-amber-500",    color: "#f97316" },
  broadcast:        { icon: Send,         gradient: "from-emerald-400 to-green-500",   color: "#10b981" },
  whatsapp:         { icon: MessageSquare,gradient: "from-green-400 to-emerald-500",   color: "#22c55e" },
  domain:           { icon: Globe,        gradient: "from-blue-400 to-indigo-500",     color: "#3b82f6" },
  automation:       { icon: Zap,          gradient: "from-violet-400 to-purple-500",   color: "#8b5cf6" },
  lead:             { icon: Users,        gradient: "from-emerald-400 to-teal-500",    color: "#10b981" },
}

function NotifAvatar({ type, size = "sm" }: { type: string; size?: "sm" | "md" }) {
  const cfg = TYPE_CONFIG[type] || TYPE_CONFIG["system"]
  const Icon = cfg.icon
  const dim = size === "sm" ? "w-9 h-9" : "w-10 h-10"
  const iconSize = size === "sm" ? "h-4 w-4" : "h-5 w-5"
  return (
    <div className={`${dim} rounded-xl bg-gradient-to-br ${cfg.gradient} flex items-center justify-center shrink-0 shadow-sm`}>
      <Icon className={`${iconSize} text-white`} strokeWidth={2.5} />
    </div>
  )
}

export default function DashboardHeader() {
  const { accessToken, isLoading: authLoading } = useAuth()
  const [showDropdown, setShowDropdown] = useState(false)
  const [showAllModal, setShowAllModal] = useState(false)
  const [notifications, setNotifications] = useState<Notification[]>([])
  const [allNotifications, setAllNotifications] = useState<Notification[]>([])
  const [unread, setUnread] = useState(0)
  const [total, setTotal] = useState(0)
  const [allLoading, setAllLoading] = useState(false)

  const authHeader = useCallback(() =>
    accessToken ? { Authorization: `Bearer ${accessToken}` } : {}
  , [accessToken])

  const fetchDropdown = useCallback(async () => {
    if (!accessToken) return
    try {
      const res = await fetch("/api/notifications", { headers: authHeader() })
      if (res.ok) {
        const data = await res.json()
        setNotifications(data.notifications || [])
        setUnread(data.unread ?? 0)
        setTotal(data.total ?? 0)
      }
    } catch {}
  }, [accessToken, authHeader])

  const fetchAll = async () => {
    setAllLoading(true)
    try {
      const res = await fetch("/api/notifications?all=true", { headers: authHeader() })
      if (res.ok) {
        const data = await res.json()
        setAllNotifications(data.notifications || [])
        setUnread(data.unread ?? 0)
        setTotal(data.total ?? 0)
      }
    } catch {}
    setAllLoading(false)
  }

  useEffect(() => {
    if (authLoading || !accessToken) return
    fetchDropdown()
    const interval = setInterval(fetchDropdown, 30000)
    return () => clearInterval(interval)
  }, [authLoading, accessToken, fetchDropdown])

  const patch = (body: object) =>
    fetch("/api/notifications", {
      method: "PATCH",
      headers: { ...authHeader(), "Content-Type": "application/json" },
      body: JSON.stringify(body),
    }).catch(() => {})

  const openAllModal = async () => {
    setShowDropdown(false)
    setShowAllModal(true)
    await fetchAll()
  }

  const markRead = (id: string) => {
    setNotifications(p => p.map(n => n.id === id ? { ...n, read: true } : n))
    setAllNotifications(p => p.map(n => n.id === id ? { ...n, read: true } : n))
    setUnread(p => Math.max(0, p - 1))
    patch({ action: "mark_read", notificationId: id })
  }

  const markAllRead = () => {
    setNotifications(p => p.map(n => ({ ...n, read: true })))
    setAllNotifications(p => p.map(n => ({ ...n, read: true })))
    setUnread(0)
    patch({ action: "mark_all_read" })
  }

  const deleteNotif = (id: string, wasUnread: boolean) => {
    setNotifications(p => p.filter(n => n.id !== id))
    setAllNotifications(p => p.filter(n => n.id !== id))
    setTotal(p => Math.max(0, p - 1))
    if (wasUnread) setUnread(p => Math.max(0, p - 1))
    patch({ action: "delete", notificationId: id })
  }

  const clearRead = () => {
    const readCount = allNotifications.filter(n => n.read).length
    setAllNotifications(p => p.filter(n => !n.read))
    setNotifications(p => p.filter(n => !n.read))
    setTotal(p => Math.max(0, p - readCount))
    patch({ action: "clear_read" })
  }

  const handleNotifClick = (notif: Notification) => {
    if (!notif.read) markRead(notif.id)
    setShowDropdown(false)
  }

  return (
    <>
      {/* ── Top bar ── */}
      <div className="sticky top-0 z-30 bg-white/95 backdrop-blur-sm border-b border-slate-100 px-4 sm:px-6 lg:px-8 py-3.5">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">Dashboard</h1>
            <p className="text-xs text-slate-400 mt-0.5 font-medium">Bem-vindo de volta!</p>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <Link href="/dashboard/criar">
              <Button className="bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-700 hover:to-purple-700 text-white shadow-md shadow-purple-200 font-semibold text-sm px-4">
                <Plus className="h-4 w-4 sm:mr-2" />
                <span className="hidden sm:inline">Criar QR Code</span>
              </Button>
            </Link>

            {/* Bell button */}
            <div className="relative">
              <button
                onClick={() => setShowDropdown(v => !v)}
                className="relative w-10 h-10 flex items-center justify-center rounded-xl border border-slate-200 bg-white hover:bg-slate-50 hover:border-slate-300 transition-all shadow-sm"
              >
                <Bell className="h-[18px] w-[18px] text-slate-500" />
                {unread > 0 && (
                  <span className="absolute -top-1.5 -right-1.5 min-w-[18px] h-[18px] flex items-center justify-center rounded-full bg-gradient-to-br from-red-500 to-rose-500 text-white text-[10px] font-bold px-1 leading-none shadow-sm shadow-red-200 ring-2 ring-white">
                    {unread > 9 ? "9+" : unread}
                  </span>
                )}
              </button>

              {/* ── Dropdown ── */}
              {showDropdown && (
                <>
                  <div className="fixed inset-0 z-40" onClick={() => setShowDropdown(false)} />
                  <div
                    className="absolute right-0 mt-2.5 w-[380px] z-50 rounded-2xl overflow-hidden flex flex-col"
                    style={{
                      maxHeight: "min(520px, calc(100vh - 90px))",
                      background: "#fff",
                      boxShadow: "0 20px 60px -10px rgba(0,0,0,0.18), 0 4px 16px -4px rgba(0,0,0,0.10)",
                    }}
                  >
                    {/* Gradient top bar */}
                    <div className="h-1 w-full bg-gradient-to-r from-violet-500 via-purple-500 to-fuchsia-500" />

                    {/* Header */}
                    <div className="px-5 pt-4 pb-3.5 flex items-center justify-between shrink-0 border-b border-slate-100">
                      <div>
                        <h3 className="font-bold text-slate-800 text-[15px] leading-none">Notificações</h3>
                        <p className="text-[11px] text-slate-400 mt-1.5 font-medium">
                          {unread > 0
                            ? <><span className="text-violet-600 font-semibold">{unread} não lida{unread !== 1 ? "s" : ""}</span> · {total} total</>
                            : <><span className="text-emerald-500 font-semibold">Tudo lido</span> · {total} total</>
                          }
                        </p>
                      </div>
                      <div className="flex items-center gap-0.5">
                        {unread > 0 && (
                          <button
                            onClick={markAllRead}
                            title="Marcar todas como lidas"
                            className="h-8 px-2.5 flex items-center gap-1.5 rounded-lg text-[11px] font-semibold text-violet-600 hover:bg-violet-50 transition-colors"
                          >
                            <CheckCheck className="h-3.5 w-3.5" />
                            Marcar lidas
                          </button>
                        )}
                        <button
                          onClick={() => setShowDropdown(false)}
                          className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-slate-100 text-slate-400 hover:text-slate-600 transition-colors ml-0.5"
                        >
                          <X className="h-4 w-4" />
                        </button>
                      </div>
                    </div>

                    {/* Notification list */}
                    <div className="overflow-y-auto flex-1">
                      {notifications.length === 0 ? (
                        <div className="py-14 text-center px-6">
                          <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-slate-100 to-slate-200 flex items-center justify-center mx-auto mb-3">
                            <Bell className="h-6 w-6 text-slate-400" />
                          </div>
                          <p className="text-[13px] font-semibold text-slate-500">Nenhuma notificação</p>
                          <p className="text-[11px] text-slate-400 mt-1">Suas atividades aparecem aqui</p>
                        </div>
                      ) : (
                        <div>
                          {notifications.map((n, i) => (
                            <div
                              key={n.id}
                              onClick={() => handleNotifClick(n)}
                              className={`group relative flex items-start gap-3.5 px-5 py-3.5 cursor-pointer transition-all duration-150 ${
                                !n.read
                                  ? "bg-violet-50/60 hover:bg-violet-50"
                                  : "hover:bg-slate-50/80"
                              } ${i !== notifications.length - 1 ? "border-b border-slate-100/80" : ""}`}
                            >
                              {/* Unread left bar */}
                              {!n.read && (
                                <div className="absolute left-0 top-3 bottom-3 w-0.5 rounded-r-full bg-gradient-to-b from-violet-500 to-purple-500" />
                              )}

                              <NotifAvatar type={n.type} size="sm" />

                              <div className="flex-1 min-w-0">
                                <div className="flex items-start justify-between gap-2">
                                  <p className={`text-[13px] leading-snug line-clamp-1 ${!n.read ? "font-bold text-slate-800" : "font-semibold text-slate-600"}`}>
                                    {n.title}
                                  </p>
                                  <span className="text-[10px] text-slate-400 font-medium shrink-0 mt-0.5">{formatTimeAgo(n.created_at)}</span>
                                </div>
                                {n.message && (
                                  <p className="text-[11px] text-slate-500 line-clamp-2 mt-1 leading-relaxed">{n.message}</p>
                                )}
                              </div>

                              {/* Unread dot */}
                              {!n.read && (
                                <div className="w-2 h-2 rounded-full bg-violet-500 shrink-0 mt-1 shadow-sm shadow-violet-300" />
                              )}
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* Footer */}
                    <div className="shrink-0 border-t border-slate-100 bg-slate-50/50">
                      <button
                        onClick={openAllModal}
                        className="w-full flex items-center justify-center gap-1.5 py-3.5 text-[13px] font-semibold text-violet-600 hover:text-violet-700 hover:bg-violet-50/60 transition-colors"
                      >
                        Ver todas as notificações
                        <span className="bg-violet-100 text-violet-700 text-[10px] font-bold px-1.5 py-0.5 rounded-full">{total}</span>
                        <ArrowRight className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* ── Modal: Todas as Notificações ── */}
      {showAllModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          style={{ background: "rgba(15,15,30,0.55)", backdropFilter: "blur(4px)" }}
          onClick={e => { if (e.target === e.currentTarget) setShowAllModal(false) }}
        >
          <div
            className="bg-white rounded-2xl w-full max-w-[480px] flex flex-col overflow-hidden"
            style={{
              maxHeight: "min(680px, 88vh)",
              boxShadow: "0 32px 80px -16px rgba(0,0,0,0.30), 0 8px 24px -8px rgba(0,0,0,0.15)",
            }}
          >
            {/* Gradient bar */}
            <div className="h-1 w-full bg-gradient-to-r from-violet-500 via-purple-500 to-fuchsia-500 shrink-0" />

            {/* Modal header */}
            <div className="px-6 pt-5 pb-4 border-b border-slate-100 shrink-0">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h2 className="text-lg font-bold text-slate-800 tracking-tight leading-none">Todas as Notificações</h2>
                  <p className="text-[12px] text-slate-400 mt-1.5 font-medium">
                    {total} notificaç{total !== 1 ? "ões" : "ão"}{unread > 0 && <> · <span className="text-violet-600 font-semibold">{unread} não lida{unread !== 1 ? "s" : ""}</span></>}
                  </p>
                </div>
                <button
                  onClick={() => setShowAllModal(false)}
                  className="w-8 h-8 flex items-center justify-center rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-500 transition-colors shrink-0 mt-0.5"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {/* Action buttons */}
              <div className="flex items-center gap-2 mt-3.5">
                {unread > 0 && (
                  <button
                    onClick={markAllRead}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-violet-50 text-violet-700 text-[12px] font-semibold hover:bg-violet-100 transition-colors"
                  >
                    <CheckCheck className="h-3.5 w-3.5" /> Marcar todas como lidas
                  </button>
                )}
                <button
                  onClick={clearRead}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-100 text-slate-500 text-[12px] font-semibold hover:bg-slate-200 hover:text-slate-700 transition-colors"
                >
                  <Trash2 className="h-3.5 w-3.5" /> Limpar lidas
                </button>
              </div>
            </div>

            {/* List */}
            <div className="overflow-y-auto flex-1">
              {allLoading ? (
                <div className="py-16 flex flex-col items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-violet-50 flex items-center justify-center">
                    <RefreshCw className="h-5 w-5 text-violet-400 animate-spin" />
                  </div>
                  <p className="text-[13px] text-slate-400 font-medium">Carregando...</p>
                </div>
              ) : allNotifications.length === 0 ? (
                <div className="py-16 text-center px-6">
                  <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-slate-100 to-slate-200 flex items-center justify-center mx-auto mb-4">
                    <Bell className="h-7 w-7 text-slate-400" />
                  </div>
                  <p className="text-[14px] font-bold text-slate-500">Nenhuma notificação</p>
                  <p className="text-[12px] text-slate-400 mt-1">Suas atividades no sistema aparecem aqui</p>
                </div>
              ) : (
                <div>
                  {allNotifications.map((n, i) => (
                    <div
                      key={n.id}
                      className={`group relative flex items-start gap-4 px-6 py-4 transition-all ${
                        !n.read ? "bg-violet-50/40 hover:bg-violet-50/70" : "hover:bg-slate-50"
                      } ${i !== allNotifications.length - 1 ? "border-b border-slate-100/70" : ""}`}
                    >
                      {!n.read && (
                        <div className="absolute left-0 top-4 bottom-4 w-0.5 rounded-r-full bg-gradient-to-b from-violet-500 to-purple-500" />
                      )}

                      <NotifAvatar type={n.type} size="md" />

                      <div
                        className="flex-1 min-w-0 cursor-pointer"
                        onClick={() => { if (!n.read) markRead(n.id) }}
                      >
                        <div className="flex items-start justify-between gap-3">
                          <p className={`text-[13px] leading-snug flex-1 ${!n.read ? "font-bold text-slate-800" : "font-semibold text-slate-600"}`}>
                            {n.title}
                          </p>
                          <div className="flex items-center gap-2 shrink-0">
                            {!n.read && <div className="w-2 h-2 rounded-full bg-violet-500 shadow-sm shadow-violet-300 mt-0.5" />}
                            <span className="text-[10px] text-slate-400 font-medium">{formatTimeAgo(n.created_at)}</span>
                          </div>
                        </div>
                        {n.message && (
                          <p className="text-[12px] text-slate-500 mt-1.5 leading-relaxed">{n.message}</p>
                        )}
                      </div>

                      <button
                        onClick={() => deleteNotif(n.id, !n.read)}
                        className="opacity-0 group-hover:opacity-100 w-7 h-7 flex items-center justify-center rounded-lg bg-transparent hover:bg-red-50 text-slate-300 hover:text-red-400 transition-all shrink-0 mt-0.5"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Modal footer */}
            <div className="shrink-0 border-t border-slate-100 bg-slate-50/60 px-6 py-3 flex items-center justify-between">
              <p className="text-[11px] text-slate-400 font-medium">QR Flow · Notificações</p>
              <button
                onClick={() => setShowAllModal(false)}
                className="text-[12px] text-slate-500 hover:text-slate-800 font-semibold transition-colors"
              >
                Fechar
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
