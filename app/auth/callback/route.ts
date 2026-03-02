import { type NextRequest, NextResponse } from "next/server"
import { createClient } from "@supabase/supabase-js"

export async function GET(request: NextRequest) {
  const { searchParams, origin } = new URL(request.url)
  const code = searchParams.get("code")
  const token_hash = searchParams.get("token_hash")
  const type = searchParams.get("type")
  const next = searchParams.get("next") || "/dashboard"

  const redirectUrl = process.env.NODE_ENV === "production"
    ? "https://qrflow.com.br"
    : origin

  if (token_hash && type) {
    const supabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      { auth: { autoRefreshToken: false, persistSession: false } }
    )

    const { error } = await supabase.auth.verifyOtp({
      token_hash,
      type: type as any,
    })

    if (error) {
      console.error("Email verification error:", error.message)
      return NextResponse.redirect(`${redirectUrl}/login?error=verification_failed`)
    }

    return NextResponse.redirect(`${redirectUrl}/login?verified=true`)
  }

  if (code) {
    const supabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      { auth: { autoRefreshToken: false, persistSession: false } }
    )

    const { error } = await supabase.auth.exchangeCodeForSession(code)

    if (error) {
      console.error("Code exchange error:", error.message)
      return NextResponse.redirect(`${redirectUrl}/login?error=exchange_failed`)
    }

    return NextResponse.redirect(`${redirectUrl}${next}`)
  }

  return NextResponse.redirect(`${redirectUrl}/login?error=missing_params`)
}
