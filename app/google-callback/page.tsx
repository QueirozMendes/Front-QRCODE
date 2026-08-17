import { Suspense } from "react"
import GoogleCallbackClient from "./GoogleCallbackClient"

export const metadata = {
  title: "Entrando... - QR Flow",
  robots: { index: false, follow: false },
}

export const dynamic = "force-dynamic"

export default function GoogleCallbackPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-slate-50">
          <div className="h-8 w-8 border-2 rounded-full animate-spin" style={{ borderColor: "#a78bfa", borderTopColor: "transparent" }} />
        </div>
      }
    >
      <GoogleCallbackClient publishableKey={process.env.CLERK_PUBLISHABLE_KEY} />
    </Suspense>
  )
}
