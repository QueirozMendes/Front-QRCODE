import { SsoCallbackHandler } from "@/components/auth/GoogleAuth"

export const metadata = {
  title: "Entrando... - QR Flow",
  robots: { index: false, follow: false },
}

export const dynamic = "force-dynamic"

export default function SsoCallbackPage() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-slate-50 gap-4">
      <div className="h-8 w-8 border-2 rounded-full animate-spin" style={{ borderColor: "#a78bfa", borderTopColor: "transparent" }} />
      <p className="text-slate-600 text-sm">Conectando com o Google...</p>
      <SsoCallbackHandler publishableKey={process.env.CLERK_PUBLISHABLE_KEY} />
    </div>
  )
}
