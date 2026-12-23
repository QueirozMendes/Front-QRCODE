import { type NextRequest, NextResponse } from "next/server"
import { getPool, getAuthUser } from "@/lib/db"
import { createNotification } from "@/lib/notifications"
import { notifyOwnerOfSupportMessage } from "@/lib/owner-email-alerts"

export async function GET(request: NextRequest) {
  try {
    const user = await getAuthUser(request)
    if (!user) return NextResponse.json({ error: "Não autorizado" }, { status: 401 })

    const { searchParams } = new URL(request.url)
    const ticketId = searchParams.get("ticket_id")
    if (!ticketId) return NextResponse.json({ error: "ticket_id obrigatório" }, { status: 400 })

    const db = getPool()

    if (user.role !== "master") {
      const ownership = await db.query(
        `SELECT id FROM support_tickets WHERE id = $1 AND user_id = $2`,
        [ticketId, user.id]
      )
      if (!ownership.rows[0]) return NextResponse.json({ error: "Acesso negado" }, { status: 403 })
    }

    const msgQuery = `SELECT m.id, m.ticket_id, m.sender_id, m.sender_role, m.message, m.created_at,
              m.attachment_name, m.attachment_type, m.attachment_size,
              p.full_name AS sender_name, p.email AS sender_email
       FROM support_messages m
       JOIN profiles p ON p.id = m.sender_id
       WHERE m.ticket_id = $1
       ORDER BY m.created_at ASC`
    let res
    try {
      res = await db.query(msgQuery, [ticketId])
    } catch (e: any) {
      // Colunas de anexo ainda não existem — cria e tenta de novo
      if (String(e?.message || "").includes("attachment")) {
        await db.query(`
          ALTER TABLE support_messages
            ADD COLUMN IF NOT EXISTS attachment_name TEXT,
            ADD COLUMN IF NOT EXISTS attachment_type TEXT,
            ADD COLUMN IF NOT EXISTS attachment_size INTEGER,
            ADD COLUMN IF NOT EXISTS attachment_data BYTEA
        `)
        res = await db.query(msgQuery, [ticketId])
      } else {
        throw e
      }
    }

    if (user.role === "master") {
      await db.query(
        `UPDATE support_tickets SET unread_by_master = 0, updated_at = NOW() WHERE id = $1`,
        [ticketId]
      )
    } else {
      await db.query(
        `UPDATE support_tickets SET unread_by_user = 0, updated_at = NOW() WHERE id = $1`,
        [ticketId]
      )
    }

    return NextResponse.json({ messages: res.rows })
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = await getAuthUser(request)
    if (!user) return NextResponse.json({ error: "Não autorizado" }, { status: 401 })

    const { ticket_id, message } = await request.json()
    if (!ticket_id || !message?.trim()) return NextResponse.json({ error: "Dados inválidos" }, { status: 400 })

    const db = getPool()

    const ticketRes = await db.query(`SELECT * FROM support_tickets WHERE id = $1`, [ticket_id])
    const ticket = ticketRes.rows[0]
    if (!ticket) return NextResponse.json({ error: "Ticket não encontrado" }, { status: 404 })

    if (user.role !== "master" && ticket.user_id !== user.id) {
      return NextResponse.json({ error: "Acesso negado" }, { status: 403 })
    }

    const isMaster = user.role === "master"

    const msgRes = await db.query(
      `INSERT INTO support_messages (ticket_id, sender_id, sender_role, message)
       VALUES ($1, $2, $3, $4) RETURNING *`,
      [ticket_id, user.id, isMaster ? "master" : "user", message.trim()]
    )

    if (!isMaster) {
      await notifyOwnerOfSupportMessage({ senderEmail: user.email, message: message.trim() })
    }

    if (isMaster) {
      await db.query(
        `UPDATE support_tickets SET last_message_at = NOW(), unread_by_user = unread_by_user + 1, updated_at = NOW() WHERE id = $1`,
        [ticket_id]
      )
      await createNotification({
        userId: ticket.user_id,
        title: "💬 Resposta do CEO",
        message: `O CEO respondeu seu chamado: "${message.trim().slice(0, 80)}${message.length > 80 ? "..." : ""}"`,
        type: "support",
        link: "/dashboard",
        category: "support",
        eventKey: `support_message:${msgRes.rows[0].id}`,
        metadata: { ticketId: ticket_id },
        pushTitle: "Nova mensagem no QR Flow",
        pushBody: "Você recebeu uma nova resposta do suporte.",
      })
    } else {
      await db.query(
        `UPDATE support_tickets SET last_message_at = NOW(), unread_by_master = unread_by_master + 1, updated_at = NOW() WHERE id = $1`,
        [ticket_id]
      )
      const masterRes = await db.query(`SELECT id, full_name FROM profiles WHERE role = 'master' ORDER BY created_at ASC LIMIT 1`)
      const masterId = masterRes.rows[0]?.id
      if (masterId) {
        const senderName = msgRes.rows[0] ? user.email : "Usuário"
        await createNotification({
          userId: masterId,
          title: "💬 Nova mensagem no suporte",
          message: `${senderName} enviou uma mensagem: "${message.trim().slice(0, 80)}${message.length > 80 ? "..." : ""}"`,
          type: "support",
          link: "/dashboard/admin",
          category: "support",
          eventKey: `support_message:${msgRes.rows[0].id}`,
          metadata: { ticketId: ticket_id },
          pushTitle: "Nova mensagem no suporte",
          pushBody: "Um cliente enviou uma nova mensagem.",
        })
      }
    }

    return NextResponse.json({ message: msgRes.rows[0] })
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}
