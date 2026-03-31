import { type NextRequest, NextResponse } from "next/server"
import { getPool, getAuthUser } from "@/lib/db"

export async function GET(request: NextRequest) {
  try {
    const user = await getAuthUser(request)
    if (!user) return NextResponse.json({ error: "Não autorizado" }, { status: 401 })

    const db = getPool()
    const result = await db.query(
      `SELECT f.*, COUNT(l.id)::int AS submissions_count,
              c.name AS linked_campaign_name
       FROM forms f
       LEFT JOIN leads l ON l.form_id = f.id
       LEFT JOIN campaigns c ON c.id = f.campaign_id
       WHERE f.user_id = $1
       GROUP BY f.id, c.name
       ORDER BY f.created_at DESC`,
      [user.id]
    )

    const mappedForms = result.rows.map((form: any) => {
      const meta = form.fields?._meta || {}
      return {
        ...form,
        fields: form.fields?.form_fields || form.fields || [],
        api_key: meta.api_key || null,
        qrcode_id: meta.qrcode_id || null,
        active: meta.active !== false,
        style: form.style || {},
        submissions_count: form.submissions_count || 0,
        campaign_id: form.campaign_id || null,
        campaign_name: form.linked_campaign_name || meta.campaign_name || null,
      }
    })

    return NextResponse.json({ forms: mappedForms })
  } catch (error: any) {
    return NextResponse.json({ error: "Erro interno" }, { status: 500 })
  }
}
