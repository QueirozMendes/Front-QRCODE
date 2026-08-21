import { type NextRequest, NextResponse } from "next/server"
import { getPool, getAuthUser } from "@/lib/db"
import { ensureSystemNotifications } from "@/lib/notifications"
import { ensurePushInfrastructure } from "@/lib/push-notifications"

export async function GET(req: NextRequest) {
  try {
    const user = await getAuthUser(req)
    if (!user) return NextResponse.json({ error: "Não autorizado" }, { status: 401 })

    const all = req.nextUrl.searchParams.get("all") === "true"
    const unreadOnly = req.nextUrl.searchParams.get("unread") === "true"
    const cursor = req.nextUrl.searchParams.get("cursor")
    const requestedLimit = Number.parseInt(req.nextUrl.searchParams.get("limit") || "", 10)
    const limit = all ? 200 : Math.min(Math.max(requestedLimit || 8, 1), 50)
    const db = getPool()

    await ensurePushInfrastructure()
    await ensureSystemNotifications(user.id).catch(() => {})

    const countRes = await db.query(
      "SELECT COUNT(*) as total, COUNT(*) FILTER (WHERE read = false) as unread FROM notifications WHERE user_id = $1",
      [user.id]
    )
    const { total, unread } = countRes.rows[0]

    const values: unknown[] = [user.id]
    const filters = ["user_id = $1"]
    if (unreadOnly) filters.push("read = FALSE")
    if (cursor) {
      values.push(cursor)
      filters.push(`created_at < $${values.length}::timestamptz`)
    }
    values.push(limit)
    const result = await db.query(
      `SELECT id, title, message, type, link, read, metadata, created_at
         FROM notifications
        WHERE ${filters.join(" AND ")}
        ORDER BY created_at DESC
        LIMIT $${values.length}`,
      values
    )

    return NextResponse.json({
      notifications: result.rows,
      total: parseInt(total),
      unread: parseInt(unread),
      nextCursor:
        result.rows.length === limit
          ? result.rows[result.rows.length - 1]?.created_at
          : null,
    })
  } catch (error) {
    console.error("Notifications GET error:", error)
    return NextResponse.json({ notifications: [], total: 0, unread: 0 }, { status: 500 })
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const user = await getAuthUser(req)
    if (!user) return NextResponse.json({ error: "Não autorizado" }, { status: 401 })

    const { action, notificationId } = await req.json()
    const db = getPool()
    await ensurePushInfrastructure()

    if (action === "mark_read" && notificationId) {
      await db.query("UPDATE notifications SET read = true WHERE id = $1 AND user_id = $2", [notificationId, user.id])
    } else if (action === "mark_all_read") {
      await db.query("UPDATE notifications SET read = true WHERE user_id = $1 AND read = false", [user.id])
    } else if (action === "delete" && notificationId) {
      await db.query("DELETE FROM notifications WHERE id = $1 AND user_id = $2", [notificationId, user.id])
    } else if (action === "clear_read") {
      await db.query("DELETE FROM notifications WHERE user_id = $1 AND read = true", [user.id])
    } else {
      return NextResponse.json({ error: "Ação inválida" }, { status: 400 })
    }

    return NextResponse.json({ success: true })
  } catch {
    return NextResponse.json({ error: "Erro interno" }, { status: 500 })
  }
}
