import { type NextRequest, NextResponse } from "next/server"
import { getPool, getAuthUser } from "@/lib/db"

export async function GET(request: NextRequest) {
  try {
    const user = await getAuthUser(request)
    if (!user) return NextResponse.json({ error: "Não autenticado" }, { status: 401 })

    const db = getPool()
    const result = await db.query(
      `SELECT cl.*, COUNT(c.id) as contact_count
       FROM contact_lists cl
       LEFT JOIN contacts c ON c.list_id = cl.id
       WHERE cl.user_id = $1
       GROUP BY cl.id
       ORDER BY cl.created_at DESC`,
      [user.id]
    )
    return NextResponse.json({ lists: result.rows })
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = await getAuthUser(request)
    if (!user) return NextResponse.json({ error: "Não autenticado" }, { status: 401 })

    const { name, description, color, icon } = await request.json()
    if (!name?.trim()) return NextResponse.json({ error: "Nome é obrigatório" }, { status: 400 })

    const db = getPool()
    const result = await db.query(
      `INSERT INTO contact_lists (user_id, name, description, color, icon)
       VALUES ($1, $2, $3, $4, $5) RETURNING *`,
      [user.id, name.trim(), description || null, color || "#25D366", icon || "users"]
    )
    return NextResponse.json({ list: result.rows[0] })
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}

export async function PUT(request: NextRequest) {
  try {
    const user = await getAuthUser(request)
    if (!user) return NextResponse.json({ error: "Não autenticado" }, { status: 401 })

    const { id, name, description, color, icon } = await request.json()
    if (!id) return NextResponse.json({ error: "ID obrigatório" }, { status: 400 })

    const db = getPool()
    const result = await db.query(
      `UPDATE contact_lists SET name = $1, description = $2, color = $3, icon = $4, updated_at = now()
       WHERE id = $5 AND user_id = $6 RETURNING *`,
      [name, description || null, color || "#25D366", icon || "users", id, user.id]
    )
    if (!result.rows[0]) return NextResponse.json({ error: "Lista não encontrada" }, { status: 404 })
    return NextResponse.json({ list: result.rows[0] })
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
    await db.query("DELETE FROM contacts WHERE list_id = $1 AND user_id = $2", [id, user.id])
    await db.query("DELETE FROM contact_lists WHERE id = $1 AND user_id = $2", [id, user.id])
    return NextResponse.json({ success: true })
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}
