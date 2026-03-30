import { type NextRequest, NextResponse } from "next/server"
import { getPool } from "@/lib/db"
import { signJWT, comparePassword, COOKIE_NAME, COOKIE_OPTIONS } from "@/lib/auth-server"

function getPermissions(role: string): string[] {
  switch (role) {
    case "master": return ["all", "create_account", "delete_account", "manage_users", "view_analytics", "manage_campaigns", "system_settings", "billing"]
    case "admin": return ["view_analytics", "manage_campaigns", "manage_users", "billing"]
    default: return ["view_analytics", "manage_campaigns"]
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { email, password } = body

    if (!email || !password) {
      return NextResponse.json({ error: "Email e senha são obrigatórios" }, { status: 400 })
    }

    const db = getPool()
    const result = await db.query(
      "SELECT id, email, full_name, role, subscription, password_hash FROM profiles WHERE email = $1 LIMIT 1",
      [email.trim().toLowerCase()]
    )

    const profile = result.rows[0]

    if (!profile) {
      return NextResponse.json({ error: "Email ou senha incorretos" }, { status: 401 })
    }

    if (!profile.password_hash) {
      return NextResponse.json({
        error: "Esta conta foi criada antes da migração. Use 'Esqueci a senha' para definir uma nova senha.",
      }, { status: 401 })
    }

    const passwordValid = await comparePassword(password, profile.password_hash)
    console.log(`[LOGIN] User: ${profile.email}, hashLen: ${profile.password_hash?.length}, valid: ${passwordValid}`)
    if (!passwordValid) {
      return NextResponse.json({ error: "Email ou senha incorretos" }, { status: 401 })
    }

    const token = signJWT({ userId: profile.id, email: profile.email, role: profile.role || "user" })

    const user = {
      id: profile.id,
      email: profile.email,
      name: profile.full_name || "",
      role: profile.role || "user",
      subscription: profile.subscription || "trial",
      permissions: getPermissions(profile.role || "user"),
    }

    const response = NextResponse.json({ success: true, user, token })
    response.cookies.set(COOKIE_NAME, token, COOKIE_OPTIONS)

    return response
  } catch (error: any) {
    console.error("Login error:", error)
    return NextResponse.json({ error: "Erro interno do servidor" }, { status: 500 })
  }
}
