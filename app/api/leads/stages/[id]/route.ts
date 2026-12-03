import { type NextRequest, NextResponse } from "next/server"
import { getPool, getAuthUser } from "@/lib/db"

async function ownsStage(db: any, userId: string, stageId: string) {
  const r = await db.query(
    `SELECT s.id, s.pipeline_id FROM lead_stages s
     JOIN lead_pipelines p ON p.id = s.pipeline_id
     WHERE s.id = $1 AND p.user_id = $2`,
    [stageId, userId]
  )
  return r.rows[0] || null
}

export async function PATCH(request: NextRequest, props: { params: Promise<{ id: string }> }) {
  const params = await props.params;
  try {
    const user = await getAuthUser(request)
    if (!user) return NextResponse.json({ error: "Não autenticado" }, { status: 401 })

    const db = getPool()
    const stage = await ownsStage(db, user.id, params.id)
    if (!stage) return NextResponse.json({ error: "Stage não encontrado" }, { status: 404 })

    const body = await request.json()
    const fields: string[] = []
    const values: any[] = []
    let i = 1
    if (typeof body.name === "string") { fields.push(`name = $${i++}`); values.push(body.name.trim()) }
    if (typeof body.color === "string") { fields.push(`color = $${i++}`); values.push(body.color) }
    if (typeof body.position === "number") { fields.push(`position = $${i++}`); values.push(body.position) }

    if (fields.length === 0) return NextResponse.json({ error: "Nada para atualizar" }, { status: 400 })

    values.push(params.id)
    const upd = await db.query(
      `UPDATE lead_stages SET ${fields.join(", ")} WHERE id = $${i} RETURNING id, pipeline_id, name, color, position, is_won, is_lost`,
      values
    )
    return NextResponse.json({ stage: upd.rows[0] })
  } catch (error: any) {
    console.error("[stages] PATCH error:", error)
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}

export async function DELETE(request: NextRequest, props: { params: Promise<{ id: string }> }) {
  const params = await props.params;
  try {
    const user = await getAuthUser(request)
    if (!user) return NextResponse.json({ error: "Não autenticado" }, { status: 401 })

    const db = getPool()
    const stage = await ownsStage(db, user.id, params.id)
    if (!stage) return NextResponse.json({ error: "Stage não encontrado" }, { status: 404 })

    // Refuse if it's the only stage
    const cnt = await db.query(`SELECT COUNT(*)::int AS count FROM lead_stages WHERE pipeline_id = $1`, [stage.pipeline_id])
    if ((cnt.rows[0]?.count ?? 0) <= 1) {
      return NextResponse.json({ error: "Não é possível excluir a única etapa. Crie outra antes." }, { status: 400 })
    }

    // Move leads to the previous stage in the same pipeline
    const otherRes = await db.query(
      `SELECT id FROM lead_stages WHERE pipeline_id = $1 AND id <> $2 ORDER BY position ASC LIMIT 1`,
      [stage.pipeline_id, params.id]
    )
    const targetStageId = otherRes.rows[0]?.id
    if (targetStageId) {
      await db.query(`UPDATE leads SET stage_id = $1 WHERE stage_id = $2`, [targetStageId, params.id])
    }

    await db.query(`DELETE FROM lead_stages WHERE id = $1`, [params.id])
    return NextResponse.json({ success: true })
  } catch (error: any) {
    console.error("[stages] DELETE error:", error)
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}
