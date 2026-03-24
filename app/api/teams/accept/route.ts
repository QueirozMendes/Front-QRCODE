import { type NextRequest, NextResponse } from "next/server"
import { createClient } from "@supabase/supabase-js"
import { backupRow } from "@/lib/replit-db"

function getSupabaseAdmin() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY
  if (!url || !key) throw new Error("Supabase not configured")
  return createClient(url, key, { auth: { autoRefreshToken: false, persistSession: false } })
}

async function getAuthUser(request: NextRequest) {
  const authHeader = request.headers.get("Authorization")
  if (!authHeader?.startsWith("Bearer ")) return null
  const token = authHeader.split(" ")[1]
  const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, {
    global: { headers: { Authorization: `Bearer ${token}` } },
  })
  const { data: { user } } = await supabase.auth.getUser()
  return user
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { invite_code, user_id, user_email } = body

    if (!invite_code?.trim()) {
      return NextResponse.json({ error: "Codigo de convite e obrigatorio" }, { status: 400 })
    }

    const admin = getSupabaseAdmin()

    let verifiedUserId = user_id
    let verifiedEmail = user_email?.toLowerCase()

    const authUser = await getAuthUser(request)
    if (authUser) {
      verifiedUserId = authUser.id
      verifiedEmail = authUser.email?.toLowerCase()
    }

    if (!verifiedUserId || !verifiedEmail) {
      return NextResponse.json({ error: "Usuario nao autenticado" }, { status: 401 })
    }

    const { data: invite, error: findError } = await admin
      .from("team_members")
      .select("*")
      .eq("invite_code", invite_code.trim().toUpperCase())
      .single()

    if (findError || !invite) {
      return NextResponse.json({ error: "Codigo de convite invalido ou expirado" }, { status: 404 })
    }

    if (invite.status === "active") {
      return NextResponse.json({ error: "Este convite ja foi aceito" }, { status: 409 })
    }

    if (invite.email !== verifiedEmail) {
      return NextResponse.json({ error: "Este convite foi enviado para outro email" }, { status: 403 })
    }

    const { data: member, error: updateError } = await admin
      .from("team_members")
      .update({
        user_id: verifiedUserId,
        status: "active",
        accepted_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      })
      .eq("id", invite.id)
      .select()
      .single()

    if (updateError) throw updateError

    backupRow("team_members", member).catch(() => {})

    return NextResponse.json({ success: true, member })
  } catch (error: any) {
    console.error("Erro ao aceitar convite:", error)
    return NextResponse.json({ error: error.message || "Erro interno" }, { status: 500 })
  }
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const code = searchParams.get("code")

    if (!code?.trim()) {
      return NextResponse.json({ error: "Codigo de convite e obrigatorio" }, { status: 400 })
    }

    const admin = getSupabaseAdmin()

    const { data: invite, error } = await admin
      .from("team_members")
      .select("id, email, role, status, permissions, owner_id")
      .eq("invite_code", code.trim().toUpperCase())
      .single()

    if (error || !invite) {
      return NextResponse.json({ error: "Codigo invalido" }, { status: 404 })
    }

    if (invite.status === "active") {
      return NextResponse.json({ error: "Convite ja aceito" }, { status: 409 })
    }

    const { data: owner } = await admin
      .from("profiles")
      .select("full_name, email")
      .eq("id", invite.owner_id)
      .single()

    return NextResponse.json({
      valid: true,
      invite: {
        email: invite.email,
        role: invite.role,
        owner_name: owner?.full_name || owner?.email || "",
      },
    })
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}
