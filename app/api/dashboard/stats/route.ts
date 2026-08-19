import { type NextRequest, NextResponse } from "next/server"
import { getPool, getAuthUser } from "@/lib/db"
import { ensureDeletedAtColumn } from "@/lib/lead-trash"

export async function GET(request: NextRequest) {
  try {
    const user = await getAuthUser(request)
    if (!user) return NextResponse.json({ error: "Não autenticado" }, { status: 401 })

    await ensureDeletedAtColumn()

    const db = getPool()

    const [qrRes, leadsRes, campaignsRes, totalCampaigns, scansByDay, topQrcodes, recentLeads, profileRes] =
      await Promise.all([
        db.query("SELECT id, campaign_id, scan_count FROM qrcodes WHERE user_id = $1", [user.id]),
        db.query("SELECT COUNT(*) as count FROM leads WHERE user_id = $1 AND deleted_at IS NULL", [user.id]),
        db.query("SELECT * FROM campaigns WHERE user_id = $1 ORDER BY created_at DESC LIMIT 5", [user.id]),
        db.query("SELECT COUNT(*) as count FROM campaigns WHERE user_id = $1", [user.id]),
        db.query(
          `SELECT DATE(scanned_at AT TIME ZONE 'America/Sao_Paulo') as day, COUNT(*) as count
           FROM scans
           WHERE user_id = $1 AND scanned_at >= NOW() - INTERVAL '7 days'
           GROUP BY DATE(scanned_at AT TIME ZONE 'America/Sao_Paulo')
           ORDER BY day ASC`,
          [user.id]
        ),
        db.query(
          `SELECT q.name, q.scan_count, q.qr_type, q.short_code, c.name as campaign_name
           FROM qrcodes q
           LEFT JOIN campaigns c ON q.campaign_id = c.id
           WHERE q.user_id = $1
           ORDER BY q.scan_count DESC
           LIMIT 5`,
          [user.id]
        ),
        db.query(
          `SELECT name, email, phone, source, status, created_at
           FROM leads
           WHERE user_id = $1 AND deleted_at IS NULL
           ORDER BY created_at DESC
           LIMIT 5`,
          [user.id]
        ),
        db.query(
          `SELECT subscription, trial_ends_at, subscription_status, subscription_ends_at, role
           FROM profiles WHERE id = $1`,
          [user.id]
        ),
      ])

    const totalScans = qrRes.rows.reduce((sum: number, qr: any) => sum + (qr.scan_count || 0), 0)

    const recentCampaigns = await Promise.all(
      campaignsRes.rows.map(async (campaign: any) => {
        const qrcodes = await db.query("SELECT id, scan_count FROM qrcodes WHERE campaign_id = $1", [campaign.id])
        const campaignScans = qrcodes.rows.reduce((sum: number, qr: any) => sum + (qr.scan_count || 0), 0)
        return { ...campaign, scans: campaignScans, qrcodes: qrcodes.rows.length }
      })
    )

    // Build 7-day array filling missing days with 0
    const today = new Date()
    const days7: { day: string; label: string; count: number }[] = []
    for (let i = 6; i >= 0; i--) {
      const d = new Date(today)
      d.setDate(d.getDate() - i)
      const key = d.toISOString().split("T")[0]
      const label = d.toLocaleDateString("pt-BR", { weekday: "short", day: "numeric" })
      const found = scansByDay.rows.find((r: any) => r.day?.toISOString?.().split("T")[0] === key || r.day === key)
      days7.push({ day: key, label, count: found ? parseInt(found.count) : 0 })
    }

    const profile = profileRes.rows[0] || {}

    return NextResponse.json({
      stats: {
        qrcodes: qrRes.rows.length,
        scans: totalScans,
        leads: parseInt(leadsRes.rows[0]?.count || "0"),
        campaigns: parseInt(totalCampaigns.rows[0]?.count || "0"),
      },
      recentCampaigns,
      scansByDay: days7,
      topQrcodes: topQrcodes.rows,
      recentLeads: recentLeads.rows,
      profile,
    })
  } catch (error: any) {
    console.error("Dashboard stats error:", error)
    return NextResponse.json({ error: "Erro interno" }, { status: 500 })
  }
}
