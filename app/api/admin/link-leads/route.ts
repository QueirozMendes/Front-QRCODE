import { type NextRequest, NextResponse } from "next/server"
import { getPool, getAuthUser } from "@/lib/db"

export async function POST(request: NextRequest) {
  try {
    const user = await getAuthUser(request)
    if (!user || user.role !== "master") {
      return NextResponse.json({ error: "Acesso negado" }, { status: 403 })
    }

    const db = getPool()

    const campaignRes = await db.query(
      `SELECT id, name FROM campaigns WHERE user_id = $1 AND (
        name ILIKE '%captaç%' OR name ILIKE '%captac%' OR name ILIKE '%captura%'
      ) ORDER BY created_at ASC LIMIT 1`,
      [user.id]
    )
    const campaign = campaignRes.rows[0]
    if (!campaign) {
      return NextResponse.json({ error: "Campanha de captação não encontrada. Crie uma campanha com 'captação' no nome." }, { status: 404 })
    }

    const updateLeads = await db.query(
      `UPDATE leads
       SET campaign_id = $1, updated_at = now()
       WHERE user_id = $2
         AND campaign_id IS NULL
         AND source IN ('contact_us', 'suporte', 'trial', 'site', 'website', 'formulario', 'contato', 'form')
       RETURNING id`,
      [campaign.id, user.id]
    )

    const updateAllOrphans = await db.query(
      `UPDATE leads
       SET campaign_id = $1, updated_at = now()
       WHERE user_id = $2
         AND campaign_id IS NULL
         AND form_id IS NULL
         AND qrcode_id IS NULL
       RETURNING id`,
      [campaign.id, user.id]
    )

    const totalUpdated = (updateLeads.rowCount ?? 0) + (updateAllOrphans.rowCount ?? 0)

    return NextResponse.json({
      success: true,
      campaign: { id: campaign.id, name: campaign.name },
      leads_updated: totalUpdated,
      by_source: (updateLeads.rowCount ?? 0),
      orphans: (updateAllOrphans.rowCount ?? 0),
    })
  } catch (error: any) {
    console.error("Link leads error:", error)
    return NextResponse.json({ error: "Erro interno: " + error.message }, { status: 500 })
  }
}
