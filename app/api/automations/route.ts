import { type NextRequest, NextResponse } from "next/server"
import { getPool, getAuthUser } from "@/lib/db"

export async function GET(request: NextRequest) {
  try {
    const user = await getAuthUser(request)
    if (!user) return NextResponse.json({ error: "Não autenticado" }, { status: 401 })

    const db = getPool()
    const automations = await db.query(
      "SELECT * FROM automations WHERE user_id = $1 ORDER BY created_at DESC",
      [user.id]
    )
    const logs = await db.query(
      `SELECT al.* FROM automation_logs al
       INNER JOIN automations a ON al.automation_id = a.id
       WHERE a.user_id = $1 ORDER BY al.executed_at DESC LIMIT 50`,
      [user.id]
    )
    return NextResponse.json({ automations: automations.rows, logs: logs.rows })
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = await getAuthUser(request)
    if (!user) return NextResponse.json({ error: "Não autenticado" }, { status: 401 })

    const { name, trigger_type, trigger_config, action_type, action_config } = await request.json()
    if (!name || !trigger_type || !action_type) return NextResponse.json({ error: "Dados obrigatórios" }, { status: 400 })

    const db = getPool()
    const result = await db.query(
      `INSERT INTO automations (user_id, name, trigger_type, trigger_config, action_type, action_config, status)
       VALUES ($1, $2, $3, $4, $5, $6, 'active') RETURNING *`,
      [user.id, name, trigger_type, JSON.stringify(trigger_config || {}), action_type, JSON.stringify(action_config || {})]
    )
    return NextResponse.json({ automation: result.rows[0] })
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}

export async function PUT(request: NextRequest) {
  try {
    const user = await getAuthUser(request)
    if (!user) return NextResponse.json({ error: "Não autenticado" }, { status: 401 })

    const { id, name, trigger_type, trigger_config, action_type, action_config, status } = await request.json()
    if (!id) return NextResponse.json({ error: "ID obrigatório" }, { status: 400 })

    const db = getPool()
    const result = await db.query(
      `UPDATE automations SET
         name = COALESCE($1, name),
         trigger_type = COALESCE($2, trigger_type),
         trigger_config = COALESCE($3, trigger_config),
         action_type = COALESCE($4, action_type),
         action_config = COALESCE($5, action_config),
         status = COALESCE($6, status),
         updated_at = now()
       WHERE id = $7 AND user_id = $8 RETURNING *`,
      [name, trigger_type,
       trigger_config ? JSON.stringify(trigger_config) : null,
       action_type,
       action_config ? JSON.stringify(action_config) : null,
       status, id, user.id]
    )
    return NextResponse.json({ automation: result.rows[0] })
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const user = await getAuthUser(request)
    if (!user) return NextResponse.json({ error: "Não autenticado" }, { status: 401 })

    const id = new URL(request.url).searchParams.get("id")
    if (!id) return NextResponse.json({ error: "ID obrigatório" }, { status: 400 })

    const db = getPool()
    await db.query("DELETE FROM automation_logs WHERE automation_id = $1", [id])
    await db.query("DELETE FROM automations WHERE id = $1 AND user_id = $2", [id, user.id])
    return NextResponse.json({ success: true })
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}
