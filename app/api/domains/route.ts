import { type NextRequest, NextResponse } from "next/server"
import { getPool, getAuthUser } from "@/lib/db"

export async function GET(request: NextRequest) {
  try {
    const user = await getAuthUser(request)
    if (!user) return NextResponse.json({ error: "Não autenticado" }, { status: 401 })

    const db = getPool()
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
    const txt = `qrflow-verify=${crypto.randomUUID().replace(/-/g, "")}`
    const cname = "cname.qrflow.com.br"

    const result = await db.query(
      `INSERT INTO custom_domains (user_id, domain, status, verified, cname_record, txt_record)
       VALUES ($1, $2, 'pending', false, $3, $4) RETURNING *`,
      [user.id, domain.toLowerCase().trim(), cname, txt]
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
