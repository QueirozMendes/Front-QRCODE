import { type NextRequest, NextResponse } from "next/server"
import { getPool, getAuthUser } from "@/lib/db"
import { createNotification } from "@/lib/notifications"

export async function GET(request: NextRequest) {
  try {
    const user = await getAuthUser(request)
    if (!user) return NextResponse.json({ error: "Não autenticado" }, { status: 401 })

    const db = getPool()
    const result = await db.query(
      "SELECT id, name, instance_name, api_url, status, connected_phone, created_at FROM whatsapp_instances WHERE user_id = $1 ORDER BY created_at DESC",
      [user.id]
    )
    return NextResponse.json({ instances: result.rows })
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = await getAuthUser(request)
    if (!user) return NextResponse.json({ error: "Não autenticado" }, { status: 401 })

    const { name, instance_name, api_url, api_key } = await request.json()
    if (!name || !instance_name || !api_url || !api_key) {
      return NextResponse.json({ error: "Todos os campos são obrigatórios" }, { status: 400 })
    }

    const cleanUrl = api_url.replace(/\/$/, "")

    const db = getPool()
    const result = await db.query(
      `INSERT INTO whatsapp_instances (user_id, name, instance_name, api_url, api_key, status)
       VALUES ($1, $2, $3, $4, $5, 'disconnected') RETURNING id, name, instance_name, api_url, status, created_at`,
      [user.id, name, instance_name, cleanUrl, api_key]
    )
    createNotification({
      userId: user.id,
      title: "Instância WhatsApp criada",
      message: `A instância "${name}" foi configurada. Conecte seu WhatsApp para começar os disparos.`,
      type: "whatsapp",
      link: "/dashboard/disparos",
    }).catch(() => {})
    return NextResponse.json({ instance: result.rows[0] })
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}

export async function PUT(request: NextRequest) {
  try {
    const user = await getAuthUser(request)
    if (!user) return NextResponse.json({ error: "Não autenticado" }, { status: 401 })

    const { id, name, instance_name, api_url, api_key } = await request.json()
    if (!id) return NextResponse.json({ error: "ID obrigatório" }, { status: 400 })

    const db = getPool()
    const updates: string[] = ["updated_at = now()"]
    const values: any[] = []
    let idx = 1

    if (name) { updates.push(`name = $${idx++}`); values.push(name) }
    if (instance_name) { updates.push(`instance_name = $${idx++}`); values.push(instance_name) }
    if (api_url) { updates.push(`api_url = $${idx++}`); values.push(api_url.replace(/\/$/, "")) }
    if (api_key) { updates.push(`api_key = $${idx++}`); values.push(api_key) }

    values.push(id, user.id)
    const result = await db.query(
      `UPDATE whatsapp_instances SET ${updates.join(", ")} WHERE id = $${idx} AND user_id = $${idx + 1} RETURNING id, name, instance_name, api_url, status`,
      values
    )
    return NextResponse.json({ instance: result.rows[0] })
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
    await db.query("DELETE FROM whatsapp_instances WHERE id = $1 AND user_id = $2", [id, user.id])
    return NextResponse.json({ success: true })
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}
