import { type NextRequest, NextResponse } from "next/server"
import { getPool, getAuthUser } from "@/lib/db"
import { claimInternalWAOwnership, getInternalWAOwnerId } from "@/lib/chatbot-engine"

export async function GET(request: NextRequest) {
  try {
    const user = await getAuthUser(request)
    if (!user) return NextResponse.json({ error: "Não autenticado" }, { status: 401 })

    const ownerId = await getInternalWAOwnerId()
    if (!ownerId) {
      return NextResponse.json({ owner: null, isOwner: false })
    }

    const db = getPool()
    const r = await db.query(`SELECT id, name, email FROM users WHERE id = $1`, [ownerId])
    const owner = r.rows[0] || null

    return NextResponse.json({
      owner,
      isOwner: ownerId === user.id,
    })
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = await getAuthUser(request)
    if (!user) return NextResponse.json({ error: "Não autenticado" }, { status: 401 })
    // Only the master can claim ownership of the shared WhatsApp socket
    if (user.role !== "master") {
      return NextResponse.json({ error: "Apenas o CEO pode reivindicar o WhatsApp" }, { status: 403 })
    }
    await claimInternalWAOwnership(user.id)
    return NextResponse.json({ success: true })
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}
