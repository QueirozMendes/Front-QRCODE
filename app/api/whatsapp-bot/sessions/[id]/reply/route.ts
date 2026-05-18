import { type NextRequest, NextResponse } from "next/server"
import { getPool, getAuthUser } from "@/lib/db"
import { ensureChatbotSchema } from "@/lib/chatbot-engine"
import { sendWAMessage } from "@/lib/wa-engine"

export async function POST(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const user = await getAuthUser(request)
    if (!user) return NextResponse.json({ error: "Não autenticado" }, { status: 401 })

    const body = await request.json().catch(() => ({}))
    const text = String(body?.text || "").trim()
    if (!text) return NextResponse.json({ error: "Mensagem vazia" }, { status: 400 })

    await ensureChatbotSchema()
    const db = getPool()

    // Verify ownership of the session
    const sRes = await db.query(
      `SELECT id, phone, status FROM chatbot_sessions WHERE id = $1 AND user_id = $2`,
      [params.id, user.id]
    )
    const session = sRes.rows[0]
    if (!session) return NextResponse.json({ error: "Conversa não encontrada" }, { status: 404 })

    // Flip session to 'handoff' BEFORE sending so any inbound message that arrives
    // during the send latency window finds the session in handoff state and does
    // not get auto-processed by the bot engine.
    await db.query(
      `UPDATE chatbot_sessions
         SET status = 'handoff', current_node_id = NULL, last_message_at = now()
       WHERE id = $1`,
      [params.id]
    )

    // Send via WhatsApp
    const sent = await sendWAMessage(user.id, session.phone, text)
    if (!sent.success) {
      return NextResponse.json({ error: sent.error || "Falha ao enviar pelo WhatsApp" }, { status: 502 })
    }

    // Log the outbound message
    await db.query(
      `INSERT INTO chatbot_messages (session_id, direction, content) VALUES ($1, 'out', $2)`,
      [params.id, text]
    )

    return NextResponse.json({ ok: true })
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}
