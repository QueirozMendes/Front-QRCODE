import { type NextRequest, NextResponse } from "next/server"
import { getPool } from "@/lib/db"
import { verifyJWT, signJWT, COOKIE_NAME, COOKIE_OPTIONS } from "@/lib/auth-server"

function getPermissions(role: string): string[] {
  switch (role) {
    case "master": return ["all", "create_account", "delete_account", "manage_users", "view_analytics", "manage_campaigns", "system_settings", "billing"]
    case "admin": return ["view_analytics", "manage_campaigns", "manage_users", "billing"]
    default: return ["view_analytics", "manage_campaigns"]
  }
}

export async function GET(request: NextRequest) {
  try {
    let token: string | null = null

    const authHeader = request.headers.get("Authorization")
    if (authHeader?.startsWith("Bearer ")) {
      token = authHeader.slice(7)
    }

    if (!token) {
      token = request.cookies.get(COOKIE_NAME)?.value || null
    }

    if (!token) {
      return NextResponse.json({ error: "Não autenticado" }, { status: 401 })
    }

    const payload = verifyJWT(token)
    if (!payload) {
      return NextResponse.json({ error: "Token inválido" }, { status: 401 })
    }

    const db = getPool()
    const result = await db.query(
      "SELECT id, email, full_name, role, subscription, subscription_status, subscription_ends_at, trial_ends_at, trial_qrcodes_created, trial_qrcodes_limit, trial_campaigns_created, trial_campaigns_limit, must_change_password FROM profiles WHERE id = $1 LIMIT 1",
      [payload.userId]
    )

    const profile = result.rows[0]
    if (!profile) {
      return NextResponse.json({ error: "Usuário não encontrado" }, { status: 404 })
    }

    const freshToken = signJWT({ userId: profile.id, email: profile.email, role: profile.role || "user" })

    const PAID_PLANS = ["start", "avancado", "master_hub"]
    const isMaster = profile.role === "master"
    const subEndsAt = profile.subscription_ends_at ? new Date(profile.subscription_ends_at) : null
    const subStillValid = !subEndsAt || subEndsAt > new Date()
    // Grandfather legacy paid users: null/empty subscription_status counts as active.
    const subStatusOk = !profile.subscription_status || profile.subscription_status === "active"
    const isPaid = PAID_PLANS.includes(profile.subscription) && subStatusOk && subStillValid
    const trialEndsAt = profile.trial_ends_at ? new Date(profile.trial_ends_at) : null
    const trialActive = profile.subscription === "trial" && trialEndsAt ? trialEndsAt > new Date() : false
    const isActive = isMaster || isPaid || trialActive

    const user = {
      id: profile.id,
      email: profile.email,
      name: profile.full_name || "",
      role: profile.role || "user",
      subscription: profile.subscription || "trial",
      subscription_status: profile.subscription_status || null,
      subscription_ends_at: profile.subscription_ends_at || null,
      permissions: getPermissions(profile.role || "user"),
      trial_ends_at: profile.trial_ends_at || null,
      is_active: isActive,
      must_change_password: profile.must_change_password === true,
    }

    const response = NextResponse.json({ success: true, user, token: freshToken })
    response.cookies.set(COOKIE_NAME, freshToken, COOKIE_OPTIONS)

    return response
  } catch (error: any) {
    console.error("Auth me error:", error)
    return NextResponse.json({ error: "Erro interno" }, { status: 500 })
  }
}
