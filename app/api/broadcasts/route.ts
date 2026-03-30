import { type NextRequest, NextResponse } from "next/server"
import { getPool, getAuthUser } from "@/lib/db"

export async function GET(request: NextRequest) {
  try {
    const user = await getAuthUser(request)
    if (!user) return NextResponse.json({ error: "Não autenticado" }, { status: 401 })

    const db = getPool()
    const result = await db.query(
      `SELECT b.*,
        CASE
          WHEN b.status IN ('ready', 'draft')
            THEN (SELECT COUNT(*) FROM contacts c WHERE c.list_id = b.list_id AND c.user_id = b.user_id)
          ELSE b.total_contacts
        END AS total_contacts
       FROM whatsapp_broadcasts b
       WHERE b.user_id = $1
       ORDER BY b.created_at DESC
       LIMIT 50`,
      [user.id]
    )
    return NextResponse.json({ broadcasts: result.rows })
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = await getAuthUser(request)
    if (!user) return NextResponse.json({ error: "Não autenticado" }, { status: 401 })

    const { instance_id, list_id, template_message, delay_seconds, image_url } = await request.json()
    if (!instance_id || !list_id || !template_message?.trim()) {
      return NextResponse.json({ error: "Instância, lista e mensagem são obrigatórios" }, { status: 400 })
    }

    const db = getPool()

    const [instRes, listRes, countRes] = await Promise.all([
      db.query("SELECT name, instance_name FROM whatsapp_instances WHERE id = $1 AND user_id = $2", [instance_id, user.id]),
      db.query("SELECT name FROM contact_lists WHERE id = $1 AND user_id = $2", [list_id, user.id]),
      db.query("SELECT COUNT(*) as count FROM contacts WHERE list_id = $1 AND user_id = $2", [list_id, user.id]),
    ])

    if (!instRes.rows[0]) return NextResponse.json({ error: "Instância não encontrada" }, { status: 404 })
    if (!listRes.rows[0]) return NextResponse.json({ error: "Lista não encontrada" }, { status: 404 })

    const totalContacts = parseInt(countRes.rows[0]?.count || "0")
    if (totalContacts === 0) return NextResponse.json({ error: "A lista não tem contatos" }, { status: 400 })

    const result = await db.query(
      `INSERT INTO whatsapp_broadcasts
        (user_id, instance_id, list_id, list_name, instance_name, template_message, delay_seconds, total_contacts, status, image_url)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, 'ready', $9) RETURNING *`,
      [user.id, instance_id, list_id, listRes.rows[0].name, instRes.rows[0].name,
       template_message.trim(), delay_seconds || 3, totalContacts, image_url || null]
    )
    return NextResponse.json({ broadcast: result.rows[0] })
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const user = await getAuthUser(request)
    if (!user) return NextResponse.json({ error: "Não autenticado" }, { status: 401 })

    const { id, template_message } = await request.json()
    if (!id || !template_message?.trim()) {
      return NextResponse.json({ error: "ID e mensagem são obrigatórios" }, { status: 400 })
    }

    const db = getPool()
    const result = await db.query(
      "UPDATE whatsapp_broadcasts SET template_message = $1 WHERE id = $2 AND user_id = $3 AND status IN ('ready','draft') RETURNING *",
      [template_message.trim(), id, user.id]
    )
    if (!result.rows[0]) {
      return NextResponse.json({ error: "Disparo não encontrado ou já enviado" }, { status: 404 })
    }
    return NextResponse.json({ broadcast: result.rows[0] })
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
    await db.query("DELETE FROM whatsapp_broadcast_logs WHERE broadcast_id = $1", [id])
    await db.query("DELETE FROM whatsapp_broadcasts WHERE id = $1 AND user_id = $2", [id, user.id])
    return NextResponse.json({ success: true })
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}
