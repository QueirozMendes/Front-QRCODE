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
    const result = await db.query(
      `SELECT * FROM chatbot_flows WHERE id = $1 AND user_id = $2`,
      [params.id, user.id]
    )
    if (!result.rows[0]) return NextResponse.json({ error: "Fluxo não encontrado" }, { status: 404 })
    return NextResponse.json({ flow: result.rows[0] })
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}

export async function PUT(request: NextRequest, props: { params: Promise<{ id: string }> }) {
  const params = await props.params;
  try {
    const user = await getAuthUser(request)
    if (!user) return NextResponse.json({ error: "Não autenticado" }, { status: 401 })
    await ensureChatbotSchema()

    const body = await request.json()
    const db = getPool()

    const sets: string[] = ["updated_at = now()"]
    const vals: any[] = []
    let i = 1

    if (body.name !== undefined) { sets.push(`name = $${i++}`); vals.push(String(body.name).trim()) }
    if (body.description !== undefined) { sets.push(`description = $${i++}`); vals.push(body.description || null) }
    if (body.trigger_type !== undefined) { sets.push(`trigger_type = $${i++}`); vals.push(body.trigger_type) }
    if (body.trigger_keywords !== undefined) {
      sets.push(`trigger_keywords = $${i++}`); vals.push(Array.isArray(body.trigger_keywords) ? body.trigger_keywords : [])
    }
    if (body.is_active !== undefined) { sets.push(`is_active = $${i++}`); vals.push(!!body.is_active) }
    if (body.nodes !== undefined) {
      sets.push(`nodes = $${i++}`); vals.push(JSON.stringify(Array.isArray(body.nodes) ? body.nodes : []))
    }
    if (body.pipeline_id !== undefined) { sets.push(`pipeline_id = $${i++}`); vals.push(body.pipeline_id || null) }
    if (body.stage_id !== undefined) { sets.push(`stage_id = $${i++}`); vals.push(body.stage_id || null) }
    if (body.priority !== undefined) { sets.push(`priority = $${i++}`); vals.push(Number(body.priority) || 0) }

    vals.push(params.id, user.id)
    const result = await db.query(
      `UPDATE chatbot_flows SET ${sets.join(", ")} WHERE id = $${i} AND user_id = $${i + 1} RETURNING *`,
      vals
    )
    if (!result.rows[0]) return NextResponse.json({ error: "Fluxo não encontrado" }, { status: 404 })
    return NextResponse.json({ flow: result.rows[0] })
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
    await db.query(`DELETE FROM chatbot_flows WHERE id = $1 AND user_id = $2`, [params.id, user.id])
    return NextResponse.json({ ok: true })
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}
