import { type NextRequest, NextResponse } from "next/server"
import { getPool, getAuthUser } from "@/lib/db"

export async function GET(request: NextRequest, props: { params: Promise<{ id: string }> }) {
  const params = await props.params;
  try {
    const user = await getAuthUser(request)
    if (!user) return NextResponse.json({ error: "Não autenticado" }, { status: 401 })

    const db = getPool()
    const result = await db.query(
      `SELECT * FROM email_campaigns WHERE id = $1 AND user_id = $2`,
      [params.id, user.id]
    )

    if (!result.rows[0]) return NextResponse.json({ error: "Campanha não encontrada" }, { status: 404 })

    const recipientsResult = await db.query(
      `SELECT * FROM email_campaign_recipients WHERE campaign_id = $1 ORDER BY created_at DESC LIMIT 100`,
      [params.id]
    )

    return NextResponse.json({
      campaign: result.rows[0],
      recipients: recipientsResult.rows,
    })
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}

export async function PUT(request: NextRequest, props: { params: Promise<{ id: string }> }) {
  const params = await props.params;
  try {
    const user = await getAuthUser(request)
    if (!user) return NextResponse.json({ error: "Não autenticado" }, { status: 401 })

    const body = await request.json()
    const {
      name,
      subject,
      from_name,
      reply_to,
      body_html,
      body_blocks,
      recipient_source,
      recipient_campaign_id,
      recipient_emails,
    } = body

    const db = getPool()

    const existing = await db.query(
      `SELECT id, status FROM email_campaigns WHERE id = $1 AND user_id = $2`,
      [params.id, user.id]
    )

    if (!existing.rows[0]) return NextResponse.json({ error: "Campanha não encontrada" }, { status: 404 })
    if (existing.rows[0].status === "sent") {
      return NextResponse.json({ error: "Não é possível editar uma campanha já enviada" }, { status: 400 })
    }

    const result = await db.query(
      `UPDATE email_campaigns SET
        name = COALESCE($1, name),
        subject = COALESCE($2, subject),
        from_name = COALESCE($3, from_name),
        reply_to = $4,
        body_html = COALESCE($5, body_html),
        body_blocks = COALESCE($6::jsonb, body_blocks),
        recipient_source = COALESCE($7, recipient_source),
        recipient_campaign_id = $8,
        recipient_emails = COALESCE($9::jsonb, recipient_emails),
        updated_at = NOW()
       WHERE id = $10 AND user_id = $11
       RETURNING *`,
      [
        name || null,
        subject || null,
        from_name || null,
        reply_to || null,
        body_html || null,
        body_blocks ? JSON.stringify(body_blocks) : null,
        recipient_source || null,
        recipient_campaign_id || null,
        recipient_emails ? JSON.stringify(recipient_emails) : null,
        params.id,
        user.id,
      ]
    )

    return NextResponse.json({ campaign: result.rows[0] })
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}

export async function DELETE(request: NextRequest, props: { params: Promise<{ id: string }> }) {
  const params = await props.params;
  try {
    const user = await getAuthUser(request)
    if (!user) return NextResponse.json({ error: "Não autenticado" }, { status: 401 })

    const db = getPool()
    await db.query(
      `DELETE FROM email_campaigns WHERE id = $1 AND user_id = $2`,
      [params.id, user.id]
    )

    return NextResponse.json({ success: true })
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}
