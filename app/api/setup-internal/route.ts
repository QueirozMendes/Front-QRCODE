import { type NextRequest, NextResponse } from "next/server"
import { getPool, getAuthUser } from "@/lib/db"

export async function POST(request: NextRequest) {
  try {
    const user = await getAuthUser(request)
    if (!user || user.role !== "master") {
      return NextResponse.json({ error: "Acesso restrito ao CEO" }, { status: 403 })
    }

    const db = getPool()

    // 1. Create or verify internal WhatsApp instance
    const instCheck = await db.query(
      "SELECT id FROM whatsapp_instances WHERE user_id = $1 AND instance_name = 'qrflow-internal'",
      [user.id]
    )

    let instanceId: string
    if (instCheck.rows[0]) {
      instanceId = instCheck.rows[0].id
    } else {
      const inst = await db.query(
        `INSERT INTO whatsapp_instances (user_id, name, instance_name, api_url, api_key, status)
         VALUES ($1, 'QR Flow WhatsApp (Interno)', 'qrflow-internal', '__internal__', '__internal__', 'disconnected')
         RETURNING id`,
        [user.id]
      )
      instanceId = inst.rows[0].id
    }

    // 2. Create or verify contact list "Voluntarios Marcha para Jesus"
    const listCheck = await db.query(
      "SELECT id FROM contact_lists WHERE user_id = $1 AND name = 'Voluntarios Marcha para Jesus'",
      [user.id]
    )

    let listId: string
    if (listCheck.rows[0]) {
      listId = listCheck.rows[0].id
    } else {
      const list = await db.query(
        `INSERT INTO contact_lists (user_id, name, description, color, icon)
         VALUES ($1, 'Voluntarios Marcha para Jesus', 'Lista de voluntários para o disparo da Marcha para Jesus', '#25D366', 'users')
         RETURNING id`,
        [user.id]
      )
      listId = list.rows[0].id
    }

    // 3. Create or verify broadcast "Voluntarios Marcha para Jesus"
    const bcCheck = await db.query(
      "SELECT id FROM whatsapp_broadcasts WHERE user_id = $1 AND list_name = 'Voluntarios Marcha para Jesus' AND status = 'ready'",
      [user.id]
    )

    if (!bcCheck.rows[0]) {
      await db.query(
        `INSERT INTO whatsapp_broadcasts
          (user_id, instance_id, list_id, list_name, instance_name, template_message, delay_seconds, total_contacts, status)
         VALUES ($1, $2, $3, 'Voluntarios Marcha para Jesus', 'QR Flow WhatsApp (Interno)',
           $4, 5, 0, 'ready')`,
        [
          user.id,
          instanceId,
          listId,
          'Olá {nome}! Você está confirmado como voluntário na Marcha para Jesus! 🙏\n\nAguardamos você com alegria. Que Deus abençoe cada passo desta jornada!\n\n— Equipe Marcha para Jesus'
        ]
      )
    }

    return NextResponse.json({
      success: true,
      instanceId,
      listId,
      message: "Configuração interna criada com sucesso"
    })
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}
