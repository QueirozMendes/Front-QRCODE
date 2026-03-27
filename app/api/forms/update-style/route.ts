import { type NextRequest, NextResponse } from "next/server"
import { getPool, getAuthUser } from "@/lib/db"

export async function POST(request: NextRequest) {
  try {
    const user = await getAuthUser(request)
    if (!user) return NextResponse.json({ error: "Não autorizado" }, { status: 401 })

    const { formId, style } = await request.json()
    if (!formId) return NextResponse.json({ error: "ID obrigatório" }, { status: 400 })

    const db = getPool()
    const form = await db.query("SELECT id FROM forms WHERE id = $1 AND user_id = $2", [formId, user.id])
    if (!form.rows[0]) return NextResponse.json({ error: "Formulário não encontrado" }, { status: 404 })

    await db.query("UPDATE forms SET style = $1, updated_at = now() WHERE id = $2", [JSON.stringify(style || {}), formId])
    return NextResponse.json({ success: true })
  } catch (error: any) {
    return NextResponse.json({ error: "Erro interno" }, { status: 500 })
  }
}
