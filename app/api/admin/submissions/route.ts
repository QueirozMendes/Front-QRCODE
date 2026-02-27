import { NextResponse } from "next/server"
import { Pool } from "pg"

let pool: Pool | null = null
function getPool(): Pool {
  if (!pool) pool = new Pool({ connectionString: process.env.DATABASE_URL })
  return pool
}

export async function GET(request: Request) {
  try {
    const authHeader = request.headers.get("authorization")
    if (!authHeader?.startsWith("Bearer ")) {
      return NextResponse.json({ error: "Não autenticado" }, { status: 401 })
    }

    const { createClient } = await import("@supabase/supabase-js")
    const supabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
    )
    const { data: { user }, error } = await supabase.auth.getUser(authHeader.split(" ")[1])
    if (error || !user) {
      return NextResponse.json({ error: "Não autenticado" }, { status: 401 })
    }

    const adminClient = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!
    )
    const { data: profile } = await adminClient.from("profiles").select("role").eq("id", user.id).single()
    if (!profile || profile.role !== "master") {
      return NextResponse.json({ error: "Acesso negado" }, { status: 403 })
    }

    const url = new URL(request.url)
    const table = url.searchParams.get("table") || "contact_submissions"
    const limit = Math.min(parseInt(url.searchParams.get("limit") || "50"), 100)

    const validTables = ["contact_submissions", "leads_backup", "trial_signups"]
    if (!validTables.includes(table)) {
      return NextResponse.json({ error: "Tabela inválida" }, { status: 400 })
    }

    const db = getPool()
    const result = await db.query(`SELECT * FROM ${table} ORDER BY created_at DESC LIMIT $1`, [limit])

    return NextResponse.json({
      table,
      total: result.rowCount,
      data: result.rows,
    })
  } catch (error) {
    console.error("Error fetching submissions:", error)
    return NextResponse.json({ error: "Erro interno" }, { status: 500 })
  }
}
