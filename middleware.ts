import { type NextRequest, NextResponse } from "next/server"
import { createServerClient } from "@supabase/ssr"

export async function middleware(request: NextRequest) {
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
  ]

  const isPublicPath =
    pathname === "/" ||
    publicPaths.some((p) => pathname === p || pathname.startsWith(p + "/")) ||
    publicPrefixes.some((p) => pathname.startsWith(p))

  if (isPublicPath) {
    return NextResponse.next()
  }

  let supabaseResponse = NextResponse.next({
    request,
  })

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

  if (!supabaseUrl || !supabaseAnonKey) {
    return supabaseResponse
  }

  const supabase = createServerClient(supabaseUrl, supabaseAnonKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll()
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) =>
          request.cookies.set(name, value)
        )
        supabaseResponse = NextResponse.next({
          request,
        })
        cookiesToSet.forEach(({ name, value, options }) =>
          supabaseResponse.cookies.set(name, value, options)
        )
      },
    },
  })

  await supabase.auth.getUser()

  return supabaseResponse
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
}
