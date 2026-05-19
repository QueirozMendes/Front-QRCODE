import { getPool } from "@/lib/db"
import { sendWAMessage } from "@/lib/wa-engine"

// ============================================================================
// SCHEMA
// ============================================================================

let schemaReady = false

export async function ensureChatbotSchema() {
  if (schemaReady) return
  const db = getPool()

  await db.query(`
    CREATE TABLE IF NOT EXISTS chatbot_flows (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      user_id UUID NOT NULL,
      name TEXT NOT NULL,
      description TEXT,
      trigger_type TEXT NOT NULL DEFAULT 'any_message',
      trigger_keywords TEXT[] DEFAULT '{}',
      is_active BOOLEAN DEFAULT TRUE,
      nodes JSONB NOT NULL DEFAULT '[]',
      pipeline_id UUID,
      stage_id UUID,
      priority INT DEFAULT 0,
      created_at TIMESTAMP DEFAULT now(),
      updated_at TIMESTAMP DEFAULT now()
    )
  `)
  await db.query(`CREATE INDEX IF NOT EXISTS idx_chatbot_flows_user ON chatbot_flows(user_id)`)
  await db.query(`CREATE INDEX IF NOT EXISTS idx_chatbot_flows_active ON chatbot_flows(user_id, is_active)`)

  await db.query(`
    CREATE TABLE IF NOT EXISTS chatbot_sessions (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      user_id UUID NOT NULL,
      flow_id UUID,
      phone TEXT NOT NULL,
      contact_name TEXT,
      current_node_id TEXT,
      collected_data JSONB DEFAULT '{}',
      status TEXT NOT NULL DEFAULT 'active',
      lead_id UUID,
      started_at TIMESTAMP DEFAULT now(),
      last_message_at TIMESTAMP DEFAULT now(),
      completed_at TIMESTAMP
    )
  `)
  await db.query(`CREATE INDEX IF NOT EXISTS idx_chatbot_sessions_user ON chatbot_sessions(user_id)`)
  await db.query(`CREATE INDEX IF NOT EXISTS idx_chatbot_sessions_phone ON chatbot_sessions(user_id, phone)`)
  await db.query(`CREATE INDEX IF NOT EXISTS idx_chatbot_sessions_status ON chatbot_sessions(user_id, status)`)
  // Race-prevention: only ONE active session per (user, phone)
  await db.query(
    `CREATE UNIQUE INDEX IF NOT EXISTS uniq_chatbot_sessions_active
       ON chatbot_sessions(user_id, phone) WHERE status = 'active'`
  )

  await db.query(`
    CREATE TABLE IF NOT EXISTS chatbot_messages (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      session_id UUID NOT NULL REFERENCES chatbot_sessions(id) ON DELETE CASCADE,
      direction TEXT NOT NULL,
      content TEXT NOT NULL,
      created_at TIMESTAMP DEFAULT now()
    )
  `)
  await db.query(`CREATE INDEX IF NOT EXISTS idx_chatbot_messages_session ON chatbot_messages(session_id, created_at)`)
  // Lazy migration: optional image URL attached to a message (outbound from
  // dashboard or inbound capture). NULL for plain text.
  await db.query(`ALTER TABLE chatbot_messages ADD COLUMN IF NOT EXISTS image_url TEXT`)
  // Voice notes / audio attachments (data URL ou URL pública). NULL pra texto puro.
  await db.query(`ALTER TABLE chatbot_messages ADD COLUMN IF NOT EXISTS audio_url TEXT`)
  // Source marker so the UI can show "you sent from phone" vs "you sent from dashboard".
  // Values: 'bot' | 'dashboard' | 'phone' | NULL (legacy = bot).
  await db.query(`ALTER TABLE chatbot_messages ADD COLUMN IF NOT EXISTS source TEXT`)

  // Singleton row mapping the shared internal Baileys socket to its OWNER user.
  // Without this, every user with active flows would react to incoming messages,
  // creating cross-tenant data leaks.
  await db.query(`
    CREATE TABLE IF NOT EXISTS wa_internal_owner (
      id INT PRIMARY KEY DEFAULT 1,
      owner_user_id UUID NOT NULL,
      claimed_at TIMESTAMP DEFAULT now(),
      CHECK (id = 1)
    )
  `)

  // Idempotency: dedupe by WhatsApp message ID. Baileys often re-emits the same
  // message on reconnect or sync, which would otherwise duplicate replies/leads.
  await db.query(`
    CREATE TABLE IF NOT EXISTS chatbot_processed_messages (
      message_id TEXT PRIMARY KEY,
      processed_at TIMESTAMP DEFAULT now()
    )
  `)
  await db.query(
    `CREATE INDEX IF NOT EXISTS idx_chatbot_processed_messages_at ON chatbot_processed_messages(processed_at)`
  )

  schemaReady = true
}

// ============================================================================
// TYPES
// ============================================================================

export type NodeType = "message" | "question" | "choice" | "capture_lead" | "handoff" | "end"

export interface FlowNode {
  id: string
  type: NodeType
  text?: string
  save_as?: string
  options?: Array<{ label: string; next: string }>
  next?: string | null
}

export interface ChatbotFlow {
  id: string
  user_id: string
  name: string
  description: string | null
  trigger_type: "any_message" | "keyword" | "first_message"
  trigger_keywords: string[]
  is_active: boolean
  nodes: FlowNode[]
  pipeline_id: string | null
  stage_id: string | null
  priority: number
}

// ============================================================================
// OWNERSHIP (single-tenant routing for shared Baileys socket)
// ============================================================================

export async function getInternalWAOwnerId(): Promise<string | null> {
  await ensureChatbotSchema()
  const db = getPool()
  const r = await db.query(`SELECT owner_user_id FROM wa_internal_owner WHERE id = 1`)
  return r.rows[0]?.owner_user_id || null
}

export async function claimInternalWAOwnership(userId: string) {
  await ensureChatbotSchema()
  const db = getPool()
  await db.query(
    `INSERT INTO wa_internal_owner (id, owner_user_id, claimed_at)
     VALUES (1, $1, now())
     ON CONFLICT (id) DO UPDATE SET owner_user_id = EXCLUDED.owner_user_id, claimed_at = now()`,
    [userId]
  )
}

// Idempotency helper: returns true the FIRST time a message ID is seen.
async function claimMessageOnce(messageId: string): Promise<boolean> {
  if (!messageId) return true // no ID → process anyway (better than dropping)
  const db = getPool()
  const r = await db.query(
    `INSERT INTO chatbot_processed_messages (message_id) VALUES ($1)
     ON CONFLICT (message_id) DO NOTHING RETURNING message_id`,
    [messageId]
  )
  return r.rows.length > 0
}

// ============================================================================
// HELPERS
// ============================================================================

export function normalizePhone(raw: string): string {
  const s = String(raw || "").trim()
  if (!s) return ""
  // Preserve full WhatsApp JIDs intact (sendWAMessage needs them as-is to reply).
  // Strip any device suffix like ":42" before the @ part.
  if (s.includes("@")) {
    const [user, domain] = s.split("@")
    return `${user.replace(/:\d+$/, "")}@${domain}`
  }
  // Bare numeric phone — strip non-digits.
  return s.replace(/\D/g, "")
}

function findNode(flow: ChatbotFlow, nodeId: string | null | undefined): FlowNode | null {
  if (!nodeId) return null
  return flow.nodes.find((n) => n.id === nodeId) || null
}

function startNode(flow: ChatbotFlow): FlowNode | null {
  return flow.nodes[0] || null
}

// Resolve fall-through: when a `next` field is empty/null, fall through to
// whichever node comes immediately AFTER `fromNodeId` in flow.nodes order.
// Matches editor UX where "→ Próximo da lista" means literally the next-in-array.
// Special sentinel "__end__" means "explicit end of branch" (used by visual canvas
// when the user disconnects an edge): no fallback, branch terminates.
function resolveNext(flow: ChatbotFlow, fromNodeId: string, explicit: string | null | undefined): string | null {
  if (explicit === "__end__") return null
  if (explicit) return explicit
  const idx = flow.nodes.findIndex((n) => n.id === fromNodeId)
  if (idx < 0 || idx + 1 >= flow.nodes.length) return null
  return flow.nodes[idx + 1].id
}

function interpolate(text: string, data: Record<string, any>): string {
  return text.replace(/\{(\w+)\}/g, (_, key) => data[key] ?? "")
}

// ============================================================================
// FLOW MATCHING
// ============================================================================

async function findMatchingFlow(
  userId: string,
  incomingText: string,
  isFirstMessage: boolean
): Promise<ChatbotFlow | null> {
  const db = getPool()
  const result = await db.query(
    `SELECT * FROM chatbot_flows
     WHERE user_id = $1 AND is_active = TRUE
     ORDER BY priority DESC, created_at ASC`,
    [userId]
  )

  const lowerText = incomingText.toLowerCase().trim()
  const flows = result.rows as ChatbotFlow[]
  const tag = `[chatbot:${userId.slice(0,8)}]`
  console.log(`${tag} findMatchingFlow: ${flows.length} active flow(s), isFirst=${isFirstMessage}, text="${lowerText.slice(0,60)}"`)

  // Priority 1: keyword match
  for (const flow of flows) {
    if (flow.trigger_type === "keyword" && flow.trigger_keywords?.length) {
      const matched = flow.trigger_keywords.some((kw) =>
        lowerText.includes(String(kw).toLowerCase().trim())
      )
      console.log(`${tag}   try keyword flow="${flow.name}" kws=${JSON.stringify(flow.trigger_keywords)} → ${matched}`)
      if (matched) return flow
    }
  }

  // Priority 2: first message (only for first contact)
  if (isFirstMessage) {
    for (const flow of flows) {
      if (flow.trigger_type === "first_message") { console.log(`${tag}   match first_message flow="${flow.name}"`); return flow }
    }
  }

  // Priority 3: any message fallback
  for (const flow of flows) {
    if (flow.trigger_type === "any_message") { console.log(`${tag}   match any_message flow="${flow.name}"`); return flow }
  }

  console.log(`${tag}   no matching flow`)
  return null
}

// ============================================================================
// SESSION MANAGEMENT
// ============================================================================

async function getActiveSession(client: any, userId: string, phone: string) {
  const result = await client.query(
    `SELECT * FROM chatbot_sessions
     WHERE user_id = $1 AND phone = $2 AND status = 'active'
     ORDER BY last_message_at DESC LIMIT 1`,
    [userId, phone]
  )
  return result.rows[0] || null
}

// Includes handoff sessions — when a human took over, we still want to log
// inbound messages there instead of starting a brand-new flow.
async function getLiveSession(client: any, userId: string, phone: string) {
  const result = await client.query(
    `SELECT * FROM chatbot_sessions
     WHERE user_id = $1 AND phone = $2 AND status IN ('active', 'handoff')
     ORDER BY last_message_at DESC LIMIT 1`,
    [userId, phone]
  )
  return result.rows[0] || null
}

async function hasAnyPreviousSession(client: any, userId: string, phone: string): Promise<boolean> {
  const result = await client.query(
    `SELECT 1 FROM chatbot_sessions WHERE user_id = $1 AND phone = $2 LIMIT 1`,
    [userId, phone]
  )
  return result.rows.length > 0
}

async function createSession(
  client: any,
  userId: string,
  flowId: string,
  phone: string,
  contactName: string | null,
  startNodeId: string
) {
  const result = await client.query(
    `INSERT INTO chatbot_sessions
      (user_id, flow_id, phone, contact_name, current_node_id, collected_data, status)
     VALUES ($1, $2, $3, $4, $5, '{}', 'active')
     RETURNING *`,
    [userId, flowId, phone, contactName, startNodeId]
  )
  return result.rows[0]
}

async function updateSession(
  sessionId: string,
  patch: {
    current_node_id?: string | null
    collected_data?: Record<string, any>
    status?: string
    lead_id?: string
    completed_at?: Date
  }
) {
  const db = getPool()
  const sets: string[] = ["last_message_at = now()"]
  const vals: any[] = []
  let i = 1
  if (patch.current_node_id !== undefined) {
    sets.push(`current_node_id = $${i++}`); vals.push(patch.current_node_id)
  }
  if (patch.collected_data !== undefined) {
    sets.push(`collected_data = $${i++}`); vals.push(JSON.stringify(patch.collected_data))
  }
  if (patch.status !== undefined) {
    sets.push(`status = $${i++}`); vals.push(patch.status)
  }
  if (patch.lead_id !== undefined) {
    sets.push(`lead_id = $${i++}`); vals.push(patch.lead_id)
  }
  if (patch.completed_at !== undefined) {
    sets.push(`completed_at = $${i++}`); vals.push(patch.completed_at)
  }
  vals.push(sessionId)
  await db.query(`UPDATE chatbot_sessions SET ${sets.join(", ")} WHERE id = $${i}`, vals)
}

async function logMessage(
  sessionId: string,
  direction: "in" | "out",
  content: string,
  opts?: { imageUrl?: string | null; audioUrl?: string | null; source?: "bot" | "dashboard" | "phone" | null }
) {
  const db = getPool()
  await db.query(
    `INSERT INTO chatbot_messages (session_id, direction, content, image_url, audio_url, source)
       VALUES ($1, $2, $3, $4, $5, $6)`,
    [sessionId, direction, content, opts?.imageUrl || null, opts?.audioUrl || null, opts?.source || null]
  )
}

/**
 * Log de outbound do bot + cross-path dedupe.
 *
 * Crítico: o Baileys ecoa toda mensagem enviada pelo socket de volta como
 * `fromMe=true` no upsert. Sem reservar o messageId aqui, o mirrorOutboundFromPhone
 * grava uma cópia da resposta do bot como se tivesse vindo do celular —
 * duplicando a bolha E forçando a sessão pra 'handoff' (pausando o bot no
 * meio do fluxo).
 */
async function logBotOutbound(
  sessionId: string,
  content: string,
  sent: { success: boolean; messageId?: string | null }
) {
  if (!sent.success) return
  if (sent.messageId) {
    try {
      await getPool().query(
        `INSERT INTO chatbot_processed_messages (message_id) VALUES ($1)
           ON CONFLICT (message_id) DO NOTHING`,
        [sent.messageId]
      )
    } catch (err: any) {
      console.error(`[chatbot] dedupe claim falhou (continuando):`, err?.message || err)
    }
  }
  await logMessage(sessionId, "out", content, { source: "bot" })
}

/**
 * Espelha uma mensagem que o usuário enviou DO PRÓPRIO celular (fromMe na
 * upsert do Baileys) na conversa correspondente. Não cria novas sessões —
 * só atualiza as existentes. Marca a sessão como 'handoff' pra pausar o bot.
 * Idempotente por messageId via chatbot_processed_messages.
 */
export async function mirrorOutboundFromPhone(params: {
  userId: string
  phone: string
  text: string
  imageUrl?: string | null
  audioUrl?: string | null
  messageId?: string | null
  senderPn?: string | null
}): Promise<void> {
  const { userId, text, imageUrl, audioUrl, messageId, senderPn } = params
  const phone = normalizePhone(params.phone)
  if (!phone || (!text && !imageUrl && !audioUrl)) return
  await ensureChatbotSchema()
  const db = getPool()

  if (messageId) {
    const claimed = await db.query(
      `INSERT INTO chatbot_processed_messages (message_id) VALUES ($1)
         ON CONFLICT (message_id) DO NOTHING RETURNING message_id`,
      [messageId]
    )
    if (claimed.rowCount === 0) return // já processado
  }

  // Procura a sessão mais recente (qualquer status) pra esse contato.
  const sRes = await db.query(
    `SELECT id, status, collected_data FROM chatbot_sessions
       WHERE user_id = $1 AND phone = $2
       ORDER BY last_message_at DESC LIMIT 1`,
    [userId, phone]
  )
  const session = sRes.rows[0]
  if (!session) return // sem conversa pré-existente, não cria do zero

  // Memoriza o telefone real (E.164) na sessão pra capture_lead conseguir
  // gravar o telefone correto mesmo quando o JID é @lid (telefone oculto).
  if (senderPn && !(session.collected_data?.__pn)) {
    const newData = { ...(session.collected_data || {}), __pn: senderPn }
    await db.query(
      `UPDATE chatbot_sessions SET collected_data = $1 WHERE id = $2`,
      [JSON.stringify(newData), session.id]
    )
  }

  await logMessage(session.id, "out", text, { imageUrl, audioUrl, source: "phone" })

  // Se a sessão estava active (bot conversando) OU completed/cancelled (arquivada),
  // a continuidade do atendimento humano pelo celular deve trazer a conversa pra
  // 'handoff' — assim ela reaparece na inbox "Aguardando você" e o bot fica fora.
  if (session.status === "active" || session.status === "completed" || session.status === "cancelled") {
    await db.query(
      `UPDATE chatbot_sessions
         SET status = 'handoff', current_node_id = NULL, completed_at = NULL, last_message_at = now()
       WHERE id = $1`,
      [session.id]
    )
  } else {
    await db.query(
      `UPDATE chatbot_sessions SET last_message_at = now() WHERE id = $1`,
      [session.id]
    )
  }
}

// ============================================================================
// LEAD CAPTURE
// ============================================================================

async function captureLeadFromSession(
  userId: string,
  flow: ChatbotFlow,
  phone: string,
  data: Record<string, any>,
  contactName: string | null,
  existingLeadId: string | null
): Promise<string | null> {
  // If session already has a lead (idempotent re-execution), don't create another
  if (existingLeadId) return existingLeadId

  const db = getPool()
  try {
    const name = data.name || data.nome || contactName || null
    const email = data.email ? String(data.email).trim().toLowerCase() : null
    const company = data.company || data.empresa || null
    const message = data.message || data.mensagem || null

    // Telefone do lead: prioridade pro que o usuário digitou no fluxo
    // (data.phone / data.telefone), depois o PN real exposto pelo Baileys
    // (data.__pn), e por último o `phone` da sessão — mas só se NÃO for um
    // JID (@lid / @s.whatsapp.net), pra não gravar lixo tipo
    // "158467214045319@lid" no campo telefone.
    const typedPhone = data.phone || data.telefone || data.celular || null
    const realPn = data.__pn || null
    const sessionPhoneIsJid = String(phone).includes("@")
    const leadPhone = typedPhone || realPn || (sessionPhoneIsJid ? null : phone)

    // Make sure the CRM schema + a default pipeline exist for this user.
    // The chatbot can run before the user ever opens the CRM tab, so we
    // can't assume `/api/leads/init-crm` has been called.
    const { ensureDefaultPipelineForUser } = await import("./crm-schema")
    const defaults = await ensureDefaultPipelineForUser(userId)

    let pipelineId = flow.pipeline_id || defaults.pipelineId
    let stageId = flow.stage_id || defaults.firstStageId

    // If the flow points to a pipeline but no stage, resolve its first stage.
    if (pipelineId && !stageId) {
      const stg = await db.query(
        `SELECT id FROM lead_stages WHERE pipeline_id = $1 ORDER BY position ASC LIMIT 1`,
        [pipelineId]
      )
      stageId = stg.rows[0]?.id || null
    }

    const result = await db.query(
      `INSERT INTO leads (
        user_id, name, email, phone, company, message,
        source, status, tags, pipeline_id, stage_id,
        created_at, updated_at
      ) VALUES ($1, $2, $3, $4, $5, $6, 'whatsapp_bot', 'novo', '["whatsapp_bot"]', $7, $8, now(), now())
      RETURNING id`,
      [userId, name, email, leadPhone, company, message, pipelineId, stageId]
    )
    return result.rows[0]?.id || null
  } catch (err) {
    console.error("[chatbot] captureLeadFromSession error:", err)
    return null
  }
}

// ============================================================================
// EXECUTION
// ============================================================================

async function executeAndAdvance(
  userId: string,
  flow: ChatbotFlow,
  session: any,
  phone: string,
  startNodeId: string
) {
  let currentId: string | null = startNodeId
  let leadId: string | null = session.lead_id || null

  for (let hops = 0; hops < 20 && currentId; hops++) {
    const node = findNode(flow, currentId)
    if (!node) break

    const data = session.collected_data || {}

    if (node.type === "message") {
      const text = interpolate(node.text || "", data)
      if (text) {
        const sent = await sendWAMessage(userId, phone, text)
        await logBotOutbound(session.id, text, sent)
      }
      currentId = resolveNext(flow, node.id, node.next)
      continue
    }

    if (node.type === "question") {
      const text = interpolate(node.text || "", data)
      if (text) {
        const sent = await sendWAMessage(userId, phone, text)
        await logBotOutbound(session.id, text, sent)
      }
      await updateSession(session.id, { current_node_id: node.id })
      return
    }

    if (node.type === "choice") {
      const intro = interpolate(node.text || "", data)
      const optionsText = (node.options || [])
        .map((o, i) => `${i + 1}. ${o.label}`)
        .join("\n")
      const full = [intro, optionsText].filter(Boolean).join("\n\n")
      if (full) {
        const sent = await sendWAMessage(userId, phone, full)
        await logBotOutbound(session.id, full, sent)
      }
      await updateSession(session.id, { current_node_id: node.id })
      return
    }

    if (node.type === "capture_lead") {
      const newLeadId = await captureLeadFromSession(userId, flow, phone, data, session.contact_name, leadId)
      if (newLeadId && newLeadId !== leadId) {
        leadId = newLeadId
        await updateSession(session.id, { lead_id: newLeadId })
      }
      currentId = resolveNext(flow, node.id, node.next)
      continue
    }

    if (node.type === "handoff") {
      const text = interpolate(node.text || "Um atendente vai te responder em breve.", data)
      if (text) {
        const sent = await sendWAMessage(userId, phone, text)
        await logBotOutbound(session.id, text, sent)
      }
      await updateSession(session.id, {
        status: "handoff",
        current_node_id: null,
        completed_at: new Date(),
      })
      try {
        const { createNotification } = await import("@/lib/notifications")
        await createNotification({
          userId,
          title: "Atendimento humano solicitado",
          message: `O contato ${phone} pediu para falar com uma pessoa. Veja a conversa em WhatsApp → Conversas.`,
          type: "whatsapp",
          link: "/dashboard/whatsapp",
        })
      } catch {}
      return
    }

    if (node.type === "end") {
      const text = node.text ? interpolate(node.text, data) : ""
      if (text) {
        const sent = await sendWAMessage(userId, phone, text)
        await logBotOutbound(session.id, text, sent)
      }
      await updateSession(session.id, {
        status: "completed",
        current_node_id: null,
        completed_at: new Date(),
      })
      return
    }

    break
  }

  await updateSession(session.id, {
    status: "completed",
    current_node_id: null,
    completed_at: new Date(),
  })
}

// ============================================================================
// PUBLIC ENTRY POINT
// ============================================================================

/**
 * Process an incoming WhatsApp message. Called by lib/wa-engine.ts on every
 * inbound message from a user's Baileys socket.
 *
 * Multi-tenant: each user has their own isolated Baileys instance, so the
 * userId is captured in the listener closure and passed in directly. No
 * shared-ownership lookup is required.
 *
 * Idempotency: each WhatsApp message ID is recorded once. Re-emits from
 * Baileys (reconnect/sync) are skipped.
 *
 * Concurrency: per-(user, phone) advisory lock prevents duplicate active
 * sessions and double-execution under concurrent inbound bursts.
 */
export async function processIncomingMessage(opts: {
  userId: string
  phone: string
  text: string
  contactName?: string | null
  messageId?: string | null
  imageUrl?: string | null
  audioUrl?: string | null
  senderPn?: string | null
}) {
  const { userId, phone: rawPhone, text, contactName, messageId, imageUrl, audioUrl, senderPn } = opts
  const tag = `[chatbot:${(userId||"").slice(0,8)}]`
  if (!userId) { console.log(`${tag} drop: no userId`); return }
  const phone = normalizePhone(rawPhone)
  if (!phone || (!text && !imageUrl && !audioUrl)) { console.log(`${tag} drop: empty phone/content`); return }

  console.log(`${tag} processIncoming phone=${phone} text="${text.slice(0,60)}" img=${!!imageUrl} audio=${!!audioUrl}`)

  try {
    await ensureChatbotSchema()
  } catch (err) {
    console.error(`${tag} ensureSchema error:`, err)
    return
  }

  // Idempotency: skip if we've seen this message ID before.
  if (messageId) {
    const fresh = await claimMessageOnce(`${userId}:${messageId}`)
    if (!fresh) { console.log(`${tag} drop: duplicate msgId=${messageId}`); return }
  }

  try {
    await processForUser(userId, phone, text || "", contactName || null, { imageUrl, audioUrl, senderPn })
    console.log(`${tag} processIncoming done phone=${phone}`)
  } catch (err: any) {
    console.error(`${tag} processForUser threw:`, err?.message || err)
  }
}

async function processForUser(
  userId: string,
  phone: string,
  text: string,
  contactName: string | null,
  media?: { imageUrl?: string | null; audioUrl?: string | null; senderPn?: string | null }
) {
  const db = getPool()
  const client = await db.connect()
  try {
    await client.query("BEGIN")
    // Per-(user, phone) advisory lock — serializes concurrent processing for
    // the same contact, preventing duplicate sessions/replies/leads.
    await client.query("SELECT pg_advisory_xact_lock($1, hashtext($2))", [
      99,
      `${userId}:${phone}`,
    ])

    const existingSession = await getLiveSession(client, userId, phone)

    // Memoriza o telefone real (E.164) na sessão. Pro JID @lid (telefone
    // oculto) esse é o único caminho pro capture_lead gravar o telefone
    // certo no lead. Só sobrescreve se ainda não tiver.
    if (existingSession && media?.senderPn && !(existingSession.collected_data?.__pn)) {
      const newData = { ...(existingSession.collected_data || {}), __pn: media.senderPn }
      await client.query(
        `UPDATE chatbot_sessions SET collected_data = $1 WHERE id = $2`,
        [JSON.stringify(newData), existingSession.id]
      )
      existingSession.collected_data = newData
    }

    if (existingSession) {
      await client.query("COMMIT")
      // Log + process outside the tx so sendWAMessage I/O doesn't hold the lock.
      await logMessage(existingSession.id, "in", text, { imageUrl: media?.imageUrl, audioUrl: media?.audioUrl })
      await getPool().query(
        `UPDATE chatbot_sessions SET last_message_at = now() WHERE id = $1`,
        [existingSession.id]
      )

      // Human took over → don't run the bot. Notify the operator once per
      // inbound burst (only if the previous message was outbound).
      if (existingSession.status === "handoff") {
        try {
          const prev = await getPool().query(
            `SELECT direction FROM chatbot_messages
               WHERE session_id = $1 AND id NOT IN (
                 SELECT id FROM chatbot_messages WHERE session_id = $1 ORDER BY created_at DESC LIMIT 1
               )
               ORDER BY created_at DESC LIMIT 1`,
            [existingSession.id]
          )
          const lastWasOut = prev.rows[0]?.direction === "out"
          if (lastWasOut) {
            const { createNotification } = await import("@/lib/notifications")
            await createNotification({
              userId,
              title: "Nova mensagem no WhatsApp",
              message: `${existingSession.contact_name || phone}: ${text.slice(0, 80)}${text.length > 80 ? "…" : ""}`,
              type: "whatsapp",
              link: "/dashboard/whatsapp",
            })
          }
        } catch {}
        return
      }

      const flowRes = await db.query(`SELECT * FROM chatbot_flows WHERE id = $1`, [
        existingSession.flow_id,
      ])
      const flow = flowRes.rows[0] as ChatbotFlow | undefined
      if (!flow || !flow.is_active) {
        await updateSession(existingSession.id, {
          status: "cancelled",
          completed_at: new Date(),
        })
        return
      }

      const currentNode = findNode(flow, existingSession.current_node_id)
      if (!currentNode) {
        await updateSession(existingSession.id, {
          status: "completed",
          completed_at: new Date(),
        })
        return
      }

      const data = { ...(existingSession.collected_data || {}) }
      let nextId: string | null = null

      if (currentNode.type === "question") {
        if (currentNode.save_as) data[currentNode.save_as] = text.trim()
        nextId = resolveNext(flow, currentNode.id, currentNode.next)
      } else if (currentNode.type === "choice") {
        const optIndex = parseInt(text.trim(), 10) - 1
        const opts = currentNode.options || []
        if (Number.isFinite(optIndex) && optIndex >= 0 && optIndex < opts.length) {
          // Empty option.next falls through to next-in-array (matches editor UX)
          nextId = resolveNext(flow, currentNode.id, opts[optIndex].next)
        } else {
          const intro = currentNode.text || "Escolha uma opção:"
          const optionsText = opts.map((o, i) => `${i + 1}. ${o.label}`).join("\n")
          const msg = `Não entendi. Por favor, responda com o número da opção:\n\n${intro}\n\n${optionsText}`
          const sent = await sendWAMessage(userId, phone, msg)
          await logBotOutbound(existingSession.id, msg, sent)
          return
        }
      } else {
        nextId = resolveNext(flow, currentNode.id, currentNode.next)
      }

      await updateSession(existingSession.id, { collected_data: data })
      const refreshed = { ...existingSession, collected_data: data }

      if (nextId) {
        await executeAndAdvance(userId, flow, refreshed, phone, nextId)
      } else {
        await updateSession(existingSession.id, {
          status: "completed",
          current_node_id: null,
          completed_at: new Date(),
        })
      }
      return
    }

    // No active session — try to start one
    const isFirst = !(await hasAnyPreviousSession(client, userId, phone))
    await client.query("COMMIT")

    const flow = await findMatchingFlow(userId, text, isFirst)
    if (!flow) return

    const start = startNode(flow)
    if (!start) return

    // Re-acquire lock + create session atomically. Partial unique index on
    // (user_id, phone) WHERE status='active' is the ultimate guard against
    // duplicates if two messages race past the lock somehow.
    const client2 = await db.connect()
    let session: any
    try {
      await client2.query("BEGIN")
      await client2.query("SELECT pg_advisory_xact_lock($1, hashtext($2))", [
        99,
        `${userId}:${phone}`,
      ])
      // Re-check in case another worker created one between our lock releases
      const again = await getActiveSession(client2, userId, phone)
      if (again) {
        await client2.query("COMMIT")
        session = again
      } else {
        session = await createSession(client2, userId, flow.id, phone, contactName, start.id)
        // Grava o PN real (se disponível) no collected_data já na criação,
        // pra capture_lead achar mesmo se for o primeiro nó do fluxo.
        if (media?.senderPn) {
          const newData = { __pn: media.senderPn }
          await client2.query(
            `UPDATE chatbot_sessions SET collected_data = $1 WHERE id = $2`,
            [JSON.stringify(newData), session.id]
          )
          session.collected_data = newData
        }
        await client2.query("COMMIT")
      }
    } catch (err: any) {
      await client2.query("ROLLBACK").catch(() => {})
      // Unique violation = another worker beat us; re-fetch and continue
      if (err?.code === "23505") {
        const again = await getActiveSession(await db.connect(), userId, phone)
        if (!again) return
        session = again
      } else {
        throw err
      }
    } finally {
      client2.release()
    }

    await logMessage(session.id, "in", text, { imageUrl: media?.imageUrl, audioUrl: media?.audioUrl })

    // If we picked up an existing session, treat this as a regular response.
    if (session.current_node_id && session.current_node_id !== start.id) {
      // Defer to a follow-up call: simply update the most recent state and
      // process current node as input. To keep code paths simple, just process
      // by recursing the existing-session branch via direct call.
      // Inline minimal handling:
      const currentNode = findNode(flow, session.current_node_id)
      if (!currentNode) return
      // For brand-new sessions we just started, current_node_id === start.id so
      // this branch only triggers in rare races; defer execution to next msg.
      return
    }

    await executeAndAdvance(userId, flow, session, phone, start.id)
  } catch (err) {
    try { await client.query("ROLLBACK") } catch {}
    throw err
  } finally {
    client.release()
  }
}
