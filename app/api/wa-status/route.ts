import { type NextRequest, NextResponse } from "next/server"
import { getAuthUser } from "@/lib/db"
import { getWAState, getWASocket, disconnectWA } from "@/lib/wa-engine"

export async function GET(request: NextRequest) {
  try {
    const user = await getAuthUser(request)
    if (!user) return NextResponse.json({ error: "Não autenticado" }, { status: 401 })

    const state = getWAState(user.id)
    const sock = getWASocket(user.id)
    const phone = sock?.user?.id?.split(":")[0] || null

    return NextResponse.json({
      connected: state === "connected",
      state,
      phone,
    })
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const user = await getAuthUser(request)
    if (!user) return NextResponse.json({ error: "Não autenticado" }, { status: 401 })

    await disconnectWA(user.id)
    return NextResponse.json({ success: true })
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}
