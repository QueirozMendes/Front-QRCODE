import { NextResponse } from "next/server"
import { createClient } from "@supabase/supabase-js"

const ADMIN_EMAIL = process.env.NEXT_PUBLIC_SUPPORT_EMAIL || "gabrielmqueiroz12@gmail.com"

function getSupabaseAdmin() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY
  if (!url || !key) {
    throw new Error("Supabase environment variables not configured")
  }
  return createClient(url, key)
}

export async function POST(request: Request) {
  try {
    const data = await request.json()

    const supabase = getSupabaseAdmin()

    const { error: dbError } = await supabase.from("form_submissions").insert({
      form_type: data.formType,
      form_data: data.formData,
      email_sent: false,
      created_at: new Date().toISOString(),
    })

    if (dbError) {
      console.error("[v0] Error saving form submission:", dbError)
      return NextResponse.json({ error: "Erro ao salvar formulário" }, { status: 500 })
    }

    console.log("=".repeat(80))
    console.log(`📧 NOVA SUBMISSÃO DE FORMULÁRIO - ${data.formType}`)
    console.log("=".repeat(80))
    console.log(`Email destino: ${ADMIN_EMAIL}`)
    console.log(`Data: ${new Date().toLocaleString("pt-BR")}`)
    console.log(`Dados do formulário:`)
    console.log(JSON.stringify(data.formData, null, 2))
    console.log("=".repeat(80))

    return NextResponse.json({
      success: true,
      message: "Formulário recebido com sucesso! Entraremos em contato em breve.",
    })
  } catch (error) {
    console.error("[v0] Error processing form:", error)
    return NextResponse.json({ error: "Erro ao processar formulário" }, { status: 500 })
  }
}
