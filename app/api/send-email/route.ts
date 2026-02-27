import { NextResponse } from "next/server"
import { saveContactSubmission } from "@/lib/replit-db"

const ADMIN_EMAIL = process.env.NEXT_PUBLIC_SUPPORT_EMAIL || "gabrielmqueiroz12@gmail.com"
const OWNER_EMAIL = "gabrielmqueiroz12@gmail.com"

export async function POST(request: Request) {
  try {
    const data = await request.json()
    const formData = data.formData || {}

    try {
      await saveContactSubmission({
        form_type: data.formType,
        name: formData.name || formData.nome || null,
        email: formData.email || null,
        phone: formData.phone || formData.telefone || null,
        company: formData.company || formData.empresa || null,
        subject: formData.subject || formData.assunto || null,
        message: formData.message || formData.mensagem || null,
        priority: formData.priority || formData.prioridade || "normal",
        metadata: formData,
      })
    } catch (localDbError) {
      console.error("Error saving to local DB:", localDbError)
    }

    console.log("=".repeat(80))
    console.log(`NOVA SUBMISSAO DE FORMULARIO - ${data.formType}`)
    console.log("=".repeat(80))
    console.log(`Para: ${ADMIN_EMAIL}`)
    console.log(`CC: ${OWNER_EMAIL}`)
    console.log(`Data: ${new Date().toLocaleString("pt-BR")}`)
    console.log(`Dados:`)
    console.log(JSON.stringify(formData, null, 2))
    console.log("=".repeat(80))

    return NextResponse.json({
      success: true,
      message: "Formulário recebido com sucesso! Entraremos em contato em breve.",
    })
  } catch (error) {
    console.error("Error processing form:", error)
    return NextResponse.json({ error: "Erro ao processar formulário" }, { status: 500 })
  }
}
