import { NextResponse } from "next/server"
import { saveContactSubmission, saveWebsiteLead } from "@/lib/replit-db"
import { sendNotificationEmail } from "@/lib/gmail"

export async function POST(request: Request) {
  try {
    const data = await request.json()
    const formData = data.formData || {}

    if (!data.formType) {
      return NextResponse.json({ error: "Tipo de formulário obrigatório" }, { status: 400 })
    }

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

    try {
      await sendNotificationEmail({
        formType: data.formType,
        formData: formData,
      })
    } catch (emailError) {
      console.error("Error sending email:", emailError)
    }

    try {
      await saveWebsiteLead({
        source: data.formType,
        name: formData.name || formData.nome || undefined,
        email: formData.email || undefined,
        phone: formData.phone || formData.telefone || undefined,
        company: formData.company || formData.empresa || undefined,
        message: formData.message || formData.mensagem || formData.subject || formData.assunto || undefined,
        tags: [data.formType, "website"],
      })
    } catch (leadError) {
      console.error("Error saving lead:", leadError)
    }

    return NextResponse.json({
      success: true,
      message: "Formulário recebido com sucesso! Entraremos em contato em breve.",
    })
  } catch (error) {
    console.error("Error processing form:", error)
    return NextResponse.json({ error: "Erro ao processar formulário" }, { status: 500 })
  }
}
