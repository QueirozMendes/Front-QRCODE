import { type NextRequest, NextResponse } from "next/server"
import { getPool, getAuthUser } from "@/lib/db"

async function ownsPipeline(db: any, userId: string, pipelineId: string) {
  const r = await db.query(`SELECT id FROM lead_pipelines WHERE id = $1 AND user_id = $2`, [pipelineId, userId])
  return !!r.rows[0]
}

export async function PATCH(request: NextRequest, props: { params: Promise<{ id: string }> }) {
  const params = await props.params;
  try {
    const user = await getAuthUser(request)
    if (!user) return NextResponse.json({ error: "Não autenticado" }, { status: 401 })

    const db = getPool()
    if (!(await ownsPipeline(db, user.id, params.id))) {
      return NextResponse.json({ error: "Pipeline não encontrado" }, { status: 404 })
    }

    const body = await request.json()
    const fields: string[] = []
    const values: any[] = []
    let i = 1
    if (typeof body.name === "string") { fields.push(`name = $${i++}`); values.push(body.name.trim()) }
    if (typeof body.is_default === "boolean") {
      // Reset others
      if (body.is_default) {
        await db.query(`UPDATE lead_pipelines SET is_default = FALSE WHERE user_id = $1`, [user.id])
      }
      fields.push(`is_default = $${i++}`); values.push(body.is_default)
    }
    if (typeof body.position === "number") { fields.push(`position = $${i++}`); values.push(body.position) }

    if (fields.length === 0) return NextResponse.json({ error: "Nada para atualizar" }, { status: 400 })

    fields.push(`updated_at = now()`)
    values.push(params.id)

    const upd = await db.query(
      `UPDATE lead_pipelines SET ${fields.join(", ")} WHERE id = $${i} RETURNING id, name, is_default, position`,
      values
    )
    return NextResponse.json({ pipeline: upd.rows[0] })
  } catch (error: any) {
    console.error("[pipelines] PATCH error:", error)
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}

export async function DELETE(request: NextRequest, props: { params: Promise<{ id: string }> }) {
  const params = await props.params;
  try {
    const user = await getAuthUser(request)
    if (!user) return NextResponse.json({ error: "Não autenticado" }, { status: 401 })

    const db = getPool()
    if (!(await ownsPipeline(db, user.id, params.id))) {
      return NextResponse.json({ error: "Pipeline não encontrado" }, { status: 404 })
    }

    // Refuse delete if it's the only pipeline
    const cnt = await db.query(`SELECT COUNT(*)::int AS count FROM lead_pipelines WHERE user_id = $1`, [user.id])
    if ((cnt.rows[0]?.count ?? 0) <= 1) {
      return NextResponse.json({ error: "Não é possível excluir o único funil. Crie outro antes." }, { status: 400 })
    }

    // Move leads from this pipeline to the default pipeline
    const otherRes = await db.query(
      `SELECT id FROM lead_pipelines WHERE user_id = $1 AND id <> $2 ORDER BY is_default DESC, position ASC LIMIT 1`,
      [user.id, params.id]
    )
    const targetPipelineId = otherRes.rows[0]?.id
    if (targetPipelineId) {
      const firstStage = await db.query(
        `SELECT id FROM lead_stages WHERE pipeline_id = $1 ORDER BY position ASC LIMIT 1`,
        [targetPipelineId]
      )
      const targetStageId = firstStage.rows[0]?.id
      await db.query(
        `UPDATE leads SET pipeline_id = $1, stage_id = $2 WHERE pipeline_id = $3 AND user_id = $4`,
        [targetPipelineId, targetStageId, params.id, user.id]
      )
    }

    await db.query(`DELETE FROM lead_pipelines WHERE id = $1`, [params.id])
    return NextResponse.json({ success: true })
  } catch (error: any) {
    console.error("[pipelines] DELETE error:", error)
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}
