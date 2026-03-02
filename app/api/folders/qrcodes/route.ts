import { type NextRequest, NextResponse } from "next/server"
import { createClient } from "@supabase/supabase-js"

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
    if (!user) return NextResponse.json({ error: "Nao autenticado" }, { status: 401 })

    const { searchParams } = new URL(request.url)
    const folderId = searchParams.get("folder_id")

    const admin = getSupabaseAdmin()

    if (folderId) {
      const { data: folder } = await admin
        .from("folders")
        .select("id")
        .eq("id", folderId)
        .eq("user_id", user.id)
        .single()

      if (!folder) return NextResponse.json({ error: "Pasta nao encontrada" }, { status: 404 })

      const { data: qrcodes, error } = await admin
        .from("qrcodes")
        .select("id, name, short_code, destination_url, qr_type, scan_count, created_at, folder_id")
        .eq("user_id", user.id)
        .eq("folder_id", folderId)
        .order("created_at", { ascending: false })

      if (error) throw error
      return NextResponse.json({ qrcodes: qrcodes || [] })
    }

    const { data: qrcodes, error } = await admin
      .from("qrcodes")
      .select("id, name, short_code, destination_url, qr_type, scan_count, created_at, folder_id")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })

    if (error) throw error
    return NextResponse.json({ qrcodes: qrcodes || [] })
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}

export async function PUT(request: NextRequest) {
  try {
    const user = await getAuthUser(request)
    if (!user) return NextResponse.json({ error: "Nao autenticado" }, { status: 401 })

    const body = await request.json()
    const { qrcode_ids, folder_id } = body

    if (!qrcode_ids || !Array.isArray(qrcode_ids) || qrcode_ids.length === 0) {
      return NextResponse.json({ error: "Selecione pelo menos um QR Code" }, { status: 400 })
    }

    const admin = getSupabaseAdmin()

    if (folder_id) {
      const { data: folder } = await admin
        .from("folders")
        .select("id")
        .eq("id", folder_id)
        .eq("user_id", user.id)
        .single()

      if (!folder) return NextResponse.json({ error: "Pasta nao encontrada" }, { status: 404 })
    }

    const { error } = await admin
      .from("qrcodes")
      .update({ folder_id: folder_id || null, updated_at: new Date().toISOString() })
      .in("id", qrcode_ids)
      .eq("user_id", user.id)

    if (error) throw error

    return NextResponse.json({ success: true, moved: qrcode_ids.length })
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}
