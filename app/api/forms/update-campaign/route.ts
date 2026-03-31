import { type NextRequest, NextResponse } from "next/server"
import { getPool, getAuthUser } from "@/lib/db"

export async function PATCH(request: NextRequest) {
  try {
    const user = await getAuthUser(request)
    if (!user) return NextResponse.json({ error: "Não autorizado" }, { status: 401 })

    const { form_id, campaign_id } = await request.json()
    if (!form_id) return NextResponse.json({ error: "form_id obrigatório" }, { status: 400 })

    const db = getPool()

    const check = await db.query("SELECT id FROM forms WHERE id = $1 AND user_id = $2", [form_id, user.id])
    if (!check.rows[0]) return NextResponse.json({ error: "Formulário não encontrado" }, { status: 404 })

    await db.query(
      "UPDATE forms SET campaign_id = $1, updated_at = now() WHERE id = $2 AND user_id = $3",
      [campaign_id || null, form_id, user.id]
    )

    return NextResponse.json({ success: true })
  } catch (error: any) {
    console.error("Update form campaign error:", error)
    return NextResponse.json({ error: "Erro interno" }, { status: 500 })
  }
}
