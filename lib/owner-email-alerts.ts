import { sendEmail } from "./gmail"

const OWNER_EMAIL = "gabrielmqueiroz12@gmail.com"
const ADMIN_URL = "https://qrflow.com.br/dashboard/admin"

function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, char => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  })[char]!)
}

async function sendOwnerAlert(kind: "support" | "signup", title: string, lines: string[]): Promise<boolean> {
  if (process.env.OWNER_EMAIL_ALERTS_ENABLED !== "true") return false
  try {
    const info = await sendEmail({
      to: OWNER_EMAIL,
      subject: `QRFlow — ${title}`,
      text: [...lines, "", `Acompanhar no painel: ${ADMIN_URL}`].join("\n"),
      html: `<h2>${escapeHtml(title)}</h2>${lines.map(line => `<p>${escapeHtml(line)}</p>`).join("")}<p><a href="${ADMIN_URL}">Acompanhar no painel QRFlow</a></p>`,
    })
    if (!info.accepted?.some(address => String(address).toLowerCase() === OWNER_EMAIL) || info.rejected?.length) {
      throw new Error("owner_email_not_accepted")
    }
    console.info("[owner-email-alert] accepted", kind)
    return true
  } catch {
    // The message/account is already saved. A mail failure must not encourage a duplicate submission.
    console.error("[owner-email-alert] delivery failed", kind)
    return false
  }
}

export function notifyOwnerOfSupportMessage(data: { senderEmail: string; message: string }): Promise<boolean> {
  const preview = data.message.trim().slice(0, 500)
  return sendOwnerAlert("support", "Nova mensagem no suporte", [
    `Um usuário enviou uma mensagem no suporte da QRFlow.`,
    `Usuário: ${data.senderEmail}`,
    `Mensagem: ${preview}${data.message.trim().length > 500 ? "…" : ""}`,
    "Responda pelo painel para manter a conversa registrada no sistema.",
  ])
}

export function notifyOwnerOfNewUser(data: {
  name: string; email: string; source: "email" | "google" | "admin"
}): Promise<boolean> {
  const source = { email: "Cadastro pelo site", google: "Cadastro com Google", admin: "Cadastro pela administração" }[data.source]
  return sendOwnerAlert("signup", "Novo usuário cadastrado", [
    "Uma nova conta foi criada na QRFlow.",
    `Nome: ${data.name}`,
    `E-mail: ${data.email}`,
    `Origem: ${source}`,
  ])
}
