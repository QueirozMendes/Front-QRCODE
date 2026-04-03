import { Pool } from "pg"

let pool: Pool | null = null

function getPool(): Pool {
  if (!pool) {
    if (!process.env.DATABASE_URL) {
      throw new Error("DATABASE_URL not configured")
    }
    pool = new Pool({
      connectionString: process.env.DATABASE_URL,
    })
  }
  return pool
}

export async function saveContactSubmission(data: {
  form_type: string
  name?: string
  email?: string
  phone?: string
  company?: string
  subject?: string
  message?: string
  priority?: string
  metadata?: Record<string, any>
}) {
  const db = getPool()
  const result = await db.query(
    `INSERT INTO contact_submissions (form_type, name, email, phone, company, subject, message, priority, metadata)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
     RETURNING id`,
    [
      data.form_type,
      data.name || null,
      data.email || null,
      data.phone || null,
      data.company || null,
      data.subject || null,
      data.message || null,
      data.priority || "normal",
      JSON.stringify(data.metadata || {}),
    ]
  )
  return result.rows[0]
}

export async function saveLeadBackup(data: {
  source: string
  name?: string
  email?: string
  phone?: string
  company?: string
  message?: string
  qrcode_id?: string
  campaign_id?: string
  metadata?: Record<string, any>
}) {
  const db = getPool()
  const result = await db.query(
    `INSERT INTO leads_backup (source, name, email, phone, company, message, qrcode_id, campaign_id, metadata)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
     RETURNING id`,
    [
      data.source,
      data.name || null,
      data.email || null,
      data.phone || null,
      data.company || null,
      data.message || null,
      data.qrcode_id || null,
      data.campaign_id || null,
      JSON.stringify(data.metadata || {}),
    ]
  )
  return result.rows[0]
}

export async function saveTrialSignup(data: {
  name: string
  email: string
  phone?: string
  company?: string
  supabase_user_id?: string
  status?: string
}) {
  const db = getPool()
  const result = await db.query(
    `INSERT INTO trial_signups (name, email, phone, company, supabase_user_id, status)
     VALUES ($1, $2, $3, $4, $5, $6)
     RETURNING id`,
    [
      data.name,
      data.email,
      data.phone || null,
      data.company || null,
      data.supabase_user_id || null,
      data.status || "pending",
    ]
  )
  return result.rows[0]
}

async function getMasterCapturesCampaignId(masterId: string): Promise<string | null> {
  try {
    const db = getPool()
    const res = await db.query(
      `SELECT id FROM campaigns WHERE user_id = $1 AND (
        name ILIKE '%captaç%' OR name ILIKE '%captac%' OR name ILIKE '%captura%' OR
        name ILIKE '%qrflow%captaç%' OR name ILIKE '%captaç%qrflow%'
      ) ORDER BY created_at ASC LIMIT 1`,
      [masterId]
    )
    return res.rows[0]?.id || null
  } catch {
    return null
  }
}

export async function saveWebsiteLead(data: {
  source: string
  name?: string
  email?: string
  phone?: string
  cpf?: string
  company?: string
  message?: string
  tags?: string[]
}): Promise<{ id: string } | null> {
  try {
    const db = getPool()
    const masterRes = await db.query(
      "SELECT id FROM profiles WHERE role = 'master' ORDER BY created_at ASC LIMIT 1"
    )
    const masterId = masterRes.rows[0]?.id
    if (!masterId) return null

    if (data.email) {
      const existing = await db.query(
        `SELECT id FROM leads WHERE user_id = $1 AND email = $2 AND source = $3 AND created_at > now() - interval '10 minutes' LIMIT 1`,
        [masterId, data.email, data.source]
      )
      if (existing.rows[0]) return existing.rows[0]
    }

    const campaignId = await getMasterCapturesCampaignId(masterId)

    const result = await db.query(
      `INSERT INTO leads (user_id, campaign_id, name, email, phone, cpf, company, message, source, status, tags, created_at, updated_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, 'novo', $10, now(), now())
       RETURNING id`,
      [
        masterId,
        campaignId,
        data.name || null,
        data.email || null,
        data.phone || null,
        data.cpf || null,
        data.company || null,
        data.message || null,
        data.source,
        JSON.stringify(data.tags || [data.source]),
      ]
    )

    if (campaignId) {
      console.log(`[saveWebsiteLead] Lead vinculado à campanha de captação: ${campaignId}`)
    }

    return result.rows[0]
  } catch (error: any) {
    console.error("[saveWebsiteLead] Erro ao salvar lead:", error.message)
    return null
  }
}

const BACKUP_TABLES = [
  "profiles", "campaigns", "folders", "qrcodes", "links",
  "scans", "leads", "team_members", "notifications",
  "whatsapp_config", "custom_domains", "automations", "automation_logs"
] as const

export type BackupTableName = typeof BACKUP_TABLES[number]

export async function syncTableFromSupabase(
  tableName: BackupTableName,
  rows: Record<string, any>[]
): Promise<{ inserted: number; updated: number; errors: number }> {
  if (rows.length === 0) return { inserted: 0, updated: 0, errors: 0 }

  const db = getPool()
  let inserted = 0
  let updated = 0
  let errors = 0

  for (const row of rows) {
    try {
      const columns = Object.keys(row)
      const values = Object.values(row).map(v =>
        v !== null && typeof v === "object" ? JSON.stringify(v) : v
      )
      const placeholders = columns.map((_, i) => `$${i + 1}`).join(", ")
      const updateSet = columns
        .filter(c => c !== "id")
        .map((c, i) => `${c} = EXCLUDED.${c}`)
        .join(", ")

      const query = `
        INSERT INTO ${tableName} (${columns.join(", ")})
        VALUES (${placeholders})
        ON CONFLICT (id) DO UPDATE SET ${updateSet}
      `

      const result = await db.query(query, values)
      if (result.rowCount && result.rowCount > 0) {
        const wasInsert = result.command === "INSERT"
        if (wasInsert) inserted++
        else updated++
      }
    } catch (error: any) {
      console.error(`[Backup] Error syncing row in ${tableName}:`, error.message)
      errors++
    }
  }

  return { inserted, updated, errors }
}

export async function backupRow(tableName: BackupTableName, row: Record<string, any>): Promise<boolean> {
  try {
    const db = getPool()
    const columns = Object.keys(row)
    const values = Object.values(row).map(v =>
      v !== null && typeof v === "object" ? JSON.stringify(v) : v
    )
    const placeholders = columns.map((_, i) => `$${i + 1}`).join(", ")
    const updateSet = columns
      .filter(c => c !== "id")
      .map(c => `${c} = EXCLUDED.${c}`)
      .join(", ")

    await db.query(
      `INSERT INTO ${tableName} (${columns.join(", ")})
       VALUES (${placeholders})
       ON CONFLICT (id) DO UPDATE SET ${updateSet}`,
      values
    )
    return true
  } catch (error: any) {
    console.error(`[Backup] Error backing up to ${tableName}:`, error.message)
    return false
  }
}

export async function deleteBackupRow(tableName: BackupTableName, id: string): Promise<boolean> {
  try {
    const db = getPool()
    await db.query(`DELETE FROM ${tableName} WHERE id = $1`, [id])
    return true
  } catch (error: any) {
    console.error(`[Backup] Error deleting from ${tableName}:`, error.message)
    return false
  }
}

export async function getBackupStats(): Promise<Record<string, number>> {
  const db = getPool()
  const stats: Record<string, number> = {}
  for (const table of BACKUP_TABLES) {
    try {
      const result = await db.query(`SELECT COUNT(*) as count FROM ${table}`)
      stats[table] = parseInt(result.rows[0].count)
    } catch {
      stats[table] = -1
    }
  }
  const extras = ["contact_submissions", "leads_backup", "trial_signups"]
  for (const table of extras) {
    try {
      const result = await db.query(`SELECT COUNT(*) as count FROM ${table}`)
      stats[table] = parseInt(result.rows[0].count)
    } catch {
      stats[table] = -1
    }
  }
  return stats
}
