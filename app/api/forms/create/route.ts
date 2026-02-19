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

    const body = await request.json()
    const { name, fields, qrcode_id, api_key } = body

    if (!name || !fields || !api_key) {
      return NextResponse.json({ error: "Campos obrigatórios faltando" }, { status: 400 })
    }

    const fieldsWithMeta = {
      form_fields: fields,
      _meta: {
        api_key,
        qrcode_id: qrcode_id || null,
        active: true,
      },
    }

    const { data, error } = await admin
      .from("forms")
      .insert({
        user_id: user.id,
        name,
        fields: fieldsWithMeta,
      })
      .select()
      .single()

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    const meta = data.fields?._meta || {}
    const form = {
      ...data,
      fields: data.fields?.form_fields || [],
      api_key: meta.api_key || api_key,
      qrcode_id: meta.qrcode_id || null,
      is_active: meta.active !== false,
    }

    return NextResponse.json({ form })
  } catch (error) {
    console.error("Error creating form:", error)
    return NextResponse.json({ error: "Erro interno" }, { status: 500 })
  }
}
