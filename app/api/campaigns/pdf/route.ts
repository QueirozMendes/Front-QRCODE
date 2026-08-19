import { type NextRequest, NextResponse } from "next/server"
import { getPool, getAuthUser } from "@/lib/db"
import { ensureDeletedAtColumn } from "@/lib/lead-trash"

export async function POST(request: NextRequest) {
  try {
    const user = await getAuthUser(request)
    if (!user) return NextResponse.json({ error: "Não autenticado" }, { status: 401 })

    const { campaignId } = await request.json()
    if (!campaignId) return NextResponse.json({ error: "ID obrigatório" }, { status: 400 })

    await ensureDeletedAtColumn()

    const db = getPool()
    const campaignRes = await db.query("SELECT * FROM campaigns WHERE id = $1 AND user_id = $2", [campaignId, user.id])
    if (!campaignRes.rows[0]) return NextResponse.json({ error: "Campanha não encontrada" }, { status: 404 })

    const qrRes = await db.query("SELECT id, name, short_code, destination_url, qr_data, scan_count FROM qrcodes WHERE campaign_id = $1", [campaignId])
    const scansRes = await db.query("SELECT COUNT(*) as count FROM scans WHERE campaign_id = $1", [campaignId])
    const leadsRes = await db.query("SELECT COUNT(*) as count FROM leads WHERE campaign_id = $1 AND deleted_at IS NULL", [campaignId])

    return NextResponse.json({
      success: true,
      report: {
        campaign: campaignRes.rows[0],
        qrcodes: qrRes.rows,
        metrics: { totalScans: parseInt(scansRes.rows[0]?.count || "0"), totalLeads: parseInt(leadsRes.rows[0]?.count || "0") },
        generatedAt: new Date().toISOString(),
      },
    })
  } catch (error: any) {
    return NextResponse.json({ error: error.message || "Erro interno" }, { status: 500 })
  }
}
