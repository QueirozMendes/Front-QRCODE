import { type NextRequest, NextResponse } from "next/server"
import { getPool, getAuthUser } from "@/lib/db"
import { ensureChatbotSchema } from "@/lib/chatbot-engine"

export async function GET(request: NextRequest) {
  try {
    const user = await getAuthUser(request)
    if (!user) return NextResponse.json({ error: "Não autenticado" }, { status: 401 })
    await ensureChatbotSchema()
    const db = getPool()
    const result = await db.query(
      `SELECT f.*,
         (SELECT COUNT(*)::int FROM chatbot_sessions s WHERE s.flow_id = f.id) AS sessions_count,
         (SELECT COUNT(*)::int FROM chatbot_sessions s WHERE s.flow_id = f.id AND s.lead_id IS NOT NULL) AS leads_count
       FROM chatbot_flows f
       WHERE f.user_id = $1
       ORDER BY f.priority DESC, f.created_at DESC`,
      [user.id]
    )
    return NextResponse.json({ flows: result.rows })
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = await getAuthUser(request)
    if (!user) return NextResponse.json({ error: "Não autenticado" }, { status: 401 })
    await ensureChatbotSchema()

    const body = await request.json()
    const name = String(body.name || "").trim()
    if (!name) return NextResponse.json({ error: "Nome obrigatório" }, { status: 400 })

    const db = getPool()
    const result = await db.query(
      `INSERT INTO chatbot_flows
        (user_id, name, description, trigger_type, trigger_keywords, is_active, nodes, pipeline_id, stage_id, priority)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
       RETURNING *`,
      [
        user.id,
        name,
        body.description || null,
        body.trigger_type || "any_message",
        Array.isArray(body.trigger_keywords) ? body.trigger_keywords : [],
        body.is_active !== false,
        JSON.stringify(Array.isArray(body.nodes) ? body.nodes : []),
        body.pipeline_id || null,
        body.stage_id || null,
        Number.isFinite(body.priority) ? body.priority : 0,
      ]
    )
    return NextResponse.json({ flow: result.rows[0] })
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}
