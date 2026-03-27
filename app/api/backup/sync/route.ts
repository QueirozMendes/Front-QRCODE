import { type NextRequest, NextResponse } from "next/server"
import { getPool, getAuthUser } from "@/lib/db"

export async function GET(request: NextRequest) {
  try {
    const user = await getAuthUser(request)
    if (!user) return NextResponse.json({ error: "Não autenticado" }, { status: 401 })

    const profileRes = await getPool().query("SELECT email FROM profiles WHERE id = $1", [user.id])
    const adminEmails = (process.env.ADMIN_EMAILS || "gabrielmqueiroz12@gmail.com").split(",")
    if (!adminEmails.includes(profileRes.rows[0]?.email)) {
      return NextResponse.json({ error: "Acesso negado" }, { status: 403 })
    }

    const db = getPool()
    const stats: Record<string, number> = {}
    const tables = ["profiles", "campaigns", "qrcodes", "scans", "leads", "forms", "folders", "team_members", "notifications", "whatsapp_config", "custom_domains", "automations", "automation_logs"]

    for (const table of tables) {
      const res = await db.query(`SELECT COUNT(*) as count FROM ${table}`).catch(() => ({ rows: [{ count: "0" }] }))
      stats[table] = parseInt(res.rows[0]?.count || "0")
    }

    return NextResponse.json({ stats, message: "All data in Replit PostgreSQL (no Supabase sync needed)" })
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  return NextResponse.json({ message: "Supabase sync no longer needed - all data is in Replit PostgreSQL" })
}
