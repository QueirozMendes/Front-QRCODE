import { type NextRequest, NextResponse } from "next/server"
import { getPool, getAuthUser } from "@/lib/db"

export async function GET(req: NextRequest) {
  try {
    const user = await getAuthUser(req)
    if (!user) return NextResponse.json({ error: "Não autorizado" }, { status: 401 })

    const db = getPool()
    const result = await db.query(
      "SELECT * FROM notifications WHERE user_id = $1 ORDER BY created_at DESC LIMIT 20",
      [user.id]
    )
    return NextResponse.json({ notifications: result.rows })
  } catch {
    return NextResponse.json({ notifications: [] })
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const user = await getAuthUser(req)
    if (!user) return NextResponse.json({ error: "Não autorizado" }, { status: 401 })

    const { action, notificationId } = await req.json()
    const db = getPool()

    if (action === "mark_read" && notificationId) {
      await db.query("UPDATE notifications SET read = true WHERE id = $1 AND user_id = $2", [notificationId, user.id])
    } else if (action === "mark_all_read") {
      await db.query("UPDATE notifications SET read = true WHERE user_id = $1 AND read = false", [user.id])
    }

    return NextResponse.json({ success: true })
  } catch {
    return NextResponse.json({ error: "Erro interno" }, { status: 500 })
  }
}
