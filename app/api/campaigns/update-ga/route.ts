import { type NextRequest, NextResponse } from "next/server"
import { getPool, getAuthUser } from "@/lib/db"

export async function POST(request: NextRequest) {
  try {
    const user = await getAuthUser(request)
    if (!user) return NextResponse.json({ error: "Não autenticado" }, { status: 401 })

    const { campaignId, gaTrackingId } = await request.json()
    if (!campaignId) return NextResponse.json({ error: "ID obrigatório" }, { status: 400 })

    const db = getPool()
    const campaign = await db.query("SELECT id FROM campaigns WHERE id = $1 AND user_id = $2", [campaignId, user.id])
    if (!campaign.rows[0]) return NextResponse.json({ error: "Campanha não encontrada" }, { status: 404 })

    await db.query("UPDATE campaigns SET ga_tracking_id = $1, updated_at = now() WHERE id = $2", [gaTrackingId || null, campaignId])

    return NextResponse.json({ success: true })
  } catch (error: any) {
    console.error("Error updating GA:", error)
    return NextResponse.json({ error: error.message || "Erro interno" }, { status: 500 })
  }
}
