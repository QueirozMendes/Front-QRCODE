import { type NextRequest, NextResponse } from "next/server"

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl

  const publicPaths = [
    "/login",
    "/cadastro",
    "/precos",
    "/produtos",
    "/recursos",
    "/suporte",
    "/demonstracao",
    "/termos",
    "/privacidade",
    "/contato",
    "/setup",
    "/recuperar-senha",
    "/redefinir-senha",
  ]

  const publicPrefixes = [
    "/s/",
    "/r/",
    "/api/auth/",
    "/api/track-scan",
    "/api/redirect/",
    "/api/capture-lead",
    "/api/leads/external",
    "/api/webhooks/",
    "/api/setup-database",
    "/api/send-email",
    "/api/init-database",
    "/api/backup/",
  ]

  const isPublicPath =
    pathname === "/" ||
    publicPaths.some((p) => pathname === p || pathname.startsWith(p + "/")) ||
    publicPrefixes.some((p) => pathname.startsWith(p))

  if (isPublicPath) return NextResponse.next()

  const token = request.cookies.get("qrflow_token")?.value

  if (!token && (pathname.startsWith("/dashboard") || pathname.startsWith("/admin"))) {
    return NextResponse.redirect(new URL("/login", request.url))
  }

  return NextResponse.next()
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
}
