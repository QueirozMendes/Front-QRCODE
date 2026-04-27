import { type NextRequest, NextResponse } from "next/server"
import { sendLifetimeInquiryEmail } from "@/lib/gmail"
import { saveWebsiteLead } from "@/lib/replit-db"

const rateLimitMap = new Map<string, { count: number; resetAt: number }>()

function checkRateLimit(ip: string): boolean {
  const now = Date.now()
  const windowMs = 10 * 60 * 1000
  const maxAttempts = 5
  const entry = rateLimitMap.get(ip)
  if (!entry || now > entry.resetAt) {
    rateLimitMap.set(ip, { count: 1, resetAt: now + windowMs })
    return true
  }
  if (entry.count >= maxAttempts) return false
  entry.count++
  return true
}

export async function POST(request: NextRequest) {
  try {
    const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown"
    if (!checkRateLimit(ip)) {
      return NextResponse.json(
        { error: "Muitas tentativas. Aguarde 10 minutos e tente novamente." },
        { status: 429 }
      )
    }

    const body = await request.json()
    const { name, email, phone, message } = body

    if (!name || !email || !phone) {
      return NextResponse.json(
        { error: "Nome, e-mail e telefone são obrigatórios" },
        { status: 400 }
      )
    }

    const trimmedName = String(name).trim()
    const trimmedEmail = String(email).trim().toLowerCase()
    const trimmedPhone = String(phone).trim()
    const trimmedMessage = message ? String(message).trim() : ""

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(trimmedEmail)) {
      return NextResponse.json({ error: "E-mail inválido" }, { status: 400 })
    }
    if (trimmedPhone.replace(/\D/g, "").length < 10) {
      return NextResponse.json(
        { error: "Telefone inválido. Inclua o DDD." },
        { status: 400 }
      )
    }

    // Save lead first (best-effort) so we have the contact even if email fails.
    try {
      await saveWebsiteLead({
        source: "lifetime_inquiry",
        name: trimmedName,
        email: trimmedEmail,
        phone: trimmedPhone,
        message: `Solicitação de plano VITALÍCIO. ${trimmedMessage ? `Mensagem: ${trimmedMessage}` : "Sem mensagem adicional."}`,
        tags: ["vitalicio", "lead_premium", "alto_valor", "contato_ceo"],
      })
    } catch (leadErr) {
      console.error("[lifetime] Lead save error:", leadErr)
    }

    // CEO notification is critical — if it fails, surface the error so the user can retry
    // (or we know to follow up manually). Lead is already saved above as a safety net.
    try {
      await sendLifetimeInquiryEmail({
        name: trimmedName,
        email: trimmedEmail,
        phone: trimmedPhone,
        message: trimmedMessage,
      })
    } catch (mailErr: any) {
      console.error("[lifetime] CEO notification email error:", mailErr)
      return NextResponse.json(
        {
          error:
            "Recebemos seus dados, mas não foi possível notificar nossa equipe automaticamente. Por favor, entre em contato direto pelo WhatsApp (11) 96092-6422.",
        },
        { status: 502 }
      )
    }

    return NextResponse.json({
      success: true,
      message:
        "Recebemos sua solicitação! Nosso CEO ou Co-CEO entrará em contato em até 24h para apresentar a proposta do plano vitalício.",
    })
  } catch (error: any) {
    console.error("[lifetime] error:", error)
    return NextResponse.json(
      { error: error.message || "Erro ao enviar solicitação" },
      { status: 500 }
    )
  }
}
