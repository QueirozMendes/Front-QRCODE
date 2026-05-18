import { type NextRequest, NextResponse } from "next/server"
import { getPool, getAuthUser } from "@/lib/db"
import { ensureChatbotSchema } from "@/lib/chatbot-engine"

export async function GET(request: NextRequest) {
  try {
    const user = await getAuthUser(request)
    if (!user) return NextResponse.json({ error: "Não autenticado" }, { status: 401 })
    await ensureChatbotSchema()
    const db = getPool()
    const url = new URL(request.url)
    const status = url.searchParams.get("status")

    const params: any[] = [user.id]
    let where = `s.user_id = $1`
    if (status) {
      params.push(status)
      where += ` AND s.status = $${params.length}`
    }

    const result = await db.query(
      `SELECT s.id, s.phone, s.contact_name, s.status, s.started_at, s.last_message_at,
              s.completed_at, s.lead_id, s.flow_id,
              f.name AS flow_name,
              (SELECT content FROM chatbot_messages m WHERE m.session_id = s.id ORDER BY m.created_at DESC LIMIT 1) AS last_message
       FROM chatbot_sessions s
       LEFT JOIN chatbot_flows f ON f.id = s.flow_id
       WHERE ${where}
       ORDER BY s.last_message_at DESC
       LIMIT 200`,
      params
    )
    return NextResponse.json({ sessions: result.rows })
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}
