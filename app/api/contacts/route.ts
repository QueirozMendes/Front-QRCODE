import { type NextRequest, NextResponse } from "next/server"
import { getPool, getAuthUser } from "@/lib/db"

export async function GET(request: NextRequest) {
  try {
    const user = await getAuthUser(request)
    if (!user) return NextResponse.json({ error: "Não autenticado" }, { status: 401 })

    const { searchParams } = new URL(request.url)
    const listId = searchParams.get("list_id")

    const db = getPool()
    let query = "SELECT * FROM contacts WHERE user_id = $1"
    const params: any[] = [user.id]

    if (listId) {
      query += " AND list_id = $2"
      params.push(listId)
    }

    query += " ORDER BY created_at DESC"
    const result = await db.query(query, params)
    return NextResponse.json({ contacts: result.rows })
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = await getAuthUser(request)
    if (!user) return NextResponse.json({ error: "Não autenticado" }, { status: 401 })

    const { list_id, name, phone, email, tags } = await request.json()
    if (!phone?.trim()) return NextResponse.json({ error: "Telefone é obrigatório" }, { status: 400 })

    const cleanPhone = phone.replace(/\D/g, "")
    if (cleanPhone.length < 10) return NextResponse.json({ error: "Telefone inválido" }, { status: 400 })

    const db = getPool()
    const result = await db.query(
      `INSERT INTO contacts (user_id, list_id, name, phone, email, tags)
       VALUES ($1, $2, $3, $4, $5, $6) RETURNING *`,
      [user.id, list_id || null, name || null, cleanPhone, email || null, tags || null]
    )
    return NextResponse.json({ contact: result.rows[0] })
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
    await db.query("DELETE FROM contacts WHERE id = $1 AND user_id = $2", [id, user.id])
    return NextResponse.json({ success: true })
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}
