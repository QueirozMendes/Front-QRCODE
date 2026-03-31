import { type NextRequest, NextResponse } from "next/server"
import { getPool, getAuthUser } from "@/lib/db"

export async function GET(request: NextRequest) {
  try {
    const user = await getAuthUser(request)
    if (!user) return NextResponse.json({ error: "Não autorizado" }, { status: 401 })

    const db = getPool()

    let ticket = null

    if (user.role === "master") {
      const { searchParams } = new URL(request.url)
      const ticketId = searchParams.get("ticket_id")
      if (ticketId) {
        const res = await db.query(
          `SELECT t.*, p.full_name AS user_name, p.email AS user_email
           FROM support_tickets t
           JOIN profiles p ON p.id = t.user_id
           WHERE t.id = $1`,
          [ticketId]
        )
        ticket = res.rows[0] || null
      }
    } else {
      const res = await db.query(
        `SELECT * FROM support_tickets WHERE user_id = $1 AND status = 'open' ORDER BY created_at DESC LIMIT 1`,
        [user.id]
      )
      ticket = res.rows[0] || null
    }

    return NextResponse.json({ ticket })
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = await getAuthUser(request)
    if (!user) return NextResponse.json({ error: "Não autorizado" }, { status: 401 })
    if (user.role === "master") return NextResponse.json({ error: "CEO não abre chamados" }, { status: 400 })

    const db = getPool()

    const existing = await db.query(
      `SELECT id FROM support_tickets WHERE user_id = $1 AND status = 'open' ORDER BY created_at DESC LIMIT 1`,
      [user.id]
    )

    if (existing.rows[0]) {
      return NextResponse.json({ ticket: existing.rows[0] })
    }

    const res = await db.query(
      `INSERT INTO support_tickets (user_id, status, last_message_at)
       VALUES ($1, 'open', NOW()) RETURNING *`,
      [user.id]
    )

    return NextResponse.json({ ticket: res.rows[0] })
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const user = await getAuthUser(request)
    if (!user || user.role !== "master") return NextResponse.json({ error: "Acesso negado" }, { status: 403 })

    const { ticket_id, status } = await request.json()
    const db = getPool()

    await db.query(
      `UPDATE support_tickets SET status = $1, updated_at = NOW() WHERE id = $2`,
      [status || "closed", ticket_id]
    )

    return NextResponse.json({ success: true })
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}
