import { type NextRequest, NextResponse } from "next/server"
import { getPool, getAuthUser } from "@/lib/db"
import { ensureDeletedAtColumn } from "@/lib/lead-trash"

export async function GET(request: NextRequest) {
  try {
    const user = await getAuthUser(request)
    if (!user) return NextResponse.json({ error: "Não autenticado" }, { status: 401 })

    await ensureDeletedAtColumn()

    const db = getPool()
    const campaigns = await db.query(
      "SELECT * FROM campaigns WHERE user_id = $1 ORDER BY created_at DESC",
      [user.id]
    )

    if (campaigns.rows.length === 0) return NextResponse.json({ campaigns: [] })

    const enriched = await Promise.all(
      campaigns.rows.map(async (c: any) => {
        const [qrRes, leadRes] = await Promise.all([
          db.query("SELECT id, short_code, destination_url, scan_count, name FROM qrcodes WHERE campaign_id = $1", [c.id]),
          db.query("SELECT COUNT(*) as count FROM leads WHERE campaign_id = $1 AND deleted_at IS NULL", [c.id]),
        ])

        const qrcodes = qrRes.rows
        const leads = parseInt(leadRes.rows[0]?.count || "0")
        const totalQrScans = qrcodes.reduce((sum: number, qr: any) => sum + (qr.scan_count || 0), 0)

        const qrIds = qrcodes.map((qr: any) => qr.id)
        let links: any[] = []
        if (qrIds.length > 0) {
          const linksRes = await db.query(
            `SELECT id, qrcode_id, short_code, destination_url, title, click_count FROM links WHERE qrcode_id = ANY($1)`,
            [qrIds]
          )
          links = linksRes.rows
        }

        const qrcodesWithLinks = qrcodes.map((qr: any) => {
          const link = links.find((l: any) => l.qrcode_id === qr.id)
          return { ...qr, link: link || null, totalClicks: (qr.scan_count || 0) + (link?.click_count || 0) }
        })

        return {
          ...c,
          scans: totalQrScans,
          leads,
          qrcodeCount: qrcodes.length,
          qrcodes: qrcodesWithLinks,
          totalClicks: qrcodesWithLinks.reduce((sum: number, qr: any) => sum + qr.totalClicks, 0),
          conversion: totalQrScans > 0 ? ((leads / totalQrScans) * 100).toFixed(1) : "0",
        }
      })
    )

    return NextResponse.json({ campaigns: enriched })
  } catch (error: any) {
    console.error("Error listing campaigns:", error)
    return NextResponse.json({ error: error.message || "Erro interno" }, { status: 500 })
  }
}
