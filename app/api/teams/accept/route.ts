import { type NextRequest, NextResponse } from "next/server"
import { getPool, getAuthUser } from "@/lib/db"

export async function POST(request: NextRequest) {
  try {
    const user = await getAuthUser(request)
    const { inviteCode } = await request.json()
    if (!inviteCode) return NextResponse.json({ error: "Código de convite obrigatório" }, { status: 400 })

    const db = getPool()
    const invite = await db.query(
      "SELECT * FROM team_members WHERE invite_code = $1 AND status = 'pending' LIMIT 1",
      [inviteCode]
    )
    if (!invite.rows[0]) return NextResponse.json({ error: "Convite inválido ou expirado" }, { status: 404 })

    const userId = user?.id || null
    await db.query(
      "UPDATE team_members SET status = 'active', user_id = $1, accepted_at = now() WHERE id = $2",
      [userId, invite.rows[0].id]
    )
    return NextResponse.json({ success: true })
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}
