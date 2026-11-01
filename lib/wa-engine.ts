// Force ws to skip native bufferutil (not available in this environment)
process.env.WS_NO_BUFFER_UTIL = "1"

import path from "path"
import fs from "fs"
import { getPool } from "@/lib/db"

// ============================================================================
// PER-USER MULTI-INSTANCE BAILEYS
// ----------------------------------------------------------------------------
// Each user has their own isolated Baileys socket, auth dir, QR and state.
// Instances live in a global Map keyed by userId so they survive Next.js
// hot-reloads and HTTP request boundaries.
//
// Lifecycle correctness:
//   - Every event handler captures its own `sock` in the closure and only
//     mutates the instance if `inst.socket === sock`. This prevents an old
//     socket's `close`/`open` event from clobbering a freshly-created one
//     (e.g. after a reset).
//   - reset/disconnect proactively tears down the previous socket
//     (end + removeAllListeners) and cancels any pending reconnect timer
//     before clearing in-memory state, so no orphan listener keeps running.
//   - Reconnect timers store their handle on the instance so disconnect/
//     reset can cancel them.
// ============================================================================

type WAState = "connecting" | "connected" | "disconnected"

interface WAInstance {
  socket: any | null
  qr: string | null
  state: WAState
  initializing: boolean
  reconnectTimer: NodeJS.Timeout | null
  /** Consecutive failed connection attempts (reset on successful open). */
  failCount: number
}

declare global {
  // eslint-disable-next-line no-var
  var __waInstances: Map<string, WAInstance> | undefined
}

function getInstances(): Map<string, WAInstance> {
  if (!global.__waInstances) global.__waInstances = new Map()
  return global.__waInstances
}

function getOrCreateInstance(userId: string): WAInstance {
  const map = getInstances()
  let inst = map.get(userId)
  if (!inst) {
    inst = { socket: null, qr: null, state: "disconnected", initializing: false, reconnectTimer: null, failCount: 0 }
    map.set(userId, inst)
  }
  return inst
}

export function getWAState(userId: string): WAState {
  return getInstances().get(userId)?.state || "disconnected"
}

export function getWAQR(userId: string): string | null {
  return getInstances().get(userId)?.qr || null
}

export function getWASocket(userId: string): any | null {
  return getInstances().get(userId)?.socket || null
}

function sessionDirFor(userId: string): string {
  // Sanitize userId for filesystem (UUID is already safe, but defensive).
  const safe = userId.replace(/[^a-zA-Z0-9_-]/g, "_")
  return path.join(process.cwd(), "wa-sessions", `u_${safe}`)
}

// ---------------------------------------------------------------------------
// DB-BACKED SESSION PERSISTENCE
// ---------------------------------------------------------------------------
// The filesystem (wa-sessions/) is EPHEMERAL in production deployments — it is
// wiped on every republish and not shared between instances. We mirror the
// Baileys auth files into Postgres so sessions survive restarts/redeploys:
//   - after every creds.update → syncSessionToDb (debounced)
//   - on boot / before init   → restoreSessionFromDb when the dir is empty
// ---------------------------------------------------------------------------

// Session "generation" per user: bumped whenever a session is wiped or the
// user disconnects. In-flight/debounced syncs capture the generation at
// schedule time and abort if it changed — so a stale sync can never resurrect
// a session that was just invalidated.
const sessionGen = new Map<string, number>()
function bumpSessionGen(userId: string): number {
  const next = (sessionGen.get(userId) || 0) + 1
  sessionGen.set(userId, next)
  return next
}
function currentSessionGen(userId: string): number {
  return sessionGen.get(userId) || 0
}

// ---- At-rest encryption for WhatsApp credentials ---------------------------
// wa_sessions holds WhatsApp auth material — encrypt with AES-256-GCM using a
// key derived from SESSION_SECRET so a DB leak alone can't hijack accounts.
import cryptoMod from "crypto"
function sessionKey(): Buffer | null {
  const secret = process.env.SESSION_SECRET
  if (!secret) return null
  return cryptoMod.createHash("sha256").update(`wa-sessions:${secret}`).digest()
}
function encryptContent(plain: string): string {
  const key = sessionKey()
  if (!key) return plain // no secret configured — store as-is (dev fallback)
  const iv = cryptoMod.randomBytes(12)
  const cipher = cryptoMod.createCipheriv("aes-256-gcm", key, iv)
  const enc = Buffer.concat([cipher.update(plain, "utf8"), cipher.final()])
  const tag = cipher.getAuthTag()
  return `enc:v1:${iv.toString("base64")}:${tag.toString("base64")}:${enc.toString("base64")}`
}
function decryptContent(stored: string): string {
  if (!stored.startsWith("enc:v1:")) return stored
  const key = sessionKey()
  if (!key) throw new Error("SESSION_SECRET missing — cannot decrypt wa session")
  const [, , ivB64, tagB64, dataB64] = stored.split(":")
  const decipher = cryptoMod.createDecipheriv("aes-256-gcm", key, Buffer.from(ivB64, "base64"))
  decipher.setAuthTag(Buffer.from(tagB64, "base64"))
  return Buffer.concat([decipher.update(Buffer.from(dataB64, "base64")), decipher.final()]).toString("utf8")
}

let waSessionsTableReady = false
async function ensureWaSessionsTable() {
  if (waSessionsTableReady) return
  const db = getPool()
  await db.query(`
    CREATE TABLE IF NOT EXISTS wa_sessions (
      user_id TEXT NOT NULL,
      file_name TEXT NOT NULL,
      content TEXT NOT NULL,
      updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
      PRIMARY KEY (user_id, file_name)
    )
  `)
  waSessionsTableReady = true
}

const syncTimers = new Map<string, NodeJS.Timeout>()

function cancelPendingSync(userId: string) {
  const existing = syncTimers.get(userId)
  if (existing) {
    clearTimeout(existing)
    syncTimers.delete(userId)
  }
}

/** Debounced: mirrors all session files for a user into Postgres. */
function scheduleSessionSync(userId: string) {
  cancelPendingSync(userId)
  const gen = currentSessionGen(userId)
  syncTimers.set(
    userId,
    setTimeout(() => {
      syncTimers.delete(userId)
      syncSessionToDb(userId, gen).catch((e) =>
        console.error(`[WA:${userId.slice(0, 8)}] session sync error:`, e?.message || e)
      )
    }, 2000)
  )
}

async function syncSessionToDb(userId: string, gen: number) {
  // Abort if the session was invalidated after this sync was scheduled.
  if (gen !== currentSessionGen(userId)) return
  const dir = sessionDirFor(userId)
  if (!fs.existsSync(dir)) return
  const files = fs.readdirSync(dir).filter((f) => !f.startsWith("."))
  if (!files.includes("creds.json")) return
  await ensureWaSessionsTable()
  const db = getPool()
  for (const f of files) {
    // Re-check generation before every write — a wipe can happen mid-sync.
    if (gen !== currentSessionGen(userId)) return
    try {
      const content = fs.readFileSync(path.join(dir, f), "utf8")
      await db.query(
        `INSERT INTO wa_sessions (user_id, file_name, content, updated_at)
         VALUES ($1, $2, $3, now())
         ON CONFLICT (user_id, file_name) DO UPDATE SET content = EXCLUDED.content, updated_at = now()`,
        [userId, f, encryptContent(content)]
      )
    } catch (e: any) {
      console.error(`[WA:${userId.slice(0, 8)}] sync file ${f} failed:`, e?.message || e)
    }
  }
  // Remove DB rows for files that no longer exist locally (stale keys).
  if (gen === currentSessionGen(userId)) {
    try {
      await db.query(
        `DELETE FROM wa_sessions WHERE user_id = $1 AND NOT (file_name = ANY($2::text[]))`,
        [userId, files]
      )
    } catch {}
  }
}

/** Restores session files from Postgres if the local dir has no creds. Returns true if restored. */
async function restoreSessionFromDb(userId: string): Promise<boolean> {
  const dir = sessionDirFor(userId)
  const hasLocalCreds = fs.existsSync(path.join(dir, "creds.json"))
  if (hasLocalCreds) return false
  try {
    await ensureWaSessionsTable()
    const db = getPool()
    const res = await db.query(`SELECT file_name, content FROM wa_sessions WHERE user_id = $1`, [userId])
    if (res.rows.length === 0 || !res.rows.some((r: any) => r.file_name === "creds.json")) return false
    fs.mkdirSync(dir, { recursive: true })
    for (const row of res.rows) {
      fs.writeFileSync(path.join(dir, row.file_name), decryptContent(row.content), "utf8")
    }
    console.log(`[WA:${userId.slice(0, 8)}] session restored from database (${res.rows.length} files)`)
    return true
  } catch (e: any) {
    console.error(`[WA:${userId.slice(0, 8)}] restoreSessionFromDb error:`, e?.message || e)
    return false
  }
}

async function deleteSessionFromDb(userId: string) {
  try {
    await ensureWaSessionsTable()
    await getPool().query(`DELETE FROM wa_sessions WHERE user_id = $1`, [userId])
  } catch (e: any) {
    console.error(`[WA:${userId.slice(0, 8)}] deleteSessionFromDb error:`, e?.message || e)
  }
}

/** Wipes local session files (and optionally DB copy) so the next init generates a fresh QR. */
function wipeLocalSession(userId: string) {
  const dir = sessionDirFor(userId)
  try {
    if (fs.existsSync(dir)) {
      fs.readdirSync(dir).forEach((f) => fs.rmSync(path.join(dir, f), { force: true }))
    }
  } catch {}
}

// ---------------------------------------------------------------------------
// WA VERSION — fetch the current one (stale pinned versions cause endless
// "Connection Failure" loops because WhatsApp rejects old clients).
// ---------------------------------------------------------------------------
let cachedWAVersion: [number, number, number] | null = null
async function getWAVersion(baileys: any): Promise<[number, number, number]> {
  if (cachedWAVersion) return cachedWAVersion
  try {
    const { version } = await baileys.fetchLatestBaileysVersion()
    if (Array.isArray(version) && version.length === 3) {
      cachedWAVersion = version as [number, number, number]
      console.log("[WA] Using WhatsApp Web version:", cachedWAVersion.join("."))
      return cachedWAVersion
    }
  } catch (e: any) {
    console.warn("[WA] fetchLatestBaileysVersion failed, using fallback:", e?.message || e)
  }
  return [2, 3000, 1035194821]
}

// Minimal pino-compatible silent logger that satisfies Baileys
function makeSilentLogger(): any {
  const noop = () => {}
  const base: any = { level: "silent", trace: noop, debug: noop, info: noop, warn: noop, error: noop, fatal: noop }
  base.child = () => ({ ...base, child: base.child })
  return base
}

/**
 * Cancel any pending reconnect timer and tear down a Baileys socket cleanly
 * without logging out (so creds stay on disk). Used by reset and as a guard
 * before creating a new socket.
 */
function teardownSocket(inst: WAInstance) {
  if (inst.reconnectTimer) {
    clearTimeout(inst.reconnectTimer)
    inst.reconnectTimer = null
  }
  const old = inst.socket
  if (old) {
    try { old.ev?.removeAllListeners?.("connection.update") } catch {}
    try { old.ev?.removeAllListeners?.("creds.update") } catch {}
    try { old.ev?.removeAllListeners?.("messages.upsert") } catch {}
    try { old.end?.(undefined) } catch {}
    try { old.ws?.close?.() } catch {}
  }
  inst.socket = null
}

export async function initWAEngine(userId: string) {
  if (!userId) {
    console.warn("[WA] initWAEngine called without userId")
    return
  }
  const inst = getOrCreateInstance(userId)
  if (inst.initializing || inst.state === "connected") {
    console.log(`[WA:${userId.slice(0, 8)}] init skipped — state:`, inst.state, "initializing:", inst.initializing)
    return
  }
  // Defensive: if a stale socket reference exists, tear it down before
  // creating a new one. Prevents listener pile-up on rapid re-inits.
  teardownSocket(inst)

  inst.initializing = true
  inst.state = "connecting"
  inst.qr = null
  console.log(`[WA:${userId.slice(0, 8)}] Starting Baileys engine...`)

  try {
    const baileys = await import("@whiskeysockets/baileys" as any)
    const makeWASocket = baileys.default
    const { useMultiFileAuthState, DisconnectReason, makeCacheableSignalKeyStore } = baileys

    const sessionDir = sessionDirFor(userId)
    if (!fs.existsSync(sessionDir)) {
      fs.mkdirSync(sessionDir, { recursive: true })
    }

    // If the local dir has no creds (fresh boot / after redeploy), try to
    // restore the session from the database before starting.
    await restoreSessionFromDb(userId)

    const { state, saveCreds } = await useMultiFileAuthState(sessionDir)

    const version = await getWAVersion(baileys)

    const sock = makeWASocket({
      version,
      auth: {
        creds: state.creds,
        keys: makeCacheableSignalKeyStore(state.keys, undefined),
      },
      printQRInTerminal: false,
      logger: makeSilentLogger(),
      browser: ["QR Flow", "Chrome", "3.0.0"],
      connectTimeoutMs: 20000,
      defaultQueryTimeoutMs: 20000,
      keepAliveIntervalMs: 10000,
    })

    inst.socket = sock

    // ---- connection.update --------------------------------------------------
    // The `sock` is captured in the closure. We only mutate the instance if
    // `inst.socket === sock` — otherwise this is a stale handler from a socket
    // that was already replaced/torn down, and we drop the event.
    sock.ev.on("connection.update", async (update: any) => {
      const { connection, lastDisconnect, qr } = update
      const i = getOrCreateInstance(userId)
      if (i.socket !== sock) {
        // Stale event from a replaced socket — ignore so we don't clobber
        // the new instance's state.
        return
      }
      console.log(`[WA:${userId.slice(0, 8)}] update:`, { connection, hasQR: !!qr, err: lastDisconnect?.error?.message })

      if (qr) {
        i.qr = qr
        i.state = "connecting"
      }

      if (connection === "close") {
        const statusCode = (lastDisconnect?.error as any)?.output?.statusCode
        i.state = "disconnected"
        i.socket = null
        i.initializing = false
        i.failCount += 1

        const loggedOut = statusCode === DisconnectReason.loggedOut
        const badSession = statusCode === DisconnectReason.badSession || statusCode === 403
        const tooManyFailures = i.failCount >= 6

        if (loggedOut || badSession || tooManyFailures) {
          // Session is dead (logged out on the phone, corrupted creds, or the
          // server keeps rejecting us). Wipe it so the next "Conectar" click
          // generates a FRESH QR instead of looping forever.
          console.log(
            `[WA:${userId.slice(0, 8)}] Session invalid (code=${statusCode}, fails=${i.failCount}) — wiping creds, fresh QR needed`
          )
          if (i.reconnectTimer) { clearTimeout(i.reconnectTimer); i.reconnectTimer = null }
          i.failCount = 0
          i.qr = null
          // Invalidate BEFORE deleting: bumping the generation aborts any
          // in-flight/debounced sync so it can't resurrect the dead session.
          bumpSessionGen(userId)
          cancelPendingSync(userId)
          wipeLocalSession(userId)
          await deleteSessionFromDb(userId)
          return
        }

        // Exponential backoff: 3s, 6s, 12s, 24s, 48s — never a tight loop.
        const delay = Math.min(3000 * Math.pow(2, i.failCount - 1), 60000)
        console.log(`[WA:${userId.slice(0, 8)}] Will reconnect in ${Math.round(delay / 1000)}s (attempt ${i.failCount})...`)
        if (i.reconnectTimer) clearTimeout(i.reconnectTimer)
        i.reconnectTimer = setTimeout(() => {
          const cur = getOrCreateInstance(userId)
          cur.reconnectTimer = null
          initWAEngine(userId).catch((e) => console.error("[WA] reconnect error:", e))
        }, delay)
      }

      if (connection === "open") {
        i.state = "connected"
        i.qr = null
        i.initializing = false
        i.failCount = 0
        console.log(`[WA:${userId.slice(0, 8)}] WhatsApp conectado com sucesso!`)
        // Persist the fresh session to the database right away.
        scheduleSessionSync(userId)
      }
    })

    sock.ev.on("creds.update", async () => {
      await saveCreds()
      // Mirror to the database (debounced) so the session survives redeploys.
      scheduleSessionSync(userId)
    })

    // ---- messages.upsert ----------------------------------------------------
    // Inbound messages → chatbot engine, scoped to THIS user. Guard against
    // stale-socket events the same way as connection.update.
    sock.ev.on("messages.upsert", async (m: any) => {
      const tag = `[WA:${userId.slice(0, 8)}]`
      try {
        const i = getOrCreateInstance(userId)
        if (i.socket !== sock) { console.log(`${tag} upsert ignored (stale socket)`); return }
        const messages = m?.messages || []
        console.log(`${tag} messages.upsert type=${m?.type} count=${messages.length}`)
        for (const msg of messages) {
          const jid: string = msg.key?.remoteJid || ""
          const fromMe = !!msg.key?.fromMe
          if (!msg?.message) { console.log(`${tag} skip: empty payload jid=${jid}`); continue }
          // Accept both @s.whatsapp.net (legacy) and @lid (modern LinkedID privacy JIDs)
          // for 1:1 chats. Skip groups (@g.us), broadcasts, newsletter, etc.
          const is1to1 = jid.endsWith("@s.whatsapp.net") || jid.endsWith("@lid")
          if (!jid || !is1to1) { console.log(`${tag} skip: non-1to1 jid=${jid}`); continue }
          // Identifier passed to the chatbot engine = the JID itself (so we can
          // reply to it later). For @lid, sending back requires the @lid JID,
          // NOT a stripped phone number, since the real PN may be hidden.
          const phone = jid
          // Para JIDs @lid, o número de telefone real (E.164) é exposto pelo
          // Baileys 7.x em `msg.key.remoteJidAlt` (chats 1:1) — o campo
          // contém o JID @s.whatsapp.net "alternativo" quando o remoteJid é
          // @lid (e vice-versa). Sem isso, o lead ficava com o @lid bruto
          // ("158467214045319@lid") gravado no campo telefone.
          // Ref: node_modules/@whiskeysockets/baileys/lib/Utils/decode-wa-message.js
          let senderPn: string | null = null
          const altRaw: string | undefined = msg.key?.remoteJidAlt
          if (altRaw && typeof altRaw === "string" && altRaw.endsWith("@s.whatsapp.net")) {
            const user = altRaw.split("@")[0] || ""
            const digits = user.replace(/:\d+$/, "").replace(/\D/g, "")
            if (digits) senderPn = digits
          }
          // Se o remoteJid principal já é @s.whatsapp.net (chat legado, sem
          // privacy LID), o próprio JID carrega o número real.
          if (!senderPn && jid.endsWith("@s.whatsapp.net")) {
            const user = jid.split("@")[0] || ""
            const digits = user.replace(/:\d+$/, "").replace(/\D/g, "")
            if (digits) senderPn = digits
          }
          const text: string =
            msg.message?.conversation ||
            msg.message?.extendedTextMessage?.text ||
            msg.message?.imageMessage?.caption ||
            msg.message?.videoMessage?.caption ||
            ""
          // Detect message type for non-text payloads we still want to mirror.
          const hasImage = !!msg.message?.imageMessage
          const hasVideo = !!msg.message?.videoMessage
          const hasAudio = !!msg.message?.audioMessage
          const hasSticker = !!msg.message?.stickerMessage
          const hasDoc = !!msg.message?.documentMessage
          const fallbackContent = hasImage ? "[imagem]"
            : hasVideo ? "[vídeo]"
            : hasAudio ? "[áudio]"
            : hasSticker ? "[figurinha]"
            : hasDoc ? "[documento]"
            : ""
          const displayText = text && text.trim() ? text : fallbackContent
          const messageId: string | null = msg.key?.id || null
          const contactName: string | null = msg.pushName || null

          // Download de mídia (imagem / áudio) pra dataURL — assim a UI consegue
          // exibir/tocar direto do banco sem expor URLs do CDN do WhatsApp.
          // Áudio cobre voice notes (PTT) e arquivos de áudio. Limite 5MB por
          // segurança: arquivos maiores ficam só com o placeholder textual.
          let imageDataUrl: string | null = null
          let audioDataUrl: string | null = null
          if (hasImage || hasAudio) {
            try {
              const baileys: any = await import("@whiskeysockets/baileys" as any)
              const dl = baileys.downloadMediaMessage || baileys.default?.downloadMediaMessage
              if (dl) {
                const buf: Buffer = await dl(msg, "buffer", {}, { reuploadRequest: sock.updateMediaMessage })
                if (buf && buf.length > 0 && buf.length <= 5 * 1024 * 1024) {
                  if (hasImage) {
                    const mime = msg.message?.imageMessage?.mimetype || "image/jpeg"
                    imageDataUrl = `data:${mime};base64,${buf.toString("base64")}`
                  } else if (hasAudio) {
                    const mime = msg.message?.audioMessage?.mimetype || "audio/ogg"
                    audioDataUrl = `data:${mime};base64,${buf.toString("base64")}`
                  }
                } else {
                  console.log(`${tag} media too large (${buf?.length || 0} bytes), keeping placeholder`)
                }
              }
            } catch (err: any) {
              console.error(`${tag} downloadMediaMessage falhou:`, err?.message || err)
            }
          }

          // ---- fromMe (mensagens enviadas DO próprio celular do usuário) -----
          // Não dispara o bot, mas espelha como 'out' na conversa pra UI ficar
          // em tempo real com o WhatsApp do usuário. Só registra se já existe
          // uma sessão pra esse contato (não cria conversas novas a partir de
          // mensagens do próprio user).
          if (fromMe) {
            if (!displayText && !imageDataUrl && !audioDataUrl) { console.log(`${tag} skip: fromMe sem conteúdo jid=${jid}`); continue }
            console.log(`${tag} ← mirror fromMe → phone=${phone} text="${displayText.slice(0,80)}" img=${!!imageDataUrl} audio=${!!audioDataUrl} msgId=${messageId}`)
            const { mirrorOutboundFromPhone } = await import("@/lib/chatbot-engine")
            mirrorOutboundFromPhone({ userId, phone, text: displayText, imageUrl: imageDataUrl, audioUrl: audioDataUrl, messageId, senderPn }).catch((err) =>
              console.error(`${tag} mirror fromMe error:`, err?.message || err)
            )
            continue
          }

          if (!displayText && !imageDataUrl && !audioDataUrl) { console.log(`${tag} skip: no content jid=${jid} keys=${Object.keys(msg.message||{}).join(",")}`); continue }
          console.log(`${tag} → dispatch to chatbot phone=${phone} text="${displayText.slice(0,80)}" img=${!!imageDataUrl} audio=${!!audioDataUrl} msgId=${messageId}`)
          const { processIncomingMessage } = await import("@/lib/chatbot-engine")
          processIncomingMessage({ userId, phone, text: displayText, contactName, messageId, imageUrl: imageDataUrl, audioUrl: audioDataUrl, senderPn }).catch((err) =>
            console.error(`${tag} chatbot processing error:`, err?.message || err)
          )
        }
      } catch (err: any) {
        console.error(`${tag} messages.upsert handler error:`, err?.message || err)
      }
    })
  } catch (err: any) {
    console.error(`[WA:${userId.slice(0, 8)}] Erro ao inicializar:`, err?.message || err)
    inst.state = "disconnected"
    inst.initializing = false
  }
}

export async function sendWAMessage(
  userId: string,
  phone: string,
  text: string,
  imageUrl?: string | null,
  audioUrl?: string | null
): Promise<{ success: boolean; error?: string; messageId?: string | null }> {
  const inst = getInstances().get(userId)
  if (!inst || !inst.socket || inst.state !== "connected") {
    return { success: false, error: "WhatsApp não conectado" }
  }
  const sock = inst.socket

  try {
    // ----------------------------------------------------------------------
    // RACE FIX (crítico): geramos o messageId NÓS e reservamos no dedupe
    // ANTES de chamar sock.sendMessage. Sem isso, a Baileys emite o evento
    // messages.upsert com fromMe=true antes do nosso caller conseguir gravar
    // a reserva — o mirrorOutboundFromPhone roda primeiro, duplica a bolha
    // como "celular" E força a sessão pra handoff (pausando o bot no meio
    // do fluxo). O bug ficou visível quando 2 contatos conversavam em
    // paralelo: um deles ficava preso em "Aguarda você" depois da primeira
    // pergunta do bot.
    // ----------------------------------------------------------------------
    const baileys: any = await import("@whiskeysockets/baileys" as any)
    const genId =
      baileys.generateMessageID ||
      baileys.generateMessageIDV2 ||
      baileys.default?.generateMessageID ||
      baileys.default?.generateMessageIDV2
    const preMessageId: string | null = typeof genId === "function" ? genId() : null

    if (preMessageId) {
      try {
        // Tabela é criada lazily por ensureChatbotSchema() na primeira interação
        // do chatbot — não fazemos DDL aqui pra não pesar o hot path. Se a
        // tabela não existir (raríssimo: send manual antes de qualquer flow),
        // o INSERT vai falhar e cair no catch — a mensagem ainda sai.
        await getPool().query(
          `INSERT INTO chatbot_processed_messages (message_id) VALUES ($1)
             ON CONFLICT (message_id) DO NOTHING`,
          [preMessageId]
        )
      } catch (err: any) {
        // Falha aqui não bloqueia o envio — apenas reabre a janela de race.
        // Logamos pra investigação mas continuamos.
        console.error(`[wa] pre-claim msgId falhou (continuando):`, err?.message || err)
      }
    }

    const sendOpts = preMessageId ? { messageId: preMessageId } : undefined
    const jid = phone.includes("@") ? phone : `${phone}@s.whatsapp.net`
    let sent: any = null

    if (audioUrl) {
      // PTT (voice note) só funciona de forma confiável com Opus em OGG/WebM
      // — mp3/wav uploadados como PTT silenciosamente não tocam em vários
      // clientes. Rejeitamos no servidor pra não enganar o operador.
      if (!audioUrl.startsWith("data:")) {
        return { success: false, error: "Áudio inválido (formato interno)" }
      }
      const [meta, b64] = audioUrl.split(",")
      const m = meta.match(/data:([^;]+)/)
      const incomingMime = (m?.[1] || "").toLowerCase()
      const isOpusContainer =
        incomingMime.startsWith("audio/ogg") ||
        incomingMime.startsWith("audio/webm")
      if (!isOpusContainer) {
        return {
          success: false,
          error: "Formato de áudio não suportado pelo WhatsApp. Use a gravação do navegador (Opus/OGG/WebM).",
        }
      }
      const mimetype = "audio/ogg; codecs=opus"
      const buffer = Buffer.from(b64, "base64")
      sent = await sock.sendMessage(jid, { audio: buffer, mimetype, ptt: true }, sendOpts)
    } else if (imageUrl) {
      if (imageUrl.startsWith("data:")) {
        const base64Data = imageUrl.split(",")[1]
        const buffer = Buffer.from(base64Data, "base64")
        sent = await sock.sendMessage(jid, { image: buffer, caption: text }, sendOpts)
      } else {
        sent = await sock.sendMessage(jid, { image: { url: imageUrl }, caption: text }, sendOpts)
      }
    } else {
      sent = await sock.sendMessage(jid, { text }, sendOpts)
    }

    // Preferimos o id que reservamos (garante match com a reserva); cai pro
    // sent.key.id só se a Baileys ignorou o option (não deveria).
    const messageId: string | null = preMessageId || sent?.key?.id || null
    return { success: true, messageId }
  } catch (err: any) {
    return { success: false, error: err.message || "Erro ao enviar" }
  }
}

/**
 * Full disconnect: logs out (invalidating WhatsApp-side session), wipes
 * credentials on disk so the next pairing generates a fresh QR, and cancels
 * any pending reconnect. Safe to call concurrently.
 */
export async function disconnectWA(userId: string) {
  // Invalidate first so any in-flight sync aborts instead of re-saving.
  bumpSessionGen(userId)
  cancelPendingSync(userId)

  const inst = getInstances().get(userId)
  if (!inst) {
    // No in-memory instance (e.g. right after a cold start, before
    // auto-restore) — still wipe local files and the DB copy so the session
    // is not resurrected on the next boot.
    wipeLocalSession(userId)
    await deleteSessionFromDb(userId)
    return
  }
  if (inst.reconnectTimer) {
    clearTimeout(inst.reconnectTimer)
    inst.reconnectTimer = null
  }
  const sock = inst.socket
  if (sock) {
    try { await sock.logout() } catch {}
    try { sock.ev?.removeAllListeners?.("connection.update") } catch {}
    try { sock.ev?.removeAllListeners?.("creds.update") } catch {}
    try { sock.ev?.removeAllListeners?.("messages.upsert") } catch {}
    try { sock.end?.(undefined) } catch {}
    try { sock.ws?.close?.() } catch {}
  }
  inst.socket = null
  inst.state = "disconnected"
  inst.qr = null
  inst.initializing = false

  inst.failCount = 0
  wipeLocalSession(userId)
  await deleteSessionFromDb(userId)
}

/**
 * Boot-time auto-restore: scans the wa-sessions/ directory and re-initializes
 * a Baileys engine for every user whose credentials are still on disk. This
 * keeps bots alive across server restarts, redeploys and cold starts WITHOUT
 * requiring the user to open the dashboard. Idempotent — initWAEngine is a
 * no-op when an instance is already connected/initializing.
 *
 * Only sessions whose creds folder is non-empty are restored — fresh empty
 * folders (created when the user clicked "Conectar" but never scanned the QR)
 * are skipped.
 */
export async function restoreAllWASessions(): Promise<void> {
  // Guard on globalThis so the once-only semantics survive even if Next bundles
  // this module into multiple chunks within the same process.
  const g = globalThis as any
  if (g.__waAutoRestoreDone) return
  g.__waAutoRestoreDone = true
  // Tiny delay so we don't fight with the request that triggered the import.
  await new Promise((r) => setTimeout(r, 50))
  const root = path.join(process.cwd(), "wa-sessions")
  const toRestore = new Set<string>()
  try {
    if (fs.existsSync(root)) {
      const entries = fs.readdirSync(root, { withFileTypes: true })
      for (const ent of entries) {
        if (!ent.isDirectory()) continue
        if (!ent.name.startsWith("u_")) continue
        const userId = ent.name.slice(2)
        if (!userId) continue
        const dir = path.join(root, ent.name)
        // Must have at least one creds file (creds.json) to be worth restoring.
        const files = fs.readdirSync(dir).filter((f) => !f.startsWith("."))
        if (!files.includes("creds.json")) continue
        toRestore.add(userId)
      }
    }
  } catch (err: any) {
    console.error("[WA] restoreAllWASessions (disk) error:", err?.message || err)
  }

  // Also restore sessions that only exist in the database (fresh deploy —
  // the local filesystem starts empty in production).
  try {
    await ensureWaSessionsTable()
    const res = await getPool().query(
      `SELECT DISTINCT user_id FROM wa_sessions WHERE file_name = 'creds.json'`
    )
    for (const row of res.rows) {
      if (row.user_id) toRestore.add(String(row.user_id))
    }
  } catch (err: any) {
    console.error("[WA] restoreAllWASessions (db) error:", err?.message || err)
  }

  for (const userId of toRestore) {
    console.log(`[WA] auto-restoring session for user ${userId.slice(0, 8)}...`)
    // Fire-and-forget — don't block boot on a single slow socket handshake.
    initWAEngine(userId).catch((e) =>
      console.error(`[WA] auto-restore failed for ${userId.slice(0, 8)}:`, e?.message || e)
    )
  }
}

/**
 * Force-reset a stuck instance (used by the "reset" button in the QR UI).
 * Tears down the existing socket (without logging out, so creds survive) and
 * cancels any pending reconnect timer, so a subsequent init starts clean.
 */
export function resetWAInstance(userId: string) {
  const inst = getInstances().get(userId)
  if (!inst) return
  teardownSocket(inst)
  inst.state = "disconnected"
  inst.qr = null
  inst.initializing = false
}

// ---------------------------------------------------------------------------
// MODULE-LOAD AUTO-RESTORE
// ---------------------------------------------------------------------------
// We can't use Next 14's `instrumentation` hook here — enabling
// `experimental.instrumentationHook` triggers a webpack/page-data collection
// regression on this project. Instead, we kick off the restore as a one-time
// side-effect the first time this module is imported by any /api/wa-* route
// in the Node runtime. Idempotent thanks to `__waAutoRestoreDone`.
// ---------------------------------------------------------------------------
if (typeof process !== "undefined" && process.env.NEXT_RUNTIME === "nodejs" && process.env.QRFLOW_STAGING !== "1") {
  // Fire-and-forget — never block module evaluation.
  restoreAllWASessions().catch((e) =>
    console.error("[WA] module-load auto-restore error:", e?.message || e)
  )
}
