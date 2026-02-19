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

    const { campaignId } = await request.json()
    if (!campaignId) return NextResponse.json({ error: "ID da campanha obrigatório" }, { status: 400 })

    const admin = getSupabaseAdmin()

    const { data: campaign } = await admin.from("campaigns").select("id").eq("id", campaignId).eq("user_id", user.id).single()
    if (!campaign) return NextResponse.json({ error: "Campanha não encontrada" }, { status: 404 })

    await admin.from("scans").delete().eq("campaign_id", campaignId)
    await admin.from("leads").delete().eq("campaign_id", campaignId)

    const { data: qrcodes } = await admin.from("qrcodes").select("id").eq("campaign_id", campaignId)
    if (qrcodes && qrcodes.length > 0) {
      const qrIds = qrcodes.map((q: any) => q.id)
      await admin.from("links").delete().in("qrcode_id", qrIds)
      await admin.from("qrcodes").delete().eq("campaign_id", campaignId)
    }

    await admin.from("campaigns").delete().eq("id", campaignId)

    return NextResponse.json({ success: true })
  } catch (error: any) {
    console.error("Error deleting campaign:", error)
    return NextResponse.json({ error: error.message || "Erro interno" }, { status: 500 })
  }
}
