import { type NextRequest, NextResponse } from "next/server"
import { getPool, getAuthUser } from "@/lib/db"

export async function GET(request: NextRequest) {
  try {
    const user = await getAuthUser(request)
    if (!user) return NextResponse.json({ error: "Não autenticado" }, { status: 401 })

    const { searchParams } = new URL(request.url)
    const broadcastId = searchParams.get("broadcast_id")
    if (!broadcastId) return NextResponse.json({ error: "broadcast_id obrigatório" }, { status: 400 })

    const db = getPool()
    const bcCheck = await db.query(
      "SELECT id FROM whatsapp_broadcasts WHERE id = $1 AND user_id = $2",
      [broadcastId, user.id]
    )
    if (!bcCheck.rows[0]) return NextResponse.json({ error: "Não autorizado" }, { status: 403 })

    const broadcastRes = await db.query(
      "SELECT * FROM whatsapp_broadcasts WHERE id = $1",
      [broadcastId]
    )
    const logsRes = await db.query(
      "SELECT * FROM whatsapp_broadcast_logs WHERE broadcast_id = $1 ORDER BY created_at DESC LIMIT 200",
      [broadcastId]
    )

    return NextResponse.json({ broadcast: broadcastRes.rows[0], logs: logsRes.rows })
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}
