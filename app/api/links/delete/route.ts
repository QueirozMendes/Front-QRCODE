import { type NextRequest, NextResponse } from "next/server"
import { createClient } from "@supabase/supabase-js"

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

export async function POST(request: NextRequest) {
  try {
    const authHeader = request.headers.get("Authorization")
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return NextResponse.json({ error: "Não autenticado" }, { status: 401 })
    }

    const token = authHeader.split(" ")[1]
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
    const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!

    const supabaseAuth = createClient(supabaseUrl, supabaseAnonKey, {
      global: { headers: { Authorization: `Bearer ${token}` } },
    })

    const {
      data: { user },
      error: authError,
    } = await supabaseAuth.auth.getUser()

    if (authError || !user) {
      return NextResponse.json({ error: "Não autenticado" }, { status: 401 })
    }

    const { qrcodeId } = await request.json()
    if (!qrcodeId) {
      return NextResponse.json({ error: "ID do QR Code é obrigatório" }, { status: 400 })
    }

    const admin = getSupabaseAdmin()

    const { data: qrcode } = await admin
      .from("qrcodes")
      .select("id, user_id")
      .eq("id", qrcodeId)
      .single()

    if (!qrcode || qrcode.user_id !== user.id) {
      return NextResponse.json({ error: "QR Code não encontrado" }, { status: 404 })
    }

    await admin.from("scans").delete().eq("qrcode_id", qrcodeId)

    const { error } = await admin.from("qrcodes").delete().eq("id", qrcodeId)

    if (error) {
      console.error("Error deleting qrcode:", error)
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json({ success: true })
  } catch (error: any) {
    console.error("Error deleting link:", error)
    return NextResponse.json({ error: error.message || "Erro interno" }, { status: 500 })
  }
}
