import { type NextRequest, NextResponse } from "next/server"
import { getPool, getAuthUser } from "@/lib/db"
import { ensureDeletedAtColumn } from "@/lib/lead-trash"

// Lista leads fechados (ganhos/perdidos) ou na lixeira
export async function GET(request: NextRequest) {
  try {
    const user = await getAuthUser(request)
    if (!user) return NextResponse.json({ error: "Não autenticado" }, { status: 401 })

    const { searchParams } = new URL(request.url)
    const type = searchParams.get("type") || ""
    const pipelineId = searchParams.get("pipeline_id") || ""
    if (!["won", "lost", "trash"].includes(type)) {
      return NextResponse.json({ error: "type deve ser won, lost ou trash" }, { status: 400 })
    }

    await ensureDeletedAtColumn()
    const db = getPool()

    let where = "l.user_id = $1"
    const params: any[] = [user.id]
    let idx = 2

    if (type === "trash") {
      where += " AND l.deleted_at IS NOT NULL"
    } else {
      where += " AND l.deleted_at IS NULL"
      where += type === "won" ? " AND l.won_at IS NOT NULL" : " AND l.lost_at IS NOT NULL"
      if (pipelineId) {
        where += ` AND l.pipeline_id = $${idx++}`
        params.push(pipelineId)
      }
    }

    const orderCol = type === "trash" ? "l.deleted_at" : type === "won" ? "l.won_at" : "l.lost_at"
    const res = await db.query(
      `SELECT l.id, l.name, l.email, l.phone, l.company, l.value, l.won_at, l.lost_at,
              l.lost_reason, l.deleted_at, l.stage_id, l.pipeline_id, c.name AS campaign_name
       FROM leads l
       LEFT JOIN campaigns c ON c.id = l.campaign_id
       WHERE ${where}
       ORDER BY ${orderCol} DESC NULLS LAST
       LIMIT 200`,
      params
    )

    return NextResponse.json({ leads: res.rows })
  } catch (error: any) {
    console.error("[leads/closed] GET error:", error)
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}
