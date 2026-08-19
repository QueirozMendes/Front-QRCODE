import { type NextRequest, NextResponse } from "next/server"
import { getPool, getAuthUser } from "@/lib/db"
import { ensureDeletedAtColumn } from "@/lib/lead-trash"

// Restaura um lead da lixeira
export async function POST(request: NextRequest) {
  try {
    const user = await getAuthUser(request)
    if (!user) return NextResponse.json({ error: "Não autenticado" }, { status: 401 })

    const { leadId } = await request.json()
    if (!leadId) return NextResponse.json({ error: "ID obrigatório" }, { status: 400 })

    await ensureDeletedAtColumn()
    const db = getPool()
    const res = await db.query(
      `UPDATE leads SET deleted_at = NULL, updated_at = now() WHERE id = $1 AND user_id = $2 AND deleted_at IS NOT NULL RETURNING id`,
      [leadId, user.id]
    )
    if (!res.rows[0]) return NextResponse.json({ error: "Lead não encontrado" }, { status: 404 })

    return NextResponse.json({ success: true })
  } catch (error: any) {
    console.error("[leads/restore] error:", error)
    return NextResponse.json({ error: "Erro interno" }, { status: 500 })
  }
}
