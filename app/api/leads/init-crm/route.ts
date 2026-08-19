import { type NextRequest, NextResponse } from "next/server"
import { getPool, getAuthUser } from "@/lib/db"

const DEFAULT_STAGES = [
  { name: "Novo Lead", color: "#94a3b8", position: 0 },
  { name: "Contato Realizado", color: "#3b82f6", position: 1 },
  { name: "Reunião Agendada", color: "#8b5cf6", position: 2 },
  { name: "Proposta Enviada", color: "#f59e0b", position: 3 },
  { name: "Negociação", color: "#ec4899", position: 4 },
]

let migrationDone = false

async function ensureSchema(db: any) {
  if (migrationDone) return
  await db.query(`
    CREATE TABLE IF NOT EXISTS lead_pipelines (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      user_id UUID NOT NULL,
      name TEXT NOT NULL,
      is_default BOOLEAN DEFAULT FALSE,
      position INT DEFAULT 0,
      created_at TIMESTAMP DEFAULT now(),
      updated_at TIMESTAMP DEFAULT now()
    )
  `)
  await db.query(`CREATE INDEX IF NOT EXISTS idx_lead_pipelines_user ON lead_pipelines(user_id)`)

  await db.query(`
    CREATE TABLE IF NOT EXISTS lead_stages (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      pipeline_id UUID NOT NULL REFERENCES lead_pipelines(id) ON DELETE CASCADE,
      name TEXT NOT NULL,
      color TEXT DEFAULT '#94a3b8',
      position INT DEFAULT 0,
      is_won BOOLEAN DEFAULT FALSE,
      is_lost BOOLEAN DEFAULT FALSE,
      created_at TIMESTAMP DEFAULT now()
    )
  `)
  await db.query(`CREATE INDEX IF NOT EXISTS idx_lead_stages_pipeline ON lead_stages(pipeline_id)`)

  await db.query(`ALTER TABLE leads ADD COLUMN IF NOT EXISTS pipeline_id UUID`)
  await db.query(`ALTER TABLE leads ADD COLUMN IF NOT EXISTS stage_id UUID`)
  await db.query(`ALTER TABLE leads ADD COLUMN IF NOT EXISTS value NUMERIC(12,2) DEFAULT 0`)
  await db.query(`ALTER TABLE leads ADD COLUMN IF NOT EXISTS expected_close_date DATE`)
  await db.query(`ALTER TABLE leads ADD COLUMN IF NOT EXISTS won_at TIMESTAMP`)
  await db.query(`ALTER TABLE leads ADD COLUMN IF NOT EXISTS lost_at TIMESTAMP`)
  await db.query(`ALTER TABLE leads ADD COLUMN IF NOT EXISTS lost_reason TEXT`)
  await db.query(`ALTER TABLE leads ADD COLUMN IF NOT EXISTS position INT DEFAULT 0`)
  await db.query(`ALTER TABLE leads ADD COLUMN IF NOT EXISTS notes TEXT`)
  await db.query(`ALTER TABLE leads ADD COLUMN IF NOT EXISTS deleted_at TIMESTAMP`)
  await db.query(`CREATE INDEX IF NOT EXISTS idx_leads_pipeline_stage ON leads(pipeline_id, stage_id)`)

  migrationDone = true
}

async function ensureDefaultPipeline(db: any, userId: string) {
  const existing = await db.query(
    `SELECT id FROM lead_pipelines WHERE user_id = $1 ORDER BY is_default DESC, position ASC LIMIT 1`,
    [userId]
  )
  let pipelineId = existing.rows[0]?.id

  if (!pipelineId) {
    const ins = await db.query(
      `INSERT INTO lead_pipelines (user_id, name, is_default, position) VALUES ($1, 'Funil Principal', TRUE, 0) RETURNING id`,
      [userId]
    )
    pipelineId = ins.rows[0].id
  }

  // Ensure stages exist for this pipeline
  const stagesRes = await db.query(`SELECT COUNT(*)::int AS count FROM lead_stages WHERE pipeline_id = $1`, [pipelineId])
  if ((stagesRes.rows[0]?.count ?? 0) === 0) {
    for (const s of DEFAULT_STAGES) {
      await db.query(
        `INSERT INTO lead_stages (pipeline_id, name, color, position) VALUES ($1, $2, $3, $4)`,
        [pipelineId, s.name, s.color, s.position]
      )
    }
  }

  return pipelineId
}

async function backfillLeads(db: any, userId: string, pipelineId: string) {
  const firstStageRes = await db.query(
    `SELECT id FROM lead_stages WHERE pipeline_id = $1 ORDER BY position ASC LIMIT 1`,
    [pipelineId]
  )
  const firstStageId = firstStageRes.rows[0]?.id
  if (!firstStageId) return

  await db.query(
    `UPDATE leads SET pipeline_id = $1, stage_id = $2 WHERE user_id = $3 AND pipeline_id IS NULL`,
    [pipelineId, firstStageId, userId]
  )
}

export async function POST(request: NextRequest) {
  try {
    const user = await getAuthUser(request)
    if (!user) return NextResponse.json({ error: "Não autenticado" }, { status: 401 })

    const db = getPool()
    await ensureSchema(db)

    // Per-user advisory lock prevents parallel init requests from creating
    // duplicate default pipelines/stages (serverless can spawn many workers).
    // hashtext() returns int4; we use a pair (constant, hash) for safe namespacing.
    const client = await db.connect()
    let pipelineId: string
    try {
      await client.query("BEGIN")
      await client.query("SELECT pg_advisory_xact_lock($1, hashtext($2))", [42, user.id])
      pipelineId = await ensureDefaultPipeline(client, user.id)
      await backfillLeads(client, user.id, pipelineId)
      await client.query("COMMIT")
    } catch (txErr) {
      await client.query("ROLLBACK").catch(() => {})
      throw txErr
    } finally {
      client.release()
    }

    return NextResponse.json({ success: true, default_pipeline_id: pipelineId })
  } catch (error: any) {
    console.error("[init-crm] error:", error)
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}

export async function GET(request: NextRequest) {
  return POST(request)
}
