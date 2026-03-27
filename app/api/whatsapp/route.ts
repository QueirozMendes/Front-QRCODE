import { type NextRequest, NextResponse } from "next/server"
import { getPool, getAuthUser } from "@/lib/db"

export async function GET(request: NextRequest) {
  try {
    const user = await getAuthUser(request)
    if (!user) return NextResponse.json({ error: "Não autenticado" }, { status: 401 })

    const db = getPool()
    const result = await db.query("SELECT * FROM whatsapp_config WHERE user_id = $1 LIMIT 1", [user.id])
    return NextResponse.json({ config: result.rows[0] || null })
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = await getAuthUser(request)
    if (!user) return NextResponse.json({ error: "Não autenticado" }, { status: 401 })

    const body = await request.json()
    const db = getPool()

    const existing = await db.query("SELECT id FROM whatsapp_config WHERE user_id = $1", [user.id])

    if (existing.rows[0]) {
      const result = await db.query(
        `UPDATE whatsapp_config SET provider = $1, api_token = $2, phone_number = $3,
         webhook_url = $4, templates = $5, notification_preferences = $6, updated_at = now()
         WHERE user_id = $7 RETURNING *`,
        [body.provider, body.api_token, body.phone_number, body.webhook_url,
         JSON.stringify(body.templates || {}), JSON.stringify(body.notification_preferences || {}), user.id]
      )
      return NextResponse.json({ config: result.rows[0] })
    }

    const result = await db.query(
      `INSERT INTO whatsapp_config (user_id, provider, api_token, phone_number, webhook_url, templates, notification_preferences)
       VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *`,
      [user.id, body.provider, body.api_token, body.phone_number, body.webhook_url,
       JSON.stringify(body.templates || {}), JSON.stringify(body.notification_preferences || {})]
    )
    return NextResponse.json({ config: result.rows[0] })
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}
