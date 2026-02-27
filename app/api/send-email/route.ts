import { NextResponse } from "next/server"
import { saveContactSubmission } from "@/lib/replit-db"
import { sendNotificationEmail } from "@/lib/sendgrid"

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
      console.error("Error sending notification email:", emailError)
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
