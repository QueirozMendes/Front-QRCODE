"use client"

import type React from "react"
import { useAuth } from "@/contexts/AuthContext"
import { useRouter, usePathname } from "next/navigation"
import { useEffect } from "react"
import { QrCode, Phone, MessageCircle, Clock, ArrowRight } from "lucide-react"

const CONTACT_PHONE = "(11) 96092-6422"
const CONTACT_WHATSAPP = "5511960926422"

export default function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, isLoading, user, logout } = useAuth()
  const router = useRouter()

  const pathname = usePathname()

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      router.push("/login")
    }
  }, [isAuthenticated, isLoading, router])

  useEffect(() => {
    if (!isLoading && isAuthenticated && user?.must_change_password) {
      if (pathname !== "/dashboard/change-password") {
        router.replace("/dashboard/change-password")
      }
    }
  }, [isLoading, isAuthenticated, user?.must_change_password, pathname, router])

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 via-white to-purple-50/30">
        <div className="text-center">
          <div className="w-16 h-16 bg-gradient-to-br from-purple-600 to-purple-700 rounded-2xl flex items-center justify-center mx-auto mb-4 animate-pulse">
            <svg className="h-8 w-8 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                d="M12 4v1m6 11h2m-6 0h-2v4m0-11v3m0 0h.01M12 12h4.01M16 20h4M4 12h4m12 0h.01M5 8h2a1 1 0 001-1V5a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1zm12 0h2a1 1 0 001-1V5a1 1 0 00-1-1h-2a1 1 0 00-1 1v2a1 1 0 001 1zM5 20h2a1 1 0 001-1v-2a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1z"
              />
            </svg>
          </div>
          <p className="text-lg text-slate-600 font-medium">Verificando autenticação...</p>
        </div>
      </div>
    )
  }

  if (!isAuthenticated || !user) {
    return null
  }

  if (user.is_active === false) {
    const trialEndedAt = user.trial_ends_at
      ? new Date(user.trial_ends_at).toLocaleDateString("pt-BR")
      : null

    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-950 to-slate-900 flex items-center justify-center p-4">
        <div className="w-full max-w-md">
          <div className="bg-white rounded-3xl shadow-2xl overflow-hidden">
            <div className="bg-gradient-to-r from-purple-600 to-purple-700 p-6 text-center">
              <div className="w-16 h-16 bg-white/20 rounded-2xl flex items-center justify-center mx-auto mb-3">
                <QrCode className="h-8 w-8 text-white" />
              </div>
              <h1 className="text-xl font-bold text-white">QR Flow</h1>
            </div>

            <div className="p-6 text-center">
              <div className="w-14 h-14 bg-orange-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Clock className="h-7 w-7 text-orange-500" />
              </div>

              <h2 className="text-xl font-bold text-slate-800 mb-2">
                Seu período de acesso encerrou
              </h2>

              <p className="text-slate-500 text-sm leading-relaxed mb-1">
                {user.name ? `Olá, ${user.name.split(" ")[0]}!` : "Olá!"} O seu período de uso da plataforma chegou ao fim.
              </p>

              {trialEndedAt && (
                <p className="text-slate-400 text-xs mb-5">
                  Encerrado em: {trialEndedAt}
                </p>
              )}

              <div className="bg-purple-50 border border-purple-100 rounded-2xl p-4 mb-5">
                <p className="text-sm font-semibold text-slate-700 mb-3">
                  Para continuar usando o QR Flow, entre em contato:
                </p>
                <div className="flex flex-col gap-2">
                  <a href={`https://wa.me/${CONTACT_WHATSAPP}`} target="_blank" rel="noopener noreferrer"
                    className="flex items-center justify-center gap-2 bg-green-500 hover:bg-green-600 text-white rounded-xl py-3 px-4 font-semibold text-sm transition-colors">
                    <MessageCircle className="h-4 w-4" />
                    WhatsApp: {CONTACT_PHONE}
                    <ArrowRight className="h-4 w-4 ml-auto" />
                  </a>
                  <a href={`tel:${CONTACT_PHONE.replace(/\D/g, "")}`}
                    className="flex items-center justify-center gap-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl py-3 px-4 font-medium text-sm transition-colors">
                    <Phone className="h-4 w-4" />
                    Ligar: {CONTACT_PHONE}
                  </a>
                </div>
              </div>

              <button onClick={logout}
                className="text-xs text-slate-400 hover:text-slate-600 underline underline-offset-2 transition-colors">
                Sair da conta
              </button>
            </div>
          </div>
        </div>
      </div>
    )
  }

  return <>{children}</>
}
