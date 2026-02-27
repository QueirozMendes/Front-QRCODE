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
