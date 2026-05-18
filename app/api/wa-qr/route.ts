import { type NextRequest, NextResponse } from "next/server"
import { getAuthUser } from "@/lib/db"
import { initWAEngine, getWAQR, getWAState } from "@/lib/wa-engine"
import { claimInternalWAOwnership } from "@/lib/chatbot-engine"

export async function GET(request: NextRequest) {
  try {
    const user = await getAuthUser(request)
    if (!user || user.role !== "master") {
      return NextResponse.json({ error: "Acesso restrito ao CEO" }, { status: 403 })
    }

    // Master who initiates the WhatsApp pairing becomes the chatbot owner.
    // This routes ALL inbound messages from the shared Baileys socket to their
    // flows only, preventing cross-tenant contamination.
    try {
      await claimInternalWAOwnership(user.id)
    } catch (e) {
      console.error("[wa-qr] claimInternalWAOwnership error:", e)
    }

    const reset = request.nextUrl.searchParams.get("reset") === "true"
    const state = getWAState()

    // Force reset stuck initializing state
    if (reset || state === "disconnected") {
      if (reset) {
        // Reset global state to allow re-initialization
        ;(global as any).__waInitializing = false
        ;(global as any).__waState = "disconnected"
        ;(global as any).__waQR = undefined
        console.log("[wa-qr] Force reset requested")
      }
      initWAEngine().catch(e => console.error("[wa-qr] initWAEngine error:", e))
    }

    // Wait up to 4s for QR to appear
    const start = Date.now()
    while (Date.now() - start < 4000) {
      await new Promise(r => setTimeout(r, 500))
      if (getWAQR() || getWAState() === "connected") break
    }

    const qr = getWAQR()
    const currentState = getWAState()

    if (currentState === "connected") {
      return NextResponse.json({ connected: true, state: "connected" })
    }

    if (!qr) {
      return NextResponse.json({ connected: false, state: currentState, qr: null, message: "Aguardando geração do QR Code..." })
    }

    try {
      const QRCode = (await import("qrcode")).default
      const qrBase64 = await QRCode.toDataURL(qr, { width: 300, margin: 2, color: { dark: "#111827", light: "#ffffff" } })
      return NextResponse.json({ connected: false, state: "connecting", qr: qrBase64 })
    } catch {
      return NextResponse.json({ connected: false, state: "connecting", qr: null, raw_qr: qr })
    }
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}
