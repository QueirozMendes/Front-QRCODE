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

    const { formId, apiKey } = await request.json()
    if (!formId || !apiKey) {
      return NextResponse.json({ error: "Campos obrigatórios faltando" }, { status: 400 })
    }

    const { data: form } = await admin
      .from("forms")
      .select("id, user_id, fields")
      .eq("id", formId)
      .single()

    if (!form || form.user_id !== user.id) {
      return NextResponse.json({ error: "Formulário não encontrado" }, { status: 404 })
    }

    const currentFields = form.fields || {}
    const updatedFields = {
      ...currentFields,
      _meta: {
        ...(currentFields._meta || {}),
        api_key: apiKey,
      },
    }

    const { error } = await admin
      .from("forms")
      .update({ fields: updatedFields })
      .eq("id", formId)

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("Error updating form key:", error)
    return NextResponse.json({ error: "Erro interno" }, { status: 500 })
  }
}
