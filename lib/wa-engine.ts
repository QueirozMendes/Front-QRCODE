// Force ws to skip native bufferutil (not available in this environment)
process.env.WS_NO_BUFFER_UTIL = "1"

import path from "path"
import fs from "fs"

declare global {
  var __waSocket: any | undefined
  var __waQR: string | undefined
  var __waState: "connecting" | "connected" | "disconnected"
  var __waQRListeners: Array<(qr: string) => void>
  var __waInitializing: boolean
}

global.__waState = global.__waState || "disconnected"
global.__waQRListeners = global.__waQRListeners || []
global.__waInitializing = global.__waInitializing || false

export function getWAState() {
  return global.__waState || "disconnected"
}

export function getWAQR() {
  return global.__waQR || null
}

export function getWASocket() {
  return global.__waSocket || null
}

// Minimal pino-compatible silent logger that satisfies Baileys
function makeSilentLogger(): any {
  const noop = () => {}
  const base: any = { level: "silent", trace: noop, debug: noop, info: noop, warn: noop, error: noop, fatal: noop }
  base.child = () => ({ ...base, child: base.child })
  return base
}

export async function initWAEngine() {
  if (global.__waInitializing || global.__waState === "connected") {
    console.log("[WA] initWAEngine skipped — state:", global.__waState, "initializing:", global.__waInitializing)
    return
  }
  global.__waInitializing = true
  global.__waState = "connecting"
  global.__waQR = undefined
  console.log("[WA] Starting Baileys engine...")

  try {
    console.log("[WA] Importing Baileys...")
    const baileys = await import("@whiskeysockets/baileys" as any)
    const makeWASocket = baileys.default
    const { useMultiFileAuthState, DisconnectReason, makeCacheableSignalKeyStore } = baileys
    console.log("[WA] Baileys imported OK")

    const sessionDir = path.join(process.cwd(), "wa-sessions", "internal")
    if (!fs.existsSync(sessionDir)) {
      fs.mkdirSync(sessionDir, { recursive: true })
      console.log("[WA] Created session dir:", sessionDir)
    }

    const { state, saveCreds } = await useMultiFileAuthState(sessionDir)
    console.log("[WA] Auth state loaded, creds registered:", !!state.creds.registered)

    // Fixed version — avoids network call to WA servers for version check
    const version: [number, number, number] = [2, 3000, 1035194821]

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

    global.__waSocket = sock
    console.log("[WA] Socket created, waiting for QR/connection...")

    sock.ev.on("connection.update", async (update: any) => {
      const { connection, lastDisconnect, qr } = update
      console.log("[WA] connection.update:", { connection, hasQR: !!qr, lastDisconnect: lastDisconnect?.error?.message })

      if (qr) {
        global.__waQR = qr
        global.__waState = "connecting"
        console.log("[WA] QR code received!")
        global.__waQRListeners.forEach(fn => fn(qr))
      }

      if (connection === "close") {
        const statusCode = (lastDisconnect?.error as any)?.output?.statusCode
        console.log("[WA] Connection closed, statusCode:", statusCode)
        global.__waState = "disconnected"
        global.__waSocket = null
        global.__waInitializing = false
        const shouldReconnect = statusCode !== DisconnectReason.loggedOut
        if (shouldReconnect) {
          console.log("[WA] Will reconnect in 3s...")
          setTimeout(() => initWAEngine(), 3000)
        }
      }

      if (connection === "open") {
        global.__waState = "connected"
        global.__waQR = undefined
        global.__waInitializing = false
        console.log("[WA] WhatsApp conectado com sucesso!")
      }
    })

    sock.ev.on("creds.update", saveCreds)

    // Incoming messages → chatbot engine
    sock.ev.on("messages.upsert", async (m: any) => {
      try {
        const messages = m?.messages || []
        for (const msg of messages) {
          if (!msg?.message || msg.key?.fromMe) continue
          const jid: string = msg.key?.remoteJid || ""
          // Ignore groups / status broadcasts — only individual chats
          if (!jid || !jid.endsWith("@s.whatsapp.net")) continue
          const phone = jid.replace(/@s\.whatsapp\.net$/, "")
          const text: string =
            msg.message?.conversation ||
            msg.message?.extendedTextMessage?.text ||
            msg.message?.imageMessage?.caption ||
            msg.message?.videoMessage?.caption ||
            ""
          if (!text || !text.trim()) continue
          const contactName: string | null = msg.pushName || null
          const messageId: string | null = msg.key?.id || null
          const { processIncomingMessage } = await import("@/lib/chatbot-engine")
          processIncomingMessage({ phone, text, contactName, messageId }).catch((err) =>
            console.error("[WA] chatbot processing error:", err?.message || err)
          )
        }
      } catch (err: any) {
        console.error("[WA] messages.upsert handler error:", err?.message || err)
      }
    })
  } catch (err: any) {
    console.error("[WA] Erro ao inicializar:", err?.message || err)
    global.__waState = "disconnected"
    global.__waInitializing = false
  }
}

export async function sendWAMessage(phone: string, text: string, imageUrl?: string | null): Promise<{ success: boolean; error?: string }> {
  const sock = global.__waSocket
  if (!sock || global.__waState !== "connected") {
    return { success: false, error: "WhatsApp não conectado" }
  }

  try {
    const jid = phone.includes("@") ? phone : `${phone}@s.whatsapp.net`

    if (imageUrl) {
      if (imageUrl.startsWith("data:")) {
        // base64 data URL → Buffer
        const base64Data = imageUrl.split(",")[1]
        const buffer = Buffer.from(base64Data, "base64")
        await sock.sendMessage(jid, { image: buffer, caption: text })
      } else {
        // URL externa
        await sock.sendMessage(jid, { image: { url: imageUrl }, caption: text })
      }
    } else {
      await sock.sendMessage(jid, { text })
    }

    return { success: true }
  } catch (err: any) {
    return { success: false, error: err.message || "Erro ao enviar" }
  }
}

export async function disconnectWA() {
  const sock = global.__waSocket
  if (sock) {
    try { await sock.logout() } catch {}
  }
  global.__waSocket = null
  global.__waState = "disconnected"
  global.__waQR = undefined
  global.__waInitializing = false

  // Limpa os arquivos de sessão — necessário para gerar novo QR na próxima conexão
  const sessionDir = path.join(process.cwd(), "wa-sessions", "internal")
  try {
    if (fs.existsSync(sessionDir)) {
      fs.readdirSync(sessionDir).forEach(f => fs.rmSync(path.join(sessionDir, f), { force: true }))
    }
  } catch {}
}
