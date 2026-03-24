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

function parseUserAgent(userAgent: string) {
  const ua = userAgent.toLowerCase()

  let deviceType = "desktop"
  if (/(tablet|ipad|playbook|silk)|(android(?!.*mobi))/i.test(ua)) {
    deviceType = "tablet"
  } else if (
    /mobile|iphone|ipod|android|blackberry|opera mini|opera mobi|skyfire|maemo|windows phone|palm|iemobile|symbian|symbianos|fennec/i.test(
      ua,
    )
  ) {
    deviceType = "mobile"
  }

  let browser = "Unknown"
  if (ua.includes("firefox")) browser = "Firefox"
  else if (ua.includes("chrome")) browser = "Chrome"
  else if (ua.includes("safari")) browser = "Safari"
  else if (ua.includes("edge")) browser = "Edge"
  else if (ua.includes("opera")) browser = "Opera"

  let os = "Unknown"
  if (ua.includes("windows")) os = "Windows"
  else if (ua.includes("mac")) os = "macOS"
  else if (ua.includes("linux")) os = "Linux"
  else if (ua.includes("android")) os = "Android"
  else if (ua.includes("ios") || ua.includes("iphone") || ua.includes("ipad")) os = "iOS"

  return { deviceType, browser, os }
}

async function getGeolocation(ip: string) {
  try {
    if (ip === "unknown" || ip === "127.0.0.1" || ip === "::1") {
      return { country: null, city: null, region: null, latitude: null, longitude: null }
    }
    const response = await fetch(`https://ipapi.co/${ip}/json/`)
    if (response.ok) {
      const data = await response.json()
      return {
        country: data.country_name || null,
        city: data.city || null,
        region: data.region || null,
        latitude: data.latitude || null,
        longitude: data.longitude || null,
      }
    }
  } catch (error) {
    console.error("Geolocation error:", error)
  }
  return { country: null, city: null, region: null, latitude: null, longitude: null }
}

export async function POST(request: NextRequest) {
  try {
    const supabase = getSupabaseAdmin()
    const body = await request.json()
    const { qrcodeId, campaignId } = body

    if (!qrcodeId) {
      return NextResponse.json({ error: "QR Code ID is required" }, { status: 400 })
    }

    const { data: qrcode, error: qrcodeError } = await supabase
      .from("qrcodes")
      .select("id, user_id, organization_id, campaign_id, scan_count")
      .eq("id", qrcodeId)
      .single()

    if (qrcodeError || !qrcode) {
      return NextResponse.json({ error: "QR Code not found" }, { status: 404 })
    }

    const resolvedCampaignId = qrcode.campaign_id || campaignId || null

    if (resolvedCampaignId) {
      const { data: campaign, error: campaignError } = await supabase
        .from("campaigns")
        .select("id, user_id")
        .eq("id", resolvedCampaignId)
        .single()

      if (campaignError || !campaign || campaign.user_id !== qrcode.user_id) {
        return NextResponse.json({ error: "Invalid campaign" }, { status: 400 })
      }
    }

    const userAgent = request.headers.get("user-agent") || ""
    const ip = request.headers.get("x-forwarded-for")?.split(",")[0] || request.headers.get("x-real-ip") || "unknown"
    const referrer = request.headers.get("referer") || null

    const { deviceType, browser, os } = parseUserAgent(userAgent)
    const geo = await getGeolocation(ip)

    let utmParams: Record<string, string | null> = {
      utm_source: null,
      utm_medium: null,
      utm_campaign: null,
      utm_content: null,
      utm_term: null,
    }

    if (referrer) {
      try {
        const url = new URL(referrer)
        utmParams = {
          utm_source: url.searchParams.get("utm_source"),
          utm_medium: url.searchParams.get("utm_medium"),
          utm_campaign: url.searchParams.get("utm_campaign"),
          utm_content: url.searchParams.get("utm_content"),
          utm_term: url.searchParams.get("utm_term"),
        }
      } catch (e) {}
    }

    const { data: scan, error: scanError } = await supabase
      .from("scans")
      .insert({
        qrcode_id: qrcodeId,
        campaign_id: resolvedCampaignId,
        user_id: qrcode.user_id,
        organization_id: qrcode.organization_id || null,
        ip_address: ip,
        user_agent: userAgent,
        device_type: deviceType,
        browser,
        os,
        country: geo.country,
        city: geo.city,
        latitude: geo.latitude,
        longitude: geo.longitude,
        referrer,
        ...utmParams,
        scanned_at: new Date().toISOString(),
      })
      .select()
      .single()

    if (scanError) {
      console.error("Error recording scan:", scanError)
      return NextResponse.json({ error: "Failed to record scan" }, { status: 500 })
    }

    backupRow("scans", scan).catch(() => {})

    const newCount = (qrcode.scan_count || 0) + 1
    await supabase
      .from("qrcodes")
      .update({ scan_count: newCount })
      .eq("id", qrcodeId)

    const scanMilestones = [10, 50, 100, 500, 1000, 5000]
    if (scanMilestones.includes(newCount)) {
      const { data: qrInfo } = await supabase
        .from("qrcodes")
        .select("name")
        .eq("id", qrcodeId)
        .single()
      const milestoneTitle = `QR Code atingiu ${newCount} scans`
      const { data: existing } = await supabase
        .from("notifications")
        .select("id")
        .eq("user_id", qrcode.user_id)
        .eq("title", milestoneTitle)
        .maybeSingle()
      if (!existing) {
        createNotification({
          userId: qrcode.user_id,
          title: milestoneTitle,
          message: `Seu QR Code '${qrInfo?.name || ""}' atingiu ${newCount} scans! Continue assim.`,
          type: "info",
          link: "/dashboard/analytics",
        }).catch(() => {})
      }
    }

    return NextResponse.json({ success: true, scanId: scan.id })
  } catch (error) {
    console.error("Track scan error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
