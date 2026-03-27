import { type NextRequest, NextResponse } from "next/server"
import { getPool, getAuthUser } from "@/lib/db"

export async function GET(request: NextRequest) {
  try {
    const user = await getAuthUser(request)
    if (!user) return NextResponse.json({ error: "Não autorizado" }, { status: 401 })

    const db = getPool()
    const result = await db.query("SELECT * FROM forms WHERE user_id = $1 ORDER BY created_at DESC", [user.id])

    const mappedForms = result.rows.map((form: any) => {
      const meta = form.fields?._meta || {}
      return {
        ...form,
        fields: form.fields?.form_fields || form.fields || [],
        api_key: meta.api_key || null,
        qrcode_id: meta.qrcode_id || null,
        active: meta.active !== false,
        style: form.style || {},
      }
    })

    return NextResponse.json({ forms: mappedForms })
  } catch (error: any) {
    return NextResponse.json({ error: "Erro interno" }, { status: 500 })
  }
}
