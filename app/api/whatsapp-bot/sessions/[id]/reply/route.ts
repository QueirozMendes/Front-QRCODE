import { type NextRequest, NextResponse } from "next/server"
import { getPool, getAuthUser } from "@/lib/db"
import { ensureChatbotSchema } from "@/lib/chatbot-engine"
import { sendWAMessage } from "@/lib/wa-engine"

export async function POST(request: NextRequest, props: { params: Promise<{ id: string }> }) {
  const params = await props.params;
  try {
    const user = await getAuthUser(request)
    if (!user) return NextResponse.json({ error: "Não autenticado" }, { status: 401 })

    // Early payload guard (antes do parse JSON) pra reduzir pressão de memória.
    const contentLength = Number(request.headers.get("content-length") || 0)
    if (contentLength > 8_000_000) {
      return NextResponse.json({ error: "Payload muito grande (máx ~6MB de imagem)" }, { status: 413 })
    }

    const body = await request.json().catch(() => ({}))
    const text = String(body?.text || "").trim()
    const imageUrl = body?.imageUrl ? String(body.imageUrl) : null
    const audioUrl = body?.audioUrl ? String(body.audioUrl) : null
    if (!text && !imageUrl && !audioUrl) return NextResponse.json({ error: "Mensagem vazia" }, { status: 400 })

    // SSRF guard: só aceita data: URLs (UI sempre manda dataURL). URLs externas
    // poderiam fazer o servidor buscar IPs internos via Baileys.
    if (imageUrl) {
      if (!imageUrl.startsWith("data:image/")) {
        return NextResponse.json({ error: "Formato de imagem inválido" }, { status: 400 })
      }
      if (imageUrl.length > 7_500_000) {
        return NextResponse.json({ error: "Imagem muito grande (máx ~5MB)" }, { status: 413 })
      }
    }
    if (audioUrl) {
      // PTT confiável só com Opus (OGG/WebM). Bloqueia upload de mp3/wav que
      // o WhatsApp não toca consistentemente quando enviado como voice note.
      const lower = audioUrl.slice(0, 64).toLowerCase()
      const isOpus = lower.startsWith("data:audio/ogg") || lower.startsWith("data:audio/webm")
      if (!isOpus) {
        return NextResponse.json({
          error: "Formato de áudio não suportado. Use o botão de gravar (Opus).",
        }, { status: 400 })
      }
      if (audioUrl.length > 7_500_000) {
        return NextResponse.json({ error: "Áudio muito grande (máx ~5MB)" }, { status: 413 })
      }
    }

    await ensureChatbotSchema()
    const db = getPool()

    // Verify ownership of the session
    const sRes = await db.query(
      `SELECT id, phone, status FROM chatbot_sessions WHERE id = $1 AND user_id = $2`,
      [params.id, user.id]
    )
    const session = sRes.rows[0]
    if (!session) return NextResponse.json({ error: "Conversa não encontrada" }, { status: 404 })

    // Flip session to 'handoff' BEFORE sending so any inbound message that arrives
    // during the send latency window finds the session in handoff state and does
    // not get auto-processed by the bot engine.
    await db.query(
      `UPDATE chatbot_sessions
         SET status = 'handoff', current_node_id = NULL, last_message_at = now()
       WHERE id = $1`,
      [params.id]
    )

    // Send via WhatsApp (sendWAMessage já trata text + imageUrl + audioUrl)
    const sent = await sendWAMessage(user.id, session.phone, text, imageUrl, audioUrl)
    if (!sent.success) {
      return NextResponse.json({ error: sent.error || "Falha ao enviar pelo WhatsApp" }, { status: 502 })
    }

    // Cross-path dedupe: marca o messageId como já processado ANTES de inserir,
    // pra que o fromMe upsert do Baileys (que vai disparar pro mesmo id) seja
    // skipado pelo mirrorOutboundFromPhone e não duplique a mensagem.
    if (sent.messageId) {
      await db.query(
        `INSERT INTO chatbot_processed_messages (message_id) VALUES ($1)
           ON CONFLICT (message_id) DO NOTHING`,
        [sent.messageId]
      )
    }

    // Log the outbound message (content = text, ou "[imagem]"/"[áudio]" placeholder).
    const content = text || (audioUrl ? "[áudio]" : "[imagem]")
    await db.query(
      `INSERT INTO chatbot_messages (session_id, direction, content, image_url, audio_url, source)
         VALUES ($1, 'out', $2, $3, $4, 'dashboard')`,
      [params.id, content, imageUrl, audioUrl]
    )

    return NextResponse.json({ ok: true })
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}
