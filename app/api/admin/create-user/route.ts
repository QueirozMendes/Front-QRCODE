import { type NextRequest, NextResponse } from "next/server"
import { getPool, getAuthUser } from "@/lib/db"
export async function POST(request: NextRequest) {
  try {
    const user = await getAuthUser(request)
    if (!user) return NextResponse.json({ error: "Não autenticado" }, { status: 401 })

    const db = getPool()
    const profileRes = await db.query("SELECT role FROM profiles WHERE id = $1", [user.id])
    if (!profileRes.rows[0] || profileRes.rows[0].role !== "master") {
      return NextResponse.json({ error: "Acesso negado" }, { status: 403 })
    }

    const body = await request.json()
    const { full_name, email, subscription, role, trial_days } = body

    if (!full_name || !email) {
      return NextResponse.json({ error: "Nome e e-mail são obrigatórios" }, { status: 400 })
    }

    const exists = await db.query("SELECT id FROM profiles WHERE email = $1", [email.toLowerCase().trim()])
    if (exists.rows.length > 0) {
      return NextResponse.json({ error: "E-mail já cadastrado no sistema" }, { status: 409 })
    }

    const uuidRes = await db.query("SELECT gen_random_uuid() as id")
    const userId = uuidRes.rows[0].id
    const sub = subscription || "trial"
    const userRole = role || "user"
    const days = parseInt(trial_days) || 7
    const trialEndsAt = new Date(Date.now() + days * 24 * 60 * 60 * 1000)

    await db.query(
      `INSERT INTO profiles (
        id, email, full_name, role, subscription,
        trial_qrcodes_created, trial_qrcodes_limit,
        trial_campaigns_created, trial_campaigns_limit,
        trial_ends_at, created_at, updated_at
      ) VALUES ($1, $2, $3, $4, $5, 0, 5, 0, 5, $6, now(), now())`,
      [userId, email.toLowerCase().trim(), full_name, userRole, sub, trialEndsAt]
    )

    return NextResponse.json({ success: true, userId, message: "Usuário criado com sucesso" })
  } catch (error: any) {
    console.error("Admin create-user error:", error)
    return NextResponse.json({ error: error.message || "Erro interno" }, { status: 500 })
  }
}
