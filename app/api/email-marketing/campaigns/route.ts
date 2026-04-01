import { type NextRequest, NextResponse } from "next/server"
import { getPool, getAuthUser } from "@/lib/db"

export async function GET(request: NextRequest) {
  try {
    const user = await getAuthUser(request)
    if (!user) return NextResponse.json({ error: "Não autenticado" }, { status: 401 })

    const db = getPool()
    const result = await db.query(
      `SELECT * FROM email_campaigns WHERE user_id = $1 ORDER BY created_at DESC`,
      [user.id]
    )

    return NextResponse.json({ campaigns: result.rows })
  } catch (error: any) {
    console.error("Error listing email campaigns:", error)
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = await getAuthUser(request)
    if (!user) return NextResponse.json({ error: "Não autenticado" }, { status: 401 })

    const body = await request.json()
    const {
      name,
      subject,
      from_name = "QR Flow",
      reply_to,
      body_html = "",
      body_blocks = [],
      recipient_source = "leads",
      recipient_campaign_id,
      recipient_emails = [],
    } = body

    if (!name || !subject) {
      return NextResponse.json({ error: "Nome e assunto são obrigatórios" }, { status: 400 })
    }

    const db = getPool()
    const result = await db.query(
      `INSERT INTO email_campaigns
        (user_id, name, subject, from_name, reply_to, body_html, body_blocks, recipient_source, recipient_campaign_id, recipient_emails)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)
       RETURNING *`,
      [
        user.id,
        name,
        subject,
        from_name,
        reply_to || null,
        body_html,
        JSON.stringify(body_blocks),
        recipient_source,
        recipient_campaign_id || null,
        JSON.stringify(recipient_emails),
      ]
    )

    return NextResponse.json({ campaign: result.rows[0] })
  } catch (error: any) {
    console.error("Error creating email campaign:", error)
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}
