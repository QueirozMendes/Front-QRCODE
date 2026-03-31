import { type NextRequest, NextResponse } from "next/server"
import { getPool, getAuthUser } from "@/lib/db"

export async function POST(request: NextRequest) {
  try {
    const user = await getAuthUser(request)
    if (!user) return NextResponse.json({ error: "Não autorizado" }, { status: 401 })

    const body = await request.json()
    const { name, fields, qrcode_id, api_key, campaign_name } = body

    if (!name || !fields || !api_key) return NextResponse.json({ error: "Campos obrigatórios faltando" }, { status: 400 })

    const db = getPool()
    const fieldsData = { form_fields: fields, _meta: { api_key, qrcode_id: qrcode_id || null, active: true, campaign_name: campaign_name || null } }

    const result = await db.query(
      "INSERT INTO forms (user_id, name, fields) VALUES ($1, $2, $3) RETURNING *",
      [user.id, name, JSON.stringify(fieldsData)]
    )
    const form = result.rows[0]
    const meta = form.fields?._meta || {}

    return NextResponse.json({
      form: {
        ...form,
        fields: form.fields?.form_fields || [],
        api_key: meta.api_key || null,
        qrcode_id: meta.qrcode_id || null,
        active: meta.active !== false,
      },
    })
  } catch (error: any) {
    return NextResponse.json({ error: "Erro interno" }, { status: 500 })
  }
}
