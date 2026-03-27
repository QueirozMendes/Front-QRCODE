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
    const [contacts, trials] = await Promise.all([
      db.query("SELECT * FROM contact_submissions ORDER BY created_at DESC LIMIT 100"),
      db.query("SELECT * FROM trial_signups ORDER BY created_at DESC LIMIT 100"),
    ])

    return NextResponse.json({ contacts: contacts.rows, trials: trials.rows })
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}
