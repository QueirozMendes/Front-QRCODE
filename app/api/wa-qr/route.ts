import { type NextRequest, NextResponse } from "next/server"
import { getAuthUser } from "@/lib/db"
import { initWAEngine, getWAQR, getWAState, resetWAInstance } from "@/lib/wa-engine"

export async function GET(request: NextRequest) {
  try {
    const user = await getAuthUser(request)
    if (!user) return NextResponse.json({ error: "Não autenticado" }, { status: 401 })

    const reset = request.nextUrl.searchParams.get("reset") === "true"
    const state = getWAState(user.id)

    if (reset) {
      resetWAInstance(user.id)
      console.log(`[wa-qr] reset requested by ${user.id}`)
    }

    if (reset || state === "disconnected") {
      initWAEngine(user.id).catch((e) => console.error("[wa-qr] initWAEngine error:", e))
    }

    // Wait up to 4s for QR to appear
    const start = Date.now()
    while (Date.now() - start < 4000) {
      await new Promise((r) => setTimeout(r, 500))
      if (getWAQR(user.id) || getWAState(user.id) === "connected") break
    }

    const qr = getWAQR(user.id)
    const currentState = getWAState(user.id)

    if (currentState === "connected") {
      return NextResponse.json({ connected: true, state: "connected" })
    }

    if (!qr) {
      return NextResponse.json({
        connected: false,
        state: currentState,
        qr: null,
        message: "Aguardando geração do QR Code...",
      })
    }

    try {
      const QRCode = (await import("qrcode")).default
      const qrBase64 = await QRCode.toDataURL(qr, {
        width: 300,
        margin: 2,
        color: { dark: "#111827", light: "#ffffff" },
      })
      return NextResponse.json({ connected: false, state: "connecting", qr: qrBase64 })
    } catch {
      return NextResponse.json({ connected: false, state: "connecting", qr: null, raw_qr: qr })
    }
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}
