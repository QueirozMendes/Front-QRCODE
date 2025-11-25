"use client"

import { useState } from "react"
import { Bell, Plus, X } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import Link from "next/link"
import { useRouter } from "next/navigation"

// Mock de notificações
const mockNotifications = [
  {
    id: 1,
    title: "Nova campanha criada",
    message: "Sua campanha 'Black Friday 2024' foi criada com sucesso",
    time: "5 min atrás",
    read: false,
    link: "/dashboard/campanhas",
    type: "success",
  },
  {
    id: 2,
    title: "QR Code escaneado",
    message: "Seu QR Code 'Produto A' recebeu 150 novos scans",
    time: "1 hora atrás",
    read: false,
    link: "/dashboard/analytics",
    type: "info",
  },
  {
    id: 3,
    title: "Novo lead capturado",
    message: "Um novo lead foi adicionado à campanha 'Lançamento'",
    time: "2 horas atrás",
    read: false,
    link: "/dashboard/leads",
    type: "success",
  },
  {
    id: 4,
    title: "Meta atingida!",
    message: "Você atingiu 1000 scans este mês. Parabéns!",
    time: "1 dia atrás",
    read: true,
    link: "/dashboard/analytics",
    type: "success",
  },
  {
    id: 5,
    title: "Campanha expirando",
    message: "A campanha 'Verão 2024' expira em 3 dias",
    time: "2 dias atrás",
    read: true,
    link: "/dashboard/campanhas",
    type: "warning",
  },
]

export default function DashboardHeader() {
  const [showNotifications, setShowNotifications] = useState(false)
  const [notifications, setNotifications] = useState(mockNotifications)
  const router = useRouter()

  const unreadCount = notifications.filter((n) => !n.read).length

  const handleNotificationClick = (notification: (typeof mockNotifications)[0]) => {
    // Marcar como lida
    setNotifications(notifications.map((n) => (n.id === notification.id ? { ...n, read: true } : n)))
    // Navegar para a página
    router.push(notification.link)
    setShowNotifications(false)
  }

  const markAllAsRead = () => {
    setNotifications(notifications.map((n) => ({ ...n, read: true })))
  }

  const getNotificationColor = (type: string) => {
    switch (type) {
      case "success":
        return "bg-green-100 text-green-600"
      case "warning":
        return "bg-amber-100 text-amber-600"
      case "info":
        return "bg-blue-100 text-blue-600"
      default:
        return "bg-slate-100 text-slate-600"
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
          {/* Botão Criar QR Code */}
          <Link href="/dashboard/criar">
            <Button className="bg-purple-600 hover:bg-purple-700 text-white">
              <Plus className="h-4 w-4 sm:mr-2" />
              <span className="hidden sm:inline">Criar QR Code</span>
            </Button>
          </Link>

          {/* Botão de Notificações */}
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

            {/* Dropdown de Notificações */}
            {showNotifications && (
              <>
                <div className="fixed inset-0 z-40" onClick={() => setShowNotifications(false)} />
                <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-white rounded-lg shadow-xl border border-slate-200 z-50 max-h-[80vh] overflow-hidden flex flex-col">
                  {/* Header */}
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

                  {/* Lista de Notificações */}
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
                                    className={`text-xs ${!notification.read ? "text-slate-600" : "text-slate-500"}`}
                                  >
                                    {notification.time}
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

                  {/* Footer */}
                  {notifications.length > 0 && (
                    <div className="p-3 border-t border-slate-200">
                      <Link
                        href="/dashboard/notificacoes"
                        onClick={() => setShowNotifications(false)}
                        className="text-sm text-purple-600 hover:text-purple-700 font-medium block text-center"
                      >
                        Ver todas as notificações
                      </Link>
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
