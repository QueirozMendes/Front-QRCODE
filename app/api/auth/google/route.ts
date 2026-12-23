import { type NextRequest, NextResponse } from "next/server"
import { verifyToken, createClerkClient } from "@clerk/backend"
import { getPool } from "@/lib/db"
import { signJWT, COOKIE_NAME, COOKIE_OPTIONS } from "@/lib/auth-server"
import { saveTrialSignup, saveWebsiteLead } from "@/lib/replit-db"
import { createNotification } from "@/lib/notifications"
import { sendSignupWelcomeEmail } from "@/lib/gmail"
import { notifyOwnerOfNewUser } from "@/lib/owner-email-alerts"

export const dynamic = "force-dynamic"

/**
 * Troca uma sessão Google (via Clerk) pelo JWT próprio do QR Flow.
 * - Verifica o token de sessão do Clerk no servidor (nunca confia no client).
 * - Usa apenas email VERIFICADO pelo Google.
 * - Conta existente (mesmo email): faz login normal, preservando plano/role/senha.
 * - Conta nova: cria trial de 7 dias, igual ao cadastro comum (sem senha).
 */
export async function POST(request: NextRequest) {
  try {
    const secretKey = process.env.CLERK_SECRET_KEY
    if (!secretKey) {
      return NextResponse.json({ error: "Login com Google não está configurado." }, { status: 500 })
    }

    const authHeader = request.headers.get("authorization") || ""
    const clerkToken = authHeader.startsWith("Bearer ") ? authHeader.slice(7) : null
    if (!clerkToken) {
      return NextResponse.json({ error: "Não autorizado" }, { status: 401 })
    }

    // Restringe quem pode "apresentar" o token (azp) aos domínios do app
    const authorizedParties = [
      "https://qrflow.com.br",
      "https://www.qrflow.com.br",
      ...(process.env.NODE_ENV !== "production"
        ? [
            "http://localhost:5000",
            "http://127.0.0.1:5000",
            ...(process.env.REPLIT_DEV_DOMAIN ? [`https://${process.env.REPLIT_DEV_DOMAIN}`] : []),
          ]
        : []),
    ]

    let clerkUserId: string
    try {
      const payload = await verifyToken(clerkToken, { secretKey, authorizedParties })
      clerkUserId = payload.sub
    } catch {
      return NextResponse.json({ error: "Sessão Google inválida. Tente novamente." }, { status: 401 })
    }

    const clerk = createClerkClient({ secretKey })
    const clerkUser = await clerk.users.getUser(clerkUserId)

    // Exige que a identidade venha realmente do GOOGLE (conta externa verificada),
    // e não de qualquer outro método de login habilitado no Clerk.
    const googleAccount = clerkUser.externalAccounts.find(
      (a) => a.provider === "oauth_google" && a.verification?.status === "verified"
    )
    if (!googleAccount) {
      return NextResponse.json(
        { error: "Este login não veio do Google. Use o botão 'Entrar com Google'." },
        { status: 403 }
      )
    }

    const primary = clerkUser.emailAddresses.find(
      (e) => e.id === clerkUser.primaryEmailAddressId
    )
    const emailVerified = primary?.verification?.status === "verified"
    const email = primary?.emailAddress?.trim().toLowerCase()
    const googleEmail = googleAccount.emailAddress?.trim().toLowerCase()
    // O email usado para vincular a conta deve ser o mesmo confirmado pelo Google
    if (!email || !emailVerified || email !== googleEmail) {
      return NextResponse.json(
        { error: "Não foi possível confirmar seu email no Google." },
        { status: 400 }
      )
    }

    const fullName =
      [clerkUser.firstName, clerkUser.lastName].filter(Boolean).join(" ").trim() ||
      email.split("@")[0]

    const db = getPool()
    const existing = await db.query(
      `SELECT id, email, full_name, role, subscription FROM profiles WHERE lower(email) = $1 LIMIT 1`,
      [email]
    )

    let profile = existing.rows[0]

    if (!profile) {
      // Novo usuário via Google — cria conta trial (7 dias), sem senha.
      const userId = crypto.randomUUID()
      const trialEndsAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString()
      await db.query(
        `INSERT INTO profiles (id, email, full_name, role, subscription,
          trial_qrcodes_created, trial_qrcodes_limit, trial_campaigns_created, trial_campaigns_limit,
          trial_ends_at, created_at, updated_at)
         VALUES ($1, $2, $3, 'user', 'trial', 0, 5, 0, 5, $4, now(), now())`,
        [userId, email, fullName, trialEndsAt]
      )
      profile = { id: userId, email, full_name: fullName, role: "user", subscription: "trial" }

      await notifyOwnerOfNewUser({ name: fullName, email, source: "google" })

      // Mesmos efeitos do cadastro comum (todos best-effort)
      saveTrialSignup({
        name: fullName,
        email,
        phone: "",
        supabase_user_id: userId,
        status: "confirmed",
      }).catch(() => {})
      sendSignupWelcomeEmail({ to: email, userName: fullName, trialDays: 7 }).catch((err) =>
        console.error("Google signup welcome email failed:", err?.message || err)
      )
      createNotification({
        userId,
        title: "🎉 Bem-vindo ao QR Flow!",
        message: `Olá, ${fullName}! Sua conta trial foi criada com o Google. Você tem 7 dias para explorar todos os recursos.`,
        type: "signup",
        link: "/dashboard/criar",
      }).catch(() => {})
      saveWebsiteLead({
        source: "trial_signup",
        name: fullName,
        email,
        message: "Novo cadastro trial via Google — 7 dias de teste",
        tags: ["trial_signup", "google", "novo_usuario"],
      }).catch(() => {})
    }

    const token = signJWT({
      userId: profile.id,
      email: profile.email,
      role: profile.role || "user",
    })

    const response = NextResponse.json({
      success: true,
      token,
      user: {
        id: profile.id,
        email: profile.email,
        name: profile.full_name,
        role: profile.role || "user",
        subscription: profile.subscription,
      },
    })
    response.cookies.set(COOKIE_NAME, token, COOKIE_OPTIONS)
    return response
  } catch (error: any) {
    console.error("Google auth error:", error)
    return NextResponse.json({ error: "Erro interno ao entrar com Google." }, { status: 500 })
  }
}
