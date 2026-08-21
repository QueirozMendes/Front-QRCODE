import { type NextRequest, NextResponse } from "next/server"
import { getPool } from "@/lib/db"
import { createNotification } from "@/lib/notifications"

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { name, email, phone, company, message, custom_fields } = body

    const api_key = body.api_key || request.headers.get("x-api-key")

    if (!api_key) return NextResponse.json({ error: "api_key obrigatório" }, { status: 400 })
    if (!name && !email && !phone) return NextResponse.json({ error: "Pelo menos um campo de identificação é obrigatório (name, email ou phone)" }, { status: 400 })

    const db = getPool()
    const formRes = await db.query(
      "SELECT id, user_id FROM forms WHERE fields->'_meta'->>'api_key' = $1 LIMIT 1",
      [api_key]
    ).catch(() => ({ rows: [] }))

    let userId: string | null = null
    let formId: string | null = null

    if (formRes.rows[0]) {
      userId = formRes.rows[0].user_id
      formId = formRes.rows[0].id
    }

    const leadRes = await db.query(
      `INSERT INTO leads (user_id, form_id, name, email, phone, company, message, custom_fields, source, status)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, 'external_api', 'new') RETURNING id`,
      [userId, formId, name || null, email || null, phone || null, company || null, message || null,
       custom_fields ? JSON.stringify(custom_fields) : null]
    )

    if (userId) {
      const leadIdentifier = name || email || phone || "Contato"
      const details = [email, phone, company].filter(Boolean).join(" · ")
      await createNotification({
        userId,
        title: "🎯 Novo Lead Capturado!",
        message: `${leadIdentifier} enviou um formulário via API.${details ? ` (${details})` : ""} Acesse Leads para ver os detalhes.`,
        type: "new_lead",
        link: "/dashboard/leads",
        category: "lead",
        eventKey: `lead:${leadRes.rows[0]?.id}`,
        metadata: { leadId: leadRes.rows[0]?.id, source: "external_api" },
        pushTitle: "Novo lead no QR Flow",
        pushBody: "Um novo contato entrou no seu funil.",
      })
    }

    return NextResponse.json({ success: true, lead_id: leadRes.rows[0]?.id })
  } catch (error: any) {
    console.error("External leads error:", error)
    return NextResponse.json({ error: "Erro interno" }, { status: 500 })
  }
}
