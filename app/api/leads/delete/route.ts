import { type NextRequest, NextResponse } from "next/server"
import { getPool, getAuthUser } from "@/lib/db"
import { ensureDeletedAtColumn } from "@/lib/lead-trash"

export async function POST(request: NextRequest) {
  try {
    const user = await getAuthUser(request)
    if (!user) return NextResponse.json({ error: "Não autorizado" }, { status: 401 })

    const { leadId, permanent } = await request.json()
    if (!leadId) return NextResponse.json({ error: "ID obrigatório" }, { status: 400 })

    await ensureDeletedAtColumn()
    const db = getPool()
    const lead = await db.query("SELECT id FROM leads WHERE id = $1 AND user_id = $2", [leadId, user.id])
    if (!lead.rows[0]) return NextResponse.json({ error: "Lead não encontrado" }, { status: 404 })

    if (permanent === true) {
      // Exclusão definitiva só é permitida para leads que já estão na lixeira
      const del = await db.query(
        "DELETE FROM leads WHERE id = $1 AND user_id = $2 AND deleted_at IS NOT NULL RETURNING id",
        [leadId, user.id]
      )
      if (!del.rows[0]) {
        return NextResponse.json({ error: "Só é possível excluir de vez um lead que está na lixeira" }, { status: 400 })
      }
    } else {
      // Soft delete: vai para a lixeira
      await db.query("UPDATE leads SET deleted_at = now() WHERE id = $1 AND user_id = $2", [leadId, user.id])
    }
    return NextResponse.json({ success: true })
  } catch (error: any) {
    return NextResponse.json({ error: "Erro interno" }, { status: 500 })
  }
}
