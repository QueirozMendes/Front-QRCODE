"use client"

import { useState, useEffect, useCallback } from "react"
import {
  Bell, Plus, X, CheckCheck, Trash2, RefreshCw,
  CheckCircle, XCircle, AlertTriangle, Info, Star,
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

function NotifIcon({ type }: { type: string }) {
  const cfg: Record<string, { icon: any; bg: string; color: string }> = {
    success: { icon: CheckCircle, bg: "#f0fdf4", color: "#16a34a" },
    error: { icon: XCircle, bg: "#fef2f2", color: "#dc2626" },
    warning: { icon: AlertTriangle, bg: "#fffbeb", color: "#d97706" },
    system: { icon: Star, bg: "#faf5ff", color: "#7c3aed" },
    campaign_created: { icon: Megaphone, bg: "#eff6ff", color: "#2563eb" },
    qr_created: { icon: QrCode, bg: "#eff6ff", color: "#2563eb" },
    new_lead: { icon: Users, bg: "#f0fdf4", color: "#16a34a" },
    scan_milestone: { icon: Zap, bg: "#fffbeb", color: "#d97706" },
    team: { icon: Users, bg: "#f0fdf4", color: "#059669" },
    folder: { icon: FolderOpen, bg: "#fff7ed", color: "#ea580c" },
    broadcast: { icon: Send, bg: "#f0fdf4", color: "#16a34a" },
    whatsapp: { icon: MessageSquare, bg: "#f0fdf4", color: "#16a34a" },
    domain: { icon: Globe, bg: "#eff6ff", color: "#2563eb" },
    automation: { icon: Zap, bg: "#faf5ff", color: "#7c3aed" },
    lead: { icon: Users, bg: "#f0fdf4", color: "#16a34a" },
    signup: { icon: Star, bg: "#faf5ff", color: "#7c3aed" },
  }
  const { icon: Icon, bg, color } = cfg[type] || cfg["system"] || { icon: Info, bg: "#f8fafc", color: "#64748b" }
  return (
    <div className="w-8 h-8 rounded-full flex items-center justify-center shrink-0" style={{ background: bg }}>
      <Icon className="h-4 w-4" style={{ color }} />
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

  const authHeader = accessToken ? { Authorization: `Bearer ${accessToken}` } : {}

  const fetchDropdown = useCallback(async () => {
    if (!accessToken) return
    try {
      const res = await fetch("/api/notifications", { headers: authHeader })
      if (res.ok) {
        const data = await res.json()
        setNotifications(data.notifications || [])
        setUnread(data.unread ?? 0)
        setTotal(data.total ?? 0)
      }
    } catch {}
  }, [accessToken])

  const fetchAll = async () => {
    setAllLoading(true)
    try {
      const res = await fetch("/api/notifications?all=true", { headers: authHeader })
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

  const openAllModal = async () => {
    setShowDropdown(false)
    setShowAllModal(true)
    await fetchAll()
  }

  const markRead = async (id: string) => {
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n))
    setAllNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n))
    setUnread(prev => Math.max(0, prev - 1))
    fetch("/api/notifications", {
      method: "PATCH",
      headers: { ...authHeader, "Content-Type": "application/json" },
      body: JSON.stringify({ action: "mark_read", notificationId: id }),
    }).catch(() => {})
  }

  const markAllRead = async () => {
    setNotifications(prev => prev.map(n => ({ ...n, read: true })))
    setAllNotifications(prev => prev.map(n => ({ ...n, read: true })))
    setUnread(0)
    fetch("/api/notifications", {
      method: "PATCH",
      headers: { ...authHeader, "Content-Type": "application/json" },
      body: JSON.stringify({ action: "mark_all_read" }),
    }).catch(() => {})
  }

  const deleteNotif = async (id: string) => {
    setNotifications(prev => prev.filter(n => n.id !== id))
    setAllNotifications(prev => prev.filter(n => n.id !== id))
    setTotal(prev => prev - 1)
    fetch("/api/notifications", {
      method: "PATCH",
      headers: { ...authHeader, "Content-Type": "application/json" },
      body: JSON.stringify({ action: "delete", notificationId: id }),
    }).catch(() => {})
  }

  const clearRead = async () => {
    const before = allNotifications.length
    setAllNotifications(prev => prev.filter(n => !n.read))
    setNotifications(prev => prev.filter(n => !n.read))
    setTotal(prev => prev - (before - allNotifications.filter(n => !n.read).length))
    fetch("/api/notifications", {
      method: "PATCH",
      headers: { ...authHeader, "Content-Type": "application/json" },
      body: JSON.stringify({ action: "clear_read" }),
    }).catch(() => {})
  }

  const handleNotifClick = (notif: Notification) => {
    if (!notif.read) markRead(notif.id)
    setShowDropdown(false)
    if (notif.link && notif.link !== "/dashboard") {
      window.location.href = notif.link
    }
  }

  return (
    <>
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
                className="w-10 h-10 flex items-center justify-center rounded-xl border border-slate-200 bg-white hover:bg-slate-50 transition-colors relative"
              >
                <Bell className="h-5 w-5 text-slate-600" />
                {unread > 0 && (
                  <span className="absolute -top-1.5 -right-1.5 min-w-[18px] h-[18px] flex items-center justify-center rounded-full bg-red-500 text-white text-[10px] font-bold px-1 leading-none">
                    {unread > 99 ? "99+" : unread}
                  </span>
                )}
              </button>

              {showDropdown && (
                <>
                  <div className="fixed inset-0 z-40" onClick={() => setShowDropdown(false)} />
                  <div className="absolute right-0 mt-2 w-[360px] bg-white rounded-2xl shadow-2xl border border-slate-100 z-50 overflow-hidden flex flex-col"
                    style={{ maxHeight: "calc(100vh - 100px)" }}>

                    {/* Header */}
                    <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between shrink-0">
                      <div>
                        <h3 className="font-bold text-slate-900 text-base">Notificações</h3>
                        <p className="text-xs text-slate-400 mt-0.5">
                          {unread > 0 ? `${unread} não lida${unread !== 1 ? "s" : ""}` : "Todas lidas"} · {total} total
                        </p>
                      </div>
                      <div className="flex items-center gap-1">
                        {unread > 0 && (
                          <button onClick={markAllRead}
                            title="Marcar todas como lidas"
                            className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-slate-100 text-slate-400 hover:text-purple-600 transition-colors">
                            <CheckCheck className="h-4 w-4" />
                          </button>
                        )}
                        <button onClick={fetchDropdown}
                          title="Atualizar"
                          className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-slate-100 text-slate-400 hover:text-slate-600 transition-colors">
                          <RefreshCw className="h-3.5 w-3.5" />
                        </button>
                        <button onClick={() => setShowDropdown(false)}
                          className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-slate-100 text-slate-400 hover:text-slate-600 transition-colors">
                          <X className="h-4 w-4" />
                        </button>
                      </div>
                    </div>

                    {/* List — max 5 */}
                    <div className="overflow-y-auto flex-1">
                      {notifications.length === 0 ? (
                        <div className="py-12 text-center">
                          <Bell className="h-10 w-10 text-slate-200 mx-auto mb-3" />
                          <p className="text-sm text-slate-400 font-medium">Nenhuma notificação</p>
                        </div>
                      ) : (
                        <div className="divide-y divide-slate-50">
                          {notifications.map(n => (
                            <div key={n.id}
                              className={`flex items-start gap-3 px-5 py-3.5 group transition-colors cursor-pointer ${!n.read ? "bg-purple-50/40 hover:bg-purple-50" : "hover:bg-slate-50"}`}
                              onClick={() => handleNotifClick(n)}>
                              <NotifIcon type={n.type} />
                              <div className="flex-1 min-w-0">
                                <div className="flex items-start justify-between gap-2">
                                  <p className={`text-sm font-semibold leading-snug ${!n.read ? "text-slate-900" : "text-slate-700"} line-clamp-1`}>
                                    {n.title}
                                  </p>
                                  {!n.read && <span className="w-2 h-2 rounded-full bg-purple-500 shrink-0 mt-1" />}
                                </div>
                                {n.message && (
                                  <p className="text-xs text-slate-500 line-clamp-2 mt-0.5 leading-relaxed">{n.message}</p>
                                )}
                                <p className="text-[10px] text-slate-400 mt-1">{formatTimeAgo(n.created_at)}</p>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* Footer */}
                    <div className="border-t border-slate-100 px-5 py-3 shrink-0">
                      <button onClick={openAllModal}
                        className="w-full text-sm font-semibold text-purple-600 hover:text-purple-700 transition-colors text-center py-1">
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

      {/* ── Modal "Todas as Notificações" ── */}
      {showAllModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4"
          style={{ background: "rgba(0,0,0,0.6)" }}
          onClick={(e) => { if (e.target === e.currentTarget) setShowAllModal(false) }}>
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg flex flex-col overflow-hidden"
            style={{ maxHeight: "85vh" }}>

            {/* Header modal */}
            <div className="px-6 py-5 border-b border-slate-100 flex items-center justify-between shrink-0">
              <div>
                <h2 className="text-lg font-bold text-slate-900">Todas as Notificações</h2>
                <p className="text-xs text-slate-400 mt-0.5">{total} notificação{total !== 1 ? "ões" : ""} · {unread} não lida{unread !== 1 ? "s" : ""}</p>
              </div>
              <div className="flex items-center gap-1">
                {unread > 0 && (
                  <button onClick={markAllRead}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-purple-600 hover:bg-purple-50 transition-colors">
                    <CheckCheck className="h-3.5 w-3.5" /> Marcar todas como lidas
                  </button>
                )}
                <button onClick={clearRead}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-400 hover:bg-slate-100 hover:text-slate-600 transition-colors">
                  <Trash2 className="h-3.5 w-3.5" /> Limpar lidas
                </button>
                <button onClick={() => setShowAllModal(false)}
                  className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-slate-100 text-slate-400 transition-colors ml-1">
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Notification list */}
            <div className="overflow-y-auto flex-1">
              {allLoading ? (
                <div className="py-16 text-center">
                  <RefreshCw className="h-6 w-6 text-slate-300 mx-auto mb-3 animate-spin" />
                  <p className="text-sm text-slate-400">Carregando...</p>
                </div>
              ) : allNotifications.length === 0 ? (
                <div className="py-16 text-center">
                  <Bell className="h-12 w-12 text-slate-200 mx-auto mb-3" />
                  <p className="text-sm text-slate-500 font-medium">Nenhuma notificação ainda</p>
                  <p className="text-xs text-slate-400 mt-1">Ações no sistema aparecem aqui</p>
                </div>
              ) : (
                <div className="divide-y divide-slate-50">
                  {allNotifications.map(n => (
                    <div key={n.id}
                      className={`flex items-start gap-4 px-6 py-4 group transition-colors ${!n.read ? "bg-purple-50/30" : ""}`}>
                      <NotifIcon type={n.type} />
                      <div className="flex-1 min-w-0 cursor-pointer" onClick={() => { if (!n.read) markRead(n.id) }}>
                        <div className="flex items-start gap-2">
                          <p className={`text-sm font-semibold leading-snug flex-1 ${!n.read ? "text-slate-900" : "text-slate-600"}`}>
                            {n.title}
                          </p>
                          {!n.read && <span className="w-2 h-2 rounded-full bg-purple-500 shrink-0 mt-1.5" />}
                        </div>
                        {n.message && (
                          <p className="text-sm text-slate-500 mt-1 leading-relaxed">{n.message}</p>
                        )}
                        <p className="text-[11px] text-slate-400 mt-1.5">{formatTimeAgo(n.created_at)}</p>
                      </div>
                      <button
                        onClick={() => deleteNotif(n.id)}
                        className="opacity-0 group-hover:opacity-100 w-7 h-7 flex items-center justify-center rounded-lg hover:bg-red-50 text-slate-300 hover:text-red-400 transition-all shrink-0 mt-0.5">
                        <X className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Footer modal */}
            <div className="border-t border-slate-100 px-6 py-3 shrink-0 bg-slate-50/50 flex items-center justify-between">
              <p className="text-xs text-slate-400">QR Flow v1.0</p>
              <button onClick={() => setShowAllModal(false)}
                className="text-xs text-slate-500 hover:text-slate-700 font-medium transition-colors">
                Fechar
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
