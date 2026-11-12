import nodemailer from "nodemailer"

const OWNER_EMAIL = "gabrielmqueiroz12@gmail.com"
const SENDER_NAME = "Contato QRFLOW - Site"

// Se as credenciais do Zoho estiverem configuradas, envia pelo email profissional
// (ex.: contato@qrflow.com.br). Caso contrário, usa o Gmail como antes.
function usingZoho(): boolean {
  return !!(process.env.ZOHO_MAIL_USER && process.env.ZOHO_MAIL_PASSWORD)
}

function getFromEmail(): string {
  return usingZoho() ? (process.env.ZOHO_MAIL_USER as string) : OWNER_EMAIL
}

function getTransporter() {
  if (usingZoho()) {
    return nodemailer.createTransport({
      connectionTimeout: 30000,
      greetingTimeout: 30000,
      socketTimeout: 30000,
      host: "smtp.zoho.com",
      port: 465,
      secure: true,
      auth: {
        user: process.env.ZOHO_MAIL_USER,
        pass: process.env.ZOHO_MAIL_PASSWORD,
      },
    })
  }

  const password = process.env.GMAIL_APP_PASSWORD
  if (!password) {
    throw new Error("GMAIL_APP_PASSWORD not configured")
  }

  return nodemailer.createTransport({
      connectionTimeout: 30000,
      greetingTimeout: 30000,
      socketTimeout: 30000,
    service: "gmail",
    auth: {
      user: OWNER_EMAIL,
      pass: password,
    },
  })
}

export async function sendWelcomeEmail(data: {
  to: string
  userName: string
  tempPassword: string
  subscription: string
  trialDays?: number
}) {
  const transporter = getTransporter()

  const planLabels: Record<string, string> = {
    trial: `Trial (${data.trialDays || 7} dias grátis)`,
    start: "Start — R$29/mês",
    avancado: "Avançado — R$79/mês",
    master_hub: "Master Hub — R$199/mês",
  }

  const html = `
    <div style="font-family:'Segoe UI',Arial,sans-serif;max-width:600px;margin:0 auto;background:#ffffff;border-radius:16px;overflow:hidden;box-shadow:0 4px 24px rgba(0,0,0,0.08);">
      <div style="background:linear-gradient(135deg,#1e1b4b,#4c1d95);padding:36px 28px;text-align:center;">
        <div style="width:56px;height:56px;background:rgba(255,255,255,0.15);border-radius:14px;display:inline-flex;align-items:center;justify-content:center;margin-bottom:16px;">
          <span style="font-size:28px;">🎉</span>
        </div>
        <h1 style="color:#ffffff;margin:0 0 6px 0;font-size:24px;font-weight:800;letter-spacing:-0.3px;">Sua conta está pronta!</h1>
        <p style="color:rgba(255,255,255,0.65);margin:0;font-size:14px;">QR Flow — Acesso liberado</p>
      </div>

      <div style="padding:32px 28px;">
        <p style="color:#1e293b;font-size:16px;margin:0 0 6px 0;">Olá, <strong>${data.userName.split(" ")[0]}</strong>!</p>
        <p style="color:#475569;font-size:15px;line-height:1.7;margin:0 0 24px 0;">
          Sua conta no <strong>QR Flow</strong> foi criada. Use as credenciais abaixo para fazer seu primeiro acesso.
        </p>

        <div style="background:#f8fafc;border:2px solid #e2e8f0;border-radius:14px;padding:24px;margin-bottom:24px;">
          <table style="width:100%;border-collapse:collapse;">
            <tr>
              <td style="padding:10px 0;color:#64748b;font-weight:600;font-size:14px;width:100px;">Login:</td>
              <td style="padding:10px 0;color:#1e293b;font-size:14px;font-weight:700;">${data.to}</td>
            </tr>
            <tr>
              <td style="padding:10px 0;color:#64748b;font-weight:600;font-size:14px;border-top:1px solid #f1f5f9;">Senha:</td>
              <td style="padding:10px 0;border-top:1px solid #f1f5f9;">
                <span style="background:#faf5ff;border:2px solid #c084fc;color:#4c1d95;font-family:monospace;font-size:18px;font-weight:800;padding:6px 14px;border-radius:8px;letter-spacing:2px;">${data.tempPassword}</span>
              </td>
            </tr>
            <tr>
              <td style="padding:10px 0;color:#64748b;font-weight:600;font-size:14px;border-top:1px solid #f1f5f9;">Plano:</td>
              <td style="padding:10px 0;color:#7c3aed;font-size:14px;font-weight:700;border-top:1px solid #f1f5f9;">${planLabels[data.subscription] || data.subscription}</td>
            </tr>
          </table>
        </div>

        <div style="background:#fffbeb;border:1px solid #fde68a;border-radius:12px;padding:16px 20px;margin-bottom:28px;">
          <p style="color:#92400e;font-size:13px;font-weight:700;margin:0 0 4px 0;">⚠️ Importante</p>
          <p style="color:#78350f;font-size:13px;margin:0;line-height:1.6;">
            Ao fazer login, você será solicitado a <strong>criar uma senha pessoal</strong>. A senha acima é temporária e funcionará apenas no primeiro acesso.
          </p>
        </div>

        <div style="text-align:center;margin-bottom:28px;">
          <a href="https://qrflow.com.br/login"
            style="display:inline-block;background:linear-gradient(135deg,#7c3aed,#a855f7);color:#ffffff;text-decoration:none;padding:14px 36px;border-radius:12px;font-weight:700;font-size:16px;letter-spacing:0.2px;">
            Acessar o QR Flow →
          </a>
        </div>

        <div style="background:#f8fafc;border-radius:12px;padding:16px 20px;text-align:center;">
          <p style="color:#64748b;font-size:13px;margin:0 0 8px 0;">Precisa de ajuda? Fale conosco:</p>
          <a href="https://wa.me/5511960926422"
            style="display:inline-block;background:#25D366;color:#ffffff;font-size:14px;font-weight:600;padding:10px 24px;border-radius:8px;text-decoration:none;">
            💬 WhatsApp: (11) 96092-6422
          </a>
        </div>
      </div>

      <div style="background:#f8fafc;border-top:1px solid #e2e8f0;padding:16px 28px;text-align:center;">
        <p style="color:#94a3b8;font-size:12px;margin:0;">QR Flow · <a href="https://qrflow.com.br" style="color:#7c3aed;">qrflow.com.br</a></p>
      </div>
    </div>
  `

  const info = await transporter.sendMail({
    from: `"QR Flow" <${getFromEmail()}>`,
    to: data.to,
    subject: "🎉 Sua conta no QR Flow está pronta — Acesse agora",
    html,
  })

  console.log(`Welcome email sent: ${info.messageId} to ${data.to}`)
  return true
}

export async function sendSignupWelcomeEmail(data: {
  to: string
  userName: string
  trialDays?: number
}) {
  const transporter = getTransporter()
  const firstName = data.userName.split(" ")[0]
  const days = data.trialDays || 7

  const html = `
    <div style="font-family:'Segoe UI',Arial,sans-serif;max-width:600px;margin:0 auto;background:#ffffff;border-radius:16px;overflow:hidden;box-shadow:0 4px 24px rgba(0,0,0,0.08);">
      <div style="background:linear-gradient(135deg,#1e1b4b,#4c1d95);padding:36px 28px;text-align:center;">
        <div style="width:56px;height:56px;background:rgba(255,255,255,0.15);border-radius:14px;display:inline-flex;align-items:center;justify-content:center;margin-bottom:16px;">
          <span style="font-size:28px;">🎉</span>
        </div>
        <h1 style="color:#ffffff;margin:0 0 6px 0;font-size:24px;font-weight:800;letter-spacing:-0.3px;">Bem-vindo ao QR Flow!</h1>
        <p style="color:rgba(255,255,255,0.65);margin:0;font-size:14px;">Sua conta foi criada com sucesso</p>
      </div>

      <div style="padding:32px 28px;">
        <p style="color:#1e293b;font-size:16px;margin:0 0 6px 0;">Olá, <strong>${firstName}</strong>!</p>
        <p style="color:#475569;font-size:15px;line-height:1.7;margin:0 0 24px 0;">
          Sua conta no <strong>QR Flow</strong> está pronta. Você tem <strong>${days} dias grátis</strong> para explorar todos os recursos: QR Codes dinâmicos, campanhas, rastreamento de scans e muito mais.
        </p>

        <div style="background:#f8fafc;border:2px solid #e2e8f0;border-radius:14px;padding:20px 24px;margin-bottom:24px;">
          <p style="color:#64748b;font-size:13px;font-weight:600;margin:0 0 6px 0;">Seu login:</p>
          <p style="color:#1e293b;font-size:15px;font-weight:700;margin:0;">${data.to}</p>
          <p style="color:#94a3b8;font-size:12px;margin:8px 0 0 0;">Use a senha que você escolheu no cadastro.</p>
        </div>

        <div style="text-align:center;margin-bottom:28px;">
          <a href="https://qrflow.com.br/dashboard/criar"
            style="display:inline-block;background:linear-gradient(135deg,#7c3aed,#a855f7);color:#ffffff;text-decoration:none;padding:14px 36px;border-radius:12px;font-weight:700;font-size:16px;letter-spacing:0.2px;">
            Criar meu primeiro QR Code →
          </a>
        </div>

        <div style="background:#f8fafc;border-radius:12px;padding:16px 20px;text-align:center;">
          <p style="color:#64748b;font-size:13px;margin:0 0 8px 0;">Precisa de ajuda? Fale conosco:</p>
          <a href="https://wa.me/5511960926422"
            style="display:inline-block;background:#25D366;color:#ffffff;font-size:14px;font-weight:600;padding:10px 24px;border-radius:8px;text-decoration:none;">
            💬 WhatsApp: (11) 96092-6422
          </a>
        </div>
      </div>

      <div style="background:#f8fafc;border-top:1px solid #e2e8f0;padding:16px 28px;text-align:center;">
        <p style="color:#94a3b8;font-size:12px;margin:0;">QR Flow · <a href="https://qrflow.com.br" style="color:#7c3aed;">qrflow.com.br</a></p>
      </div>
    </div>
  `

  const info = await transporter.sendMail({
    from: `"QR Flow" <${getFromEmail()}>`,
    to: data.to,
    subject: `🎉 Bem-vindo ao QR Flow, ${firstName}! Seus ${days} dias grátis começaram`,
    html,
  })

  console.log(`Signup welcome email sent: ${info.messageId} to ${data.to}`)
  return true
}

export async function sendEmail(data: {
  to: string
  subject: string
  html: string
  text?: string
  attachments?: Array<{ filename: string; content: Buffer; contentType?: string }>
}) {
  const transporter = getTransporter()
  const info = await transporter.sendMail({
    from: `"QR Flow" <${getFromEmail()}>`,
    to: data.to,
    subject: data.subject,
    html: data.html,
    text: data.text,
    attachments: data.attachments,
  })
  return info
}

export async function sendTeamInviteEmail(data: {
  inviteeEmail: string
  ownerName: string
  ownerEmail: string
  role: string
  permissions: Record<string, boolean>
  inviteCode: string
}) {
  const transporter = getTransporter()

  const roleLabels: Record<string, string> = {
    admin: "Administrador",
    member: "Membro",
    viewer: "Visualizador",
  }

  const permissionLabels: Record<string, string> = {
    can_create_qr: "Criar QR Codes",
    can_edit_qr: "Editar QR Codes",
    can_delete_qr: "Excluir QR Codes",
    can_view_analytics: "Ver Analytics",
    can_manage_leads: "Gerenciar Leads",
    can_manage_team: "Gerenciar Equipe",
  }

  const activePermissions = Object.entries(data.permissions || {})
    .filter(([_, v]) => v)
    .map(([k]) => permissionLabels[k] || k)
    .join(", ")

  const signupLink = `https://qrflow.com.br/cadastro?invite=${data.inviteCode}`

  const htmlContent = `
    <div style="font-family:'Segoe UI',Arial,sans-serif;max-width:600px;margin:0 auto;background:#ffffff;border-radius:16px;overflow:hidden;box-shadow:0 4px 24px rgba(0,0,0,0.08);">
      <div style="background:linear-gradient(135deg,#7c3aed,#a855f7,#c084fc);padding:32px 24px;text-align:center;">
        <h1 style="color:#ffffff;margin:0 0 4px 0;font-size:24px;font-weight:700;">QR Flow</h1>
        <p style="color:#e9d5ff;margin:0;font-size:14px;">Convite para equipe</p>
      </div>
      <div style="padding:28px 24px;">
        <h2 style="color:#1e293b;font-size:20px;margin:0 0 16px 0;">Voce foi convidado!</h2>
        <p style="color:#475569;font-size:15px;line-height:1.6;margin:0 0 20px 0;">
          <strong>${data.ownerName || data.ownerEmail}</strong> convidou voce para fazer parte da equipe no <strong>QR Flow</strong>.
        </p>
        <div style="background:#faf5ff;border-radius:12px;padding:20px;margin-bottom:24px;">
          <table style="width:100%;border-collapse:collapse;">
            <tr>
              <td style="padding:8px 0;color:#7c3aed;font-weight:600;width:120px;">Funcao:</td>
              <td style="padding:8px 0;color:#334155;">${roleLabels[data.role] || data.role}</td>
            </tr>
            <tr>
              <td style="padding:8px 0;color:#7c3aed;font-weight:600;">Permissoes:</td>
              <td style="padding:8px 0;color:#334155;">${activePermissions || "Basicas"}</td>
            </tr>
            <tr>
              <td style="padding:8px 0;color:#7c3aed;font-weight:600;">Convidado por:</td>
              <td style="padding:8px 0;color:#334155;">${data.ownerEmail}</td>
            </tr>
          </table>
        </div>
        <div style="background:#f0fdf4;border:2px dashed #22c55e;border-radius:12px;padding:20px;margin-bottom:24px;text-align:center;">
          <p style="color:#15803d;font-size:13px;font-weight:600;margin:0 0 8px 0;text-transform:uppercase;letter-spacing:0.5px;">Seu codigo de convite</p>
          <p style="color:#166534;font-size:28px;font-weight:800;margin:0;letter-spacing:4px;font-family:monospace;">${data.inviteCode}</p>
          <p style="color:#6b7280;font-size:12px;margin:8px 0 0 0;">Use este codigo ao criar sua conta</p>
        </div>
        <div style="text-align:center;margin-bottom:24px;">
          <a href="${signupLink}" style="display:inline-block;background:linear-gradient(135deg,#7c3aed,#a855f7);color:#ffffff;text-decoration:none;padding:14px 32px;border-radius:10px;font-weight:600;font-size:16px;">
            Criar minha conta
          </a>
          <p style="color:#94a3b8;font-size:12px;margin:10px 0 0 0;">O codigo sera preenchido automaticamente ao clicar no botao</p>
        </div>
        <p style="color:#94a3b8;font-size:13px;text-align:center;margin:0;">
          Se voce nao reconhece este convite, pode ignorar este email.
        </p>
        <div style="border-top:1px solid #e2e8f0;padding-top:16px;margin-top:20px;text-align:center;">
          <p style="color:#94a3b8;font-size:11px;margin:0;">
            Enviado em ${new Date().toLocaleString("pt-BR")} | qrflow.com.br
          </p>
        </div>
      </div>
    </div>
  `

  const info = await transporter.sendMail({
    from: `"QR Flow - Convite" <${getFromEmail()}>`,
    to: data.inviteeEmail,
    subject: `[QR Flow] Voce foi convidado para a equipe de ${data.ownerName || data.ownerEmail}`,
    html: htmlContent,
  })

  console.log(`Email de convite enviado: ${info.messageId} - ${data.inviteeEmail} - Codigo: ${data.inviteCode}`)
  return true
}

export async function sendWhatsAppConfigEmail(data: {
  userEmail: string
  userName: string
  phoneNumber: string
}) {
  const transporter = getTransporter()

  const formattedPhone = data.phoneNumber.replace(/(\d{2})(\d{5})(\d{4})/, "($1) $2-$3")

  const htmlContent = `
    <div style="font-family:'Segoe UI',Arial,sans-serif;max-width:600px;margin:0 auto;background:#ffffff;border-radius:16px;overflow:hidden;box-shadow:0 4px 24px rgba(0,0,0,0.08);">
      <div style="background:linear-gradient(135deg,#25D366,#128C7E);padding:32px 24px;text-align:center;">
        <h1 style="color:#ffffff;margin:0 0 4px 0;font-size:24px;font-weight:700;">QR Flow</h1>
        <p style="color:rgba(255,255,255,0.85);margin:0;font-size:14px;">Integracao WhatsApp</p>
      </div>
      <div style="padding:28px 24px;">
        <div style="background:#f0fdf4;border:2px solid #22c55e;border-radius:12px;padding:20px;margin-bottom:24px;text-align:center;">
          <div style="width:48px;height:48px;background:#22c55e;border-radius:50%;display:inline-flex;align-items:center;justify-content:center;margin-bottom:12px;">
            <span style="color:white;font-size:24px;">&#10003;</span>
          </div>
          <h2 style="color:#15803d;font-size:20px;margin:0 0 8px 0;">WhatsApp Conectado!</h2>
          <p style="color:#166534;font-size:14px;margin:0;">Sua integracao foi configurada com sucesso.</p>
        </div>
        <div style="background:#f8fafc;border-radius:12px;padding:20px;margin-bottom:24px;">
          <table style="width:100%;border-collapse:collapse;">
            <tr>
              <td style="padding:10px 0;color:#64748b;font-weight:600;width:140px;">Numero:</td>
              <td style="padding:10px 0;color:#1e293b;font-weight:700;">+55 ${formattedPhone}</td>
            </tr>
            <tr>
              <td style="padding:10px 0;color:#64748b;font-weight:600;">Status:</td>
              <td style="padding:10px 0;color:#22c55e;font-weight:700;">Conectado</td>
            </tr>
            <tr>
              <td style="padding:10px 0;color:#64748b;font-weight:600;">Conta:</td>
              <td style="padding:10px 0;color:#1e293b;">${data.userName || data.userEmail}</td>
            </tr>
          </table>
        </div>
        <div style="background:#faf5ff;border-radius:12px;padding:16px 20px;margin-bottom:24px;">
          <p style="color:#7c3aed;font-size:13px;font-weight:600;margin:0 0 8px 0;">O que voce pode fazer agora:</p>
          <ul style="color:#475569;font-size:13px;margin:0;padding-left:18px;line-height:1.8;">
            <li>Receber notificacoes quando QR Codes forem escaneados</li>
            <li>Ser avisado sobre novos leads capturados</li>
            <li>Acompanhar metas de escaneamento em tempo real</li>
            <li>Criar templates de mensagens personalizadas</li>
          </ul>
        </div>
        <div style="text-align:center;margin-bottom:24px;">
          <a href="https://qrflow.com.br/dashboard/whatsapp" style="display:inline-block;background:linear-gradient(135deg,#25D366,#128C7E);color:#ffffff;text-decoration:none;padding:14px 32px;border-radius:10px;font-weight:600;font-size:16px;">
            Gerenciar WhatsApp
          </a>
        </div>
        <div style="border-top:1px solid #e2e8f0;padding-top:16px;text-align:center;">
          <p style="color:#94a3b8;font-size:11px;margin:0;">
            Enviado em ${new Date().toLocaleString("pt-BR")} | qrflow.com.br
          </p>
        </div>
      </div>
    </div>
  `

  const info = await transporter.sendMail({
    from: `"QR Flow" <${getFromEmail()}>`,
    to: data.userEmail,
    subject: "[QR Flow] WhatsApp conectado com sucesso",
    html: htmlContent,
  })

  console.log(`Email WhatsApp config enviado: ${info.messageId} - ${data.userEmail}`)
  return true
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
    from: `"${SENDER_NAME}" <${getFromEmail()}>`,
    to: OWNER_EMAIL,
    subject: `[QR Flow] ${data.formType} - ${contactName}`,
    html: htmlContent,
  })

  console.log(`Email enviado: ${info.messageId} - ${data.formType} - ${contactName}`)
  return true
}

export async function sendTrialExtensionEmail(data: {
  to: string
  userName: string
  trialDays: number
  trialEndsAt: string
}) {
  const transporter = getTransporter()
  const html = `
    <div style="font-family:'Segoe UI',Arial,sans-serif;max-width:600px;margin:0 auto;background:#ffffff;border-radius:16px;overflow:hidden;box-shadow:0 4px 24px rgba(0,0,0,0.08);">
      <div style="background:linear-gradient(135deg,#7c3aed,#a855f7,#c084fc);padding:32px 24px;text-align:center;">
        <div style="width:64px;height:64px;background:rgba(255,255,255,0.2);border-radius:50%;display:inline-flex;align-items:center;justify-content:center;margin-bottom:16px;">
          <span style="font-size:32px;">🎁</span>
        </div>
        <h1 style="color:#ffffff;margin:0 0 6px 0;font-size:22px;font-weight:700;">Boas notícias, ${data.userName.split(" ")[0]}!</h1>
        <p style="color:#e9d5ff;margin:0;font-size:14px;">QR Flow — Período de teste estendido</p>
      </div>

      <div style="padding:32px 28px;">
        <p style="color:#1e293b;font-size:16px;margin:0 0 16px 0;">Olá, <strong>${data.userName}</strong>!</p>

        <p style="color:#475569;font-size:15px;line-height:1.7;margin:0 0 24px 0;">
          Temos uma boa notícia para você! Seu período de teste na plataforma <strong>QR Flow</strong> foi estendido por mais <strong>${data.trialDays} dias</strong> para que você possa continuar explorando todos os recursos.
        </p>

        <div style="background:#faf5ff;border:2px solid #c084fc;border-radius:12px;padding:20px;margin:0 0 24px 0;text-align:center;">
          <p style="color:#7c3aed;font-size:13px;font-weight:700;margin:0 0 6px 0;text-transform:uppercase;letter-spacing:0.5px;">Seu acesso agora vai até</p>
          <p style="color:#4c1d95;font-size:26px;font-weight:800;margin:0;">${data.trialEndsAt}</p>
        </div>

        <div style="background:#f0fdf4;border:1px solid #bbf7d0;border-radius:12px;padding:18px;margin:0 0 28px 0;">
          <p style="color:#166534;font-size:14px;font-weight:600;margin:0 0 10px 0;">✅ O que você pode fazer nesse período:</p>
          <ul style="color:#15803d;font-size:14px;line-height:1.9;margin:0;padding-left:20px;">
            <li>Criar QR Codes dinâmicos personalizados</li>
            <li>Acompanhar scans e análises em tempo real</li>
            <li>Capturar leads com formulários integrados</li>
            <li>Testar todas as 20 templates de design</li>
          </ul>
        </div>

        <div style="text-align:center;margin-bottom:24px;">
          <a href="https://qrflow.com.br/login" style="display:inline-block;background:linear-gradient(135deg,#7c3aed,#a855f7);color:#ffffff;font-size:16px;font-weight:700;padding:14px 36px;border-radius:12px;text-decoration:none;">
            Acessar minha conta →
          </a>
        </div>

        <div style="background:#f8fafc;border-radius:12px;padding:16px 20px;text-align:center;">
          <p style="color:#64748b;font-size:13px;margin:0 0 8px 0;">Tem alguma dúvida? Fale diretamente comigo:</p>
          <a href="https://wa.me/5511960926422" style="display:inline-block;background:#25D366;color:#ffffff;font-size:14px;font-weight:600;padding:10px 24px;border-radius:8px;text-decoration:none;">
            💬 WhatsApp: (11) 96092-6422
          </a>
        </div>
      </div>

      <div style="background:#f8fafc;border-top:1px solid #e2e8f0;padding:16px 28px;text-align:center;">
        <p style="color:#94a3b8;font-size:12px;margin:0;">QR Flow · <a href="https://qrflow.com.br" style="color:#7c3aed;">qrflow.com.br</a></p>
      </div>
    </div>
  `
  await transporter.sendMail({
    from: `"QR Flow" <${getFromEmail()}>`,
    to: data.to,
    subject: `🎁 Seu teste no QR Flow foi estendido por mais ${data.trialDays} dias!`,
    html,
  })
}

export async function sendQrBlockedEmail(data: {
  to: string
  userName: string
  campaignName: string
  trialEndedAt: string
}) {
  const transporter = getTransporter()
  const html = `
    <div style="font-family:'Segoe UI',Arial,sans-serif;max-width:600px;margin:0 auto;background:#ffffff;border-radius:16px;overflow:hidden;box-shadow:0 4px 24px rgba(0,0,0,0.08);">
      <div style="background:linear-gradient(135deg,#ef4444,#f97316);padding:32px 24px;text-align:center;">
        <div style="width:64px;height:64px;background:rgba(255,255,255,0.2);border-radius:50%;display:inline-flex;align-items:center;justify-content:center;margin-bottom:16px;">
          <span style="font-size:32px;">⚠️</span>
        </div>
        <h1 style="color:#ffffff;margin:0 0 6px 0;font-size:22px;font-weight:700;">Seu QR Code foi bloqueado</h1>
        <p style="color:#fed7aa;margin:0;font-size:14px;">QR Flow — Aviso importante</p>
      </div>

      <div style="padding:32px 28px;">
        <p style="color:#1e293b;font-size:16px;margin:0 0 16px 0;">Olá, <strong>${data.userName}</strong>!</p>

        <p style="color:#475569;font-size:15px;line-height:1.7;margin:0 0 20px 0;">
          Seu período de teste gratuito <strong>encerrou em ${data.trialEndedAt}</strong>. Por isso, o QR code da campanha <strong>"${data.campaignName}"</strong> foi temporariamente bloqueado.
        </p>

        <div style="background:#fef2f2;border:1px solid #fecaca;border-radius:12px;padding:18px;margin:0 0 24px 0;">
          <p style="color:#991b1b;font-size:14px;font-weight:600;margin:0 0 8px 0;">O que está acontecendo?</p>
          <ul style="color:#7f1d1d;font-size:14px;line-height:1.8;margin:0;padding-left:20px;">
            <li>Quem tentar escanear seu QR code verá uma página de bloqueio</li>
            <li>Seus dados, campanhas e histórico estão preservados</li>
            <li>A reativação é imediata após o pagamento</li>
          </ul>
        </div>

        <div style="background:#f0fdf4;border:1px solid #bbf7d0;border-radius:12px;padding:18px;margin:0 0 28px 0;">
          <p style="color:#166534;font-size:14px;font-weight:600;margin:0 0 8px 0;">✅ Como reativar agora</p>
          <p style="color:#15803d;font-size:14px;line-height:1.7;margin:0;">Escolha um de nossos planos a partir de <strong>R$29/mês</strong> e seu QR code voltará a funcionar <strong>imediatamente</strong>.</p>
        </div>

        <div style="text-align:center;">
          <a href="https://qrflow.com.br/precos" style="display:inline-block;background:linear-gradient(135deg,#7c3aed,#a855f7);color:#ffffff;font-size:16px;font-weight:700;padding:14px 36px;border-radius:12px;text-decoration:none;">
            Ver Planos e Reativar →
          </a>
        </div>

        <p style="color:#94a3b8;font-size:13px;text-align:center;margin:24px 0 0 0;">
          Dúvidas? Responda este email ou acesse <a href="https://qrflow.com.br/suporte" style="color:#7c3aed;">qrflow.com.br/suporte</a>
        </p>
      </div>

      <div style="background:#f8fafc;border-top:1px solid #e2e8f0;padding:16px 28px;text-align:center;">
        <p style="color:#94a3b8;font-size:12px;margin:0;">QR Flow · <a href="https://qrflow.com.br" style="color:#7c3aed;">qrflow.com.br</a></p>
      </div>
    </div>
  `
  await transporter.sendMail({
    from: `"QR Flow" <${getFromEmail()}>`,
    to: data.to,
    subject: "⚠️ Seu QR Code foi bloqueado — Regularize seu plano",
    html,
  })
}

export async function sendSubscriptionContractEmail(data: {
  to: string
  userName: string
  userEmail: string
  userCpf?: string | null
  userPhone?: string | null
  planName: string
  planType: string
  billingCycle: "monthly" | "yearly"
  price: number
  contractNumber: string
  startDate: string
  endDate: string
  paymentId?: string | null
}) {
  const transporter = getTransporter()
  const cycleLabel = data.billingCycle === "monthly" ? "Mensal (recorrente)" : "Anual"
  const priceFormatted = data.price.toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 })

  const html = `
    <div style="font-family:'Segoe UI',Arial,sans-serif;max-width:680px;margin:0 auto;background:#ffffff;border-radius:16px;overflow:hidden;box-shadow:0 4px 24px rgba(0,0,0,0.08);">
      <div style="background:linear-gradient(135deg,#1e1b4b,#4c1d95);padding:36px 28px;text-align:center;">
        <div style="width:56px;height:56px;background:rgba(255,255,255,0.15);border-radius:14px;display:inline-flex;align-items:center;justify-content:center;margin-bottom:16px;">
          <span style="font-size:28px;">📄</span>
        </div>
        <h1 style="color:#ffffff;margin:0 0 6px 0;font-size:24px;font-weight:800;letter-spacing:-0.3px;">Contrato de Assinatura</h1>
        <p style="color:rgba(255,255,255,0.65);margin:0;font-size:14px;">QR Flow — Pagamento confirmado</p>
      </div>

      <div style="padding:32px 28px;">
        <p style="color:#1e293b;font-size:16px;margin:0 0 6px 0;">Olá, <strong>${data.userName.split(" ")[0]}</strong>!</p>
        <p style="color:#475569;font-size:15px;line-height:1.7;margin:0 0 24px 0;">
          Recebemos a confirmação do seu pagamento. Sua assinatura do plano <strong>${data.planName}</strong> foi ativada com sucesso.
          Abaixo segue o seu <strong>contrato de prestação de serviços</strong> referente à assinatura.
        </p>

        <div style="background:#f8fafc;border:2px solid #e2e8f0;border-radius:14px;padding:22px;margin-bottom:24px;">
          <h3 style="color:#4c1d95;font-size:13px;font-weight:800;text-transform:uppercase;letter-spacing:1px;margin:0 0 14px 0;">Dados da assinatura</h3>
          <table style="width:100%;border-collapse:collapse;font-size:14px;">
            <tr><td style="padding:6px 0;color:#64748b;width:160px;">Nº do contrato:</td><td style="padding:6px 0;color:#1e293b;font-weight:700;">${data.contractNumber}</td></tr>
            <tr><td style="padding:6px 0;color:#64748b;border-top:1px solid #f1f5f9;">Plano:</td><td style="padding:6px 0;color:#7c3aed;font-weight:700;border-top:1px solid #f1f5f9;">${data.planName}</td></tr>
            <tr><td style="padding:6px 0;color:#64748b;border-top:1px solid #f1f5f9;">Modalidade:</td><td style="padding:6px 0;color:#1e293b;border-top:1px solid #f1f5f9;">${cycleLabel}</td></tr>
            <tr><td style="padding:6px 0;color:#64748b;border-top:1px solid #f1f5f9;">Valor:</td><td style="padding:6px 0;color:#1e293b;font-weight:700;border-top:1px solid #f1f5f9;">R$ ${priceFormatted} ${data.billingCycle === "monthly" ? "/mês" : "/ano"}</td></tr>
            <tr><td style="padding:6px 0;color:#64748b;border-top:1px solid #f1f5f9;">Início da vigência:</td><td style="padding:6px 0;color:#1e293b;border-top:1px solid #f1f5f9;">${data.startDate}</td></tr>
            <tr><td style="padding:6px 0;color:#64748b;border-top:1px solid #f1f5f9;">Próxima renovação:</td><td style="padding:6px 0;color:#1e293b;border-top:1px solid #f1f5f9;">${data.endDate}</td></tr>
            ${data.paymentId ? `<tr><td style="padding:6px 0;color:#64748b;border-top:1px solid #f1f5f9;">ID do pagamento:</td><td style="padding:6px 0;color:#1e293b;border-top:1px solid #f1f5f9;font-family:monospace;font-size:12px;">${data.paymentId}</td></tr>` : ""}
          </table>
        </div>

        <div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:14px;padding:22px;margin-bottom:24px;">
          <h3 style="color:#4c1d95;font-size:13px;font-weight:800;text-transform:uppercase;letter-spacing:1px;margin:0 0 14px 0;">Dados do contratante</h3>
          <table style="width:100%;border-collapse:collapse;font-size:14px;">
            <tr><td style="padding:6px 0;color:#64748b;width:160px;">Nome:</td><td style="padding:6px 0;color:#1e293b;">${data.userName}</td></tr>
            <tr><td style="padding:6px 0;color:#64748b;border-top:1px solid #f1f5f9;">E-mail:</td><td style="padding:6px 0;color:#1e293b;border-top:1px solid #f1f5f9;">${data.userEmail}</td></tr>
            ${data.userPhone ? `<tr><td style="padding:6px 0;color:#64748b;border-top:1px solid #f1f5f9;">Telefone:</td><td style="padding:6px 0;color:#1e293b;border-top:1px solid #f1f5f9;">${data.userPhone}</td></tr>` : ""}
            ${data.userCpf ? `<tr><td style="padding:6px 0;color:#64748b;border-top:1px solid #f1f5f9;">CPF:</td><td style="padding:6px 0;color:#1e293b;border-top:1px solid #f1f5f9;">${data.userCpf}</td></tr>` : ""}
          </table>
        </div>

        <div style="background:#fffbeb;border:1px solid #fde68a;border-radius:12px;padding:18px 22px;margin-bottom:24px;">
          <h3 style="color:#92400e;font-size:14px;font-weight:800;margin:0 0 10px 0;">Termos e condições do contrato</h3>
          <ol style="color:#78350f;font-size:13px;line-height:1.8;margin:0;padding-left:20px;">
            <li><strong>Objeto:</strong> a CONTRATADA (QR Flow, gabrielmqueiroz12@gmail.com) concede ao CONTRATANTE acesso à plataforma QR Flow, conforme o plano contratado.</li>
            <li><strong>Vigência:</strong> a assinatura inicia em ${data.startDate} e ${data.billingCycle === "monthly" ? "renova-se automaticamente a cada 30 dias" : "tem duração de 12 meses"} até cancelamento expresso pelo CONTRATANTE.</li>
            <li><strong>Pagamento:</strong> processado pelo Mercado Pago (MercadoPago.com), em moeda corrente nacional (BRL). O CONTRATANTE autoriza débito recorrente ${data.billingCycle === "monthly" ? "mensal" : "anual"} no método de pagamento escolhido.</li>
            <li><strong>Cancelamento:</strong> pode ser solicitado a qualquer momento pelo painel ou via suporte. Não há multa de fidelidade. Pagamentos já realizados não são reembolsados após o 7º dia.</li>
            <li><strong>Direito de arrependimento:</strong> conforme o art. 49 do CDC, o CONTRATANTE pode solicitar reembolso integral em até 7 dias corridos da contratação.</li>
            <li><strong>Privacidade:</strong> os dados pessoais são tratados conforme a LGPD (Lei 13.709/2018) e a Política de Privacidade disponível em qrflow.com.br/privacidade.</li>
            <li><strong>Suporte:</strong> e-mail gabrielmqueiroz12@gmail.com e WhatsApp (11) 96092-6422, em horário comercial.</li>
            <li><strong>Foro:</strong> fica eleito o foro da comarca de São Paulo/SP para dirimir quaisquer dúvidas oriundas deste contrato.</li>
          </ol>
        </div>

        <div style="background:#f0fdf4;border:1px solid #bbf7d0;border-radius:12px;padding:16px 20px;margin-bottom:24px;">
          <p style="color:#166534;font-size:13px;margin:0;line-height:1.7;">
            ✅ <strong>Aceite eletrônico:</strong> ao realizar o pagamento via Mercado Pago, o CONTRATANTE declara estar de acordo com todos os termos deste contrato. Este e-mail serve como comprovante de aceite.
          </p>
        </div>

        <div style="text-align:center;margin-bottom:24px;">
          <a href="https://qrflow.com.br/dashboard"
            style="display:inline-block;background:linear-gradient(135deg,#7c3aed,#a855f7);color:#ffffff;text-decoration:none;padding:14px 36px;border-radius:12px;font-weight:700;font-size:16px;letter-spacing:0.2px;">
            Acessar minha conta →
          </a>
        </div>

        <div style="background:#f8fafc;border-radius:12px;padding:16px 20px;text-align:center;">
          <p style="color:#64748b;font-size:13px;margin:0 0 8px 0;">Dúvidas sobre o contrato ou a assinatura? Fale conosco:</p>
          <a href="https://wa.me/5511960926422"
            style="display:inline-block;background:#25D366;color:#ffffff;font-size:14px;font-weight:600;padding:10px 24px;border-radius:8px;text-decoration:none;">
            💬 WhatsApp: (11) 96092-6422
          </a>
        </div>
      </div>

      <div style="background:#f8fafc;border-top:1px solid #e2e8f0;padding:16px 28px;text-align:center;">
        <p style="color:#94a3b8;font-size:12px;margin:0;">QR Flow · <a href="https://qrflow.com.br" style="color:#7c3aed;">qrflow.com.br</a> · CNPJ em registro</p>
      </div>
    </div>
  `

  const info = await transporter.sendMail({
    from: `"QR Flow" <${getFromEmail()}>`,
    to: data.to,
    cc: OWNER_EMAIL,
    subject: `📄 Contrato de Assinatura QR Flow — ${data.planName} (Nº ${data.contractNumber})`,
    html,
  })

  console.log(`Contract email sent: ${info.messageId} to ${data.to} (contract ${data.contractNumber})`)
  return true
}

export async function sendLifetimeInquiryEmail(data: {
  name: string
  email: string
  phone: string
  message?: string
}) {
  const transporter = getTransporter()
  const recipients = ["gabrielmqueiroz12@gmail.com", "aassisdemelo@gmail.com"]

  const html = `
    <div style="font-family:'Segoe UI',Arial,sans-serif;max-width:600px;margin:0 auto;background:#ffffff;border-radius:16px;overflow:hidden;box-shadow:0 4px 24px rgba(0,0,0,0.08);">
      <div style="background:linear-gradient(135deg,#f59e0b,#ea580c);padding:32px 24px;text-align:center;">
        <div style="width:60px;height:60px;background:rgba(255,255,255,0.2);border-radius:50%;display:inline-flex;align-items:center;justify-content:center;margin-bottom:16px;">
          <span style="font-size:30px;">👑</span>
        </div>
        <h1 style="color:#ffffff;margin:0 0 6px 0;font-size:22px;font-weight:800;">Nova solicitação de Plano Vitalício</h1>
        <p style="color:rgba(255,255,255,0.85);margin:0;font-size:13px;">QR Flow — Lead premium</p>
      </div>
      <div style="padding:28px;">
        <p style="color:#475569;font-size:15px;line-height:1.6;margin:0 0 20px 0;">
          Um cliente está interessado no <strong>plano vitalício</strong> e solicitou contato direto:
        </p>
        <div style="background:#f8fafc;border:2px solid #e2e8f0;border-radius:12px;padding:20px;margin-bottom:20px;">
          <table style="width:100%;border-collapse:collapse;font-size:14px;">
            <tr><td style="padding:8px 0;color:#64748b;width:100px;font-weight:600;">Nome:</td><td style="padding:8px 0;color:#1e293b;font-weight:700;">${data.name}</td></tr>
            <tr><td style="padding:8px 0;color:#64748b;border-top:1px solid #f1f5f9;font-weight:600;">E-mail:</td><td style="padding:8px 0;color:#1e293b;border-top:1px solid #f1f5f9;"><a href="mailto:${data.email}" style="color:#7c3aed;text-decoration:none;">${data.email}</a></td></tr>
            <tr><td style="padding:8px 0;color:#64748b;border-top:1px solid #f1f5f9;font-weight:600;">Telefone:</td><td style="padding:8px 0;color:#1e293b;border-top:1px solid #f1f5f9;"><a href="https://wa.me/55${data.phone.replace(/\D/g, "")}" style="color:#25D366;text-decoration:none;font-weight:600;">${data.phone} 💬</a></td></tr>
          </table>
        </div>
        ${data.message ? `
        <div style="background:#fffbeb;border:1px solid #fde68a;border-radius:12px;padding:16px 18px;margin-bottom:20px;">
          <p style="color:#92400e;font-size:13px;font-weight:700;margin:0 0 6px 0;">Mensagem do cliente:</p>
          <p style="color:#78350f;font-size:14px;margin:0;line-height:1.6;">${data.message.replace(/\n/g, "<br/>")}</p>
        </div>` : ""}
        <div style="background:#fef2f2;border:1px solid #fecaca;border-radius:12px;padding:14px 18px;text-align:center;">
          <p style="color:#991b1b;font-size:13px;margin:0;font-weight:600;">⚡ Entre em contato em até 24h para fechar a venda do plano vitalício</p>
        </div>
      </div>
      <div style="background:#f8fafc;border-top:1px solid #e2e8f0;padding:14px 28px;text-align:center;">
        <p style="color:#94a3b8;font-size:12px;margin:0;">QR Flow · Notificação interna do sistema</p>
      </div>
    </div>
  `

  await transporter.sendMail({
    from: `"QR Flow Leads" <${getFromEmail()}>`,
    to: recipients.join(", "),
    subject: `👑 Lead Vitalício — ${data.name} (${data.phone})`,
    html,
  })

  return true
}
