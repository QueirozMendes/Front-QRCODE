import { type NextRequest, NextResponse } from "next/server"
import { getPool, getAuthUser } from "@/lib/db"
import { createNotification } from "@/lib/notifications"

const MAX_SIZE = 10 * 1024 * 1024 // 10MB

async function ensureColumns(db: any) {
  try {
    await db.query(`
      ALTER TABLE support_messages
        ADD COLUMN IF NOT EXISTS attachment_name TEXT,
        ADD COLUMN IF NOT EXISTS attachment_type TEXT,
        ADD COLUMN IF NOT EXISTS attachment_size INTEGER,
        ADD COLUMN IF NOT EXISTS attachment_data BYTEA
    `)
  } catch {}
}

// POST — CEO (master) envia um arquivo no chamado
export async function POST(request: NextRequest) {
  try {
    const user = await getAuthUser(request)
    if (!user) return NextResponse.json({ error: "Não autorizado" }, { status: 401 })
    if (user.role !== "master") return NextResponse.json({ error: "Apenas o CEO pode enviar arquivos" }, { status: 403 })

    const form = await request.formData()
    const ticketId = form.get("ticket_id") as string | null
    const file = form.get("file")
    if (!ticketId || !(file instanceof File)) return NextResponse.json({ error: "Dados inválidos" }, { status: 400 })
    if (file.size > MAX_SIZE) return NextResponse.json({ error: "Arquivo muito grande (máximo 10 MB)" }, { status: 400 })
    if (file.size === 0) return NextResponse.json({ error: "Arquivo vazio" }, { status: 400 })

    const db = getPool()
    await ensureColumns(db)

    const ticketRes = await db.query(`SELECT * FROM support_tickets WHERE id = $1`, [ticketId])
    const ticket = ticketRes.rows[0]
    if (!ticket) return NextResponse.json({ error: "Ticket não encontrado" }, { status: 404 })

    const buffer = Buffer.from(await file.arrayBuffer())
    const safeName = (file.name || "arquivo").slice(0, 200)

    const msgRes = await db.query(
      `INSERT INTO support_messages (ticket_id, sender_id, sender_role, message, attachment_name, attachment_type, attachment_size, attachment_data)
       VALUES ($1, $2, 'master', $3, $4, $5, $6, $7)
       RETURNING id, ticket_id, sender_id, sender_role, message, attachment_name, attachment_type, attachment_size, created_at`,
      [ticketId, user.id, `📎 ${safeName}`, safeName, file.type || "application/octet-stream", file.size, buffer]
    )

    await db.query(
      `UPDATE support_tickets SET last_message_at = NOW(), unread_by_user = unread_by_user + 1, updated_at = NOW() WHERE id = $1`,
      [ticketId]
    )
    await createNotification({
      userId: ticket.user_id,
      title: "📎 Arquivo recebido do CEO",
      message: `O CEO enviou um arquivo no suporte: ${safeName}`,
      type: "support",
      link: "/dashboard",
      category: "support",
      eventKey: `support_message:${msgRes.rows[0].id}`,
      metadata: { ticketId },
      pushTitle: "Novo arquivo no suporte",
      pushBody: "Você recebeu um novo arquivo da equipe do QR Flow.",
    })

    return NextResponse.json({ message: msgRes.rows[0] })
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}

// GET — baixar o arquivo de uma mensagem (CEO ou dono do ticket)
export async function GET(request: NextRequest) {
  try {
    const user = await getAuthUser(request)
    if (!user) return NextResponse.json({ error: "Não autorizado" }, { status: 401 })

    const { searchParams } = new URL(request.url)
    const messageId = searchParams.get("message_id")
    if (!messageId) return NextResponse.json({ error: "message_id obrigatório" }, { status: 400 })

    const db = getPool()
    const res = await db.query(
      `SELECT m.attachment_name, m.attachment_type, m.attachment_data, t.user_id
       FROM support_messages m
       JOIN support_tickets t ON t.id = m.ticket_id
       WHERE m.id = $1`,
      [messageId]
    )
    const row = res.rows[0]
    if (!row || !row.attachment_data) return NextResponse.json({ error: "Arquivo não encontrado" }, { status: 404 })
    if (user.role !== "master" && row.user_id !== user.id) {
      return NextResponse.json({ error: "Acesso negado" }, { status: 403 })
    }

    const filename = encodeURIComponent(row.attachment_name || "arquivo")
    return new NextResponse(row.attachment_data, {
      headers: {
        "Content-Type": row.attachment_type || "application/octet-stream",
        "Content-Disposition": `attachment; filename*=UTF-8''${filename}`,
        "Cache-Control": "private, no-store",
        "X-Content-Type-Options": "nosniff",
      },
    })
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}
