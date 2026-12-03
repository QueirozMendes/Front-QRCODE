import { type NextRequest, NextResponse } from "next/server"
import { getPool, getAuthUser } from "@/lib/db"

export async function PATCH(request: NextRequest, props: { params: Promise<{ id: string }> }) {
  const params = await props.params;
  try {
    const user = await getAuthUser(request)
    if (!user) return NextResponse.json({ error: "Não autenticado" }, { status: 401 })

    const body = await request.json()
    const stageId = String(body.stage_id || "")
    const position = typeof body.position === "number" ? body.position : 0
    if (!stageId) return NextResponse.json({ error: "stage_id obrigatório" }, { status: 400 })

    const db = getPool()

    // Verify ownership of lead and stage
    const checkRes = await db.query(
      `SELECT l.id, l.pipeline_id, s.pipeline_id AS stage_pipeline
       FROM leads l, lead_stages s
       JOIN lead_pipelines p ON p.id = s.pipeline_id
       WHERE l.id = $1 AND l.user_id = $2 AND l.deleted_at IS NULL AND s.id = $3 AND p.user_id = $2`,
      [params.id, user.id, stageId]
    )
    const row = checkRes.rows[0]
    if (!row) return NextResponse.json({ error: "Lead ou etapa não encontrados" }, { status: 404 })

    // If pipelines differ, also update pipeline_id
    const newPipelineId = row.stage_pipeline
    await db.query(
      `UPDATE leads SET stage_id = $1, pipeline_id = $2, position = $3, won_at = NULL, lost_at = NULL, lost_reason = NULL, updated_at = now()
       WHERE id = $4 AND user_id = $5`,
      [stageId, newPipelineId, position, params.id, user.id]
    )

    return NextResponse.json({ success: true })
  } catch (error: any) {
    console.error("[move] error:", error)
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}
