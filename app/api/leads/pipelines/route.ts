import { type NextRequest, NextResponse } from "next/server"
import { getPool, getAuthUser } from "@/lib/db"

export async function GET(request: NextRequest) {
  try {
    const user = await getAuthUser(request)
    if (!user) return NextResponse.json({ error: "Não autenticado" }, { status: 401 })

    const db = getPool()
    const pipelinesRes = await db.query(
      `SELECT id, name, is_default, position FROM lead_pipelines
       WHERE user_id = $1 ORDER BY is_default DESC, position ASC, created_at ASC`,
      [user.id]
    )

    const pipelines = pipelinesRes.rows
    const ids = pipelines.map((p: any) => p.id)

    let stages: any[] = []
    if (ids.length > 0) {
      const stagesRes = await db.query(
        `SELECT id, pipeline_id, name, color, position, is_won, is_lost FROM lead_stages
         WHERE pipeline_id = ANY($1::uuid[]) ORDER BY position ASC`,
        [ids]
      )
      stages = stagesRes.rows
    }

    return NextResponse.json({
      pipelines: pipelines.map((p: any) => ({
        ...p,
        stages: stages.filter((s: any) => s.pipeline_id === p.id),
      })),
    })
  } catch (error: any) {
    console.error("[pipelines] GET error:", error)
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = await getAuthUser(request)
    if (!user) return NextResponse.json({ error: "Não autenticado" }, { status: 401 })

    const body = await request.json()
    const name = String(body.name || "").trim()
    if (!name) return NextResponse.json({ error: "Nome obrigatório" }, { status: 400 })

    const db = getPool()
    const posRes = await db.query(
      `SELECT COALESCE(MAX(position), -1) + 1 AS pos FROM lead_pipelines WHERE user_id = $1`,
      [user.id]
    )
    const position = posRes.rows[0]?.pos ?? 0

    const ins = await db.query(
      `INSERT INTO lead_pipelines (user_id, name, is_default, position) VALUES ($1, $2, FALSE, $3) RETURNING id, name, is_default, position`,
      [user.id, name, position]
    )
    const pipeline = ins.rows[0]

    // Auto-create default stages
    const defaultStages = [
      { name: "Novo Lead", color: "#94a3b8", position: 0 },
      { name: "Contato Realizado", color: "#3b82f6", position: 1 },
      { name: "Reunião Agendada", color: "#8b5cf6", position: 2 },
      { name: "Proposta Enviada", color: "#f59e0b", position: 3 },
      { name: "Negociação", color: "#ec4899", position: 4 },
    ]
    for (const s of defaultStages) {
      await db.query(
        `INSERT INTO lead_stages (pipeline_id, name, color, position) VALUES ($1, $2, $3, $4)`,
        [pipeline.id, s.name, s.color, s.position]
      )
    }

    const stagesRes = await db.query(
      `SELECT id, pipeline_id, name, color, position, is_won, is_lost FROM lead_stages WHERE pipeline_id = $1 ORDER BY position ASC`,
      [pipeline.id]
    )

    return NextResponse.json({ pipeline: { ...pipeline, stages: stagesRes.rows } })
  } catch (error: any) {
    console.error("[pipelines] POST error:", error)
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}
