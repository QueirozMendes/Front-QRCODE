import { type NextRequest, NextResponse } from "next/server"
import { getPool } from "@/lib/db"
import { sendEmail } from "@/lib/gmail"

export async function POST(request: NextRequest) {
  try {
    const { email } = await request.json()
    if (!email) return NextResponse.json({ error: "Email é obrigatório" }, { status: 400 })

    const db = getPool()
    const result = await db.query("SELECT id, full_name FROM profiles WHERE email = $1 LIMIT 1", [email.trim().toLowerCase()])

    if (result.rows[0]) {
      const profile = result.rows[0]
      const token = crypto.randomUUID().replace(/-/g, "") + crypto.randomUUID().replace(/-/g, "")
      const expiresAt = new Date(Date.now() + 60 * 60 * 1000)

      await db.query(
        "UPDATE profiles SET password_reset_token = $1, password_reset_expires_at = $2 WHERE id = $3",
        [token, expiresAt.toISOString(), profile.id]
      )

      const appUrl = process.env.NEXT_PUBLIC_APP_URL || "https://qrflow.com.br"
      const resetUrl = `${appUrl}/redefinir-senha?token=${token}`
      const firstName = (profile.full_name || "").split(" ")[0] || "Usuário"

      try {
        await sendEmail({
          to: email.trim().toLowerCase(),
          subject: "Redefinição de senha - QR Flow",
          html: `
            <div style="font-family:sans-serif;max-width:600px;margin:0 auto;padding:40px 20px">
              <div style="text-align:center;margin-bottom:32px">
                <h1 style="color:#7c3aed;font-size:28px;margin:0">QR Flow</h1>
              </div>
              <h2 style="color:#1e293b;font-size:22px">Olá, ${firstName}!</h2>
              <p style="color:#475569;font-size:16px;line-height:1.6">
                Recebemos uma solicitação para redefinir a senha da sua conta QR Flow.
              </p>
              <div style="text-align:center;margin:32px 0">
                <a href="${resetUrl}"
                   style="background:linear-gradient(135deg,#7c3aed,#6d28d9);color:white;padding:14px 32px;border-radius:8px;text-decoration:none;font-weight:600;font-size:16px;display:inline-block">
                  Redefinir Senha
                </a>
              </div>
              <p style="color:#64748b;font-size:14px">
                Este link expira em <strong>1 hora</strong>. Se você não solicitou a redefinição, ignore este email.
              </p>
              <hr style="border:none;border-top:1px solid #e2e8f0;margin:24px 0">
              <p style="color:#94a3b8;font-size:12px;text-align:center">
                © 2026 QR Flow. Todos os direitos reservados.
              </p>
            </div>
          `,
        })
      } catch (emailErr) {
        console.error("Failed to send reset email:", emailErr)
      }
    }

    return NextResponse.json({ success: true })
  } catch (error: any) {
    console.error("Forgot password error:", error)
    return NextResponse.json({ error: "Erro interno" }, { status: 500 })
  }
}
