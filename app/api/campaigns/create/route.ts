import { type NextRequest, NextResponse } from "next/server"
import { createClient } from "@supabase/supabase-js"

function getSupabaseAdmin() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY
  if (!url || !key) {
    throw new Error("Supabase environment variables not configured")
  }
  console.log("[campaigns/create] Service role key length:", key.length, "starts with:", key.substring(0, 10))
  return createClient(url, key, {
    auth: { autoRefreshToken: false, persistSession: false },
  })
}

export async function POST(request: NextRequest) {
  try {
    const authHeader = request.headers.get("Authorization")
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return NextResponse.json({ error: "Não autenticado" }, { status: 401 })
    }

    const token = authHeader.split(" ")[1]
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
    const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!

    const supabaseAuth = createClient(supabaseUrl, supabaseAnonKey, {
      global: { headers: { Authorization: `Bearer ${token}` } },
    })

    const {
      data: { user },
      error: authError,
    } = await supabaseAuth.auth.getUser()

    if (authError || !user) {
      return NextResponse.json({ error: "Não autenticado" }, { status: 401 })
    }

    const body = await request.json()
    const { campaignName, url: destinationUrl, shortCode, qrColor, bgColor, dotStyle } = body

    if (!campaignName || !destinationUrl) {
      return NextResponse.json({ error: "Nome da campanha e URL são obrigatórios" }, { status: 400 })
    }

    const admin = getSupabaseAdmin()

    const { data: profile } = await admin
      .from("profiles")
      .select("trial_qrcodes_created, trial_qrcodes_limit, subscription, trial_ends_at")
      .eq("id", user.id)
      .single()

    if (profile) {
      if (profile.subscription === "trial" && profile.trial_ends_at && new Date(profile.trial_ends_at) < new Date()) {
        return NextResponse.json({ error: "Seu período de teste expirou. Assine um plano para continuar." }, { status: 403 })
      }

      const created = profile.trial_qrcodes_created || 0
      const limit = profile.trial_qrcodes_limit || 5

      if (profile.subscription !== "master_hub" && profile.subscription !== "avancado" && created >= limit) {
        return NextResponse.json({ error: "Limite de QR Codes atingido. Faça upgrade do seu plano." }, { status: 403 })
      }
    }

    const { data: campaign, error: campaignError } = await admin
      .from("campaigns")
      .insert({
        user_id: user.id,
        name: campaignName,
        status: "active",
      })
      .select()
      .single()

    if (campaignError) {
      console.error("Erro ao criar campanha:", campaignError)
      return NextResponse.json({ error: `Erro ao criar campanha: ${campaignError.message}` }, { status: 500 })
    }

    let finalShortCode = shortCode || ""
    if (!finalShortCode) {
      const array = new Uint8Array(6)
      crypto.getRandomValues(array)
      finalShortCode = Array.from(array, (b) => b.toString(36).padStart(2, "0")).join("").substring(0, 8)
    }

    const { data: existingCode } = await admin
      .from("qrcodes")
      .select("id")
      .eq("short_code", finalShortCode)
      .maybeSingle()

    if (existingCode) {
      const array = new Uint8Array(6)
      crypto.getRandomValues(array)
      finalShortCode = Array.from(array, (b) => b.toString(36).padStart(2, "0")).join("").substring(0, 8)
    }

    const { data: qrcode, error: qrcodeError } = await admin
      .from("qrcodes")
      .insert({
        campaign_id: campaign.id,
        user_id: user.id,
        name: campaignName,
        destination_url: destinationUrl,
        short_code: finalShortCode,
        qr_data: destinationUrl,
        qr_color: qrColor || "#7c3aed",
        qr_bg_color: bgColor || "#ffffff",
        qr_style: dotStyle || "rounded",
        is_dynamic: true,
      })
      .select()
      .single()

    if (qrcodeError) {
      console.error("Erro ao criar QR Code:", qrcodeError)
      return NextResponse.json({ error: `Erro ao criar QR Code: ${qrcodeError.message}` }, { status: 500 })
    }

    const { error: linkError } = await admin
      .from("links")
      .insert({
        qrcode_id: qrcode.id,
        user_id: user.id,
        short_code: finalShortCode,
        destination_url: destinationUrl,
        title: campaignName,
      })

    if (linkError) {
      console.error("Erro ao criar link (não bloqueante):", linkError)
    }

    if (profile) {
      await admin
        .from("profiles")
        .update({
          trial_qrcodes_created: (profile.trial_qrcodes_created || 0) + 1,
        })
        .eq("id", user.id)
    }

    return NextResponse.json({
      success: true,
      campaign,
      qrcode,
    })
  } catch (error: any) {
    console.error("Erro ao criar campanha:", error)
    return NextResponse.json({ error: error.message || "Erro interno do servidor" }, { status: 500 })
  }
}
