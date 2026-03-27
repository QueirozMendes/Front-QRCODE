import { type NextRequest, NextResponse } from "next/server"
import { getPool, getAuthUser } from "@/lib/db"

export async function GET(request: NextRequest) {
  try {
    const user = await getAuthUser(request)
    if (!user) return NextResponse.json({ error: "Não autenticado" }, { status: 401 })

    const db = getPool()
    const result = await db.query(
      `SELECT q.*, c.id as campaign_id_ref, c.name as campaign_name
       FROM qrcodes q LEFT JOIN campaigns c ON q.campaign_id = c.id
       WHERE q.user_id = $1 ORDER BY q.created_at DESC`,
      [user.id]
    )
    return NextResponse.json({ links: result.rows })
  } catch (error: any) {
    return NextResponse.json({ error: error.message || "Erro interno" }, { status: 500 })
  }
}
