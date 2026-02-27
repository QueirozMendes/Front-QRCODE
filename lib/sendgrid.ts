import sgMail from '@sendgrid/mail';

let connectionSettings: any;

async function getCredentials() {
  const hostname = process.env.REPLIT_CONNECTORS_HOSTNAME
  const xReplitToken = process.env.REPL_IDENTITY 
    ? 'repl ' + process.env.REPL_IDENTITY 
    : process.env.WEB_REPL_RENEWAL 
    ? 'depl ' + process.env.WEB_REPL_RENEWAL 
    : null;

  if (!xReplitToken) {
    throw new Error('X-Replit-Token not found');
  }

  connectionSettings = await fetch(
    'https://' + hostname + '/api/v2/connection?include_secrets=true&connector_names=sendgrid',
    {
      headers: {
        'Accept': 'application/json',
        'X-Replit-Token': xReplitToken
      }
    }
  ).then(res => res.json()).then(data => data.items?.[0]);

  if (!connectionSettings || (!connectionSettings.settings.api_key || !connectionSettings.settings.from_email)) {
    throw new Error('SendGrid not connected');
  }
  return { apiKey: connectionSettings.settings.api_key, email: connectionSettings.settings.from_email };
}

export async function getUncachableSendGridClient() {
  const { apiKey, email } = await getCredentials();
  sgMail.setApiKey(apiKey);
  return {
    client: sgMail,
    fromEmail: email
  };
}

const OWNER_EMAIL = "gabrielmqueiroz12@gmail.com"

export async function sendNotificationEmail(data: {
  formType: string
  formData: Record<string, any>
}) {
  try {
    const { client, fromEmail } = await getUncachableSendGridClient();

    const fields = Object.entries(data.formData)
      .filter(([_, v]) => v)
      .map(([k, v]) => `<tr><td style="padding:8px 12px;border-bottom:1px solid #eee;font-weight:600;color:#6b21a8;text-transform:capitalize;">${k}</td><td style="padding:8px 12px;border-bottom:1px solid #eee;">${v}</td></tr>`)
      .join("")

    const htmlContent = `
      <div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;background:#fff;border-radius:12px;overflow:hidden;border:1px solid #e2e8f0;">
        <div style="background:linear-gradient(135deg,#7c3aed,#a855f7);padding:24px;text-align:center;">
          <h1 style="color:#fff;margin:0;font-size:20px;">QR Flow - Nova Notificação</h1>
        </div>
        <div style="padding:24px;">
          <div style="background:#f3e8ff;border-left:4px solid #7c3aed;padding:12px 16px;margin-bottom:20px;border-radius:0 8px 8px 0;">
            <strong style="color:#6b21a8;">Tipo:</strong> ${data.formType}
          </div>
          <table style="width:100%;border-collapse:collapse;margin-bottom:20px;">
            ${fields}
          </table>
          <p style="color:#94a3b8;font-size:12px;text-align:center;margin-top:24px;">
            Enviado em ${new Date().toLocaleString("pt-BR")} | QR Flow - qrflow.com.br
          </p>
        </div>
      </div>
    `

    await client.send({
      to: OWNER_EMAIL,
      from: { email: fromEmail, name: "Contato QRFLOW - Site" },
      subject: `[QR Flow] ${data.formType} - ${data.formData.name || data.formData.nome || data.formData.email || "Nova submissão"}`,
      html: htmlContent,
    });

    console.log(`Email enviado para ${OWNER_EMAIL} - ${data.formType}`)
    return true
  } catch (error) {
    console.error("Erro ao enviar email SendGrid:", error)
    return false
  }
}
