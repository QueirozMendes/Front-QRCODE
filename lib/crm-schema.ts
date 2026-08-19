import { getPool } from "./db"

const DEFAULT_STAGES = [
  { name: "Novo Lead", color: "#94a3b8", position: 0 },
  { name: "Contato Realizado", color: "#3b82f6", position: 1 },
  { name: "Reunião Agendada", color: "#8b5cf6", position: 2 },
  { name: "Proposta Enviada", color: "#f59e0b", position: 3 },
  { name: "Negociação", color: "#ec4899", position: 4 },
]

let migrationDone = false

export async function ensureCrmSchema(): Promise<void> {
  if (migrationDone) return
  const db = getPool()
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

/**
 * Ensures the given user has at least one pipeline with default stages.
 * Returns { pipelineId, firstStageId }. Uses an advisory lock to prevent
 * concurrent calls from creating duplicate pipelines for the same user.
 */
export async function ensureDefaultPipelineForUser(
  userId: string
): Promise<{ pipelineId: string | null; firstStageId: string | null }> {
  await ensureCrmSchema()
  const db = getPool()
  const client = await db.connect()
  try {
    await client.query("BEGIN")
    await client.query("SELECT pg_advisory_xact_lock($1, hashtext($2))", [42, userId])

    const existing = await client.query(
      `SELECT id FROM lead_pipelines WHERE user_id = $1 ORDER BY is_default DESC, position ASC LIMIT 1`,
      [userId]
    )
    let pipelineId: string | null = existing.rows[0]?.id || null

    if (!pipelineId) {
      const ins = await client.query(
        `INSERT INTO lead_pipelines (user_id, name, is_default, position) VALUES ($1, 'Funil Principal', TRUE, 0) RETURNING id`,
        [userId]
      )
      pipelineId = ins.rows[0].id
    }

    const stagesRes = await client.query(
      `SELECT COUNT(*)::int AS count FROM lead_stages WHERE pipeline_id = $1`,
      [pipelineId]
    )
    if ((stagesRes.rows[0]?.count ?? 0) === 0) {
      for (const s of DEFAULT_STAGES) {
        await client.query(
          `INSERT INTO lead_stages (pipeline_id, name, color, position) VALUES ($1, $2, $3, $4)`,
          [pipelineId, s.name, s.color, s.position]
        )
      }
    }

    const firstStageRes = await client.query(
      `SELECT id FROM lead_stages WHERE pipeline_id = $1 ORDER BY position ASC LIMIT 1`,
      [pipelineId]
    )
    const firstStageId: string | null = firstStageRes.rows[0]?.id || null

    await client.query("COMMIT")
    return { pipelineId, firstStageId }
  } catch (err) {
    await client.query("ROLLBACK").catch(() => {})
    throw err
  } finally {
    client.release()
  }
}
