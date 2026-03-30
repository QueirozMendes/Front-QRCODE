"use client"

import { useState, useEffect, useCallback } from "react"
import {
  Bell, Plus, X, CheckCheck, Trash2, RefreshCw,
  CheckCircle, XCircle, AlertTriangle, Sparkles,
  MessageSquare, QrCode, Users, Zap, FolderOpen,
  Globe, Megaphone, Send,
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
  if (diffMin < 60) return `${diffMin}min atrás`
  if (diffHours < 24) return `${diffHours}h atrás`
  if (diffDays === 1) return "1 dia atrás"
  return `${diffDays} dias atrás`
}

const TYPE_CONFIG: Record<string, { icon: any; bg: string; color: string }> = {
  success:          { icon: CheckCircle,   bg: "#ecfdf5", color: "#10b981" },
  error:            { icon: XCircle,       bg: "#fef2f2", color: "#ef4444" },
  warning:          { icon: AlertTriangle, bg: "#fffbeb", color: "#f59e0b" },
  system:           { icon: Sparkles,      bg: "#f5f3ff", color: "#7c3aed" },
  signup:           { icon: Sparkles,      bg: "#f5f3ff", color: "#7c3aed" },
  campaign_created: { icon: Megaphone,     bg: "#eff6ff", color: "#3b82f6" },
  qr_created:       { icon: QrCode,        bg: "#ecfeff", color: "#06b6d4" },
  new_lead:         { icon: Users,         bg: "#ecfdf5", color: "#10b981" },
  scan_milestone:   { icon: Zap,           bg: "#fefce8", color: "#eab308" },
  team:             { icon: Users,         bg: "#f0fdfa", color: "#14b8a6" },
  folder:           { icon: FolderOpen,    bg: "#fff7ed", color: "#f97316" },
  broadcast:        { icon: Send,          bg: "#ecfdf5", color: "#10b981" },
  whatsapp:         { icon: MessageSquare, bg: "#f0fdf4", color: "#22c55e" },
  domain:           { icon: Globe,         bg: "#eff6ff", color: "#3b82f6" },
  automation:       { icon: Zap,           bg: "#f5f3ff", color: "#8b5cf6" },
  lead:             { icon: Users,         bg: "#ecfdf5", color: "#10b981" },
}

function NotifIcon({ type }: { type: string }) {
  const cfg = TYPE_CONFIG[type] || TYPE_CONFIG["system"]
  const Icon = cfg.icon
  return (
    <div
      className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
      style={{ background: cfg.bg }}
    >
      <Icon className="h-5 w-5" style={{ color: cfg.color }} strokeWidth={2} />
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

  const authHeader = useCallback(
    () => (accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
    [accessToken]
  )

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
      <div className="sticky top-0 z-30 bg-white border-b border-slate-200 px-4 sm:px-6 lg:px-8 py-4">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900">Dashboard</h1>
            <p className="text-sm text-slate-500 mt-0.5">Bem-vindo de volta!</p>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <Link href="/dashboard/criar">
              <Button className="bg-purple-600 hover:bg-purple-700 text-white">
                <Plus className="h-4 w-4 sm:mr-2" />
                <span className="hidden sm:inline">Criar QR Code</span>
              </Button>
            </Link>

            {/* Bell */}
            <div className="relative">
              <button
                onClick={() => setShowDropdown(v => !v)}
                className="relative flex items-center justify-center w-10 h-10 rounded-full hover:bg-slate-100 transition-colors"
              >
                <Bell className="h-5 w-5 text-slate-600" />
                {unread > 0 && (
                  <span className="absolute top-1 right-1 w-2.5 h-2.5 rounded-full bg-red-500 ring-2 ring-white" />
                )}
              </button>

              {/* ── Dropdown ── */}
              {showDropdown && (
                <>
                  <div className="fixed inset-0 z-40" onClick={() => setShowDropdown(false)} />
                  <div
                    className="absolute right-0 mt-2 w-[420px] bg-white rounded-2xl border border-slate-200 z-50 overflow-hidden flex flex-col"
                    style={{
                      maxHeight: "min(540px, calc(100vh - 90px))",
                      boxShadow: "0 8px 30px rgba(0,0,0,0.12), 0 2px 8px rgba(0,0,0,0.06)",
                    }}
                  >
                    {/* Header */}
                    <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between shrink-0">
                      <div>
                        <h3 className="font-bold text-slate-900 text-base leading-none">Notificações</h3>
                        <p className="text-xs text-slate-400 mt-1.5">
                          {unread > 0
                            ? <><span className="text-purple-600 font-semibold">{unread} não lida{unread !== 1 ? "s" : ""}</span> · {total} total</>
                            : <span className="text-slate-400">{total} notificaç{total !== 1 ? "ões" : "ão"}</span>
                          }
                        </p>
                      </div>
                      <div className="flex items-center gap-1">
                        {unread > 0 && (
                          <button
                            onClick={markAllRead}
                            title="Marcar todas como lidas"
                            className="h-8 w-8 flex items-center justify-center rounded-lg hover:bg-slate-100 text-slate-400 hover:text-purple-600 transition-colors"
                          >
                            <CheckCheck className="h-4 w-4" />
                          </button>
                        )}
                        <button
                          onClick={fetchDropdown}
                          title="Atualizar"
                          className="h-8 w-8 flex items-center justify-center rounded-lg hover:bg-slate-100 text-slate-400 hover:text-slate-600 transition-colors"
                        >
                          <RefreshCw className="h-3.5 w-3.5" />
                        </button>
                        <button
                          onClick={() => setShowDropdown(false)}
                          className="h-8 w-8 flex items-center justify-center rounded-lg hover:bg-slate-100 text-slate-400 hover:text-slate-600 transition-colors"
                        >
                          <X className="h-4 w-4" />
                        </button>
                      </div>
                    </div>

                    {/* List */}
                    <div className="overflow-y-auto flex-1">
                      {notifications.length === 0 ? (
                        <div className="py-14 text-center">
                          <div className="w-12 h-12 rounded-2xl bg-slate-100 flex items-center justify-center mx-auto mb-3">
                            <Bell className="h-5 w-5 text-slate-400" />
                          </div>
                          <p className="text-sm text-slate-500 font-medium">Nenhuma notificação</p>
                          <p className="text-xs text-slate-400 mt-1">Suas atividades aparecem aqui</p>
                        </div>
                      ) : (
                        <div className="py-1">
                          {notifications.map(n => (
                            <div
                              key={n.id}
                              onClick={() => handleNotifClick(n)}
                              className={`flex items-start gap-3 px-5 py-3.5 cursor-pointer transition-colors group ${
                                !n.read ? "bg-purple-50/50 hover:bg-purple-50" : "hover:bg-slate-50"
                              }`}
                            >
                              <NotifIcon type={n.type} />

                              <div className="flex-1 min-w-0">
                                <div className="flex items-center justify-between gap-3 mb-0.5">
                                  <p className={`text-sm truncate leading-snug ${!n.read ? "font-semibold text-slate-900" : "font-medium text-slate-700"}`}>
                                    {n.title}
                                  </p>
                                  <span className="text-[11px] text-slate-400 shrink-0">{formatTimeAgo(n.created_at)}</span>
                                </div>
                                {n.message && (
                                  <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed">{n.message}</p>
                                )}
                              </div>

                              {!n.read && (
                                <div className="w-2 h-2 rounded-full bg-purple-500 shrink-0 mt-2" />
                              )}
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* Footer */}
                    <div className="shrink-0 border-t border-slate-100">
                      <button
                        onClick={openAllModal}
                        className="w-full py-3.5 text-sm font-semibold text-purple-600 hover:text-purple-700 hover:bg-purple-50/60 transition-colors"
                      >
                        Ver todas as notificações ({total})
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
          style={{ background: "rgba(0,0,0,0.5)", backdropFilter: "blur(3px)" }}
          onClick={e => { if (e.target === e.currentTarget) setShowAllModal(false) }}
        >
          <div
            className="bg-white rounded-2xl w-full max-w-[500px] flex flex-col overflow-hidden"
            style={{
              maxHeight: "min(680px, 88vh)",
              boxShadow: "0 24px 60px rgba(0,0,0,0.20)",
            }}
          >
            {/* Top accent */}
            <div className="h-1 shrink-0 bg-gradient-to-r from-purple-500 to-violet-600" />

            {/* Modal header */}
            <div className="px-6 py-5 border-b border-slate-100 shrink-0">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h2 className="text-lg font-bold text-slate-900">Todas as Notificações</h2>
                  <p className="text-xs text-slate-400 mt-1">
                    {total} notificaç{total !== 1 ? "ões" : "ão"}
                    {unread > 0 && <> · <span className="text-purple-600 font-semibold">{unread} não lida{unread !== 1 ? "s" : ""}</span></>}
                  </p>
                </div>
                <button
                  onClick={() => setShowAllModal(false)}
                  className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-slate-100 text-slate-400 transition-colors shrink-0"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="flex items-center gap-2 mt-4">
                {unread > 0 && (
                  <button
                    onClick={markAllRead}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-purple-50 text-purple-700 text-xs font-semibold hover:bg-purple-100 transition-colors"
                  >
                    <CheckCheck className="h-3.5 w-3.5" /> Marcar todas como lidas
                  </button>
                )}
                <button
                  onClick={clearRead}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-100 text-slate-600 text-xs font-semibold hover:bg-slate-200 transition-colors"
                >
                  <Trash2 className="h-3.5 w-3.5" /> Limpar lidas
                </button>
              </div>
            </div>

            {/* List */}
            <div className="overflow-y-auto flex-1">
              {allLoading ? (
                <div className="py-16 flex flex-col items-center gap-3">
                  <RefreshCw className="h-6 w-6 text-slate-300 animate-spin" />
                  <p className="text-sm text-slate-400">Carregando...</p>
                </div>
              ) : allNotifications.length === 0 ? (
                <div className="py-16 text-center px-6">
                  <div className="w-14 h-14 rounded-2xl bg-slate-100 flex items-center justify-center mx-auto mb-4">
                    <Bell className="h-6 w-6 text-slate-400" />
                  </div>
                  <p className="text-sm font-semibold text-slate-500">Nenhuma notificação ainda</p>
                  <p className="text-xs text-slate-400 mt-1">Suas atividades no sistema aparecem aqui</p>
                </div>
              ) : (
                <div className="py-1">
                  {allNotifications.map(n => (
                    <div
                      key={n.id}
                      className={`group flex items-start gap-4 px-6 py-4 transition-colors border-b border-slate-50 last:border-0 ${
                        !n.read ? "bg-purple-50/40 hover:bg-purple-50/70" : "hover:bg-slate-50"
                      }`}
                    >
                      <NotifIcon type={n.type} />

                      <div
                        className="flex-1 min-w-0 cursor-pointer"
                        onClick={() => { if (!n.read) markRead(n.id) }}
                      >
                        <div className="flex items-center justify-between gap-3 mb-1">
                          <p className={`text-sm truncate ${!n.read ? "font-semibold text-slate-900" : "font-medium text-slate-600"}`}>
                            {n.title}
                          </p>
                          <div className="flex items-center gap-2 shrink-0">
                            {!n.read && <div className="w-2 h-2 rounded-full bg-purple-500" />}
                            <span className="text-[11px] text-slate-400">{formatTimeAgo(n.created_at)}</span>
                          </div>
                        </div>
                        {n.message && (
                          <p className="text-xs text-slate-500 leading-relaxed">{n.message}</p>
                        )}
                      </div>

                      <button
                        onClick={() => deleteNotif(n.id, !n.read)}
                        className="opacity-0 group-hover:opacity-100 w-7 h-7 flex items-center justify-center rounded-lg hover:bg-red-50 text-slate-300 hover:text-red-400 transition-all shrink-0 mt-0.5"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="shrink-0 border-t border-slate-100 bg-slate-50/60 px-6 py-3 flex items-center justify-between">
              <p className="text-xs text-slate-400">QR Flow · Central de Notificações</p>
              <button
                onClick={() => setShowAllModal(false)}
                className="text-xs text-slate-500 hover:text-slate-800 font-semibold transition-colors"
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
