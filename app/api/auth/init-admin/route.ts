import { type NextRequest, NextResponse } from "next/server"
import { getPool } from "@/lib/db"
import { hashPassword } from "@/lib/auth-server"

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { secret, email, password, name, role, subscription } = body

    const expectedSecret = process.env.SUPABASE_SERVICE_ROLE_KEY
    if (!expectedSecret || secret !== expectedSecret) {
      return NextResponse.json({ error: "Não autorizado" }, { status: 401 })
    }

    if (!email || !password) {
      return NextResponse.json({ error: "email e password são obrigatórios" }, { status: 400 })
    }

    const db = getPool()

    // Add auth columns if they don't exist (idempotent migration)
    await db.query(`
      ALTER TABLE profiles 
      ADD COLUMN IF NOT EXISTS password_hash TEXT,
      ADD COLUMN IF NOT EXISTS password_reset_token TEXT,
      ADD COLUMN IF NOT EXISTS password_reset_expires_at TIMESTAMPTZ
    `)

    // Check if user exists
    const check = await db.query(
      "SELECT id, email, password_hash FROM profiles WHERE email = $1 LIMIT 1",
      [email.trim().toLowerCase()]
    )

    const newHash = await hashPassword(password)

    if (check.rows.length === 0) {
      // Create admin user from scratch
      const insertResult = await db.query(`
        INSERT INTO profiles (id, email, full_name, role, subscription, password_hash, created_at, updated_at)
        VALUES (gen_random_uuid(), $1, $2, $3, $4, $5, NOW(), NOW())
        RETURNING id, email
      `, [
        email.trim().toLowerCase(),
        name || "Administrador",
        role || "master",
        subscription || "master_hub",
        newHash,
      ])

      return NextResponse.json({
        success: true,
        message: "Usuário admin criado com sucesso",
        userId: insertResult.rows[0].id,
        email: insertResult.rows[0].email,
      })
    }

    // Update existing user's password
    const user = check.rows[0]
    await db.query(
      "UPDATE profiles SET password_hash = $1, role = COALESCE($2, role), subscription = COALESCE($3, subscription), updated_at = NOW() WHERE email = $4",
      [newHash, role || null, subscription || null, email.trim().toLowerCase()]
    )

    return NextResponse.json({
      success: true,
      message: user.password_hash ? "Senha atualizada com sucesso" : "Senha definida pela primeira vez",
      userId: user.id,
      email: user.email,
    })
  } catch (error: any) {
    console.error("Init admin error:", error)
    return NextResponse.json({ error: "Erro interno: " + error.message }, { status: 500 })
  }
}
