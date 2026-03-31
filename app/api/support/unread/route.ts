import { type NextRequest, NextResponse } from "next/server"
import { getPool, getAuthUser } from "@/lib/db"

export async function GET(request: NextRequest) {
  try {
    const user = await getAuthUser(request)
    if (!user) return NextResponse.json({ unread: 0 })

    const db = getPool()

    if (user.role === "master") {
      const res = await db.query(
        `SELECT COALESCE(SUM(unread_by_master), 0)::int AS unread FROM support_tickets WHERE status = 'open'`
      )
      return NextResponse.json({ unread: res.rows[0]?.unread || 0 })
    } else {
      const res = await db.query(
        `SELECT COALESCE(SUM(unread_by_user), 0)::int AS unread FROM support_tickets WHERE user_id = $1 AND status = 'open'`,
        [user.id]
      )
      return NextResponse.json({ unread: res.rows[0]?.unread || 0 })
    }
  } catch {
    return NextResponse.json({ unread: 0 })
  }
}
