import { type NextRequest, NextResponse } from "next/server"
import { createClient } from "@supabase/supabase-js"
import { saveTrialSignup, backupRow } from "@/lib/replit-db"

function getSupabaseClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  if (!url || !anonKey) {
    throw new Error("Supabase environment variables not configured")
  }
  return createClient(url, anonKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  })
}

function getSupabaseAdmin() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY
  if (!url || !key) {
    return null
  }
  return createClient(url, key, {
    auth: { autoRefreshToken: false, persistSession: false },
  })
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

  if (entry.count >= maxAttempts) {
    return false
  }

  entry.count++
  return true
}

export async function POST(request: NextRequest) {
  try {
    const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || 
               request.headers.get("x-real-ip") || 
               "unknown"

    if (!checkRateLimit(ip)) {
      return NextResponse.json(
        { error: "Muitas tentativas de cadastro. Aguarde 15 minutos e tente novamente." },
        { status: 429 }
      )
    }

    const body = await request.json()
    const { name, email, password } = body

    if (!name || !email || !password) {
      return NextResponse.json({ error: "Nome, email e senha são obrigatórios" }, { status: 400 })
    }

    const trimmedName = String(name).trim()
    const trimmedEmail = String(email).trim().toLowerCase()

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

    const supabase = getSupabaseClient()

    const { data: authData, error: signUpError } = await supabase.auth.signUp({
      email: trimmedEmail,
      password,
      options: {
        data: {
          full_name: trimmedName,
          name: trimmedName,
        },
      },
    })

    if (signUpError) {
      console.error("Signup error:", signUpError)
      if (signUpError.message?.includes("already") || signUpError.message?.includes("exists") || signUpError.message?.includes("duplicate") || signUpError.message?.includes("already registered")) {
        return NextResponse.json({ error: "Este email já está cadastrado. Tente fazer login." }, { status: 409 })
      }
      if (signUpError.message?.includes("rate limit") || signUpError.message?.includes("too many")) {
        return NextResponse.json({ error: "Muitas tentativas. Aguarde alguns minutos e tente novamente." }, { status: 429 })
      }
      if (signUpError.message?.includes("invalid") && signUpError.message?.includes("email")) {
        return NextResponse.json({ error: "Este email não é válido. Use um email real." }, { status: 400 })
      }
      return NextResponse.json({ error: signUpError.message || "Erro ao criar conta. Tente novamente." }, { status: 400 })
    }

    if (!authData.user) {
      return NextResponse.json({ error: "Erro ao criar usuário" }, { status: 500 })
    }

    if (authData.user.identities && authData.user.identities.length === 0) {
      return NextResponse.json({ error: "Este email já está cadastrado. Tente fazer login." }, { status: 409 })
    }

    const trialEndsAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString()

    const admin = getSupabaseAdmin()
    const profileClient = admin || supabase

    const { error: profileError } = await profileClient
      .from("profiles")
      .upsert({
        id: authData.user.id,
        email: trimmedEmail,
        full_name: trimmedName,
        role: "user",
        subscription: "trial",
        trial_qrcodes_created: 0,
        trial_qrcodes_limit: 5,
        trial_campaigns_created: 0,
        trial_campaigns_limit: 5,
        trial_ends_at: trialEndsAt,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      })

    if (profileError) {
      console.error("Profile creation error:", profileError)
      return NextResponse.json({
        success: true,
        profilePending: true,
        user: {
          id: authData.user.id,
          email: authData.user.email,
          name: trimmedName,
        },
        trial: {
          ends_at: trialEndsAt,
          qrcodes_limit: 5,
          campaigns_limit: 5,
        },
      })
    }

    try {
      await saveTrialSignup({
        name: trimmedName,
        email: trimmedEmail,
        phone: body.phone || null,
        company: body.company || null,
        supabase_user_id: authData.user.id,
        status: authData.session ? "confirmed" : "pending_confirmation",
      })
      backupRow("profiles", {
        id: authData.user.id,
        email: trimmedEmail,
        full_name: trimmedName,
        role: "user",
        subscription: "trial",
        trial_qrcodes_created: 0,
        trial_qrcodes_limit: 5,
        trial_campaigns_created: 0,
        trial_campaigns_limit: 5,
        trial_ends_at: trialEndsAt,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      }).catch(() => {})
    } catch (localDbError) {
      console.error("Error saving to local DB:", localDbError)
    }

    return NextResponse.json({
      success: true,
      user: {
        id: authData.user.id,
        email: authData.user.email,
        name: trimmedName,
      },
      trial: {
        ends_at: trialEndsAt,
        qrcodes_limit: 5,
        campaigns_limit: 5,
      },
      needsConfirmation: !authData.session,
    })
  } catch (error: any) {
    console.error("Signup error:", error)
    return NextResponse.json({ error: "Erro interno do servidor" }, { status: 500 })
  }
}
