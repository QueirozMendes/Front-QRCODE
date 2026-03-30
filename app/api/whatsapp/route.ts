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
        `UPDATE whatsapp_config SET
          phone_number = $1,
          api_provider = $2,
          notifications_enabled = $3,
          notify_on_scan = $4,
          notify_on_lead = $5,
          notify_on_milestone = $6,
          message_templates = $7,
          updated_at = now()
         WHERE user_id = $8 RETURNING *`,
        [
          body.phone_number || null,
          body.api_provider || "manual",
          body.notifications_enabled ?? true,
          body.notify_on_scan ?? false,
          body.notify_on_lead ?? true,
          body.notify_on_milestone ?? true,
          JSON.stringify(body.message_templates || []),
          user.id,
        ]
      )
      return NextResponse.json({ config: result.rows[0] })
    }

    const result = await db.query(
      `INSERT INTO whatsapp_config
        (user_id, phone_number, api_provider, notifications_enabled,
         notify_on_scan, notify_on_lead, notify_on_milestone, message_templates,
         is_connected, created_at, updated_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, false, now(), now()) RETURNING *`,
      [
        user.id,
        body.phone_number || null,
        body.api_provider || "manual",
        body.notifications_enabled ?? true,
        body.notify_on_scan ?? false,
        body.notify_on_lead ?? true,
        body.notify_on_milestone ?? true,
        JSON.stringify(body.message_templates || []),
      ]
    )
    return NextResponse.json({ config: result.rows[0] })
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}
