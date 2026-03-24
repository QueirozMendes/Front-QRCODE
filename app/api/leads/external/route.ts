import { type NextRequest, NextResponse } from "next/server"
import { createClient } from "@supabase/supabase-js"
import { backupRow } from "@/lib/replit-db"

function getSupabaseAdmin() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY
  if (!url || !key) {
    throw new Error("Supabase environment variables not configured")
  }
  return createClient(url, key)
}

export async function POST(request: NextRequest) {
  try {
    const supabase = getSupabaseAdmin()

    const apiKey = request.headers.get("x-api-key") || request.nextUrl.searchParams.get("api_key")

    if (!apiKey) {
      return NextResponse.json(
        {
          error: "API key obrigatória. Envie no header 'x-api-key' ou como parâmetro '?api_key=SUA_CHAVE'.",
          docs: "Acesse o painel QR Flow > Leads > Formulários para obter sua chave de API.",
        },
        { status: 401 },
      )
    }

    const { data: allForms, error: formError } = await supabase
      .from("forms")
      .select("id, user_id, name, fields, submissions_count")

    if (formError) {
      console.error("Error fetching forms:", formError)
      return NextResponse.json({ error: "Erro interno do servidor." }, { status: 500 })
    }

    const form = allForms?.find((f: any) => f.fields?._meta?.api_key === apiKey)

    if (!form) {
      return NextResponse.json(
        { error: "Chave de API inválida. Verifique sua chave no painel QR Flow." },
        { status: 403 },
      )
    }

    const meta = form.fields?._meta || {}
    if (meta.active === false) {
      return NextResponse.json(
        { error: "Este formulário está desativado. Ative-o no painel QR Flow." },
        { status: 403 },
      )
    }

    const body = await request.json()
    const { name, email, phone, company, message } = body

    if (!email) {
      return NextResponse.json(
        { error: "O campo 'email' é obrigatório.", example: { email: "contato@empresa.com", name: "João Silva" } },
        { status: 400 },
      )
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(email)) {
      return NextResponse.json({ error: "Formato de email inválido." }, { status: 400 })
    }

    const qrcodeId = meta.qrcode_id || null

    const { data: lead, error: leadError } = await supabase
      .from("leads")
      .insert({
        user_id: form.user_id,
        qrcode_id: qrcodeId,
        form_id: form.id,
        name: name || null,
        email,
        phone: phone || null,
        company: company || null,
        message: message || null,
        source: "api_external",
      })
      .select("id, created_at")
      .single()

    if (leadError) {
      console.error("Error inserting external lead:", leadError)
      return NextResponse.json({ error: "Erro ao salvar o lead. Tente novamente." }, { status: 500 })
    }

    backupRow("leads", lead).catch(() => {})

    await supabase
      .from("forms")
      .update({ submissions_count: (form.submissions_count || 0) + 1 })
      .eq("id", form.id)

    return NextResponse.json({
      success: true,
      message: "Lead capturado com sucesso!",
      lead_id: lead.id,
      created_at: lead.created_at,
    })
  } catch (error: any) {
    console.error("External lead API error:", error)

    if (error instanceof SyntaxError) {
      return NextResponse.json(
        {
          error: "JSON inválido. Envie um JSON válido no corpo da requisição.",
          example: { email: "contato@empresa.com", name: "João Silva", phone: "(11) 99999-9999" },
        },
        { status: 400 },
      )
    }

    return NextResponse.json({ error: "Erro interno do servidor." }, { status: 500 })
  }
}

export async function GET() {
  return NextResponse.json({
    api: "QR Flow - API de Captura de Leads",
    version: "1.0",
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-api-key": "SUA_CHAVE_DE_API",
    },
    body_fields: {
      email: "(obrigatório) Email do lead",
      name: "(opcional) Nome completo",
      phone: "(opcional) Telefone",
      company: "(opcional) Empresa",
      message: "(opcional) Mensagem",
    },
    example_curl: `curl -X POST ${process.env.NEXT_PUBLIC_APP_URL || "https://seudominio.com"}/api/leads/external -H "Content-Type: application/json" -H "x-api-key: SUA_CHAVE" -d '{"email":"teste@email.com","name":"João"}'`,
  })
}
