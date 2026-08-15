import { getPool } from "@/lib/db"

let tableEnsured = false

async function ensureTable() {
  if (tableEnsured) return
  const db = getPool()
  await db.query(`
    CREATE TABLE IF NOT EXISTS mercadopago_events (
      id SERIAL PRIMARY KEY,
      event_type TEXT NOT NULL,
      event_id TEXT NOT NULL,
      user_id UUID,
      payload JSONB,
      processed_at TIMESTAMPTZ NOT NULL DEFAULT now(),
      UNIQUE (event_type, event_id)
    )
  `)
  await db.query(
    `CREATE INDEX IF NOT EXISTS idx_mp_events_user ON mercadopago_events(user_id)`
  )
  tableEnsured = true
}

/**
 * Atomically claim a (eventType, eventId) pair. Returns true if it's the first
 * time we see this event (caller should process it), or false if a previous
 * call already claimed it (caller should skip — duplicate webhook).
 *
 * Uses a UNIQUE (event_type, event_id) constraint + ON CONFLICT DO NOTHING for
 * idempotency without explicit locking.
 */
/**
 * Strict variant: same atomic claim, but THROWS if the claim cannot be
 * established (e.g. dedupe table unavailable) instead of failing open.
 * Use for webhooks where a duplicate execution is worse than a retry.
 */
export async function claimEventOnceStrict(
  eventType: string,
  eventId: string,
  userId?: string,
  payload?: any
): Promise<boolean> {
  await ensureTable()
  const db = getPool()
  const res = await db.query(
    `INSERT INTO mercadopago_events (event_type, event_id, user_id, payload)
     VALUES ($1, $2, $3, $4)
     ON CONFLICT (event_type, event_id) DO NOTHING
     RETURNING id`,
    [eventType, eventId, userId || null, payload ? JSON.stringify(payload) : null]
  )
  return (res.rowCount ?? 0) > 0
}

export async function claimEventOnce(
  eventType: string,
  eventId: string,
  userId?: string,
  payload?: any
): Promise<boolean> {
  try {
    await ensureTable()
    const db = getPool()
    const res = await db.query(
      `INSERT INTO mercadopago_events (event_type, event_id, user_id, payload)
       VALUES ($1, $2, $3, $4)
       ON CONFLICT (event_type, event_id) DO NOTHING
       RETURNING id`,
      [eventType, eventId, userId || null, payload ? JSON.stringify(payload) : null]
    )
    return (res.rowCount ?? 0) > 0
  } catch (err: any) {
    console.error("[mp-events] claimEventOnce error:", err?.message || err)
    // Fail-open: if the dedupe table breaks, we'd rather process the event
    // than silently lose payments. Worst case is a duplicate extension.
    return true
  }
}
