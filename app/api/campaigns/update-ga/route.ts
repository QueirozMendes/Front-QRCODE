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

    const { campaignId, gaTrackingId } = await request.json()
    if (!campaignId) return NextResponse.json({ error: "ID obrigatório" }, { status: 400 })

    const admin = getSupabaseAdmin()

    const { data: campaign } = await admin.from("campaigns").select("id").eq("id", campaignId).eq("user_id", user.id).single()
    if (!campaign) return NextResponse.json({ error: "Campanha não encontrada" }, { status: 404 })

    const { error } = await admin.from("campaigns").update({ ga_tracking_id: gaTrackingId || null, updated_at: new Date().toISOString() }).eq("id", campaignId)
    if (error) {
      if (error.message.includes("ga_tracking_id")) {
        console.log("ga_tracking_id column doesn't exist yet, skipping")
        return NextResponse.json({ success: true, note: "Column not yet available" })
      }
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json({ success: true })
  } catch (error: any) {
    console.error("Error updating GA:", error)
    return NextResponse.json({ error: error.message || "Erro interno" }, { status: 500 })
  }
}
