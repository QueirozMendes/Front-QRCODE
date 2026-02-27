import nodemailer from "nodemailer"

const OWNER_EMAIL = "gabrielmqueiroz12@gmail.com"
const SENDER_NAME = "Contato QRFLOW - Site"

function getTransporter() {
  const password = process.env.GMAIL_APP_PASSWORD
  if (!password) {
    throw new Error("GMAIL_APP_PASSWORD not configured")
  }

  return nodemailer.createTransport({
    service: "gmail",
    auth: {
      user: OWNER_EMAIL,
      pass: password,
    },
  })
}

export async function sendNotificationEmail(data: {
  formType: string
  formData: Record<string, any>
}) {
  const transporter = getTransporter()

  const fieldLabels: Record<string, string> = {
    name: "Nome",
    nome: "Nome",
    email: "Email",
    phone: "Telefone",
    telefone: "Telefone",
    company: "Empresa",
    empresa: "Empresa",
    message: "Mensagem",
    mensagem: "Mensagem",
    subject: "Assunto",
    assunto: "Assunto",
    priority: "Prioridade",
    prioridade: "Prioridade",
  }

  const fields = Object.entries(data.formData)
    .filter(([_, v]) => v)
    .map(
      ([k, v]) =>
        `<tr><td style="padding:10px 16px;border-bottom:1px solid #f1f5f9;font-weight:600;color:#6b21a8;width:140px;">${fieldLabels[k] || k}</td><td style="padding:10px 16px;border-bottom:1px solid #f1f5f9;color:#334155;">${v}</td></tr>`
    )
    .join("")

  const contactName = data.formData.name || data.formData.nome || data.formData.email || "Visitante"

  const htmlContent = `
    <div style="font-family:'Segoe UI',Arial,sans-serif;max-width:600px;margin:0 auto;background:#ffffff;border-radius:16px;overflow:hidden;box-shadow:0 4px 24px rgba(0,0,0,0.08);">
      <div style="background:linear-gradient(135deg,#7c3aed,#a855f7,#c084fc);padding:32px 24px;text-align:center;">
        <h1 style="color:#ffffff;margin:0 0 4px 0;font-size:22px;font-weight:700;letter-spacing:-0.3px;">QR Flow</h1>
        <p style="color:#e9d5ff;margin:0;font-size:14px;">Nova notificacao do site</p>
      </div>
      <div style="padding:28px 24px;">
        <div style="background:#faf5ff;border-left:4px solid #7c3aed;padding:14px 18px;margin-bottom:24px;border-radius:0 10px 10px 0;">
          <p style="margin:0;font-size:13px;color:#7c3aed;font-weight:600;text-transform:uppercase;letter-spacing:0.5px;">${data.formType}</p>
        </div>
        <table style="width:100%;border-collapse:collapse;margin-bottom:24px;background:#f8fafc;border-radius:10px;overflow:hidden;">
          ${fields}
        </table>
        <div style="border-top:1px solid #e2e8f0;padding-top:16px;text-align:center;">
          <p style="color:#94a3b8;font-size:11px;margin:0;">
            Enviado em ${new Date().toLocaleString("pt-BR")} | qrflow.com.br
          </p>
        </div>
      </div>
    </div>
  `

  const info = await transporter.sendMail({
    from: `"${SENDER_NAME}" <${OWNER_EMAIL}>`,
    to: OWNER_EMAIL,
    subject: `[QR Flow] ${data.formType} - ${contactName}`,
    html: htmlContent,
  })

  console.log(`Email enviado: ${info.messageId} - ${data.formType} - ${contactName}`)
  return true
}
