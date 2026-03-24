import { type NextRequest, NextResponse } from "next/server"
import { createClient } from "@supabase/supabase-js"
import { backupRow } from "@/lib/replit-db"

function getSupabaseAdmin() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY
  if (!url || !key) {
    throw new Error("Supabase environment variables not configured")
  }
  return createClient(url, key, {
    auth: { autoRefreshToken: false, persistSession: false },
  })
}

async function getAuthUser(request: NextRequest) {
  const authHeader = request.headers.get("Authorization")
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return null
  }

  const token = authHeader.split(" ")[1]
  const admin = getSupabaseAdmin()
  const { data: { user }, error } = await admin.auth.getUser(token)

  if (error || !user) return null
  return user
}

export async function GET(request: NextRequest) {
  try {
    const user = await getAuthUser(request)
    if (!user) {
      return NextResponse.json({ error: "Não autenticado" }, { status: 401 })
    }

    const supabaseAdmin = getSupabaseAdmin()

    const { data: profile, error } = await supabaseAdmin
      .from("profiles")
      .select("*")
      .eq("id", user.id)
      .single()

    if (error) {
      console.error("Error fetching profile:", error)
      return NextResponse.json({
        profile: {
          id: user.id,
          email: user.email,
          full_name: user.user_metadata?.full_name || user.user_metadata?.name || "",
          avatar_url: null,
        },
        stats: {
          qrcodes: 0,
          scans: 0,
          leads: 0,
          memberSince: user.created_at,
        },
      })
    }

    const [qrRes, scanRes, leadRes, qrScanCounts] = await Promise.all([
      supabaseAdmin.from("qrcodes").select("id", { count: "exact", head: true }).eq("user_id", user.id),
      supabaseAdmin.from("scans").select("id", { count: "exact", head: true }).eq("user_id", user.id),
      supabaseAdmin.from("leads").select("id", { count: "exact", head: true }).eq("user_id", user.id),
      supabaseAdmin.from("qrcodes").select("scan_count").eq("user_id", user.id),
    ])

    const totalScansFromQR = (qrScanCounts.data || []).reduce((sum: number, qr: any) => sum + (qr.scan_count || 0), 0)
    const scansCount = Math.max(scanRes.count || 0, totalScansFromQR)

    return NextResponse.json({
      profile: {
        ...profile,
        email: profile.email || user.email,
      },
      stats: {
        qrcodes: qrRes.count || 0,
        scans: scansCount,
        leads: leadRes.count || 0,
        memberSince: profile.created_at || user.created_at,
      },
    })
  } catch (error: any) {
    console.error("Profile fetch error:", error)
    return NextResponse.json({ error: "Erro interno do servidor" }, { status: 500 })
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const authHeader = request.headers.get("Authorization")
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return NextResponse.json({ error: "Não autenticado" }, { status: 401 })
    }
    const token = authHeader.split(" ")[1]

    const body = await request.json()
    const { password } = body

    if (!password || password.length < 6) {
      return NextResponse.json({ error: "A senha deve ter pelo menos 6 caracteres" }, { status: 400 })
    }

    const url = process.env.NEXT_PUBLIC_SUPABASE_URL
    const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
    if (!url || !anonKey) {
      return NextResponse.json({ error: "Configuração do servidor incompleta" }, { status: 500 })
    }

    const supabaseUser = createClient(url, anonKey, {
      global: { headers: { Authorization: `Bearer ${token}` } },
      auth: { autoRefreshToken: false, persistSession: false },
    })

    const { data: { user }, error: userError } = await supabaseUser.auth.getUser(token)
    if (userError || !user) {
      return NextResponse.json({ error: "Sessão inválida" }, { status: 401 })
    }

    await supabaseUser.auth.setSession({ access_token: token, refresh_token: token })

    console.log("[PATCH /api/profile] Changing password for user:", user.id)

    const { data, error } = await supabaseUser.auth.updateUser({ password })

    if (error) {
      console.error("[PATCH /api/profile] Error changing password:", error)
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    console.log("[PATCH /api/profile] Password changed successfully for user:", user.id)

    return NextResponse.json({ success: true })
  } catch (error: any) {
    console.error("[PATCH /api/profile] Password change error:", error)
    return NextResponse.json({ error: "Erro interno do servidor" }, { status: 500 })
  }
}

export async function PUT(request: NextRequest) {
  try {
    const user = await getAuthUser(request)
    if (!user) {
      return NextResponse.json({ error: "Não autenticado" }, { status: 401 })
    }

    const body = await request.json()
    const { full_name, avatar_url } = body

    const supabaseAdmin = getSupabaseAdmin()

    const { data: existingProfile } = await supabaseAdmin
      .from("profiles")
      .select("id")
      .eq("id", user.id)
      .single()

    let data
    let error

    if (existingProfile) {
      const result = await supabaseAdmin
        .from("profiles")
        .update({
          full_name: full_name || null,
          avatar_url: avatar_url || null,
          updated_at: new Date().toISOString(),
        })
        .eq("id", user.id)
        .select()
        .single()
      data = result.data
      error = result.error
    } else {
      const result = await supabaseAdmin
        .from("profiles")
        .insert({
          id: user.id,
          email: user.email,
          full_name: full_name || null,
          avatar_url: avatar_url || null,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        })
        .select()
        .single()
      data = result.data
      error = result.error
    }

    if (error) {
      console.error("Error saving profile:", error)
      return NextResponse.json({ error: "Erro ao atualizar perfil: " + error.message }, { status: 500 })
    }

    if (data) backupRow("profiles", data).catch(() => {})

    return NextResponse.json({ success: true, profile: data })
  } catch (error: any) {
    console.error("Profile update error:", error)
    return NextResponse.json({ error: "Erro interno do servidor" }, { status: 500 })
  }
}
