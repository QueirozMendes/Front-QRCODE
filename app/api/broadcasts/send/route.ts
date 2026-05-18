import { type NextRequest, NextResponse } from "next/server"
import { getPool, getAuthUser } from "@/lib/db"
import { createNotification } from "@/lib/notifications"

async function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

async function sendViaInternal(userId: string, phone: string, text: string, imageUrl?: string | null): Promise<{ success: boolean; error?: string }> {
  try {
    const { sendWAMessage, getWAState } = await import("@/lib/wa-engine")
    const state = getWAState(userId)
    if (state !== "connected") {
      return { success: false, error: "WhatsApp interno não está conectado. Escaneie o QR Code primeiro." }
    }
    return await sendWAMessage(userId, phone, text, imageUrl)
  } catch (err: any) {
    return { success: false, error: err.message }
  }
}

async function sendViaEvolution(instance: any, phone: string, text: string, imageUrl?: string | null): Promise<{ success: boolean; error?: string }> {
  try {
    if (imageUrl) {
      // Envia imagem com legenda via Evolution API
      const res = await fetch(
        `${instance.api_url}/message/sendMedia/${instance.instance_name}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json", apikey: instance.api_key },
          body: JSON.stringify({ number: phone, mediatype: "image", media: imageUrl, caption: text }),
          signal: AbortSignal.timeout(15000),
        }
      )
      if (!res.ok) {
        const errData = await res.json().catch(() => ({}))
        throw new Error(errData?.message || `HTTP ${res.status}`)
      }
      return { success: true }
    }

    const res = await fetch(
      `${instance.api_url}/message/sendText/${instance.instance_name}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json", apikey: instance.api_key },
        body: JSON.stringify({ number: phone, text }),
        signal: AbortSignal.timeout(10000),
      }
    )
    if (!res.ok) {
      const errData = await res.json().catch(() => ({}))
      throw new Error(errData?.message || `HTTP ${res.status}`)
    }
    return { success: true }
  } catch (err: any) {
    return { success: false, error: err.message || "Erro ao enviar" }
  }
}

async function sendBroadcastJob(broadcastId: string, userId: string) {
  const db = getPool()

  try {
    const broadcastRes = await db.query(
      "SELECT * FROM whatsapp_broadcasts WHERE id = $1 AND user_id = $2",
      [broadcastId, userId]
    )
    const broadcast = broadcastRes.rows[0]
    if (!broadcast) return

    const instanceRes = await db.query(
      "SELECT * FROM whatsapp_instances WHERE id = $1 AND user_id = $2",
      [broadcast.instance_id, userId]
    )
    const instance = instanceRes.rows[0]
    if (!instance) {
      await db.query(
        "UPDATE whatsapp_broadcasts SET status = 'error', finished_at = now() WHERE id = $1",
        [broadcastId]
      )
      return
    }

    const isInternal = instance.api_url === "__internal__"

    if (isInternal) {
      const { getWAState } = await import("@/lib/wa-engine")
      if (getWAState(userId) !== "connected") {
        await db.query(
          "UPDATE whatsapp_broadcasts SET status = 'error', finished_at = now() WHERE id = $1",
          [broadcastId]
        )
        return
      }
    }

    const contactsRes = await db.query(
      "SELECT * FROM contacts WHERE list_id = $1 AND user_id = $2 ORDER BY created_at ASC",
      [broadcast.list_id, userId]
    )
    const contacts = contactsRes.rows

    await db.query(
      "UPDATE whatsapp_broadcasts SET status = 'sending', started_at = now(), total_contacts = $1 WHERE id = $2",
      [contacts.length, broadcastId]
    )

    let sent = 0
    let errors = 0
    const baseDelayMs = (broadcast.delay_seconds || 10) * 1000
    // Random jitter ±3s to avoid pattern detection by WhatsApp
    const jitter = () => Math.floor(Math.random() * 6000) - 3000

    for (let i = 0; i < contacts.length; i++) {
      const contact = contacts[i]
      const phone = contact.phone.startsWith("55") ? contact.phone : `55${contact.phone}`
      const text = broadcast.template_message
        .replace(/\{nome\}/g, contact.name || "")
        .replace(/\{telefone\}/g, contact.phone || "")
        .replace(/\{email\}/g, contact.email || "")

      let result: { success: boolean; error?: string }

      if (isInternal) {
        result = await sendViaInternal(userId, phone, text, broadcast.image_url)
      } else {
        result = await sendViaEvolution(instance, phone, text, broadcast.image_url)
      }

      if (result.success) {
        sent++
      } else {
        errors++
      }

      await db.query(
        `INSERT INTO whatsapp_broadcast_logs
          (broadcast_id, contact_id, phone, name, status, error_message, sent_at)
         VALUES ($1, $2, $3, $4, $5, $6, now())`,
        [broadcastId, contact.id, contact.phone, contact.name, result.success ? "sent" : "error", result.error || null]
      )

      await db.query(
        "UPDATE whatsapp_broadcasts SET sent_count = $1, error_count = $2 WHERE id = $3",
        [sent, errors, broadcastId]
      )

      if (i < contacts.length - 1) {
        // Add random jitter to avoid fixed-pattern detection (min 5s always)
        const actualDelay = Math.max(5000, baseDelayMs + jitter())
        await sleep(actualDelay)
      }
    }

    await db.query(
      "UPDATE whatsapp_broadcasts SET status = 'finished', finished_at = now(), sent_count = $1, error_count = $2 WHERE id = $3",
      [sent, errors, broadcastId]
    )
    createNotification({
      userId,
      title: "Disparo concluído ✅",
      message: `Disparo finalizado: ${sent} mensagens enviadas, ${errors} erro${errors !== 1 ? "s" : ""}.`,
      type: "broadcast",
      link: "/dashboard/disparos",
    }).catch(() => {})
  } catch (err: any) {
    console.error("[Broadcast] Erro:", err)
    await db.query(
      "UPDATE whatsapp_broadcasts SET status = 'error', finished_at = now() WHERE id = $1",
      [broadcastId]
    )
    createNotification({
      userId,
      title: "Erro no disparo ❌",
      message: `Ocorreu um erro durante o disparo. Verifique a conexão do WhatsApp.`,
      type: "error",
      link: "/dashboard/disparos",
    }).catch(() => {})
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = await getAuthUser(request)
    if (!user) return NextResponse.json({ error: "Não autenticado" }, { status: 401 })

    const { broadcast_id } = await request.json()
    if (!broadcast_id) return NextResponse.json({ error: "broadcast_id obrigatório" }, { status: 400 })

    const db = getPool()
    const bc = await db.query(
      "SELECT * FROM whatsapp_broadcasts WHERE id = $1 AND user_id = $2",
      [broadcast_id, user.id]
    )
    if (!bc.rows[0]) return NextResponse.json({ error: "Disparo não encontrado" }, { status: 404 })
    if (bc.rows[0].status === "sending") {
      return NextResponse.json({ error: "Disparo já está em andamento" }, { status: 400 })
    }

    sendBroadcastJob(broadcast_id, user.id)

    createNotification({
      userId: user.id,
      title: "Disparo iniciado 🚀",
      message: `O disparo foi iniciado e as mensagens estão sendo enviadas.`,
      type: "broadcast",
      link: "/dashboard/disparos",
    }).catch(() => {})

    return NextResponse.json({ success: true, message: "Disparo iniciado" })
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}
