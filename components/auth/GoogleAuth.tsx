"use client"

import { useEffect, useState } from "react"
import { ClerkProvider, useSignIn, AuthenticateWithRedirectCallback } from "@clerk/react"

// Chave pública do Clerk vem por prop (páginas server-side leem process.env).
// Em produção (pk_live) o tráfego passa pelo proxy /api/__clerk.
function proxyUrlFor(publishableKey: string): string | undefined {
  return publishableKey.startsWith("pk_live") ? "/api/__clerk" : undefined
}

export function GoogleAuthProvider({
  publishableKey,
  children,
}: {
  publishableKey?: string
  children: React.ReactNode
}) {
  if (!publishableKey) return null
  return (
    <ClerkProvider publishableKey={publishableKey} proxyUrl={proxyUrlFor(publishableKey)}>
      {children}
    </ClerkProvider>
  )
}

function GoogleIcon() {
  return (
    <svg className="h-5 w-5" viewBox="0 0 24 24" aria-hidden="true">
      <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.27-4.74 3.27-8.1z" />
      <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84A11 11 0 0 0 12 23z" />
      <path fill="#FBBC05" d="M5.84 14.1A6.6 6.6 0 0 1 5.49 12c0-.73.13-1.44.35-2.1V7.06H2.18a11 11 0 0 0 0 9.88l3.66-2.84z" />
      <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15A11 11 0 0 0 12 1 11 11 0 0 0 2.18 7.06l3.66 2.84C6.71 7.31 9.14 5.38 12 5.38z" />
    </svg>
  )
}

function GoogleButtonInner({ label, next }: { label: string; next?: string }) {
  const { signIn, isLoaded } = useSignIn()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")

  useEffect(() => {
    if (!loading) return
    const timer = window.setTimeout(() => {
      setLoading(false)
      setError("O Google não respondeu. Verifique sua conexão e tente novamente.")
    }, 20000)
    return () => window.clearTimeout(timer)
  }, [loading])

  const handleClick = async () => {
    if (!isLoaded || !signIn) {
      setError("O login com Google não está disponível neste momento.")
      return
    }
    setLoading(true)
    setError("")
    try {
      const complete = next ? `/google-callback?next=${encodeURIComponent(next)}` : "/google-callback"
      const { error: ssoError } = await signIn.sso({
        strategy: "oauth_google",
        redirectCallbackUrl: `${window.location.origin}/sso-callback`,
        redirectUrl: `${window.location.origin}${complete}`,
      })
      if (ssoError) throw ssoError
    } catch (e: any) {
      console.error("Google auth error:", e)
      setError("Não foi possível iniciar o login com Google. Tente novamente.")
      setLoading(false)
    }
  }

  return (
    <div>
      <button
        type="button"
        onClick={handleClick}
        disabled={loading}
        className="w-full flex items-center justify-center gap-3 px-4 py-3 border border-slate-300 rounded-lg bg-white hover:bg-slate-50 text-slate-700 font-medium shadow-sm transition-all disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {loading ? (
          <div className="h-5 w-5 border-2 border-slate-400 border-t-transparent rounded-full animate-spin" />
        ) : (
          <GoogleIcon />
        )}
        {label}
      </button>
      {error && <p className="mt-2 text-sm text-red-600 text-center">{error}</p>}
    </div>
  )
}

/** Botão "Continuar com Google" — renderiza nada se a chave não estiver configurada. */
export function GoogleAuthButton({
  publishableKey,
  label = "Continuar com Google",
  next,
}: {
  publishableKey?: string
  label?: string
  next?: string
}) {
  if (!publishableKey) return null
  return (
    <GoogleAuthProvider publishableKey={publishableKey}>
      <GoogleButtonInner label={label} next={next} />
    </GoogleAuthProvider>
  )
}

export function SsoCallbackHandler({ publishableKey }: { publishableKey?: string }) {
  if (!publishableKey) return null
  return (
    <GoogleAuthProvider publishableKey={publishableKey}>
      <AuthenticateWithRedirectCallback
        signInFallbackRedirectUrl="/google-callback"
        signUpFallbackRedirectUrl="/google-callback"
      />
    </GoogleAuthProvider>
  )
}
