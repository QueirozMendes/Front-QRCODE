import { type NextRequest, NextResponse } from "next/server"

// Proxy do Frontend API do Clerk (produção apenas).
// Permite o login social funcionar no domínio próprio sem configurar DNS.
const CLERK_FAPI = "https://frontend-api.clerk.dev"
const CLERK_PROXY_PATH = "/api/__clerk"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"

// Hosts canônicos permitidos — o Clerk-Proxy-Url nunca é derivado de
// cabeçalhos arbitrários do cliente. Hosts fora da lista caem no canônico.
const CANONICAL_HOST = "qrflow.com.br"
function getProxyHost(req: NextRequest): string {
  const forwarded = req.headers.get("x-forwarded-host")
  const firstHop = forwarded?.split(",")[0]?.trim()
  const host = (firstHop || req.headers.get("host") || "").toLowerCase()
  const allowed =
    host === "qrflow.com.br" ||
    host === "www.qrflow.com.br" ||
    host.endsWith(".replit.app")
  return allowed ? host : CANONICAL_HOST
}

async function handler(req: NextRequest, { params }: { params: Promise<{ path?: string[] }> }) {
  if (process.env.NODE_ENV !== "production") {
    return NextResponse.json({ error: "Proxy ativo apenas em produção" }, { status: 404 })
  }
  const secretKey = process.env.CLERK_SECRET_KEY
  if (!secretKey) {
    return NextResponse.json({ error: "CLERK_SECRET_KEY não configurada" }, { status: 500 })
  }

  const url = new URL(req.url)
  const { path = [] } = await params
  const targetPath = "/" + path.join("/")
  const targetUrl = `${CLERK_FAPI}${targetPath}${url.search}`

  const host = getProxyHost(req)
  const proxyUrl = `https://${host}${CLERK_PROXY_PATH}`

  const headers = new Headers(req.headers)
  headers.delete("host")
  headers.delete("connection")
  headers.delete("content-length")
  // fetch descomprime a resposta; peça sem compressão para evitar inconsistência
  headers.set("accept-encoding", "identity")
  headers.set("Clerk-Proxy-Url", proxyUrl)
  headers.set("Clerk-Secret-Key", secretKey)
  const xff = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim()
  if (xff) headers.set("X-Forwarded-For", xff)

  const hasBody = req.method !== "GET" && req.method !== "HEAD"
  const body = hasBody ? Buffer.from(await req.arrayBuffer()) : undefined

  const upstream = await fetch(targetUrl, {
    method: req.method,
    headers,
    body,
    redirect: "manual",
  })

  const respBody = Buffer.from(await upstream.arrayBuffer())
  const respHeaders = new Headers(upstream.headers)
  // Cabeçalhos hop-by-hop / inválidos após o buffering
  respHeaders.delete("transfer-encoding")
  respHeaders.delete("connection")
  respHeaders.delete("keep-alive")
  respHeaders.delete("content-encoding")
  respHeaders.set("content-length", String(respBody.length))

  return new NextResponse(respBody, { status: upstream.status, headers: respHeaders })
}

export {
  handler as GET,
  handler as POST,
  handler as PUT,
  handler as PATCH,
  handler as DELETE,
  handler as OPTIONS,
  handler as HEAD,
}
