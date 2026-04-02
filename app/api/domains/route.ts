import { type NextRequest, NextResponse } from "next/server"
import { getPool, getAuthUser } from "@/lib/db"

async function ensureTable(db: any) {
  await db.query(`
    CREATE TABLE IF NOT EXISTS custom_domains (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      user_id UUID NOT NULL,
      domain VARCHAR(255) NOT NULL,
      status VARCHAR(50) DEFAULT 'pending',
      verification_token VARCHAR(255),
      dns_records JSONB DEFAULT '[]',
      verified_at TIMESTAMPTZ,
      created_at TIMESTAMPTZ DEFAULT NOW(),
      updated_at TIMESTAMPTZ DEFAULT NOW()
    )
  `)
}

export async function GET(request: NextRequest) {
  try {
    const user = await getAuthUser(request)
    if (!user) return NextResponse.json({ error: "Não autenticado" }, { status: 401 })

    const db = getPool()
    await ensureTable(db)
    const result = await db.query("SELECT * FROM custom_domains WHERE user_id = $1 ORDER BY created_at DESC", [user.id])
    return NextResponse.json({ domains: result.rows })
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = await getAuthUser(request)
    if (!user) return NextResponse.json({ error: "Não autenticado" }, { status: 401 })

    const { domain } = await request.json()
    if (!domain) return NextResponse.json({ error: "Domínio é obrigatório" }, { status: 400 })

    const db = getPool()
    await ensureTable(db)
    const verificationToken = `qrflow-verify=${crypto.randomUUID().replace(/-/g, "")}`
    const dnsRecords = [
      { type: "CNAME", name: domain.toLowerCase().trim(), value: "cname.qrflow.com.br", purpose: "Redirecionar domínio" },
      { type: "TXT", name: `_qrflow.${domain.toLowerCase().trim()}`, value: verificationToken, purpose: "Verificação de propriedade" },
    ]

    const result = await db.query(
      `INSERT INTO custom_domains (user_id, domain, status, verification_token, dns_records, created_at, updated_at)
       VALUES ($1, $2, 'pending', $3, $4, now(), now()) RETURNING *`,
      [user.id, domain.toLowerCase().trim(), verificationToken, JSON.stringify(dnsRecords)]
    )
    return NextResponse.json({ domain: result.rows[0] })
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const user = await getAuthUser(request)
    if (!user) return NextResponse.json({ error: "Não autenticado" }, { status: 401 })

    const id = new URL(request.url).searchParams.get("id")
    if (!id) return NextResponse.json({ error: "ID obrigatório" }, { status: 400 })

    const db = getPool()
    await db.query("DELETE FROM custom_domains WHERE id = $1 AND user_id = $2", [id, user.id])
    return NextResponse.json({ success: true })
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}
