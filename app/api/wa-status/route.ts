import { type NextRequest, NextResponse } from "next/server"
import { getAuthUser } from "@/lib/db"
import { getWAState, getWASocket, disconnectWA } from "@/lib/wa-engine"

export async function GET(request: NextRequest) {
  try {
    const user = await getAuthUser(request)
    if (!user || user.role !== "master") {
      return NextResponse.json({ error: "Acesso restrito" }, { status: 403 })
    }

    const state = getWAState()
    const sock = getWASocket()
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
    if (!user || user.role !== "master") {
      return NextResponse.json({ error: "Acesso restrito" }, { status: 403 })
    }

    await disconnectWA()
    return NextResponse.json({ success: true })
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}
