import { type NextRequest, NextResponse } from "next/server"
import { getAuthUser } from "@/lib/db"
import { initWAEngine, getWAQR, getWAState } from "@/lib/wa-engine"

export async function GET(request: NextRequest) {
  try {
    const user = await getAuthUser(request)
    if (!user || user.role !== "master") {
      return NextResponse.json({ error: "Acesso restrito ao CEO" }, { status: 403 })
    }

    const state = getWAState()

    if (state === "disconnected") {
      initWAEngine()
    }

    await new Promise(resolve => setTimeout(resolve, 1500))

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
