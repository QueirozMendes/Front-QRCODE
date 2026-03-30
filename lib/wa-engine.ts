import path from "path"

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

export async function initWAEngine() {
  if (global.__waInitializing || global.__waState === "connected") return
  global.__waInitializing = true
  global.__waState = "connecting"

  try {
    const {
      default: makeWASocket,
      useMultiFileAuthState,
      DisconnectReason,
      fetchLatestBaileysVersion,
      makeCacheableSignalKeyStore,
    } = await import("@whiskeysockets/baileys" as any)

    const { Boom } = await import("@hapi/boom")

    const sessionDir = path.join(process.cwd(), "wa-sessions", "internal")
    const { state, saveCreds } = await useMultiFileAuthState(sessionDir)
    const { version } = await fetchLatestBaileysVersion()

    const sock = makeWASocket({
      version,
      auth: {
        creds: state.creds,
        keys: makeCacheableSignalKeyStore(state.keys, undefined),
      },
      printQRInTerminal: false,
      logger: { level: "silent", trace: () => {}, debug: () => {}, info: () => {}, warn: () => {}, error: () => {}, fatal: () => {}, child: () => ({ level: "silent", trace: () => {}, debug: () => {}, info: () => {}, warn: () => {}, error: () => {}, fatal: () => {}, child: () => ({}) as any }) },
      browser: ["QR Flow", "Chrome", "3.0.0"],
    })

    global.__waSocket = sock

    sock.ev.on("connection.update", async (update: any) => {
      const { connection, lastDisconnect, qr } = update

      if (qr) {
        global.__waQR = qr
        global.__waState = "connecting"
        global.__waQRListeners.forEach(fn => fn(qr))
      }

      if (connection === "close") {
        global.__waState = "disconnected"
        global.__waSocket = null
        global.__waInitializing = false
        const shouldReconnect =
          (lastDisconnect?.error as any)?.output?.statusCode !== DisconnectReason.loggedOut
        if (shouldReconnect) {
          setTimeout(() => initWAEngine(), 3000)
        }
      }

      if (connection === "open") {
        global.__waState = "connected"
        global.__waQR = undefined
        global.__waInitializing = false
        console.log("[WA Engine] WhatsApp conectado com sucesso!")
      }
    })

    sock.ev.on("creds.update", saveCreds)
  } catch (err) {
    console.error("[WA Engine] Erro ao inicializar:", err)
    global.__waState = "disconnected"
    global.__waInitializing = false
  }
}

export async function sendWAMessage(phone: string, text: string): Promise<{ success: boolean; error?: string }> {
  const sock = global.__waSocket
  if (!sock || global.__waState !== "connected") {
    return { success: false, error: "WhatsApp não conectado" }
  }

  try {
    const jid = phone.includes("@") ? phone : `${phone}@s.whatsapp.net`
    await sock.sendMessage(jid, { text })
    return { success: true }
  } catch (err: any) {
    return { success: false, error: err.message || "Erro ao enviar" }
  }
}

export async function disconnectWA() {
  const sock = global.__waSocket
  if (sock) {
    await sock.logout()
    global.__waSocket = null
    global.__waState = "disconnected"
    global.__waQR = undefined
  }
}
