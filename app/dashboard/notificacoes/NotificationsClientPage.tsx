"use client"

import { useCallback, useEffect, useMemo, useRef, useState } from "react"
import Link from "next/link"
import {
  AlertTriangle,
  Bell,
  CheckCheck,
  ChevronRight,
  Inbox,
  Loader2,
  MessageSquare,
  RefreshCw,
  Sparkles,
  Trash2,
  UserPlus,
  X,
} from "lucide-react"
import DashboardHeader from "@/components/dashboard/DashboardHeader"
import { useAuth } from "@/contexts/AuthContext"

type Notification = {
  id: string
  title: string
  message: string
  type: string
  link: string
  read: boolean
  created_at: string
}

const iconConfig: Record<
  string,
  { icon: typeof Bell; className: string }
> = {
  success: {
    icon: CheckCheck,
    className: "bg-emerald-100 text-emerald-600 dark:bg-emerald-900/30",
  },
  error: {
    icon: AlertTriangle,
    className: "bg-red-100 text-red-600 dark:bg-red-900/30",
  },
  warning: {
    icon: AlertTriangle,
    className: "bg-amber-100 text-amber-600 dark:bg-amber-900/30",
  },
  lead: {
    icon: UserPlus,
    className: "bg-emerald-100 text-emerald-600 dark:bg-emerald-900/30",
  },
  new_lead: {
    icon: UserPlus,
    className: "bg-emerald-100 text-emerald-600 dark:bg-emerald-900/30",
  },
  support: {
    icon: MessageSquare,
    className: "bg-blue-100 text-blue-600 dark:bg-blue-900/30",
  },
  system: {
    icon: Sparkles,
    className: "bg-purple-100 text-purple-600 dark:bg-purple-900/30",
  },
}

function safeLink(link: string) {
  return link?.startsWith("/dashboard") ? link : "/dashboard"
}

function timeAgo(date: string) {
  const minutes = Math.max(
    0,
    Math.floor((Date.now() - new Date(date).getTime()) / 60000)
  )
  if (minutes < 1) return "agora"
  if (minutes < 60) return `${minutes} min atrás`
  if (minutes < 1440) return `${Math.floor(minutes / 60)} h atrás`
  return `${Math.floor(minutes / 1440)} d atrás`
}

export default function NotificationsClientPage() {
  const { accessToken } = useAuth()
  const [items, setItems] = useState<Notification[]>([])
  const [filter, setFilter] = useState<"all" | "unread">("all")
  const [loading, setLoading] = useState(true)
  const [loadingMore, setLoadingMore] = useState(false)
  const [error, setError] = useState(false)
  const [unread, setUnread] = useState(0)
  const [total, setTotal] = useState(0)
  const [nextCursor, setNextCursor] = useState<string | null>(null)
  const requestRef = useRef(0)

  const headers = useMemo<Record<string, string>>(
    () => {
      const value: Record<string, string> = {}
      if (accessToken) value.Authorization = `Bearer ${accessToken}`
      return value
    },
    [accessToken]
  )

  const fetchPage = useCallback(
    async (cursor: string | null, selectedFilter: "all" | "unread") => {
      if (!accessToken) return
      const requestId = ++requestRef.current
      if (cursor) setLoadingMore(true)
      else setLoading(true)
      setError(false)

      try {
        const params = new URLSearchParams({ limit: "50" })
        if (selectedFilter === "unread") params.set("unread", "true")
        if (cursor) params.set("cursor", cursor)

        const response = await fetch(`/api/notifications?${params}`, { headers })
        if (!response.ok) throw new Error()
        const data = await response.json()
        if (requestId !== requestRef.current) return

        const received = (data.notifications || []) as Notification[]
        setItems((current) => {
          if (!cursor) return received
          const known = new Set(current.map((item) => item.id))
          return [...current, ...received.filter((item) => !known.has(item.id))]
        })
        setUnread(Number(data.unread || 0))
        setTotal(Number(data.total || 0))
        setNextCursor(data.nextCursor || null)
      } catch {
        if (requestId === requestRef.current) setError(true)
      } finally {
        if (requestId === requestRef.current) {
          setLoading(false)
          setLoadingMore(false)
        }
      }
    },
    [accessToken, headers]
  )

  useEffect(() => {
    fetchPage(null, filter)
  }, [fetchPage, filter])

  const patch = async (body: object) => {
    const response = await fetch("/api/notifications", {
      method: "PATCH",
      headers: { ...headers, "Content-Type": "application/json" },
      body: JSON.stringify(body),
    })
    if (!response.ok) throw new Error()
  }

  const refresh = () => fetchPage(null, filter)

  const markRead = async (id: string) => {
    const target = items.find((item) => item.id === id)
    if (!target || target.read) return
    setItems((current) =>
      current.map((item) => (item.id === id ? { ...item, read: true } : item))
    )
    setUnread((current) => Math.max(0, current - 1))
    await patch({ action: "mark_read", notificationId: id }).catch(refresh)
  }

  const markAll = async () => {
    setItems((current) => current.map((item) => ({ ...item, read: true })))
    setUnread(0)
    await patch({ action: "mark_all_read" }).catch(refresh)
  }

  const remove = async (id: string) => {
    const target = items.find((item) => item.id === id)
    setItems((current) => current.filter((item) => item.id !== id))
    setTotal((current) => Math.max(0, current - 1))
    if (target && !target.read) {
      setUnread((current) => Math.max(0, current - 1))
    }
    await patch({ action: "delete", notificationId: id }).catch(refresh)
  }

  const clearRead = async () => {
    setItems((current) => current.filter((item) => !item.read))
    setTotal(unread)
    await patch({ action: "clear_read" }).catch(refresh)
  }

  return (
    <>
      <DashboardHeader />
      <main className="mx-auto max-w-5xl px-1 pb-12 pt-2 sm:px-2">
        <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="mb-2 text-xs font-semibold uppercase tracking-[.18em] text-purple-600">
              Central de comunicação
            </p>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
              Notificações
            </h1>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              Tudo o que precisa da sua atenção, em um só lugar.
            </p>
          </div>
          <button
            onClick={refresh}
            aria-label="Atualizar notificações"
            className="flex w-fit items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            <RefreshCw className="h-4 w-4" />
            Atualizar
          </button>
        </div>

        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex rounded-lg bg-slate-100 p-1 dark:bg-slate-800">
            <button
              onClick={() => setFilter("all")}
              aria-pressed={filter === "all"}
              className={`rounded-md px-4 py-2 text-sm font-semibold ${
                filter === "all"
                  ? "bg-white text-purple-700 shadow-sm dark:bg-slate-700 dark:text-purple-300"
                  : "text-slate-500"
              }`}
            >
              Todas <span className="ml-1 text-xs">{total}</span>
            </button>
            <button
              onClick={() => setFilter("unread")}
              aria-pressed={filter === "unread"}
              className={`rounded-md px-4 py-2 text-sm font-semibold ${
                filter === "unread"
                  ? "bg-white text-purple-700 shadow-sm dark:bg-slate-700 dark:text-purple-300"
                  : "text-slate-500"
              }`}
            >
              Não lidas
              {unread > 0 && (
                <span className="ml-1 rounded-full bg-purple-100 px-1.5 text-xs text-purple-700">
                  {unread}
                </span>
              )}
            </button>
          </div>

          <div className="flex flex-wrap gap-2">
            {unread > 0 && (
              <button
                onClick={markAll}
                className="flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold text-purple-700 hover:bg-purple-50 dark:text-purple-300 dark:hover:bg-purple-900/20"
              >
                <CheckCheck className="h-4 w-4" />
                Marcar todas como lidas
              </button>
            )}
            {total > unread && (
              <button
                onClick={clearRead}
                className="flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <Trash2 className="h-4 w-4" />
                Limpar lidas
              </button>
            )}
          </div>
        </div>

        <section
          className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-700 dark:bg-slate-900"
          aria-live="polite"
        >
          {loading ? (
            <div className="space-y-3 p-5">
              {[1, 2, 3, 4].map((item) => (
                <div
                  key={item}
                  className="h-20 animate-pulse rounded-xl bg-slate-100 dark:bg-slate-800"
                />
              ))}
            </div>
          ) : error ? (
            <div className="p-14 text-center">
              <p className="font-semibold text-slate-700 dark:text-slate-200">
                Não foi possível carregar as notificações.
              </p>
              <button
                onClick={refresh}
                className="mt-3 text-sm font-semibold text-purple-600"
              >
                Tentar novamente
              </button>
            </div>
          ) : items.length === 0 ? (
            <div className="p-16 text-center">
              <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-purple-50 text-purple-500 dark:bg-purple-900/20">
                <Inbox className="h-7 w-7" />
              </div>
              <p className="font-semibold text-slate-700 dark:text-slate-200">
                {filter === "unread"
                  ? "Você está em dia"
                  : "Nenhuma notificação ainda"}
              </p>
              <p className="mt-1 text-sm text-slate-500">
                Novidades e atividades aparecerão aqui.
              </p>
            </div>
          ) : (
            <div>
              {items
                .filter((item) => filter === "all" || !item.read)
                .map((item) => {
                  const config = iconConfig[item.type] || iconConfig.system
                  const Icon = config.icon
                  return (
                    <article
                      key={item.id}
                      className={`group flex gap-3 border-b border-slate-100 p-4 last:border-0 dark:border-slate-800 sm:gap-4 sm:p-5 ${
                        !item.read
                          ? "bg-purple-50/35 dark:bg-purple-900/5"
                          : ""
                      }`}
                    >
                      <div
                        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${config.className}`}
                      >
                        <Icon className="h-5 w-5" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-col gap-1 sm:flex-row sm:items-start sm:justify-between">
                          <div>
                            <h2
                              className={`text-sm ${
                                !item.read ? "font-bold" : "font-semibold"
                              } text-slate-800 dark:text-slate-100`}
                            >
                              {item.title}
                            </h2>
                            <p className="mt-1 text-sm leading-relaxed text-slate-500 dark:text-slate-400">
                              {item.message}
                            </p>
                          </div>
                          <time className="shrink-0 text-xs text-slate-400">
                            {timeAgo(item.created_at)}
                          </time>
                        </div>
                        <div className="mt-3 flex items-center gap-3">
                          <Link
                            href={safeLink(item.link)}
                            onClick={() => {
                              if (!item.read) void markRead(item.id)
                            }}
                            className="flex items-center gap-1 text-xs font-semibold text-purple-600 hover:text-purple-800 dark:text-purple-300"
                          >
                            Abrir relacionado
                            <ChevronRight className="h-3.5 w-3.5" />
                          </Link>
                          {!item.read && (
                            <button
                              onClick={() => markRead(item.id)}
                              className="text-xs font-semibold text-slate-500 hover:text-purple-600"
                            >
                              Marcar como lida
                            </button>
                          )}
                        </div>
                      </div>
                      <button
                        onClick={() => remove(item.id)}
                        aria-label={`Apagar ${item.title}`}
                        className="self-start rounded-lg p-2 text-slate-300 opacity-100 hover:bg-red-50 hover:text-red-500 sm:opacity-0 sm:group-hover:opacity-100"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </article>
                  )
                })}

              {nextCursor && (
                <div className="border-t border-slate-100 p-4 text-center dark:border-slate-800">
                  <button
                    onClick={() => fetchPage(nextCursor, filter)}
                    disabled={loadingMore}
                    className="inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold text-purple-600 hover:bg-purple-50 disabled:opacity-60 dark:text-purple-300 dark:hover:bg-purple-900/20"
                  >
                    {loadingMore && <Loader2 className="h-4 w-4 animate-spin" />}
                    Carregar mais
                  </button>
                </div>
              )}
            </div>
          )}
        </section>
      </main>
    </>
  )
}