import { type NextRequest, NextResponse } from "next/server"
import { createClient } from "@supabase/supabase-js"

export const dynamic = "force-dynamic"
export const revalidate = 0

function getSupabaseAdmin() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY
  if (!url || !key) {
    throw new Error("Supabase environment variables not configured")
  }
  return createClient(url, key, {
    auth: { autoRefreshToken: false, persistSession: false },
  })
}

function parseUserAgent(userAgent: string) {
  const ua = userAgent.toLowerCase()

  let deviceType = "desktop"
  if (/(tablet|ipad|playbook|silk)|(android(?!.*mobi))/i.test(ua)) {
    deviceType = "tablet"
  } else if (
    /mobile|iphone|ipod|android|blackberry|opera mini|opera mobi|skyfire|maemo|windows phone|palm|iemobile|symbian|symbianos|fennec/i.test(ua)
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

export async function GET(
  request: NextRequest,
  { params }: { params: { shortCode: string } }
) {
  try {
    const supabase = getSupabaseAdmin()
    const { shortCode } = params

    const { data: qrcode, error } = await supabase
      .from("qrcodes")
      .select("id, destination_url, campaign_id, user_id, scan_count")
      .eq("short_code", shortCode)
      .single()

    if (error || !qrcode) {
      return NextResponse.json({ error: "QR Code não encontrado" }, { status: 404 })
    }

    const userAgent = request.headers.get("user-agent") || ""
    const ip = request.headers.get("x-forwarded-for")?.split(",")[0] || request.headers.get("x-real-ip") || "unknown"
    const referrer = request.headers.get("referer") || null

    const { deviceType, browser, os } = parseUserAgent(userAgent)

    let utmParams: Record<string, string | null> = {
      utm_source: null,
      utm_medium: null,
      utm_campaign: null,
      utm_content: null,
      utm_term: null,
    }

    const url = new URL(request.url)
    utmParams = {
      utm_source: url.searchParams.get("utm_source"),
      utm_medium: url.searchParams.get("utm_medium"),
      utm_campaign: url.searchParams.get("utm_campaign"),
      utm_content: url.searchParams.get("utm_content"),
      utm_term: url.searchParams.get("utm_term"),
    }

    const [scanResult, updateResult] = await Promise.all([
      supabase.from("scans").insert({
        qrcode_id: qrcode.id,
        campaign_id: qrcode.campaign_id || null,
        user_id: qrcode.user_id,
        ip_address: ip,
        user_agent: userAgent,
        device_type: deviceType,
        browser,
        os,
        referrer,
        ...utmParams,
        scanned_at: new Date().toISOString(),
      }),
      supabase.from("qrcodes").update({ scan_count: (qrcode.scan_count || 0) + 1 }).eq("id", qrcode.id),
    ])
    if (scanResult.error) console.error("Scan insert error:", scanResult.error)
    if (updateResult.error) console.error("Scan count update error:", updateResult.error)

    const response = NextResponse.json({ destination_url: qrcode.destination_url })
    response.headers.set("Cache-Control", "no-store, no-cache, must-revalidate, max-age=0")
    return response
  } catch (error: any) {
    console.error("Redirect error:", error)
    return NextResponse.json({ error: "Erro interno" }, { status: 500 })
  }
}
