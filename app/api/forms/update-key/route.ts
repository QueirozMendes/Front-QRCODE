import { type NextRequest, NextResponse } from "next/server"
import { getPool, getAuthUser } from "@/lib/db"

export async function POST(request: NextRequest) {
  try {
    const user = await getAuthUser(request)
    if (!user) return NextResponse.json({ error: "Não autorizado" }, { status: 401 })

    const { formId, apiKey } = await request.json()
    if (!formId || !apiKey) return NextResponse.json({ error: "Dados obrigatórios" }, { status: 400 })

    const db = getPool()
    const formRes = await db.query("SELECT * FROM forms WHERE id = $1 AND user_id = $2", [formId, user.id])
    if (!formRes.rows[0]) return NextResponse.json({ error: "Formulário não encontrado" }, { status: 404 })

    const form = formRes.rows[0]
    const updatedFields = { ...form.fields, _meta: { ...(form.fields?._meta || {}), api_key: apiKey } }

    await db.query("UPDATE forms SET fields = $1, updated_at = now() WHERE id = $2", [JSON.stringify(updatedFields), formId])
    return NextResponse.json({ success: true })
  } catch (error: any) {
    return NextResponse.json({ error: "Erro interno" }, { status: 500 })
  }
}
