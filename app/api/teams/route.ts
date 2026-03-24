import { type NextRequest, NextResponse } from "next/server"
import { createClient } from "@supabase/supabase-js"
import { sendTeamInviteEmail } from "@/lib/gmail"
import crypto from "crypto"
import { backupRow } from "@/lib/replit-db"

function generateInviteCode(): string {
  return crypto.randomBytes(5).toString("hex").toUpperCase().slice(0, 8)
}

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

export async function GET(request: NextRequest) {
  try {
    const user = await getAuthUser(request)
    if (!user) return NextResponse.json({ error: "Não autenticado" }, { status: 401 })

    const admin = getSupabaseAdmin()
    const { data: members, error } = await admin
      .from("team_members")
      .select("*")
      .eq("owner_id", user.id)
      .order("created_at", { ascending: false })

    if (error) throw error
    return NextResponse.json({ members: members || [] })
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = await getAuthUser(request)
    if (!user) return NextResponse.json({ error: "Não autenticado" }, { status: 401 })

    const body = await request.json()
    const { email, role, permissions } = body

    if (!email?.trim()) return NextResponse.json({ error: "Email é obrigatório" }, { status: 400 })

    const admin = getSupabaseAdmin()

    const { data: profile } = await admin
      .from("profiles")
      .select("subscription")
      .eq("id", user.id)
      .single()

    if (profile && profile.subscription !== "master_hub" && profile.subscription !== "avancado") {
      return NextResponse.json({ error: "Multi-usuários disponível nos planos Avançado e Master Hub" }, { status: 403 })
    }

    const { data: existing } = await admin
      .from("team_members")
      .select("id")
      .eq("owner_id", user.id)
      .eq("email", email.trim().toLowerCase())
      .maybeSingle()

    if (existing) {
      return NextResponse.json({ error: "Este email já foi convidado" }, { status: 409 })
    }

    const memberPermissions = permissions || {
      can_create_qr: true,
      can_edit_qr: true,
      can_delete_qr: false,
      can_view_analytics: true,
      can_manage_leads: true,
      can_manage_team: false,
    }
    const memberRole = role || "member"
    const inviteCode = generateInviteCode()

    const { data: member, error } = await admin
      .from("team_members")
      .insert({
        owner_id: user.id,
        email: email.trim().toLowerCase(),
        role: memberRole,
        status: "pending",
        permissions: memberPermissions,
        invite_code: inviteCode,
      })
      .select()
      .single()

    if (error) throw error

    backupRow("team_members", member).catch(() => {})

    try {
      const { data: ownerProfile } = await admin
        .from("profiles")
        .select("full_name, email")
        .eq("id", user.id)
        .single()

      await sendTeamInviteEmail({
        inviteeEmail: email.trim().toLowerCase(),
        ownerName: ownerProfile?.full_name || "",
        ownerEmail: ownerProfile?.email || user.email || "",
        role: memberRole,
        permissions: memberPermissions,
        inviteCode,
      })
    } catch (emailError: any) {
      console.error("Erro ao enviar email de convite:", emailError.message)
    }

    return NextResponse.json({ member })
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}

export async function PUT(request: NextRequest) {
  try {
    const user = await getAuthUser(request)
    if (!user) return NextResponse.json({ error: "Não autenticado" }, { status: 401 })

    const body = await request.json()
    const { id, role, permissions, status } = body

    if (!id) return NextResponse.json({ error: "ID é obrigatório" }, { status: 400 })

    const admin = getSupabaseAdmin()
    const updateData: any = { updated_at: new Date().toISOString() }
    if (role) updateData.role = role
    if (permissions) updateData.permissions = permissions
    if (status) updateData.status = status

    const { data: member, error } = await admin
      .from("team_members")
      .update(updateData)
      .eq("id", id)
      .eq("owner_id", user.id)
      .select()
      .single()

    if (error) throw error
    return NextResponse.json({ member })
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const user = await getAuthUser(request)
    if (!user) return NextResponse.json({ error: "Não autenticado" }, { status: 401 })

    const { searchParams } = new URL(request.url)
    const id = searchParams.get("id")
    if (!id) return NextResponse.json({ error: "ID é obrigatório" }, { status: 400 })

    const admin = getSupabaseAdmin()
    const { error } = await admin.from("team_members").delete().eq("id", id).eq("owner_id", user.id)
    if (error) throw error

    return NextResponse.json({ success: true })
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}
