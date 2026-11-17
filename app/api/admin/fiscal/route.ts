import { type NextRequest, NextResponse } from "next/server"
import { getPool, getAuthUser } from "@/lib/db"
import { fiscalEnabled, fiscalEnvironment } from "@/lib/asaas-fiscal"

export const runtime = "nodejs"
async function isCEO(request: NextRequest) {
  const user = await getAuthUser(request)
  if (!user) return false
  const role = await getPool().query(`SELECT role FROM profiles WHERE id=$1`, [user.id])
  return role.rows[0]?.role === "master"
}
export async function GET(request: NextRequest) {
  if (!await isCEO(request)) return NextResponse.json({ error: "Acesso negado" }, { status: 403 })
  if (!fiscalEnabled()) return NextResponse.json({ enabled: false, jobs: [] })
  try {
    const result = await getPool().query(`SELECT payment_id,user_id,state,invoice_number,invoice_status,
      attempts,last_error,email_sent_at,updated_at FROM asaas_fiscal_jobs
      WHERE environment=$1 ORDER BY created_at DESC LIMIT 100`, [fiscalEnvironment()])
    return NextResponse.json({ enabled: true, jobs: result.rows })
  } catch { return NextResponse.json({ error: "Fila fiscal indisponível" }, { status: 503 }) }
}
export async function POST(request: NextRequest) {
  if (!await isCEO(request)) return NextResponse.json({ error: "Acesso negado" }, { status: 403 })
  if (!fiscalEnabled()) return NextResponse.json({ error: "Fiscal desativado" }, { status: 503 })
  const body = await request.json().catch(() => null)
  if (typeof body?.paymentId !== "string" || !/^pay_[a-zA-Z0-9_]+$/.test(body.paymentId)) {
    return NextResponse.json({ error: "Pagamento inválido" }, { status: 400 })
  }
  // Only delivery retries: never clear invoice_id, recreate an invoice or replay activation.
  const client = await getPool().connect()
  try {
    await client.query("BEGIN")
    const key = `qrflow:fiscal:${fiscalEnvironment()}:${body.paymentId}`
    const lock = await client.query(`SELECT pg_try_advisory_xact_lock(hashtextextended($1,0)) AS locked`, [key])
    if (!lock.rows[0].locked) {
      await client.query("ROLLBACK")
      return NextResponse.json({ error: "Processamento em andamento" }, { status: 409 })
    }
    const result = await client.query(`UPDATE asaas_fiscal_jobs SET state='email_pending',
      next_attempt_at=now(),last_error=NULL,updated_at=now()
      WHERE environment=$1 AND payment_id=$2 AND invoice_id IS NOT NULL
        AND invoice_status='AUTHORIZED' AND state IN ('sent','email_pending') RETURNING payment_id`,
      [fiscalEnvironment(), body.paymentId])
    await client.query("COMMIT")
    return NextResponse.json({ queued: result.rowCount === 1 })
  } catch {
    await client.query("ROLLBACK")
    return NextResponse.json({ error: "Reenvio indisponível" }, { status: 503 })
  } finally { client.release() }
}
