import { type NextRequest, NextResponse } from "next/server"
import { getPool, getAuthUser } from "@/lib/db"
import { ensureDeletedAtColumn } from "@/lib/lead-trash"

export async function GET(request: NextRequest) {
  try {
    const user = await getAuthUser(request)
    if (!user) return NextResponse.json({ error: "Não autenticado" }, { status: 401 })

    const { searchParams } = new URL(request.url)
    const pipelineId = searchParams.get("pipeline_id") || ""
    if (!pipelineId) return NextResponse.json({ error: "pipeline_id obrigatório" }, { status: 400 })

    await ensureDeletedAtColumn()
    const db = getPool()
    const ownRes = await db.query(`SELECT id FROM lead_pipelines WHERE id = $1 AND user_id = $2`, [pipelineId, user.id])
    if (!ownRes.rows[0]) return NextResponse.json({ error: "Pipeline não encontrado" }, { status: 404 })

    const stagesRes = await db.query(
      `SELECT id, name, color, position, is_won, is_lost FROM lead_stages WHERE pipeline_id = $1 ORDER BY position ASC`,
      [pipelineId]
    )
    const stages = stagesRes.rows

    const leadsRes = await db.query(
      `SELECT l.id, l.name, l.email, l.phone, l.cpf, l.company, l.value, l.expected_close_date,
              l.stage_id, l.position, l.won_at, l.lost_at, l.lost_reason, l.source, l.tags,
              l.created_at, l.updated_at, l.campaign_id, c.name AS campaign_name
       FROM leads l
       LEFT JOIN campaigns c ON c.id = l.campaign_id
       WHERE l.user_id = $1 AND l.pipeline_id = $2 AND l.won_at IS NULL AND l.lost_at IS NULL AND l.deleted_at IS NULL
       ORDER BY l.position ASC, l.created_at DESC`,
      [user.id, pipelineId]
    )

    const leadsByStage: Record<string, any[]> = {}
    for (const s of stages) leadsByStage[s.id] = []
    for (const l of leadsRes.rows) {
      const sid = l.stage_id
      if (sid && leadsByStage[sid]) leadsByStage[sid].push(l)
      else if (stages[0]) leadsByStage[stages[0].id].push(l)
    }

    // Outcome counters
    const wonRes = await db.query(
      `SELECT COUNT(*)::int AS count, COALESCE(SUM(value), 0)::numeric AS total FROM leads
       WHERE user_id = $1 AND pipeline_id = $2 AND won_at IS NOT NULL AND deleted_at IS NULL`,
      [user.id, pipelineId]
    )
    const lostRes = await db.query(
      `SELECT COUNT(*)::int AS count, COALESCE(SUM(value), 0)::numeric AS total FROM leads
       WHERE user_id = $1 AND pipeline_id = $2 AND lost_at IS NOT NULL AND deleted_at IS NULL`,
      [user.id, pipelineId]
    )

    return NextResponse.json({
      stages: stages.map((s: any) => ({
        ...s,
        leads: leadsByStage[s.id] || [],
        count: (leadsByStage[s.id] || []).length,
        total_value: (leadsByStage[s.id] || []).reduce((acc: number, l: any) => acc + Number(l.value || 0), 0),
      })),
      summary: {
        won: { count: wonRes.rows[0]?.count || 0, total: Number(wonRes.rows[0]?.total || 0) },
        lost: { count: lostRes.rows[0]?.count || 0, total: Number(lostRes.rows[0]?.total || 0) },
      },
    })
  } catch (error: any) {
    console.error("[board] error:", error)
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}
