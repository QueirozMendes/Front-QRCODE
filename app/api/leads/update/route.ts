import { type NextRequest, NextResponse } from "next/server"
import { getPool, getAuthUser } from "@/lib/db"

export async function PUT(request: NextRequest) {
  try {
    const user = await getAuthUser(request)
    if (!user) return NextResponse.json({ error: "Não autenticado" }, { status: 401 })

    const body = await request.json()
    const { id, name, email, phone, company, campaign_id } = body

    if (!id) return NextResponse.json({ error: "ID do lead obrigatório" }, { status: 400 })

    const db = getPool()

    const existing = await db.query(
      "SELECT id FROM leads WHERE id = $1 AND user_id = $2",
      [id, user.id]
    )
    if (!existing.rows[0]) return NextResponse.json({ error: "Lead não encontrado" }, { status: 404 })

    const result = await db.query(
      `UPDATE leads SET
        name = COALESCE($1, name),
        email = COALESCE($2, email),
        phone = COALESCE($3, phone),
        company = COALESCE($4, company),
        campaign_id = $5,
        updated_at = NOW()
       WHERE id = $6 AND user_id = $7
       RETURNING *`,
      [
        name !== undefined ? (name || null) : null,
        email !== undefined ? (email || null) : null,
        phone !== undefined ? (phone || null) : null,
        company !== undefined ? (company || null) : null,
        campaign_id || null,
        id,
        user.id,
      ]
    )

    const lead = result.rows[0]

    if (lead.campaign_id) {
      const campRes = await db.query("SELECT id, name FROM campaigns WHERE id = $1", [lead.campaign_id])
      if (campRes.rows[0]) {
        lead.campaigns = campRes.rows[0]
        lead.campaign_name = campRes.rows[0].name
      }
    }

    return NextResponse.json({ lead })
  } catch (error: any) {
    console.error("Error updating lead:", error)
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}
