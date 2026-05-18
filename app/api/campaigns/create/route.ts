import { type NextRequest, NextResponse } from "next/server"
import { getPool, getAuthUser } from "@/lib/db"
import { createNotification } from "@/lib/notifications"

export async function POST(request: NextRequest) {
  try {
    const user = await getAuthUser(request)
    if (!user) return NextResponse.json({ error: "Não autenticado" }, { status: 401 })

    const body = await request.json()
    const { campaignName: rawName, url: destinationUrl, shortCode, qrColor, bgColor, dotStyle, description: rawDesc } = body

    const campaignName = typeof rawName === "string" ? rawName.trim() : ""
    if (!campaignName) {
      return NextResponse.json({ error: "Nome da campanha é obrigatório" }, { status: 400 })
    }
    if (campaignName.length > 120) {
      return NextResponse.json({ error: "Nome da campanha muito longo (máx. 120 caracteres)" }, { status: 400 })
    }
    const description = typeof rawDesc === "string" ? rawDesc.trim().slice(0, 500) : null

    const db = getPool()

    const profileRes = await db.query(
      "SELECT trial_qrcodes_created, trial_qrcodes_limit, subscription, trial_ends_at FROM profiles WHERE id = $1",
      [user.id]
    )
    const profile = profileRes.rows[0]

    // Trial expiration always blocks. QR-code limit only applies when we're
    // actually creating a QR Code (i.e. when destinationUrl is provided).
    if (profile) {
      if (profile.subscription === "trial" && profile.trial_ends_at && new Date(profile.trial_ends_at) < new Date()) {
        return NextResponse.json({ error: "Seu período de teste expirou. Assine um plano para continuar." }, { status: 403 })
      }
      if (destinationUrl) {
        const created = profile.trial_qrcodes_created || 0
        const limit = profile.trial_qrcodes_limit || 5
        if (profile.subscription !== "master_hub" && profile.subscription !== "avancado" && created >= limit) {
          return NextResponse.json({ error: "Limite de QR Codes atingido. Faça upgrade do seu plano." }, { status: 403 })
        }
      }
    }

    const campaignRes = await db.query(
      "INSERT INTO campaigns (user_id, name, description, status) VALUES ($1, $2, $3, 'active') RETURNING *",
      [user.id, campaignName, description]
    )
    const campaign = campaignRes.rows[0]

    // No URL → create just the campaign (empty shell, user can add QR Codes later).
    if (!destinationUrl) {
      createNotification({
        userId: user.id,
        title: "Nova campanha criada",
        message: `Sua campanha '${campaignName}' foi criada. Adicione QR Codes quando quiser.`,
        type: "success",
        link: "/dashboard/campanhas",
      }).catch(() => {})
      return NextResponse.json({ success: true, campaign, qrcode: null })
    }

    const generateShortCode = () => {
      const chars = "abcdefghijklmnopqrstuvwxyz0123456789"
      const array = new Uint8Array(7)
      crypto.getRandomValues(array)
      return Array.from(array, (b) => chars[b % chars.length]).join("")
    }

    let finalShortCode = shortCode && /^[a-z0-9]{5,10}$/.test(shortCode) ? shortCode : generateShortCode()

    for (let i = 0; i < 10; i++) {
      const existing = await db.query("SELECT id FROM qrcodes WHERE short_code = $1", [finalShortCode])
      if (!existing.rows[0]) break
      finalShortCode = generateShortCode()
    }

    const appUrl = process.env.NEXT_PUBLIC_APP_URL || "https://qrflow.com.br"
    const redirectUrl = `${appUrl}/s/${finalShortCode}`

    const qrcodeRes = await db.query(
      `INSERT INTO qrcodes (campaign_id, user_id, name, destination_url, short_code, qr_data, qr_color, qr_bg_color, qr_style, is_dynamic)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, true) RETURNING *`,
      [campaign.id, user.id, campaignName, destinationUrl, finalShortCode, redirectUrl, qrColor || "#7c3aed", bgColor || "#ffffff", dotStyle || "rounded"]
    )
    const qrcode = qrcodeRes.rows[0]

    await db.query(
      "INSERT INTO links (qrcode_id, user_id, short_code, destination_url, title) VALUES ($1, $2, $3, $4, $5) ON CONFLICT DO NOTHING",
      [qrcode.id, user.id, finalShortCode, destinationUrl, campaignName]
    ).catch(() => {})

    if (profile) {
      await db.query(
        "UPDATE profiles SET trial_qrcodes_created = trial_qrcodes_created + 1 WHERE id = $1",
        [user.id]
      )
    }

    createNotification({
      userId: user.id,
      title: "Nova campanha criada",
      message: `Sua campanha '${campaignName}' foi criada com sucesso.`,
      type: "success",
      link: "/dashboard/campanhas",
    }).catch(() => {})

    return NextResponse.json({ success: true, campaign, qrcode })
  } catch (error: any) {
    console.error("Erro ao criar campanha:", error)
    return NextResponse.json({ error: error.message || "Erro interno do servidor" }, { status: 500 })
  }
}
