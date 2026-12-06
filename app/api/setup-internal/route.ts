import { type NextRequest, NextResponse } from "next/server"
import { getPool, getAuthUser } from "@/lib/db"

export async function POST(request: NextRequest) {
  try {
    const user = await getAuthUser(request)
    if (!user) {
      return NextResponse.json({ error: "Não autenticado" }, { status: 401 })
    }

    const db = getPool()
    const roleResult = await db.query("SELECT role FROM profiles WHERE id = $1", [user.id])
    if (roleResult.rows[0]?.role !== "master") {
      return NextResponse.json({ error: "Acesso negado" }, { status: 403 })
    }

    // 1. Ensure all WhatsApp tables exist (idempotent)
    await db.query(`
      CREATE TABLE IF NOT EXISTS whatsapp_instances (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        user_id UUID NOT NULL,
        name VARCHAR(255) NOT NULL,
        instance_name VARCHAR(255) NOT NULL,
        api_url TEXT NOT NULL,
        api_key TEXT NOT NULL,
        status VARCHAR(50) DEFAULT 'disconnected',
        connected_phone VARCHAR(50),
        created_at TIMESTAMPTZ DEFAULT NOW(),
        updated_at TIMESTAMPTZ DEFAULT NOW()
      )
    `)

    await db.query(`
      CREATE TABLE IF NOT EXISTS contact_lists (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        user_id UUID NOT NULL,
        name VARCHAR(255) NOT NULL,
        description TEXT,
        color VARCHAR(20) DEFAULT '#25D366',
        icon VARCHAR(50) DEFAULT 'users',
        contact_count INTEGER DEFAULT 0,
        created_at TIMESTAMPTZ DEFAULT NOW(),
        updated_at TIMESTAMPTZ DEFAULT NOW()
      )
    `)

    await db.query(`
      CREATE TABLE IF NOT EXISTS whatsapp_contacts (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        list_id UUID NOT NULL REFERENCES contact_lists(id) ON DELETE CASCADE,
        user_id UUID NOT NULL,
        name VARCHAR(255),
        phone VARCHAR(50) NOT NULL,
        email VARCHAR(255),
        custom_fields JSONB DEFAULT '{}',
        status VARCHAR(50) DEFAULT 'active',
        created_at TIMESTAMPTZ DEFAULT NOW()
      )
    `)

    await db.query(`
      CREATE TABLE IF NOT EXISTS whatsapp_broadcasts (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        user_id UUID NOT NULL,
        instance_id UUID NOT NULL,
        list_id UUID NOT NULL,
        list_name VARCHAR(255),
        instance_name VARCHAR(255),
        template_message TEXT NOT NULL,
        delay_seconds INTEGER DEFAULT 5,
        total_contacts INTEGER DEFAULT 0,
        sent_count INTEGER DEFAULT 0,
        failed_count INTEGER DEFAULT 0,
        status VARCHAR(50) DEFAULT 'ready',
        started_at TIMESTAMPTZ,
        completed_at TIMESTAMPTZ,
        created_at TIMESTAMPTZ DEFAULT NOW(),
        updated_at TIMESTAMPTZ DEFAULT NOW()
      )
    `)

    await db.query(`
      CREATE TABLE IF NOT EXISTS whatsapp_broadcast_logs (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        broadcast_id UUID NOT NULL REFERENCES whatsapp_broadcasts(id) ON DELETE CASCADE,
        contact_id UUID,
        phone VARCHAR(50) NOT NULL,
        contact_name VARCHAR(255),
        status VARCHAR(50) NOT NULL,
        error_message TEXT,
        sent_at TIMESTAMPTZ DEFAULT NOW()
      )
    `)

    // 2. CEO-specific: create internal WhatsApp instance
    if (roleResult.rows[0]?.role === "master") {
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

      const bcCheck = await db.query(
        "SELECT id FROM whatsapp_broadcasts WHERE user_id = $1 AND list_name = 'Voluntarios Marcha para Jesus' AND status = 'ready'",
        [user.id]
      )

      if (!bcCheck.rows[0]) {
        await db.query(
          `INSERT INTO whatsapp_broadcasts
            (user_id, instance_id, list_id, list_name, instance_name, template_message, delay_seconds, total_contacts, status)
           VALUES ($1, $2, $3, 'Voluntarios Marcha para Jesus', 'QR Flow WhatsApp (Interno)', $4, 5, 0, 'ready')`,
          [
            user.id,
            instanceId,
            listId,
            'Olá {nome}! Você está confirmado como voluntário na Marcha para Jesus! 🙏\n\nAguardamos você com alegria. Que Deus abençoe cada passo desta jornada!\n\n— Equipe Marcha para Jesus'
          ]
        )
      }

      return NextResponse.json({ success: true, instanceId, listId, message: "Configuração interna criada com sucesso" })
    }

    return NextResponse.json({ success: true, message: "Tabelas verificadas com sucesso" })
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}
