import { type NextRequest, NextResponse } from "next/server"
import { createClient } from "@supabase/supabase-js"
import { backupRow } from "@/lib/replit-db"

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
    if (authError || !user) {
      console.error("Auth error:", authError)
      return NextResponse.json({ error: "Não autenticado" }, { status: 401 })
    }

    const { qrcodeId, newUrl } = await request.json()
    if (!qrcodeId || !newUrl) {
      return NextResponse.json({ error: "ID do QR Code e nova URL são obrigatórios" }, { status: 400 })
    }

    const admin = getSupabaseAdmin()

    const { data: qrcode, error: findError } = await admin
      .from("qrcodes")
      .select("id, user_id, short_code")
      .eq("id", qrcodeId)
      .single()

    if (findError || !qrcode) {
      console.error("QR code not found:", findError, "qrcodeId:", qrcodeId, "userId:", user.id)
      return NextResponse.json({ error: "QR Code não encontrado" }, { status: 404 })
    }

    if (qrcode.user_id !== user.id) {
      console.error("User mismatch: qrcode.user_id=", qrcode.user_id, "user.id=", user.id)
      return NextResponse.json({ error: "Sem permissão para editar este QR Code" }, { status: 403 })
    }

    const { data: updateData, error: updateError } = await admin
      .from("qrcodes")
      .update({ destination_url: newUrl })
      .eq("id", qrcodeId)
      .select("id, destination_url, short_code")

    if (updateError) {
      console.error("Error updating qrcode:", updateError)
      return NextResponse.json({ error: "Erro ao atualizar QR Code: " + updateError.message }, { status: 500 })
    }

    console.log("QR code updated successfully:", updateData)

    const { error: linkError } = await admin
      .from("links")
      .update({ destination_url: newUrl })
      .eq("qrcode_id", qrcodeId)

    if (linkError) {
      console.log("Links table update note:", linkError.message)
    }

    const { data: verify } = await admin
      .from("qrcodes")
      .select("*")
      .eq("id", qrcodeId)
      .single()

    console.log("Verification - URL after update:", verify?.destination_url)

    if (verify) backupRow("qrcodes", verify).catch(() => {})

    return NextResponse.json({ 
      success: true, 
      updated: updateData,
      verified_url: verify?.destination_url 
    })
  } catch (error: any) {
    console.error("Error updating URL:", error)
    return NextResponse.json({ error: error.message || "Erro interno" }, { status: 500 })
  }
}
