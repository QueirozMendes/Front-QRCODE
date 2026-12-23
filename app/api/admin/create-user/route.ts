import { type NextRequest, NextResponse } from "next/server"
import { getPool, getAuthUser } from "@/lib/db"
import { hashPassword } from "@/lib/auth-server"
import { randomInt } from "node:crypto"
import { sendWelcomeEmail } from "@/lib/gmail"
import { notifyOwnerOfNewUser } from "@/lib/owner-email-alerts"

function generateTempPassword(): string {
  const chars = "ABCDEFGHJKMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789"
  let pass = ""
  for (let i = 0; i < 12; i++) {
    pass += chars[randomInt(chars.length)]
  }
  return pass
}

export async function POST(request: NextRequest) {
  try {
    const user = await getAuthUser(request)
    if (!user) return NextResponse.json({ error: "Não autenticado" }, { status: 401 })

    const db = getPool()
    const profileRes = await db.query("SELECT role FROM profiles WHERE id = $1", [user.id])
    if (!profileRes.rows[0] || profileRes.rows[0].role !== "master") {
      return NextResponse.json({ error: "Acesso negado" }, { status: 403 })
    }

    // Ensure must_change_password column exists
    await db.query(
      "ALTER TABLE profiles ADD COLUMN IF NOT EXISTS must_change_password BOOLEAN DEFAULT FALSE"
    )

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

    // Generate temporary password
    const tempPassword = generateTempPassword()
    const passwordHash = await hashPassword(tempPassword)

    await db.query(
      `INSERT INTO profiles (
        id, email, full_name, role, subscription,
        trial_qrcodes_created, trial_qrcodes_limit,
        trial_campaigns_created, trial_campaigns_limit,
        trial_ends_at, password_hash, must_change_password,
        created_at, updated_at
      ) VALUES ($1, $2, $3, $4, $5, 0, 5, 0, 5, $6, $7, TRUE, now(), now())`,
      [userId, email.toLowerCase().trim(), full_name, userRole, sub, trialEndsAt, passwordHash]
    )

    await notifyOwnerOfNewUser({ name: full_name, email: email.toLowerCase().trim(), source: "admin" })

    // Send welcome email (don't block if it fails)
    try {
      await sendWelcomeEmail({
        to: email.trim(),
        userName: full_name,
        tempPassword,
        subscription: sub,
        trialDays: days,
      })
    } catch (emailErr) {
      console.error("Welcome email error:", emailErr)
    }

    return NextResponse.json({
      success: true,
      userId,
      message: "Usuário criado e e-mail de boas-vindas enviado",
    })
  } catch (error: any) {
    console.error("Admin create-user error:", error)
    return NextResponse.json({ error: error.message || "Erro interno" }, { status: 500 })
  }
}
