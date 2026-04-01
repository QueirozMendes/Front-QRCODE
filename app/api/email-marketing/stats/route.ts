import { type NextRequest, NextResponse } from "next/server"
import { getPool, getAuthUser } from "@/lib/db"

export async function GET(request: NextRequest) {
  try {
    const user = await getAuthUser(request)
    if (!user) return NextResponse.json({ error: "Não autenticado" }, { status: 401 })

    const db = getPool()

    const statsRes = await db.query(
      `SELECT
        COUNT(*) as total_campaigns,
        COUNT(*) FILTER (WHERE status = 'sent') as sent_campaigns,
        COUNT(*) FILTER (WHERE status = 'draft') as draft_campaigns,
        COALESCE(SUM(recipient_count), 0) as total_sent,
        COALESCE(SUM(open_count), 0) as total_opens,
        COALESCE(SUM(click_count), 0) as total_clicks
       FROM email_campaigns WHERE user_id = $1`,
      [user.id]
    )

    const recentRes = await db.query(
      `SELECT id, name, subject, status, sent_at, recipient_count, open_count, click_count, created_at
       FROM email_campaigns WHERE user_id = $1 ORDER BY created_at DESC LIMIT 5`,
      [user.id]
    )

    const stats = statsRes.rows[0]
    const totalSent = parseInt(stats.total_sent || "0")
    const totalOpens = parseInt(stats.total_opens || "0")
    const totalClicks = parseInt(stats.total_clicks || "0")

    return NextResponse.json({
      total_campaigns: parseInt(stats.total_campaigns || "0"),
      sent_campaigns: parseInt(stats.sent_campaigns || "0"),
      draft_campaigns: parseInt(stats.draft_campaigns || "0"),
      total_sent: totalSent,
      total_opens: totalOpens,
      total_clicks: totalClicks,
      open_rate: totalSent > 0 ? ((totalOpens / totalSent) * 100).toFixed(1) : "0",
      click_rate: totalSent > 0 ? ((totalClicks / totalSent) * 100).toFixed(1) : "0",
      recent_campaigns: recentRes.rows,
    })
  } catch (error: any) {
    console.error("Error getting email stats:", error)
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}
