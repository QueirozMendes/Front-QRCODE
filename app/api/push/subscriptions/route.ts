import { type NextRequest, NextResponse } from "next/server"
import { getAuthUser, getPool } from "@/lib/db"
import { ensurePushInfrastructure } from "@/lib/push-notifications"

function validKey(value: unknown) {
  return typeof value === "string" && value.length >= 16 && value.length <= 512 && /^[A-Za-z0-9_-]+$/.test(value)
}

function validEndpoint(value: unknown) {
  if (typeof value !== "string" || value.length > 2048) return false
  try {
    return new URL(value).protocol === "https:"
  } catch {
    return false
  }
}

export async function GET(request: NextRequest) {
  const user = await getAuthUser(request)
  if (!user) return NextResponse.json({ error: "Não autorizado" }, { status: 401 })

  try {
    await ensurePushInfrastructure()
    const db = getPool()
    const result = await db.query(
      "SELECT COUNT(*)::int AS devices FROM push_subscriptions WHERE user_id = $1 AND enabled = TRUE",
      [user.id]
    )
    return NextResponse.json({ devices: result.rows[0]?.devices || 0 })
  } catch (error) {
    console.error("Push subscriptions GET error:", error)
    return NextResponse.json({ error: "Erro ao consultar aparelhos" }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  const user = await getAuthUser(request)
  if (!user) return NextResponse.json({ error: "Não autorizado" }, { status: 401 })

  try {
    const body = await request.json()
    const subscription = body?.subscription
    const endpoint = subscription?.endpoint
    const p256dh = subscription?.keys?.p256dh
    const auth = subscription?.keys?.auth

    if (!validEndpoint(endpoint) || !validKey(p256dh) || !validKey(auth)) {
      return NextResponse.json({ error: "Assinatura do aparelho inválida" }, { status: 400 })
    }

    await ensurePushInfrastructure()
    const db = getPool()
    await db.query(
      `INSERT INTO push_subscriptions
        (user_id, endpoint, p256dh, auth, user_agent, enabled, last_seen_at, updated_at)
       VALUES ($1, $2, $3, $4, $5, TRUE, NOW(), NOW())
       ON CONFLICT (endpoint) DO UPDATE SET
         user_id = EXCLUDED.user_id,
         p256dh = EXCLUDED.p256dh,
         auth = EXCLUDED.auth,
         user_agent = EXCLUDED.user_agent,
         enabled = TRUE,
         last_seen_at = NOW(),
         updated_at = NOW()`,
      [user.id, endpoint, p256dh, auth, request.headers.get("user-agent")?.slice(0, 500) || null]
    )

    const count = await db.query(
      "SELECT COUNT(*)::int AS devices FROM push_subscriptions WHERE user_id = $1 AND enabled = TRUE",
      [user.id]
    )
    return NextResponse.json({ success: true, devices: count.rows[0]?.devices || 0 })
  } catch (error) {
    console.error("Push subscriptions POST error:", error)
    return NextResponse.json({ error: "Erro ao ativar notificações" }, { status: 500 })
  }
}

export async function DELETE(request: NextRequest) {
  const user = await getAuthUser(request)
  if (!user) return NextResponse.json({ error: "Não autorizado" }, { status: 401 })

  try {
    const { endpoint } = await request.json()
    if (!validEndpoint(endpoint)) {
      return NextResponse.json({ error: "Aparelho inválido" }, { status: 400 })
    }

    await ensurePushInfrastructure()
    const db = getPool()
    await db.query(
      "DELETE FROM push_subscriptions WHERE endpoint = $1 AND user_id = $2",
      [endpoint, user.id]
    )
    const count = await db.query(
      "SELECT COUNT(*)::int AS devices FROM push_subscriptions WHERE user_id = $1 AND enabled = TRUE",
      [user.id]
    )
    return NextResponse.json({ success: true, devices: count.rows[0]?.devices || 0 })
  } catch (error) {
    console.error("Push subscriptions DELETE error:", error)
    return NextResponse.json({ error: "Erro ao desativar notificações" }, { status: 500 })
  }
}