import { type NextRequest, NextResponse } from "next/server"
import { getPool } from "@/lib/db"
import { createNotification } from "@/lib/notifications"

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { formId, apiKey, qrcodeId, campaignId, name, email, phone, company, message, custom_fields } = body

    if (!email && !phone) return NextResponse.json({ error: "Email ou telefone obrigatório" }, { status: 400 })

    const db = getPool()

    let userId: string | null = null
    let resolvedFormId = formId || null
    let resolvedCampaignId = campaignId || null
    let resolvedQrcodeId = qrcodeId || null

    if (apiKey && !resolvedFormId) {
      const formRes = await db.query(
        "SELECT id, user_id, campaign_id FROM forms WHERE fields->'_meta'->>'api_key' = $1 LIMIT 1",
        [apiKey]
      ).catch(() => ({ rows: [] }))
      if (formRes.rows[0]) {
        resolvedFormId = formRes.rows[0].id
        userId = formRes.rows[0].user_id
        resolvedCampaignId = resolvedCampaignId || formRes.rows[0].campaign_id
      }
    }

    if (resolvedFormId && !userId) {
      const formRes = await db.query("SELECT user_id, campaign_id FROM forms WHERE id = $1", [resolvedFormId])
      if (formRes.rows[0]) {
        userId = formRes.rows[0].user_id
        resolvedCampaignId = resolvedCampaignId || formRes.rows[0].campaign_id
      }
    }

    if (resolvedQrcodeId && !userId) {
      const qrRes = await db.query("SELECT user_id, campaign_id FROM qrcodes WHERE id = $1", [resolvedQrcodeId])
      if (qrRes.rows[0]) {
        userId = qrRes.rows[0].user_id
        resolvedCampaignId = resolvedCampaignId || qrRes.rows[0].campaign_id
      }
    }

    const leadRes = await db.query(
      `INSERT INTO leads (user_id, form_id, qrcode_id, campaign_id, name, email, phone, company, message, custom_fields, source, status)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, 'form', 'new') RETURNING id`,
      [userId, resolvedFormId, resolvedQrcodeId, resolvedCampaignId,
       name || null, email || null, phone || null, company || null, message || null,
       custom_fields ? JSON.stringify(custom_fields) : null]
    )

    if (userId) {
      const leadIdentifier = name || email || phone || "Contato"
      const details = [email, phone, company].filter(Boolean).join(" · ")
      await createNotification({
        userId,
        title: "🎯 Novo Lead Capturado!",
        message: `${leadIdentifier} acabou de preencher um formulário.${details ? ` (${details})` : ""} Acesse Leads para ver os detalhes.`,
        type: "new_lead",
        link: "/dashboard/leads",
        category: "lead",
        eventKey: `lead:${leadRes.rows[0]?.id}`,
        metadata: { leadId: leadRes.rows[0]?.id, source: "form" },
        pushTitle: "Novo lead no QR Flow",
        pushBody: "Um novo contato entrou no seu funil.",
      })
    }

    return NextResponse.json({ success: true, lead_id: leadRes.rows[0]?.id })
  } catch (error: any) {
    console.error("Capture lead error:", error)
    return NextResponse.json({ error: "Erro interno" }, { status: 500 })
  }
}
