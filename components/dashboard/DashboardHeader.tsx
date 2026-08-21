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
import { useRouter } from "next/navigation"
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
  support:          { icon: MessageSquare, bg: "#eff6ff", color: "#3b82f6" },
}

function NotifIcon({ type }: { type: string }) {
  const cfg = TYPE_CONFIG[type] || TYPE_CONFIG["system"]
  const Icon = cfg.icon
  return (
    <div
      className="w-11 h-11 rounded-full flex items-center justify-center shrink-0"
      style={{ background: cfg.bg }}
    >
      <Icon className="h-5 w-5" style={{ color: cfg.color }} strokeWidth={2} />
    </div>
  )
}

function sortByDateDesc(arr: Notification[]): Notification[] {
  return [...arr].sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
}

export default function DashboardHeader() {
  const { accessToken, isLoading: authLoading } = useAuth()
  const router = useRouter()
  const [showDropdown, setShowDropdown] = useState(false)
  const [showAllModal, setShowAllModal] = useState(false)
  const [tab, setTab] = useState<"all" | "unread">("all")
  const [notifications, setNotifications] = useState<Notification[]>([])
  const [allNotifications, setAllNotifications] = useState<Notification[]>([])
  const [unread, setUnread] = useState(0)
  const [total, setTotal] = useState(0)
  const [allLoading, setAllLoading] = useState(false)

  const authHeader = useCallback(
    (): Record<string, string> => accessToken ? { Authorization: `Bearer ${accessToken}` } : {},
    [accessToken]
  )

  const fetchDropdown = useCallback(async () => {
    if (!accessToken) return
    try {
      const res = await fetch("/api/notifications", { headers: authHeader() })
      if (res.ok) {
        const data = await res.json()
        setNotifications(sortByDateDesc(data.notifications || []))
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
        setAllNotifications(sortByDateDesc(data.notifications || []))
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
    router.push("/dashboard/notificacoes")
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

  const displayedInDropdown = tab === "unread"
    ? notifications.filter(n => !n.read)
    : notifications

  return (
    <>
      {/* ── Top bar ── */}
      <div className="sticky top-0 z-30 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-700 px-4 sm:px-6 lg:px-8 py-4">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">Dashboard</h1>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">Bem-vindo de volta!</p>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <Link href="/dashboard/criar">
              <Button className="bg-purple-600 hover:bg-purple-700 text-white">
                <Plus className="h-4 w-4 sm:mr-2" />
                <span className="hidden sm:inline">Criar QR Code</span>
              </Button>
            </Link>

            {/* ── Bell button ── */}
            <div className="relative">
              <button
                onClick={() => setShowDropdown(v => !v)}
                className="relative flex items-center justify-center w-10 h-10 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              >
                <Bell className="h-6 w-6 text-slate-700 dark:text-slate-300" strokeWidth={2} />
                {unread > 0 && (
                  <span className="absolute -top-1 -right-1 min-w-[20px] h-5 flex items-center justify-center rounded-full bg-red-500 text-white text-[11px] font-bold px-1.5 leading-none ring-2 ring-white dark:ring-slate-900 shadow-sm">
                    {unread > 99 ? "99+" : unread}
                  </span>
                )}
              </button>

              {/* ── Dropdown (Facebook-style) ── */}
              {showDropdown && (
                <>
                  <div className="fixed inset-0 z-40" onClick={() => setShowDropdown(false)} />
                  <div
                     className="fixed right-2 top-20 w-[calc(100vw-1rem)] max-w-[400px] bg-white dark:bg-slate-800 rounded-2xl z-50 overflow-hidden flex flex-col border border-slate-200 dark:border-slate-700 sm:right-4"
                    style={{
                      maxHeight: "min(520px, calc(100vh - 80px))",
                      boxShadow: "0 8px 40px rgba(0,0,0,0.16), 0 2px 12px rgba(0,0,0,0.08)",
                    }}
                  >
                    {/* Header */}
                    <div className="px-5 pt-5 pb-3 shrink-0">
                      <div className="flex items-center justify-between mb-4">
                        <h3 className="text-lg font-bold text-slate-900 dark:text-white">Notificações</h3>
                        <div className="flex items-center gap-1">
                          {unread > 0 && (
                            <button
                              onClick={markAllRead}
                              title="Marcar todas como lidas"
                              className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-400 hover:text-purple-600 transition-colors"
                            >
                              <CheckCheck className="h-4 w-4" />
                            </button>
                          )}
                          <button
                            onClick={fetchDropdown}
                            title="Atualizar"
                            className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors"
                          >
                            <RefreshCw className="h-3.5 w-3.5" />
                          </button>
                          <button
                            onClick={() => setShowDropdown(false)}
                            className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors"
                          >
                            <X className="h-4 w-4" />
                          </button>
                        </div>
                      </div>

                      {/* Tabs */}
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => setTab("all")}
                          className={`px-4 py-1.5 rounded-full text-sm font-semibold transition-colors ${
                            tab === "all"
                              ? "bg-purple-100 dark:bg-purple-900/40 text-purple-700 dark:text-purple-300"
                              : "text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700"
                          }`}
                        >
                          Tudo
                        </button>
                        <button
                          onClick={() => setTab("unread")}
                          className={`px-4 py-1.5 rounded-full text-sm font-semibold transition-colors flex items-center gap-2 ${
                            tab === "unread"
                              ? "bg-purple-100 dark:bg-purple-900/40 text-purple-700 dark:text-purple-300"
                              : "text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700"
                          }`}
                        >
                          Não lidas
                          {unread > 0 && (
                            <span className={`text-xs font-bold px-1.5 py-0.5 rounded-full ${
                              tab === "unread" ? "bg-purple-200 dark:bg-purple-800 text-purple-700 dark:text-purple-300" : "bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-400"
                            }`}>
                              {unread}
                            </span>
                          )}
                        </button>
                      </div>
                    </div>

                    {/* List */}
                    <div className="overflow-y-auto flex-1 px-4 pb-4">
                      {displayedInDropdown.length === 0 ? (
                        <div className="py-14 text-center">
                          <div className="w-14 h-14 rounded-full bg-slate-100 dark:bg-slate-700 flex items-center justify-center mx-auto mb-3">
                            <Bell className="h-6 w-6 text-slate-400" />
                          </div>
                          <p className="text-sm font-semibold text-slate-500 dark:text-slate-400">
                            {tab === "unread" ? "Nenhuma notificação não lida" : "Nenhuma notificação"}
                          </p>
                          <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">Suas atividades aparecem aqui</p>
                        </div>
                      ) : (
                        <>
                          {tab === "all" && unread > 0 && (
                            <p className="text-[11px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest px-3 pt-3 pb-2">
                              Novas
                            </p>
                          )}
                          <div>
                            {displayedInDropdown.map((n, idx) => {
                              const showOlderLabel =
                                tab === "all" &&
                                unread > 0 &&
                                n.read &&
                                (idx === 0 || !displayedInDropdown[idx - 1]?.read)
                              return (
                                <div key={n.id}>
                                  {showOlderLabel && (
                                    <p className="text-[11px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest px-3 pt-4 pb-2">
                                      Anteriores
                                    </p>
                                  )}
                                  <div
                                     onClick={() => { if (!n.read) markRead(n.id); setShowDropdown(false); router.push(n.link?.startsWith("/dashboard") ? n.link : "/dashboard") }}
                                    className={`group flex items-start gap-3 px-3 py-3 rounded-xl cursor-pointer transition-colors ${
                                      !n.read ? "hover:bg-purple-50 dark:hover:bg-purple-900/20" : "hover:bg-slate-50 dark:hover:bg-slate-700/50"
                                    }`}
                                  >
                                    <NotifIcon type={n.type} />

                                    <div className="flex-1 min-w-0">
                                      <p className={`text-sm leading-snug ${!n.read ? "font-bold text-slate-900 dark:text-white" : "font-medium text-slate-700 dark:text-slate-300"}`}>
                                        {n.title}
                                      </p>
                                      {n.message && (
                                        <p className="text-[13px] text-slate-500 dark:text-slate-400 mt-1 line-clamp-2 leading-relaxed">
                                          {n.message}
                                        </p>
                                      )}
                                      <p className={`text-xs font-semibold mt-1.5 ${!n.read ? "text-purple-600 dark:text-purple-400" : "text-slate-400 dark:text-slate-500"}`}>
                                        {formatTimeAgo(n.created_at)}
                                      </p>
                                    </div>

                                    <div className="flex items-center mt-1 shrink-0">
                                      {!n.read && (
                                        <div className="w-3 h-3 rounded-full bg-purple-500 shadow-sm" />
                                      )}
                                    </div>
                                  </div>
                                </div>
                              )
                            })}
                          </div>
                        </>
                      )}
                    </div>

                    {/* Footer */}
                    <div className="shrink-0 border-t border-slate-100 dark:border-slate-700 px-2 py-2">
                      <button
                        onClick={openAllModal}
                        className="w-full py-3 text-sm font-bold text-purple-600 dark:text-purple-400 hover:bg-purple-50 dark:hover:bg-purple-900/20 rounded-xl transition-colors"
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
          style={{ background: "rgba(0,0,0,0.50)", backdropFilter: "blur(3px)" }}
          onClick={e => { if (e.target === e.currentTarget) setShowAllModal(false) }}
        >
          <div
            className="bg-white dark:bg-slate-800 rounded-2xl w-full max-w-[500px] flex flex-col overflow-hidden border border-slate-200 dark:border-slate-700"
            style={{
              maxHeight: "min(700px, 90vh)",
              boxShadow: "0 24px 60px rgba(0,0,0,0.20)",
            }}
          >
            {/* Modal header */}
            <div className="px-6 pt-6 pb-4 border-b border-slate-100 dark:border-slate-700 shrink-0">
              <div className="flex items-center justify-between mb-1">
                <h2 className="text-xl font-bold text-slate-900 dark:text-white">Notificações</h2>
                <button
                  onClick={() => setShowAllModal(false)}
                  className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-400 transition-colors"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <p className="text-sm text-slate-400 dark:text-slate-500">
                {total} notificaç{total !== 1 ? "ões" : "ão"}
                {unread > 0 && <> · <span className="text-purple-600 dark:text-purple-400 font-semibold">{unread} não lida{unread !== 1 ? "s" : ""}</span></>}
              </p>
              <div className="flex items-center gap-2 mt-4">
                {unread > 0 && (
                  <button
                    onClick={markAllRead}
                    className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-purple-50 dark:bg-purple-900/30 text-purple-700 dark:text-purple-300 text-sm font-semibold hover:bg-purple-100 dark:hover:bg-purple-900/50 transition-colors"
                  >
                    <CheckCheck className="h-4 w-4" /> Marcar todas como lidas
                  </button>
                )}
                <button
                  onClick={clearRead}
                  className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 text-sm font-semibold hover:bg-slate-200 dark:hover:bg-slate-600 transition-colors"
                >
                  <Trash2 className="h-4 w-4" /> Limpar lidas
                </button>
              </div>
            </div>

            {/* List */}
            <div className="overflow-y-auto flex-1 px-3 py-3">
              {allLoading ? (
                <div className="py-16 flex flex-col items-center gap-3">
                  <RefreshCw className="h-6 w-6 text-slate-300 animate-spin" />
                  <p className="text-sm text-slate-400">Carregando...</p>
                </div>
              ) : allNotifications.length === 0 ? (
                <div className="py-16 text-center">
                  <div className="w-16 h-16 rounded-full bg-slate-100 dark:bg-slate-700 flex items-center justify-center mx-auto mb-4">
                    <Bell className="h-7 w-7 text-slate-400" />
                  </div>
                  <p className="text-sm font-semibold text-slate-500 dark:text-slate-400">Nenhuma notificação ainda</p>
                  <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">Suas atividades no sistema aparecem aqui</p>
                </div>
              ) : (
                <>
                  {unread > 0 && (
                    <p className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wide px-3 pb-1 pt-1">Novas</p>
                  )}
                  {allNotifications.map((n, idx) => {
                    const showOlderLabel =
                      unread > 0 &&
                      n.read &&
                      (idx === 0 || !allNotifications[idx - 1]?.read)
                    return (
                      <div key={n.id}>
                        {showOlderLabel && (
                          <p className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wide px-3 pt-4 pb-1">Anteriores</p>
                        )}
                        <div
                          className={`group flex items-start gap-4 px-3 py-3.5 rounded-xl transition-colors ${
                            !n.read ? "hover:bg-purple-50 dark:hover:bg-purple-900/20" : "hover:bg-slate-50 dark:hover:bg-slate-700/50"
                          }`}
                        >
                          <NotifIcon type={n.type} />

                          <div
                            className="flex-1 min-w-0 cursor-pointer"
                            onClick={() => { if (!n.read) markRead(n.id) }}
                          >
                            <p className={`text-sm leading-snug ${!n.read ? "font-bold text-slate-900 dark:text-white" : "font-medium text-slate-700 dark:text-slate-300"}`}>
                              {n.title}
                            </p>
                            {n.message && (
                              <p className="text-[13px] text-slate-500 dark:text-slate-400 mt-0.5 leading-relaxed">{n.message}</p>
                            )}
                            <p className={`text-xs font-semibold mt-1.5 ${!n.read ? "text-purple-600 dark:text-purple-400" : "text-slate-400 dark:text-slate-500"}`}>
                              {formatTimeAgo(n.created_at)}
                            </p>
                          </div>

                          <div className="flex items-center gap-2 mt-2 shrink-0">
                            {!n.read && <div className="w-3 h-3 rounded-full bg-purple-500" />}
                            <button
                              onClick={() => deleteNotif(n.id, !n.read)}
                              className="opacity-0 group-hover:opacity-100 w-7 h-7 flex items-center justify-center rounded-full hover:bg-red-50 dark:hover:bg-red-900/20 text-slate-300 hover:text-red-400 transition-all"
                            >
                              <X className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </div>
                      </div>
                    )
                  })}
                </>
              )}
            </div>

            {/* Footer */}
            <div className="shrink-0 border-t border-slate-100 dark:border-slate-700 bg-slate-50/60 dark:bg-slate-900/30 px-6 py-3 flex items-center justify-between">
              <p className="text-xs text-slate-400 dark:text-slate-500 font-medium">QR Flow · Central de Notificações</p>
              <button
                onClick={() => setShowAllModal(false)}
                className="text-xs text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-white font-semibold transition-colors"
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
