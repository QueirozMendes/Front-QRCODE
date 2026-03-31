import { type NextRequest, NextResponse } from "next/server"
import { getPool, getAuthUser } from "@/lib/db"

export async function GET(request: NextRequest) {
  try {
    const user = await getAuthUser(request)
    if (!user || user.role !== "master") return NextResponse.json({ error: "Acesso negado" }, { status: 403 })

    const db = getPool()
    const { searchParams } = new URL(request.url)
    const status = searchParams.get("status") || "open"

    const res = await db.query(
      `SELECT t.*, p.full_name AS user_name, p.email AS user_email, p.subscription AS user_plan,
              (SELECT message FROM support_messages WHERE ticket_id = t.id ORDER BY created_at DESC LIMIT 1) AS last_message,
              (SELECT COUNT(*) FROM support_messages WHERE ticket_id = t.id)::int AS message_count
       FROM support_tickets t
       JOIN profiles p ON p.id = t.user_id
       WHERE ($1 = 'all' OR t.status = $1)
       ORDER BY t.unread_by_master DESC, t.last_message_at DESC`,
      [status]
    )

    const totalUnread = res.rows.reduce((sum: number, t: any) => sum + (t.unread_by_master || 0), 0)

    return NextResponse.json({ tickets: res.rows, total_unread: totalUnread })
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}
