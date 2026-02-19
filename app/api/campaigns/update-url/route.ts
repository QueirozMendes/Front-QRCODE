import { type NextRequest, NextResponse } from "next/server"
import { createClient } from "@supabase/supabase-js"

function getSupabaseAdmin() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY
  if (!url || !key) throw new Error("Supabase not configured")
  return createClient(url, key, { auth: { autoRefreshToken: false, persistSession: false } })
}

export async function POST(request: NextRequest) {
  try {
    const authHeader = request.headers.get("Authorization")
    if (!authHeader?.startsWith("Bearer ")) {
      return NextResponse.json({ error: "Não autenticado" }, { status: 401 })
    }

    const token = authHeader.split(" ")[1]
    const supabaseAuth = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      { global: { headers: { Authorization: `Bearer ${token}` } } }
    )
    const { data: { user }, error: authError } = await supabaseAuth.auth.getUser()
    if (authError || !user) return NextResponse.json({ error: "Não autenticado" }, { status: 401 })

    const { qrcodeId, newUrl } = await request.json()
    if (!qrcodeId || !newUrl) {
      return NextResponse.json({ error: "ID do QR Code e nova URL são obrigatórios" }, { status: 400 })
    }

    const admin = getSupabaseAdmin()

    const { data: qrcode } = await admin.from("qrcodes").select("id, user_id, short_code").eq("id", qrcodeId).eq("user_id", user.id).single()
    if (!qrcode) return NextResponse.json({ error: "QR Code não encontrado" }, { status: 404 })

    await admin.from("qrcodes").update({ destination_url: newUrl, updated_at: new Date().toISOString() }).eq("id", qrcodeId)

    await admin.from("links").update({ destination_url: newUrl, updated_at: new Date().toISOString() }).eq("qrcode_id", qrcodeId)

    return NextResponse.json({ success: true })
  } catch (error: any) {
    console.error("Error updating URL:", error)
    return NextResponse.json({ error: error.message || "Erro interno" }, { status: 500 })
  }
}
