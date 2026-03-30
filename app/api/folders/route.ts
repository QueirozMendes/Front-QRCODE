import { type NextRequest, NextResponse } from "next/server"
import { getPool, getAuthUser } from "@/lib/db"
import { createNotification } from "@/lib/notifications"

export async function GET(request: NextRequest) {
  try {
    const user = await getAuthUser(request)
    if (!user) return NextResponse.json({ error: "Não autenticado" }, { status: 401 })

    const db = getPool()
    const folders = await db.query(
      `SELECT f.*, COUNT(q.id) as qr_count FROM folders f
       LEFT JOIN qrcodes q ON q.folder_id = f.id
       WHERE f.user_id = $1 GROUP BY f.id ORDER BY f.sort_order ASC, f.created_at ASC`,
      [user.id]
    )
    return NextResponse.json({ folders: folders.rows })
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = await getAuthUser(request)
    if (!user) return NextResponse.json({ error: "Não autenticado" }, { status: 401 })

    const { name, color, icon, description } = await request.json()
    if (!name?.trim()) return NextResponse.json({ error: "Nome é obrigatório" }, { status: 400 })

    const db = getPool()
    const result = await db.query(
      "INSERT INTO folders (user_id, name, color, icon, description) VALUES ($1, $2, $3, $4, $5) RETURNING *",
      [user.id, name.trim(), color || "#7c3aed", icon || "folder", description || null]
    )
    createNotification({
      userId: user.id,
      title: "Pasta criada",
      message: `A pasta "${name.trim()}" foi criada com sucesso.`,
      type: "folder",
      link: "/dashboard/pastas",
    }).catch(() => {})
    return NextResponse.json({ folder: result.rows[0] })
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}

export async function PUT(request: NextRequest) {
  try {
    const user = await getAuthUser(request)
    if (!user) return NextResponse.json({ error: "Não autenticado" }, { status: 401 })

    const { id, name, color, icon, description } = await request.json()
    if (!id) return NextResponse.json({ error: "ID é obrigatório" }, { status: 400 })

    const db = getPool()
    const result = await db.query(
      "UPDATE folders SET name = $1, color = $2, icon = $3, description = $4, updated_at = now() WHERE id = $5 AND user_id = $6 RETURNING *",
      [name, color, icon, description, id, user.id]
    )
    if (!result.rows[0]) return NextResponse.json({ error: "Pasta não encontrada" }, { status: 404 })
    return NextResponse.json({ folder: result.rows[0] })
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const user = await getAuthUser(request)
    if (!user) return NextResponse.json({ error: "Não autenticado" }, { status: 401 })

    const id = new URL(request.url).searchParams.get("id")
    if (!id) return NextResponse.json({ error: "ID é obrigatório" }, { status: 400 })

    const db = getPool()
    await db.query("UPDATE qrcodes SET folder_id = NULL WHERE folder_id = $1", [id])
    await db.query("DELETE FROM folders WHERE id = $1 AND user_id = $2", [id, user.id])
    return NextResponse.json({ success: true })
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}
