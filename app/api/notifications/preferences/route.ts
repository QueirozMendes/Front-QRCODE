import { type NextRequest, NextResponse } from "next/server"
import { getAuthUser, getPool } from "@/lib/db"
import {
  ensurePushInfrastructure,
  normalizePushPreferences,
} from "@/lib/push-notifications"

export async function GET(request: NextRequest) {
  const user = await getAuthUser(request)
  if (!user) return NextResponse.json({ error: "Não autorizado" }, { status: 401 })

  try {
    await ensurePushInfrastructure()
    const db = getPool()
    const [profile, devices] = await Promise.all([
      db.query("SELECT notification_preferences FROM profiles WHERE id = $1", [user.id]),
      db.query(
        "SELECT COUNT(*)::int AS count FROM push_subscriptions WHERE user_id = $1 AND enabled = TRUE",
        [user.id]
      ),
    ])
    return NextResponse.json({
      preferences: normalizePushPreferences(profile.rows[0]?.notification_preferences),
      devices: devices.rows[0]?.count || 0,
    })
  } catch (error) {
    console.error("Notification preferences GET error:", error)
    return NextResponse.json({ error: "Erro ao carregar preferências" }, { status: 500 })
  }
}

export async function PUT(request: NextRequest) {
  const user = await getAuthUser(request)
  if (!user) return NextResponse.json({ error: "Não autorizado" }, { status: 401 })

  try {
    const body = await request.json()
    const preferences = normalizePushPreferences(body?.preferences)
    await ensurePushInfrastructure()
    const db = getPool()
    await db.query(
      `UPDATE profiles
          SET notification_preferences =
            COALESCE(notification_preferences, '{}'::jsonb) || $1::jsonb,
              updated_at = NOW()
        WHERE id = $2`,
      [JSON.stringify(preferences), user.id]
    )
    return NextResponse.json({ success: true, preferences })
  } catch (error) {
    console.error("Notification preferences PUT error:", error)
    return NextResponse.json({ error: "Erro ao salvar preferências" }, { status: 500 })
  }
}