import { type NextRequest, NextResponse } from "next/server"
import { createClient } from "@supabase/supabase-js"

function getSupabaseAdmin() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY
  if (!url || !key) {
    throw new Error("Supabase environment variables not configured")
  }
  return createClient(url, key)
}

// Helper to parse user agent
function parseUserAgent(userAgent: string) {
  const ua = userAgent.toLowerCase()

  // Device type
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

  // Browser
  let browser = "Unknown"
  if (ua.includes("firefox")) browser = "Firefox"
  else if (ua.includes("chrome")) browser = "Chrome"
  else if (ua.includes("safari")) browser = "Safari"
  else if (ua.includes("edge")) browser = "Edge"
  else if (ua.includes("opera")) browser = "Opera"

  // OS
  let os = "Unknown"
  if (ua.includes("windows")) os = "Windows"
  else if (ua.includes("mac")) os = "macOS"
  else if (ua.includes("linux")) os = "Linux"
  else if (ua.includes("android")) os = "Android"
  else if (ua.includes("ios") || ua.includes("iphone") || ua.includes("ipad")) os = "iOS"

  return { deviceType, browser, os }
}

// Helper to get geolocation from IP
async function getGeolocation(ip: string) {
  try {
    // Using ipapi.co free API (1000 requests/day)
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

    if (!qrcodeId || !campaignId) {
      return NextResponse.json({ error: "QR Code ID and Campaign ID are required" }, { status: 400 })
    }

    // Get QR code data to find user_id and organization_id
    const { data: qrcode, error: qrcodeError } = await supabase
      .from("qrcodes")
      .select("user_id, organization_id")
      .eq("id", qrcodeId)
      .single()

    if (qrcodeError || !qrcode) {
      return NextResponse.json({ error: "QR Code not found" }, { status: 404 })
    }

    // Get request metadata
    const userAgent = request.headers.get("user-agent") || ""
    const ip = request.headers.get("x-forwarded-for")?.split(",")[0] || request.headers.get("x-real-ip") || "unknown"
    const referrer = request.headers.get("referer") || null

    // Parse user agent
    const { deviceType, browser, os } = parseUserAgent(userAgent)

    // Get geolocation
    const geo = await getGeolocation(ip)

    // Parse UTM parameters from referrer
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
      } catch (e) {
        // Invalid URL
      }
    }

    // Insert scan record
    const { data: scan, error: scanError } = await supabase
      .from("qr_scans")
      .insert({
        qrcode_id: qrcodeId,
        campaign_id: campaignId,
        user_id: qrcode.user_id,
        organization_id: qrcode.organization_id,
        ip_address: ip,
        user_agent: userAgent,
        device_type: deviceType,
        browser,
        os,
        country: geo.country,
        city: geo.city,
        region: geo.region,
        latitude: geo.latitude,
        longitude: geo.longitude,
        referrer,
        ...utmParams,
      })
      .select()
      .single()

    if (scanError) {
      console.error("Error recording scan:", scanError)
      return NextResponse.json({ error: "Failed to record scan" }, { status: 500 })
    }

    return NextResponse.json({ success: true, scanId: scan.id })
  } catch (error) {
    console.error("Track scan error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
