"use client"

import { useState, useEffect } from "react"
import { Bell, Plus, X } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useAuth } from "@/contexts/AuthContext"
import { createBrowserClient } from "@/lib/supabase/client"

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
  const now = new Date()
  const diffMs = now.getTime() - date.getTime()
  const diffMin = Math.floor(diffMs / 60000)
  const diffHours = Math.floor(diffMs / 3600000)
  const diffDays = Math.floor(diffMs / 86400000)

  if (diffMin < 1) return "agora"
  if (diffMin < 60) return `${diffMin} min atrás`
  if (diffHours < 24) return `${diffHours}h atrás`
  if (diffDays === 1) return "1 dia atrás"
  return `${diffDays} dias atrás`
}

export default function DashboardHeader() {
  const [showNotifications, setShowNotifications] = useState(false)
  const [notifications, setNotifications] = useState<Notification[]>([])
  const [loading, setLoading] = useState(true)
  const router = useRouter()
  const { accessToken, isLoading: authLoading } = useAuth()

  const fetchNotifications = async () => {
    let token = accessToken
    if (!token) {
      const supabase = createBrowserClient()
      const { data: { session } } = await supabase.auth.getSession()
      token = session?.access_token || null
    }
    if (!token) {
      setLoading(false)
      return
    }

    try {
      const response = await fetch("/api/notifications", {
        headers: { Authorization: `Bearer ${token}` },
      })
      if (response.ok) {
        const data = await response.json()
        setNotifications(data.notifications || [])
      }
    } catch (err) {
      console.error("Error fetching notifications:", err)
    }
    setLoading(false)
  }

  useEffect(() => {
    if (authLoading) return
    fetchNotifications()
    const interval = setInterval(fetchNotifications, 60000)
    return () => clearInterval(interval)
  }, [authLoading, accessToken])

  const unreadCount = notifications.filter((n) => !n.read).length

  const handleNotificationClick = async (notification: Notification) => {
    setNotifications(notifications.map((n) => (n.id === notification.id ? { ...n, read: true } : n)))

    let token = accessToken
    if (!token) {
      const supabase = createBrowserClient()
      const { data: { session } } = await supabase.auth.getSession()
      token = session?.access_token || null
    }
    if (token) {
      fetch("/api/notifications", {
        method: "PATCH",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ action: "mark_read", notificationId: notification.id }),
      }).catch(() => {})
    }

    router.push(notification.link)
    setShowNotifications(false)
  }

  const markAllAsRead = async () => {
    setNotifications(notifications.map((n) => ({ ...n, read: true })))

    let token = accessToken
    if (!token) {
      const supabase = createBrowserClient()
      const { data: { session } } = await supabase.auth.getSession()
      token = session?.access_token || null
    }
    if (token) {
      fetch("/api/notifications", {
        method: "PATCH",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ action: "mark_all_read" }),
      }).catch(() => {})
    }
  }

  return (
    <div className="sticky top-0 z-30 bg-white border-b border-slate-200 px-4 sm:px-6 lg:px-8 py-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900">Dashboard</h1>
          <p className="text-sm text-slate-600 mt-1">Bem-vindo de volta!</p>
        </div>

        <div className="flex items-center space-x-2 sm:space-x-3">
          <Link href="/dashboard/criar">
            <Button className="bg-purple-600 hover:bg-purple-700 text-white">
              <Plus className="h-4 w-4 sm:mr-2" />
              <span className="hidden sm:inline">Criar QR Code</span>
            </Button>
          </Link>

          <div className="relative">
            <Button
              variant="outline"
              size="icon"
              className="relative bg-transparent"
              onClick={() => setShowNotifications(!showNotifications)}
            >
              <Bell className="h-5 w-5" />
              {unreadCount > 0 && (
                <Badge className="absolute -top-2 -right-2 h-5 w-5 flex items-center justify-center p-0 bg-red-500 text-white text-xs">
                  {unreadCount}
                </Badge>
              )}
            </Button>

            {showNotifications && (
              <>
                <div className="fixed inset-0 z-40" onClick={() => setShowNotifications(false)} />
                <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-white rounded-lg shadow-xl border border-slate-200 z-50 max-h-[80vh] overflow-hidden flex flex-col">
                  <div className="p-4 border-b border-slate-200 flex items-center justify-between">
                    <div>
                      <h3 className="font-semibold text-slate-900">Notificações</h3>
                      <p className="text-xs text-slate-600 mt-0.5">{unreadCount} não lidas</p>
                    </div>
                    <div className="flex items-center space-x-2">
                      {unreadCount > 0 && (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={markAllAsRead}
                          className="text-xs text-purple-600 hover:text-purple-700 hover:bg-purple-50"
                        >
                          Marcar todas como lidas
                        </Button>
                      )}
                      <button onClick={() => setShowNotifications(false)} className="p-1 hover:bg-slate-100 rounded">
                        <X className="h-4 w-4 text-slate-500" />
                      </button>
                    </div>
                  </div>

                  <div className="overflow-y-auto flex-1">
                    {notifications.length === 0 ? (
                      <div className="p-8 text-center text-slate-500">
                        <Bell className="h-12 w-12 mx-auto mb-3 text-slate-300" />
                        <p>Nenhuma notificação</p>
                      </div>
                    ) : (
                      <div className="divide-y divide-slate-100">
                        {notifications.map((notification) => (
                          <button
                            key={notification.id}
                            onClick={() => handleNotificationClick(notification)}
                            className={`w-full p-4 text-left hover:bg-slate-50 transition-colors ${
                              !notification.read ? "bg-purple-50/50" : ""
                            }`}
                          >
                            <div className="flex items-start space-x-3">
                              <div
                                className={`w-2 h-2 rounded-full mt-2 flex-shrink-0 ${
                                  !notification.read ? "bg-purple-600" : "bg-slate-300"
                                }`}
                              />
                              <div className="flex-1 min-w-0">
                                <div className="flex items-center justify-between mb-1">
                                  <h4
                                    className={`text-sm font-medium ${
                                      !notification.read ? "text-slate-900" : "text-slate-700"
                                    }`}
                                  >
                                    {notification.title}
                                  </h4>
                                  <span
                                    className={`text-xs whitespace-nowrap ml-2 ${!notification.read ? "text-slate-600" : "text-slate-500"}`}
                                  >
                                    {formatTimeAgo(notification.created_at)}
                                  </span>
                                </div>
                                <p className="text-sm text-slate-600 line-clamp-2">{notification.message}</p>
                              </div>
                            </div>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>

                  {notifications.length > 0 && (
                    <div className="p-3 border-t border-slate-200">
                      <button
                        onClick={() => {
                          setShowNotifications(false)
                          router.push("/dashboard")
                        }}
                        className="text-sm text-purple-600 hover:text-purple-700 font-medium block text-center w-full"
                      >
                        Ver todas as notificações
                      </button>
                    </div>
                  )}
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
