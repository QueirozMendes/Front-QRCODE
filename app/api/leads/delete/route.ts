import { type NextRequest, NextResponse } from "next/server"
import { createClient } from "@supabase/supabase-js"

function getSupabaseAdmin() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL!
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY!
  return createClient(url, key, {
    auth: { autoRefreshToken: false, persistSession: false },
  })
}

export async function POST(request: NextRequest) {
  try {
    const authHeader = request.headers.get("authorization")
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return NextResponse.json({ error: "Não autorizado" }, { status: 401 })
    }

    const token = authHeader.replace("Bearer ", "")
    const admin = getSupabaseAdmin()

    const { data: { user }, error: authError } = await admin.auth.getUser(token)
    if (authError || !user) {
      return NextResponse.json({ error: "Token inválido" }, { status: 401 })
    }

    const { leadId } = await request.json()
    if (!leadId) {
      return NextResponse.json({ error: "ID do lead obrigatório" }, { status: 400 })
    }

    const { data: lead } = await admin
      .from("leads")
      .select("id, user_id")
      .eq("id", leadId)
      .single()

    if (!lead || lead.user_id !== user.id) {
      return NextResponse.json({ error: "Lead não encontrado" }, { status: 404 })
    }

    const { error } = await admin
      .from("leads")
      .delete()
      .eq("id", leadId)

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("Error deleting lead:", error)
    return NextResponse.json({ error: "Erro interno" }, { status: 500 })
  }
}
