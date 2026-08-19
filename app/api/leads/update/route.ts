import { type NextRequest, NextResponse } from "next/server"
import { getPool, getAuthUser } from "@/lib/db"

export async function PUT(request: NextRequest) {
  try {
    const user = await getAuthUser(request)
    if (!user) return NextResponse.json({ error: "Não autenticado" }, { status: 401 })

    const body = await request.json()
    const { id, name, email, phone, cpf, company, campaign_id, value, expected_close_date, notes, stage_id, pipeline_id } = body

    if (!id) return NextResponse.json({ error: "ID do lead obrigatório" }, { status: 400 })

    const db = getPool()

    const existing = await db.query(
      "SELECT id FROM leads WHERE id = $1 AND user_id = $2 AND deleted_at IS NULL",
      [id, user.id]
    )
    if (!existing.rows[0]) return NextResponse.json({ error: "Lead não encontrado" }, { status: 404 })

    // Validate ownership of relational FKs to prevent cross-tenant tampering
    if (campaign_id) {
      const c = await db.query("SELECT id FROM campaigns WHERE id = $1 AND user_id = $2", [campaign_id, user.id])
      if (!c.rows[0]) return NextResponse.json({ error: "Campanha não encontrada" }, { status: 403 })
    }
    let resolvedPipelineId: string | null | undefined = pipeline_id
    if (stage_id) {
      const s = await db.query(
        `SELECT s.id, s.pipeline_id FROM lead_stages s
         JOIN lead_pipelines p ON p.id = s.pipeline_id
         WHERE s.id = $1 AND p.user_id = $2`,
        [stage_id, user.id]
      )
      if (!s.rows[0]) return NextResponse.json({ error: "Etapa não encontrada" }, { status: 403 })
      // If pipeline_id wasn't provided or is inconsistent, force it from the stage
      resolvedPipelineId = s.rows[0].pipeline_id
    } else if (pipeline_id) {
      const p = await db.query("SELECT id FROM lead_pipelines WHERE id = $1 AND user_id = $2", [pipeline_id, user.id])
      if (!p.rows[0]) return NextResponse.json({ error: "Funil não encontrado" }, { status: 403 })
    }

    // Build dynamic SET clause so we don't overwrite unmentioned fields with NULL
    const sets: string[] = []
    const values: any[] = []
    let i = 1
    if (name !== undefined) { sets.push(`name = $${i++}`); values.push(name || null) }
    if (email !== undefined) { sets.push(`email = $${i++}`); values.push(email || null) }
    if (phone !== undefined) { sets.push(`phone = $${i++}`); values.push(phone || null) }
    if (cpf !== undefined) { sets.push(`cpf = $${i++}`); values.push(cpf || null) }
    if (company !== undefined) { sets.push(`company = $${i++}`); values.push(company || null) }
    if (campaign_id !== undefined) { sets.push(`campaign_id = $${i++}`); values.push(campaign_id || null) }
    if (value !== undefined) { sets.push(`value = $${i++}`); values.push(Number(value) || 0) }
    if (expected_close_date !== undefined) { sets.push(`expected_close_date = $${i++}`); values.push(expected_close_date || null) }
    if (notes !== undefined) { sets.push(`notes = $${i++}`); values.push(notes || null) }
    if (stage_id !== undefined) { sets.push(`stage_id = $${i++}`); values.push(stage_id || null) }
    if (pipeline_id !== undefined || stage_id) {
      sets.push(`pipeline_id = $${i++}`); values.push(resolvedPipelineId || null)
    }

    if (sets.length === 0) return NextResponse.json({ error: "Nada para atualizar" }, { status: 400 })

    sets.push(`updated_at = NOW()`)
    values.push(id, user.id)

    const result = await db.query(
      `UPDATE leads SET ${sets.join(", ")}
       WHERE id = $${i++} AND user_id = $${i}
       RETURNING *`,
      values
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
