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
    if (!user) return NextResponse.json({ error: "Não autenticado" }, { status: 401 })

    const admin = getSupabaseAdmin()
    const { data: config } = await admin
      .from("whatsapp_config")
      .select("*")
      .eq("user_id", user.id)
      .maybeSingle()

    return NextResponse.json({ config: config || null })
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = await getAuthUser(request)
    if (!user) return NextResponse.json({ error: "Não autenticado" }, { status: 401 })

    const body = await request.json()
    const { phone_number, api_provider, notifications_enabled, notify_on_scan, notify_on_lead, notify_on_milestone, message_templates } = body

    const admin = getSupabaseAdmin()

    const { data: existing } = await admin
      .from("whatsapp_config")
      .select("id")
      .eq("user_id", user.id)
      .maybeSingle()

    const configData = {
      user_id: user.id,
      phone_number: phone_number || null,
      api_provider: api_provider || "manual",
      notifications_enabled: notifications_enabled !== false,
      notify_on_scan: notify_on_scan || false,
      notify_on_lead: notify_on_lead !== false,
      notify_on_milestone: notify_on_milestone !== false,
      message_templates: message_templates || [],
      is_connected: !!phone_number,
      updated_at: new Date().toISOString(),
    }

    let result
    if (existing) {
      const { data, error } = await admin
        .from("whatsapp_config")
        .update(configData)
        .eq("id", existing.id)
        .select()
        .single()
      if (error) throw error
      result = data
    } else {
      const { data, error } = await admin
        .from("whatsapp_config")
        .insert(configData)
        .select()
        .single()
      if (error) throw error
      result = data
    }

    return NextResponse.json({ config: result })
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}
