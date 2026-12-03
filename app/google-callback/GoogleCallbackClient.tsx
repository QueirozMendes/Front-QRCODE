"use client"

import { useEffect, useRef, useState } from "react"
import { useSearchParams } from "next/navigation"
import { useAuth as useClerkAuth } from "@clerk/react"
import { GoogleAuthProvider } from "@/components/auth/GoogleAuth"

function CallbackInner() {
  const { isLoaded, isSignedIn, getToken } = useClerkAuth()
  const searchParams = useSearchParams()
  const [error, setError] = useState("")
  const startedRef = useRef(false)

  useEffect(() => {
    if (error) return
    const timer = window.setTimeout(() => setError("O login com Google demorou demais. Tente novamente."), 25000)
    return () => window.clearTimeout(timer)
  }, [error])

  useEffect(() => {
    if (!isLoaded || startedRef.current) return
    startedRef.current = true

    const run = async () => {
      if (!isSignedIn) {
        window.location.replace("/login?error=google_failed")
        return
      }
      try {
        const clerkToken = await getToken()
        if (!clerkToken) throw new Error("no token")

        const controller = new AbortController()
        const timeout = window.setTimeout(() => controller.abort(), 15000)
        let res: Response
        try {
          res = await fetch("/api/auth/google", {
          method: "POST",
          headers: { Authorization: `Bearer ${clerkToken}` },
          credentials: "include",
          signal: controller.signal,
        })
        } finally {
          window.clearTimeout(timeout)
        }
        const data = await res.json()
        if (!res.ok || !data.success) {
          setError(data.error || "Não foi possível concluir o login com Google.")
          return
        }
        if (data.token) sessionStorage.setItem("qrflow_token", data.token)
        const next = searchParams.get("next")
        window.location.replace(next && next.startsWith("/") && !next.startsWith("//") ? next : "/dashboard")
      } catch (e) {
        console.error("Google callback error:", e)
        setError("Erro ao concluir o login com Google. Tente novamente.")
      }
    }
    run()
  }, [isLoaded, isSignedIn, getToken, searchParams])

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-slate-50 gap-4 px-4">
      {error ? (
        <>
          <p className="text-red-600 text-sm text-center">{error}</p>
          <a href="/login" className="text-purple-600 font-medium text-sm hover:underline">
            Voltar para o login
          </a>
        </>
      ) : (
        <>
          <div className="h-8 w-8 border-2 rounded-full animate-spin" style={{ borderColor: "#a78bfa", borderTopColor: "transparent" }} />
          <p className="text-slate-600 text-sm">Finalizando seu login...</p>
        </>
      )}
    </div>
  )
}

export default function GoogleCallbackClient({ publishableKey }: { publishableKey?: string }) {
  if (!publishableKey) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <p className="text-slate-600 text-sm">Login com Google não está configurado.</p>
      </div>
    )
  }
  return (
    <GoogleAuthProvider publishableKey={publishableKey}>
      <CallbackInner />
    </GoogleAuthProvider>
  )
}
