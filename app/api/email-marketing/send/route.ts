import { type NextRequest, NextResponse } from "next/server"
import { getPool, getAuthUser } from "@/lib/db"
import { ensureDeletedAtColumn } from "@/lib/lead-trash"
import { sendEmail } from "@/lib/gmail"

function applyVariables(text: string, variables: Record<string, string>): string {
  return text.replace(/\{\{(\w+)\}\}/g, (_, key) => variables[key] || `{{${key}}}`)
}

export async function POST(request: NextRequest) {
  try {
    const user = await getAuthUser(request)
    if (!user) return NextResponse.json({ error: "Não autenticado" }, { status: 401 })

    const body = await request.json()
    const { campaign_id } = body

    if (!campaign_id) return NextResponse.json({ error: "campaign_id obrigatório" }, { status: 400 })

    await ensureDeletedAtColumn()

    const db = getPool()

    const campaignRes = await db.query(
      `SELECT * FROM email_campaigns WHERE id = $1 AND user_id = $2`,
      [campaign_id, user.id]
    )
    const campaign = campaignRes.rows[0]
    if (!campaign) return NextResponse.json({ error: "Campanha não encontrada" }, { status: 404 })
    if (campaign.status === "sent") return NextResponse.json({ error: "Campanha já foi enviada" }, { status: 400 })

    let recipients: Array<{ email: string; name?: string; variables?: Record<string, string> }> = []

    if (campaign.recipient_source === "leads") {
      const leadsQuery = campaign.recipient_campaign_id
        ? `SELECT DISTINCT email, name FROM leads WHERE user_id = $1 AND deleted_at IS NULL AND campaign_id = $2 AND email IS NOT NULL AND email != ''`
        : `SELECT DISTINCT email, name FROM leads WHERE user_id = $1 AND deleted_at IS NULL AND email IS NOT NULL AND email != ''`

      const params = campaign.recipient_campaign_id
        ? [user.id, campaign.recipient_campaign_id]
        : [user.id]

      const leadsRes = await db.query(leadsQuery, params)
      recipients = leadsRes.rows.map((l: any) => ({ email: l.email, name: l.name || "" }))
    } else if (campaign.recipient_source === "custom") {
      const emails = Array.isArray(campaign.recipient_emails) ? campaign.recipient_emails : []
      recipients = emails.map((e: any) =>
        typeof e === "string" ? { email: e } : e
      )
    }

    if (recipients.length === 0) {
      return NextResponse.json({ error: "Nenhum destinatário encontrado" }, { status: 400 })
    }

    await db.query(
      `UPDATE email_campaigns SET status = 'sending', recipient_count = $1, updated_at = NOW() WHERE id = $2`,
      [recipients.length, campaign_id]
    )

    let sentCount = 0
    let errorCount = 0

    for (const recipient of recipients) {
      const variables: Record<string, string> = {
        nome: recipient.name || "",
        name: recipient.name || "",
        email: recipient.email,
        empresa: user.email || "",
        ...(recipient.variables || {}),
      }

      const personalizedSubject = applyVariables(campaign.subject, variables)
      const personalizedHtml = applyVariables(campaign.body_html, variables)

      try {
        await sendEmail({
          to: recipient.email,
          subject: personalizedSubject,
          html: personalizedHtml,
        })

        await db.query(
          `INSERT INTO email_campaign_recipients (campaign_id, email, name, variables, status, sent_at)
           VALUES ($1, $2, $3, $4, 'sent', NOW())
           ON CONFLICT DO NOTHING`,
          [campaign_id, recipient.email, recipient.name || null, JSON.stringify(variables)]
        )

        sentCount++
      } catch (err: any) {
        await db.query(
          `INSERT INTO email_campaign_recipients (campaign_id, email, name, variables, status, error_message)
           VALUES ($1, $2, $3, $4, 'bounced', $5)
           ON CONFLICT DO NOTHING`,
          [campaign_id, recipient.email, recipient.name || null, JSON.stringify(variables), err.message]
        )
        errorCount++
      }

      await new Promise((r) => setTimeout(r, 150))
    }

    await db.query(
      `UPDATE email_campaigns SET
        status = 'sent',
        sent_at = NOW(),
        recipient_count = $1,
        bounce_count = $2,
        updated_at = NOW()
       WHERE id = $3`,
      [sentCount, errorCount, campaign_id]
    )

    return NextResponse.json({
      success: true,
      sent: sentCount,
      errors: errorCount,
      total: recipients.length,
    })
  } catch (error: any) {
    console.error("Error sending email campaign:", error)
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}
