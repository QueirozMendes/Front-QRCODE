import { type NextRequest, NextResponse } from "next/server"
import { getPool, getAuthUser } from "@/lib/db"

async function ownsPipeline(db: any, userId: string, pipelineId: string) {
  const r = await db.query(`SELECT id FROM lead_pipelines WHERE id = $1 AND user_id = $2`, [pipelineId, userId])
  return !!r.rows[0]
}

export async function POST(request: NextRequest) {
  try {
    const user = await getAuthUser(request)
    if (!user) return NextResponse.json({ error: "Não autenticado" }, { status: 401 })

    const body = await request.json()
    const pipelineId = String(body.pipeline_id || "")
    const name = String(body.name || "").trim()
    const color = String(body.color || "#94a3b8")
    if (!pipelineId || !name) {
      return NextResponse.json({ error: "pipeline_id e name são obrigatórios" }, { status: 400 })
    }

    const db = getPool()
    if (!(await ownsPipeline(db, user.id, pipelineId))) {
      return NextResponse.json({ error: "Pipeline não encontrado" }, { status: 404 })
    }

    const posRes = await db.query(
      `SELECT COALESCE(MAX(position), -1) + 1 AS pos FROM lead_stages WHERE pipeline_id = $1`,
      [pipelineId]
    )
    const position = posRes.rows[0]?.pos ?? 0

    const ins = await db.query(
      `INSERT INTO lead_stages (pipeline_id, name, color, position) VALUES ($1, $2, $3, $4)
       RETURNING id, pipeline_id, name, color, position, is_won, is_lost`,
      [pipelineId, name, color, position]
    )
    return NextResponse.json({ stage: ins.rows[0] })
  } catch (error: any) {
    console.error("[stages] POST error:", error)
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}
