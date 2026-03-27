import { type NextRequest, NextResponse } from "next/server"
import { getPool, getAuthUser } from "@/lib/db"

export async function POST(request: NextRequest) {
  try {
    const user = await getAuthUser(request)
    if (!user) return NextResponse.json({ error: "Não autenticado" }, { status: 401 })

    const { campaignId } = await request.json()
    if (!campaignId) return NextResponse.json({ error: "ID da campanha obrigatório" }, { status: 400 })

    const db = getPool()
    const campaign = await db.query("SELECT id FROM campaigns WHERE id = $1 AND user_id = $2", [campaignId, user.id])
    if (!campaign.rows[0]) return NextResponse.json({ error: "Campanha não encontrada" }, { status: 404 })

    const qrcodes = await db.query("SELECT id FROM qrcodes WHERE campaign_id = $1", [campaignId])
    const qrIds = qrcodes.rows.map((q: any) => q.id)

    await db.query("DELETE FROM scans WHERE campaign_id = $1", [campaignId])
    await db.query("DELETE FROM leads WHERE campaign_id = $1", [campaignId])
    if (qrIds.length > 0) {
      await db.query("DELETE FROM links WHERE qrcode_id = ANY($1)", [qrIds])
      await db.query("DELETE FROM qrcodes WHERE campaign_id = $1", [campaignId])
    }
    await db.query("DELETE FROM campaigns WHERE id = $1", [campaignId])

    return NextResponse.json({ success: true })
  } catch (error: any) {
    console.error("Error deleting campaign:", error)
    return NextResponse.json({ error: error.message || "Erro interno" }, { status: 500 })
  }
}
