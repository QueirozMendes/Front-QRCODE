import { type NextRequest, NextResponse } from "next/server"
import { getPool, getAuthUser } from "@/lib/db"
import { ensureChatbotSchema } from "@/lib/chatbot-engine"

export async function GET(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const user = await getAuthUser(request)
    if (!user) return NextResponse.json({ error: "Não autenticado" }, { status: 401 })
    await ensureChatbotSchema()
    const db = getPool()

    const sessionRes = await db.query(
      `SELECT s.*, f.name AS flow_name
       FROM chatbot_sessions s
       LEFT JOIN chatbot_flows f ON f.id = s.flow_id
       WHERE s.id = $1 AND s.user_id = $2`,
      [params.id, user.id]
    )
    if (!sessionRes.rows[0]) return NextResponse.json({ error: "Conversa não encontrada" }, { status: 404 })

    const msgRes = await db.query(
      `SELECT id, direction, content, created_at FROM chatbot_messages
       WHERE session_id = $1 ORDER BY created_at ASC`,
      [params.id]
    )

    return NextResponse.json({ session: sessionRes.rows[0], messages: msgRes.rows })
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}

export async function DELETE(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const user = await getAuthUser(request)
    if (!user) return NextResponse.json({ error: "Não autenticado" }, { status: 401 })
    const db = getPool()
    await db.query(`DELETE FROM chatbot_sessions WHERE id = $1 AND user_id = $2`, [params.id, user.id])
    return NextResponse.json({ ok: true })
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}
