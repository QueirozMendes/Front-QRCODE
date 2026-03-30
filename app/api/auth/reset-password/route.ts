import { type NextRequest, NextResponse } from "next/server"
import { getPool } from "@/lib/db"
import { hashPassword, signJWT, COOKIE_NAME, COOKIE_OPTIONS } from "@/lib/auth-server"

export async function POST(request: NextRequest) {
  try {
    const { token, password } = await request.json()

    if (!token || !password) {
      return NextResponse.json({ error: "Token e nova senha são obrigatórios" }, { status: 400 })
    }
    if (password.length < 6) {
      return NextResponse.json({ error: "A senha deve ter pelo menos 6 caracteres" }, { status: 400 })
    }

    const db = getPool()
    const result = await db.query(
      "SELECT id, email, role FROM profiles WHERE password_reset_token = $1 AND password_reset_expires_at > now() LIMIT 1",
      [token]
    )

    const profile = result.rows[0]
    if (!profile) {
      return NextResponse.json({ error: "Link inválido ou expirado. Solicite um novo." }, { status: 400 })
    }

    const passwordHash = await hashPassword(password)
    await db.query(
      "UPDATE profiles SET password_hash = $1, password_reset_token = NULL, password_reset_expires_at = NULL, updated_at = now() WHERE id = $2",
      [passwordHash, profile.id]
    )

    const jwtToken = signJWT({ userId: profile.id, email: profile.email, role: profile.role || "user" })
    const response = NextResponse.json({ success: true, token: jwtToken })
    response.cookies.set(COOKIE_NAME, jwtToken, COOKIE_OPTIONS)
    return response
  } catch (error: any) {
    console.error("Reset password error:", error)
    return NextResponse.json({ error: "Erro interno" }, { status: 500 })
  }
}
