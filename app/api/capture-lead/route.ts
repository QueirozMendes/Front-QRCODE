import { type NextRequest, NextResponse } from "next/server"
import { createClient } from "@supabase/supabase-js"
import { createNotification } from "@/lib/notifications"
import { backupRow } from "@/lib/replit-db"

function getSupabaseAdmin() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY
  if (!url || !key) {
    throw new Error("Supabase environment variables not configured")
  }
  return createClient(url, key)
}

export async function POST(request: NextRequest) {
  try {
    const supabase = getSupabaseAdmin()
    const body = await request.json()
    const { scanId, qrcodeId, campaignId, name, email, phone, company, message } = body

    if (!email) {
      return NextResponse.json({ error: "Email is required" }, { status: 400 })
    }

    let resolvedUserId: string | null = null
    let resolvedCampaignId: string | null = campaignId || null
    let resolvedQrcodeId: string | null = qrcodeId || null

    if (qrcodeId) {
      const { data: qrcode, error: qrError } = await supabase
        .from("qrcodes")
        .select("id, user_id, campaign_id")
        .eq("id", qrcodeId)
        .single()

      if (qrError || !qrcode) {
        return NextResponse.json({ error: "Invalid QR Code" }, { status: 400 })
      }

      resolvedUserId = qrcode.user_id
      if (!resolvedCampaignId) {
        resolvedCampaignId = qrcode.campaign_id || null
      }
    } else if (campaignId) {
      const { data: campaign, error: campError } = await supabase
        .from("campaigns")
        .select("id, user_id")
        .eq("id", campaignId)
        .single()

      if (campError || !campaign) {
        return NextResponse.json({ error: "Invalid campaign" }, { status: 400 })
      }

      resolvedUserId = campaign.user_id
    }

    if (!resolvedUserId) {
      return NextResponse.json({ error: "Cannot determine lead owner. Provide qrcodeId or campaignId." }, { status: 400 })
    }

    const { data: lead, error: leadError } = await supabase
      .from("leads")
      .insert({
        qrcode_id: resolvedQrcodeId,
        campaign_id: resolvedCampaignId,
        user_id: resolvedUserId,
        scan_id: scanId || null,
        name: name || null,
        email,
        phone: phone || null,
        company: company || null,
        message: message || null,
      })
      .select()
      .single()

    if (leadError) {
      console.error("Error capturing lead:", leadError)
      return NextResponse.json({ error: "Failed to capture lead" }, { status: 500 })
    }

    backupRow("leads", lead).catch(() => {})

    let campaignName = ""
    if (resolvedCampaignId) {
      const { data: camp } = await supabase
        .from("campaigns")
        .select("name")
        .eq("id", resolvedCampaignId)
        .single()
      campaignName = camp?.name || ""
    }

    createNotification({
      userId: resolvedUserId,
      title: "Novo lead capturado",
      message: campaignName
        ? `Um novo lead (${email}) foi adicionado à campanha '${campaignName}'.`
        : `Um novo lead (${email}) foi capturado.`,
      type: "success",
      link: "/dashboard/leads",
    }).catch(() => {})

    return NextResponse.json({ success: true, leadId: lead.id })
  } catch (error) {
    console.error("Capture lead error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
