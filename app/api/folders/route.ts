import { type NextRequest, NextResponse } from "next/server"
import { createClient } from "@supabase/supabase-js"
import { backupRow, deleteBackupRow } from "@/lib/replit-db"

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
    const { data: folders, error } = await admin
      .from("folders")
      .select("*, qrcodes:qrcodes(count)")
      .eq("user_id", user.id)
      .order("sort_order", { ascending: true })

    if (error) throw error

    const foldersWithCount = (folders || []).map((f: any) => ({
      ...f,
      qr_count: f.qrcodes?.[0]?.count || 0,
    }))

    return NextResponse.json({ folders: foldersWithCount })
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = await getAuthUser(request)
    if (!user) return NextResponse.json({ error: "Não autenticado" }, { status: 401 })

    const body = await request.json()
    const { name, color, icon, description } = body

    if (!name?.trim()) return NextResponse.json({ error: "Nome é obrigatório" }, { status: 400 })

    const admin = getSupabaseAdmin()
    const { data: folder, error } = await admin
      .from("folders")
      .insert({ user_id: user.id, name: name.trim(), color: color || "#7c3aed", icon: icon || "folder", description })
      .select()
      .single()

    if (error) throw error
    backupRow("folders", folder).catch(() => {})
    return NextResponse.json({ folder })
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}

export async function PUT(request: NextRequest) {
  try {
    const user = await getAuthUser(request)
    if (!user) return NextResponse.json({ error: "Não autenticado" }, { status: 401 })

    const body = await request.json()
    const { id, name, color, icon, description } = body

    if (!id) return NextResponse.json({ error: "ID é obrigatório" }, { status: 400 })

    const admin = getSupabaseAdmin()
    const { data: folder, error } = await admin
      .from("folders")
      .update({ name, color, icon, description, updated_at: new Date().toISOString() })
      .eq("id", id)
      .eq("user_id", user.id)
      .select()
      .single()

    if (error) throw error
    backupRow("folders", folder).catch(() => {})
    return NextResponse.json({ folder })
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

    await admin.from("qrcodes").update({ folder_id: null }).eq("folder_id", id)

    const { error } = await admin.from("folders").delete().eq("id", id).eq("user_id", user.id)
    if (error) throw error

    deleteBackupRow("folders", id).catch(() => {})

    return NextResponse.json({ success: true })
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}
