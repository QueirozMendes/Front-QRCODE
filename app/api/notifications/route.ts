import { type NextRequest, NextResponse } from "next/server"
import { getPool, getAuthUser } from "@/lib/db"
import { ensureSystemNotifications } from "@/lib/notifications"

export async function GET(req: NextRequest) {
  try {
    const user = await getAuthUser(req)
    if (!user) return NextResponse.json({ error: "Não autorizado" }, { status: 401 })

    const all = req.nextUrl.searchParams.get("all") === "true"
    const db = getPool()

    // Ensure system notifications exist before returning data
    await ensureSystemNotifications(user.id).catch(() => {})

    const countRes = await db.query(
      "SELECT COUNT(*) as total, COUNT(*) FILTER (WHERE read = false) as unread FROM notifications WHERE user_id = $1",
      [user.id]
    )
    const { total, unread } = countRes.rows[0]

    const result = await db.query(
      `SELECT * FROM notifications WHERE user_id = $1 ORDER BY created_at DESC${all ? "" : " LIMIT 5"}`,
      [user.id]
    )

    return NextResponse.json({
      notifications: result.rows,
      total: parseInt(total),
      unread: parseInt(unread),
    })
  } catch {
    return NextResponse.json({ notifications: [], total: 0, unread: 0 })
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
    } else if (action === "delete" && notificationId) {
      await db.query("DELETE FROM notifications WHERE id = $1 AND user_id = $2", [notificationId, user.id])
    } else if (action === "clear_read") {
      await db.query("DELETE FROM notifications WHERE user_id = $1 AND read = true", [user.id])
    }

    return NextResponse.json({ success: true })
  } catch {
    return NextResponse.json({ error: "Erro interno" }, { status: 500 })
  }
}
