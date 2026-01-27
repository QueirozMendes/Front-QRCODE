"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import Link from "next/link"

export default function CookieConsent() {
  const [showBanner, setShowBanner] = useState(false)

  useEffect(() => {
    const consent = localStorage.getItem("cookie_consent")
    if (!consent) {
      setShowBanner(true)
    }
  }, [])

  const acceptCookies = () => {
    localStorage.setItem("cookie_consent", "accepted")
    localStorage.setItem("cookie_consent_date", new Date().toISOString())
    setShowBanner(false)
  }

  const rejectCookies = () => {
    localStorage.setItem("cookie_consent", "rejected")
    localStorage.setItem("cookie_consent_date", new Date().toISOString())
    setShowBanner(false)
  }

  if (!showBanner) return null

  return (
    <div className="fixed bottom-0 left-0 right-0 z-50 bg-white border-t border-gray-200 shadow-lg">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex-1">
            <h3 className="text-lg font-semibold text-gray-900 mb-2">🍪 Cookies e Privacidade</h3>
            <p className="text-sm text-gray-600">
              Utilizamos cookies essenciais e analíticos para melhorar sua experiência. Ao continuar navegando, você
              concorda com nossa{" "}
              <Link href="/privacidade" className="text-purple-600 hover:underline font-medium">
                Política de Privacidade
              </Link>{" "}
              e{" "}
              <Link href="/termos" className="text-purple-600 hover:underline font-medium">
                Termos de Uso
              </Link>
              . Seus dados estão seguros conosco.
            </p>
          </div>
          <div className="flex items-center gap-3 w-full sm:w-auto">
            <Button onClick={rejectCookies} variant="outline" className="flex-1 sm:flex-none bg-transparent">
              Rejeitar
            </Button>
            <Button onClick={acceptCookies} className="flex-1 sm:flex-none bg-purple-600 hover:bg-purple-700">
              Aceitar Cookies
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}
