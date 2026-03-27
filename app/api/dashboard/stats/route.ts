import { type NextRequest, NextResponse } from "next/server"
import { getPool, getAuthUser } from "@/lib/db"

export async function GET(request: NextRequest) {
  try {
    const user = await getAuthUser(request)
    if (!user) return NextResponse.json({ error: "Não autenticado" }, { status: 401 })

    const db = getPool()

    const [qrRes, leadsRes, campaignsRes] = await Promise.all([
      db.query("SELECT id, campaign_id, scan_count FROM qrcodes WHERE user_id = $1", [user.id]),
      db.query("SELECT COUNT(*) as count FROM leads WHERE user_id = $1", [user.id]),
      db.query("SELECT * FROM campaigns WHERE user_id = $1 ORDER BY created_at DESC LIMIT 5", [user.id]),
    ])

    const totalScans = qrRes.rows.reduce((sum: number, qr: any) => sum + (qr.scan_count || 0), 0)
    const totalCampaigns = await db.query("SELECT COUNT(*) as count FROM campaigns WHERE user_id = $1", [user.id])

    const recentCampaigns = await Promise.all(
      campaignsRes.rows.map(async (campaign: any) => {
        const qrcodes = await db.query("SELECT id, scan_count FROM qrcodes WHERE campaign_id = $1", [campaign.id])
        const campaignScans = qrcodes.rows.reduce((sum: number, qr: any) => sum + (qr.scan_count || 0), 0)
        return { ...campaign, scans: campaignScans, qrcodes: qrcodes.rows.length }
      })
    )

    return NextResponse.json({
      stats: {
        qrcodes: qrRes.rows.length,
        scans: totalScans,
        leads: parseInt(leadsRes.rows[0]?.count || "0"),
        campaigns: parseInt(totalCampaigns.rows[0]?.count || "0"),
      },
      recentCampaigns,
    })
  } catch (error: any) {
    return NextResponse.json({ error: "Erro interno" }, { status: 500 })
  }
}
