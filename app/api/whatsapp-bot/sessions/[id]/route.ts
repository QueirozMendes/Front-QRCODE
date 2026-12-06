import { type NextRequest, NextResponse } from "next/server"
import { getPool, getAuthUser } from "@/lib/db"
import { ensureChatbotSchema } from "@/lib/chatbot-engine"

export async function GET(request: NextRequest, props: { params: Promise<{ id: string }> }) {
  const params = await props.params;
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
      `SELECT id, direction, content, image_url, audio_url, source, created_at FROM chatbot_messages
       WHERE session_id = $1 ORDER BY created_at ASC`,
      [params.id]
    )

    return NextResponse.json({ session: sessionRes.rows[0], messages: msgRes.rows })
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}

export async function PATCH(request: NextRequest, props: { params: Promise<{ id: string }> }) {
  const params = await props.params;
  try {
    const user = await getAuthUser(request)
    if (!user) return NextResponse.json({ error: "Não autenticado" }, { status: 401 })
    const body = await request.json().catch(() => ({}))
    const status = String(body?.status || "")
    const allowed = ["active", "completed", "handoff", "cancelled"]
    if (!allowed.includes(status)) {
      return NextResponse.json({ error: "Status inválido" }, { status: 400 })
    }
    const db = getPool()
    // If reopening to "active", clear any other active session for the same phone
    // to satisfy the partial unique index.
    if (status === "active") {
      const cur = await db.query(
        `SELECT phone FROM chatbot_sessions WHERE id = $1 AND user_id = $2`,
        [params.id, user.id]
      )
      const phone = cur.rows[0]?.phone
      if (phone) {
        await db.query(
          `UPDATE chatbot_sessions SET status = 'cancelled', completed_at = now()
             WHERE user_id = $1 AND phone = $2 AND status = 'active' AND id <> $3`,
          [user.id, phone, params.id]
        )
      }
    }
    const completed = status === "completed" || status === "cancelled" ? ", completed_at = now()" : ""
    await db.query(
      `UPDATE chatbot_sessions SET status = $1, last_message_at = now()${completed}
         WHERE id = $2 AND user_id = $3`,
      [status, params.id, user.id]
    )
    return NextResponse.json({ ok: true })
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}

export async function DELETE(request: NextRequest, props: { params: Promise<{ id: string }> }) {
  const params = await props.params;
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
