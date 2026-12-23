import { type NextRequest, NextResponse } from "next/server"
import { getPool } from "@/lib/db"
import { hashPassword, signJWT, COOKIE_NAME, COOKIE_OPTIONS } from "@/lib/auth-server"
import { saveTrialSignup, saveWebsiteLead } from "@/lib/replit-db"
import { createNotification } from "@/lib/notifications"
import { sendSignupWelcomeEmail } from "@/lib/gmail"
import { notifyOwnerOfNewUser } from "@/lib/owner-email-alerts"

const ALLOWED_ORIGINS = [
  "https://qrflow.com.br",
  "https://www.qrflow.com.br",
]

function isAllowedOrigin(request: NextRequest): boolean {
  const origin = request.headers.get("origin") || ""
  const referer = request.headers.get("referer") || ""
  const isDev = process.env.NODE_ENV === "development"
  if (isDev) return true
  if (ALLOWED_ORIGINS.some((o) => origin.startsWith(o))) return true
  if (ALLOWED_ORIGINS.some((o) => referer.startsWith(o))) return true
  return false
}

const rateLimitMap = new Map<string, { count: number; resetAt: number }>()

function checkRateLimit(ip: string): boolean {
  const now = Date.now()
  const windowMs = 15 * 60 * 1000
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

let migrationDone = false

async function ensureColumns(db: any) {
  if (migrationDone) return
  try {
    await db.query(`ALTER TABLE profiles ADD COLUMN IF NOT EXISTS phone TEXT`)
    await db.query(`ALTER TABLE profiles ADD COLUMN IF NOT EXISTS cpf TEXT`)
    await db.query(`ALTER TABLE leads ADD COLUMN IF NOT EXISTS cpf TEXT`)
    migrationDone = true
  } catch {
    migrationDone = true
  }
}

export async function POST(request: NextRequest) {
  try {
    if (!isAllowedOrigin(request)) {
      return NextResponse.json(
        {
          error:
            "Os cadastros são realizados exclusivamente pelo site oficial qrflow.com.br. Acesse https://qrflow.com.br/cadastro para criar sua conta.",
        },
        { status: 403 }
      )
    }

    const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown"
    if (!checkRateLimit(ip)) {
      return NextResponse.json({ error: "Muitas tentativas. Aguarde 15 minutos e tente novamente." }, { status: 429 })
    }

    const body = await request.json()
    const { name, email, password, inviteCode, phone } = body

    if (!name || !email || !password) {
      return NextResponse.json({ error: "Nome, email e senha são obrigatórios" }, { status: 400 })
    }

    if (!phone || String(phone).replace(/\D/g, "").length < 10) {
      return NextResponse.json({ error: "Telefone é obrigatório. Digite um número válido com DDD." }, { status: 400 })
    }

    const trimmedName = String(name).trim()
    const trimmedEmail = String(email).trim().toLowerCase()
    const trimmedPhone = String(phone).trim()

    if (trimmedName.length < 2 || trimmedName.length > 100) {
      return NextResponse.json({ error: "Nome deve ter entre 2 e 100 caracteres" }, { status: 400 })
    }
    if (password.length < 6 || password.length > 72) {
      return NextResponse.json({ error: "A senha deve ter entre 6 e 72 caracteres" }, { status: 400 })
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(trimmedEmail)) {
      return NextResponse.json({ error: "Email inválido" }, { status: 400 })
    }

    const db = getPool()

    await ensureColumns(db)

    const existing = await db.query("SELECT id FROM profiles WHERE email = $1 LIMIT 1", [trimmedEmail])
    if (existing.rows[0]) {
      return NextResponse.json({ error: "Este email já está cadastrado. Tente fazer login." }, { status: 409 })
    }

    const passwordHash = await hashPassword(password)
    const trialEndsAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString()
    const userId = crypto.randomUUID()

    await db.query(
      `INSERT INTO profiles (id, email, full_name, phone, role, subscription, password_hash,
        trial_qrcodes_created, trial_qrcodes_limit, trial_campaigns_created, trial_campaigns_limit,
        trial_ends_at, created_at, updated_at)
       VALUES ($1, $2, $3, $4, 'user', 'trial', $5, 0, 5, 0, 5, $6, now(), now())`,
      [userId, trimmedEmail, trimmedName, trimmedPhone, passwordHash, trialEndsAt]
    )

    await notifyOwnerOfNewUser({ name: trimmedName, email: trimmedEmail, source: "email" })

    if (inviteCode) {
      try {
        const invite = await db.query(
          "SELECT id, owner_id FROM team_members WHERE invite_code = $1 AND status = 'pending' LIMIT 1",
          [inviteCode]
        )
        if (invite.rows[0]) {
          await db.query(
            "UPDATE team_members SET user_id = $1, status = 'active', accepted_at = now() WHERE id = $2",
            [userId, invite.rows[0].id]
          )
        }
      } catch {}
    }

    try {
      await saveTrialSignup({
        name: trimmedName,
        email: trimmedEmail,
        phone: trimmedPhone,
        company: body.company || null,
        supabase_user_id: userId,
        status: "confirmed",
      })
    } catch {}

    sendSignupWelcomeEmail({
      to: trimmedEmail,
      userName: trimmedName,
      trialDays: 7,
    }).catch((err) => {
      console.error("Signup welcome email failed:", err?.message || err)
    })

    createNotification({
      userId,
      title: "🎉 Bem-vindo ao QR Flow!",
      message: `Olá, ${trimmedName}! Sua conta trial foi criada. Você tem 7 dias para explorar todos os recursos. Crie seu primeiro QR Code agora!`,
      type: "signup",
      link: "/dashboard/criar",
    }).catch(() => {})

    try {
      await saveWebsiteLead({
        source: "trial_signup",
        name: trimmedName,
        email: trimmedEmail,
        phone: trimmedPhone,
        company: body.company || undefined,
        message: `Novo cadastro trial — 7 dias de teste`,
        tags: ["trial_signup", "website", "novo_usuario"],
      })
    } catch {}

    const token = signJWT({ userId, email: trimmedEmail, role: "user" })

    const user = {
      id: userId,
      email: trimmedEmail,
      name: trimmedName,
      role: "user",
      subscription: "trial",
      permissions: ["view_analytics", "manage_campaigns"],
    }

    const response = NextResponse.json({
      success: true,
      user,
      token,
      trial: { ends_at: trialEndsAt, qrcodes_limit: 5, campaigns_limit: 5 },
    })
    response.cookies.set(COOKIE_NAME, token, COOKIE_OPTIONS)
    return response
  } catch (error: any) {
    console.error("Signup error:", error)
    return NextResponse.json({ error: "Erro interno do servidor" }, { status: 500 })
  }
}
