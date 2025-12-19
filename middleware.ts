import { type NextRequest, NextResponse } from "next/server"

export async function middleware(request: NextRequest) {
  // Por enquanto, apenas permitir todas as requisições
  // A autenticação está sendo gerenciada pelo AuthContext no client-side
  return NextResponse.next()
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - api (API routes)
     */
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$|api).*)",
  ],
}
