import { type NextRequest, NextResponse } from "next/server"
import { getPool, getAuthUser } from "@/lib/db"

export async function POST(request: NextRequest) {
  try {
    const user = await getAuthUser(request)
    if (!user) return NextResponse.json({ error: "Não autorizado" }, { status: 401 })

    const { leadId } = await request.json()
    if (!leadId) return NextResponse.json({ error: "ID obrigatório" }, { status: 400 })

    const db = getPool()
    const lead = await db.query("SELECT id FROM leads WHERE id = $1 AND user_id = $2", [leadId, user.id])
    if (!lead.rows[0]) return NextResponse.json({ error: "Lead não encontrado" }, { status: 404 })

    await db.query("DELETE FROM leads WHERE id = $1", [leadId])
    return NextResponse.json({ success: true })
  } catch (error: any) {
    return NextResponse.json({ error: "Erro interno" }, { status: 500 })
  }
}
