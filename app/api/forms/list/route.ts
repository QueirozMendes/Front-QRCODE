import { type NextRequest, NextResponse } from "next/server"
import { createClient } from "@supabase/supabase-js"

function getSupabaseAdmin() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL!
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY!
  return createClient(url, key, {
    auth: { autoRefreshToken: false, persistSession: false },
  })
}

export async function GET(request: NextRequest) {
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

    const { data: forms, error } = await admin
      .from("forms")
      .select("*")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    const mappedForms = (forms || []).map((form: any) => {
      const meta = form.fields?._meta || {}
      return {
        ...form,
        fields: form.fields?.form_fields || form.fields || [],
        api_key: meta.api_key || null,
        qrcode_id: meta.qrcode_id || null,
        is_active: meta.active !== false,
        _meta_style: meta.style || null,
      }
    })

    return NextResponse.json({ forms: mappedForms })
  } catch (error) {
    console.error("Error fetching forms:", error)
    return NextResponse.json({ error: "Erro interno" }, { status: 500 })
  }
}
