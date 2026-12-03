import { lookup } from "node:dns/promises"
import { request as httpRequest } from "node:http"
import { request as httpsRequest } from "node:https"
import { isIP } from "node:net"

export type DestinationCheck = {
  status: "online" | "offline" | "blocked" | "unknown"
  httpStatus?: number
  checkedAt: string
  reason?: string
}

const MAX_REDIRECTS = 3
const TIMEOUT_MS = 3500
const MAX_RESPONSE_BYTES = 1024
const publicV4 = (ip: string): boolean => {
  if (isIP(ip) !== 4) return false // IPv6 disabled until a reviewed allowlist exists.
  const [a, b, c] = ip.split(".").map(Number)
  if (
    a === 0 || a === 10 || a === 127 || a >= 224 ||
    (a === 100 && b >= 64 && b <= 127) ||
    (a === 169 && b === 254) ||
    (a === 172 && b >= 16 && b <= 31) ||
    (a === 192 && (b === 0 || b === 168)) ||
    (a === 198 && (b === 18 || b === 19)) ||
    (a === 198 && b === 51 && c === 100) ||
    (a === 203 && b === 0 && c === 113) ||
    (a === 192 && b === 0 && c === 2)
  ) return false
  return true
}

export function validatePublicDestination(raw: string): URL {
  if (raw.length > 2048) throw Error("URL muito longa")
  const url = new URL(raw)
  if (!["https:", "http:"].includes(url.protocol)) throw Error("Protocolo inválido")
  if (url.username || url.password) throw Error("Credenciais proibidas")
  if (url.port && url.port !== "80" && url.port !== "443") throw Error("Porta não permitida")
  if (url.hostname === "localhost" || url.hostname.endsWith(".localhost") || url.hostname.endsWith(".local") || url.hostname.endsWith(".internal")) throw Error("Destino local bloqueado")
  if (isIP(url.hostname) !== 0) throw Error("IP literal bloqueado")
  if (!url.hostname.includes(".")) throw Error("Host inválido")
  return url
}

async function checkedAddress(hostname: string): Promise<string> {
  const answers = await lookup(hostname, { all: true, family: 4, verbatim: true })
  if (!answers.length || answers.some(({ address }) => !publicV4(address))) throw Error("DNS não autorizado")
  return answers[0].address
}

function head(url: URL, ip: string): Promise<{ status: number; location?: string }> {
  return new Promise((resolve, reject) => {
    const call = url.protocol === "https:" ? httpsRequest : httpRequest
    const req = call(url, {
      method: "HEAD",
      timeout: TIMEOUT_MS,
      agent: false,
      headers: { "User-Agent": "QRFlow-Link-Monitor/1.0", Accept: "*/*" },
      lookup: (_host, _options, callback) => callback(null, ip, 4),
    }, (res) => {
      const location = typeof res.headers.location === "string" ? res.headers.location : undefined
      const status = res.statusCode ?? 0
      res.destroy()
      resolve({ status, location })
    })
    req.on("timeout", () => req.destroy(Error("Tempo esgotado")))
    req.on("error", reject)
    req.end()
  })
}

/** Manual, opt-in check only. Never run on automatic QR redirects or build. */
export async function checkPublicDestination(raw: string): Promise<DestinationCheck> {
  const checkedAt = new Date().toISOString()
  try {
    let current = validatePublicDestination(raw)
    for (let i = 0; i <= MAX_REDIRECTS; i++) {
      const ip = await checkedAddress(current.hostname)
      const response = await head(current, ip)
      if (response.status >= 300 && response.status < 400 && response.location) {
        if (i === MAX_REDIRECTS) return { status: "unknown", checkedAt, reason: "Muitos redirecionamentos" }
        current = validatePublicDestination(new URL(response.location, current).toString())
        continue
      }
      return { status: response.status >= 200 && response.status < 400 ? "online" : "offline", httpStatus: response.status, checkedAt }
    }
    return { status: "unknown", checkedAt }
  } catch (error) {
    return { status: "blocked", checkedAt, reason: error instanceof Error ? error.message : "Falha desconhecida" }
  }
}
