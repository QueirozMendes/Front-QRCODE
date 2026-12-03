import { type NextRequest, NextResponse } from "next/server"
import { getPool, getAuthUser } from "@/lib/db"

export async function PATCH(request: NextRequest, props: { params: Promise<{ id: string }> }) {
  const params = await props.params;
  try {
    const user = await getAuthUser(request)
    if (!user) return NextResponse.json({ error: "Não autenticado" }, { status: 401 })

    const body = await request.json()
    const outcome = String(body.outcome || "")
    const lostReason = body.lost_reason ? String(body.lost_reason).trim() : null

    if (!["won", "lost", "reopen"].includes(outcome)) {
      return NextResponse.json({ error: "outcome inválido (won|lost|reopen)" }, { status: 400 })
    }

    const db = getPool()
    const own = await db.query(`SELECT id FROM leads WHERE id = $1 AND user_id = $2 AND deleted_at IS NULL`, [params.id, user.id])
    if (!own.rows[0]) return NextResponse.json({ error: "Lead não encontrado" }, { status: 404 })

    if (outcome === "won") {
      await db.query(
        `UPDATE leads SET won_at = now(), lost_at = NULL, lost_reason = NULL, status = 'converted', updated_at = now()
         WHERE id = $1 AND user_id = $2`,
        [params.id, user.id]
      )
    } else if (outcome === "lost") {
      await db.query(
        `UPDATE leads SET lost_at = now(), won_at = NULL, lost_reason = $1, status = 'lost', updated_at = now()
         WHERE id = $2 AND user_id = $3`,
        [lostReason, params.id, user.id]
      )
    } else {
      await db.query(
        `UPDATE leads SET won_at = NULL, lost_at = NULL, lost_reason = NULL, status = 'novo', updated_at = now()
         WHERE id = $1 AND user_id = $2`,
        [params.id, user.id]
      )
    }

    return NextResponse.json({ success: true })
  } catch (error: any) {
    console.error("[outcome] error:", error)
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}
