import { type NextRequest, NextResponse } from "next/server"
import { createClient } from "@supabase/supabase-js"
import { backupRow } from "@/lib/replit-db"

export const dynamic = "force-dynamic"
export const revalidate = 0

function getSupabaseAdmin() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY
  if (!url || !key) throw new Error("Supabase not configured")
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
  else if (ua.includes("edg")) browser = "Edge"
  else if (ua.includes("chrome")) browser = "Chrome"
  else if (ua.includes("safari")) browser = "Safari"
  else if (ua.includes("opera") || ua.includes("opr")) browser = "Opera"

  let os = "Unknown"
  if (ua.includes("windows")) os = "Windows"
  else if (ua.includes("android")) os = "Android"
  else if (ua.includes("iphone") || ua.includes("ipad")) os = "iOS"
  else if (ua.includes("mac")) os = "macOS"
  else if (ua.includes("linux")) os = "Linux"

  return { deviceType, browser, os }
}

export async function GET(
  request: NextRequest,
  { params }: { params: { shortCode: string } }
) {
  const { shortCode } = params

  try {
    const supabase = getSupabaseAdmin()

    const { data: qrcode, error } = await supabase
      .from("qrcodes")
      .select("id, destination_url, campaign_id, user_id, scan_count, name")
      .eq("short_code", shortCode)
      .single()

    if (error || !qrcode || !qrcode.destination_url) {
      return new NextResponse(
        `<!DOCTYPE html><html><head><meta charset="utf-8"><title>QR Code não encontrado</title></head><body style="display:flex;min-height:100vh;align-items:center;justify-content:center;font-family:system-ui,sans-serif;margin:0"><div style="text-align:center"><h1 style="font-size:1.5rem;font-weight:bold;color:#1e293b;margin-bottom:0.5rem">QR Code não encontrado</h1><p style="color:#64748b">Este link pode ter sido removido ou estar incorreto.</p></div></body></html>`,
        { status: 404, headers: { "Content-Type": "text/html; charset=utf-8" } }
      )
    }

    const userAgent = request.headers.get("user-agent") || ""
    const ip = request.headers.get("x-forwarded-for")?.split(",")[0] || request.headers.get("x-real-ip") || "unknown"
    const referrer = request.headers.get("referer") || null
    const { deviceType, browser, os } = parseUserAgent(userAgent)

    const url = new URL(request.url)
    const utmSource = url.searchParams.get("utm_source")
    const utmMedium = url.searchParams.get("utm_medium")
    const utmCampaign = url.searchParams.get("utm_campaign")
    const utmContent = url.searchParams.get("utm_content")
    const utmTerm = url.searchParams.get("utm_term")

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
        utm_source: utmSource,
        utm_medium: utmMedium,
        utm_campaign: utmCampaign,
        utm_content: utmContent,
        utm_term: utmTerm,
        scanned_at: new Date().toISOString(),
      }),
      supabase.from("qrcodes").update({ scan_count: (qrcode.scan_count || 0) + 1 }).eq("id", qrcode.id),
    ])
    if (scanResult.error) console.error("Scan insert error:", scanResult.error)
    if (updateResult.error) console.error("Scan count update error:", updateResult.error)

    if (scanResult.data) {
      backupRow("scans", Array.isArray(scanResult.data) ? scanResult.data[0] : scanResult.data).catch(() => {})
    }

    let destUrl = qrcode.destination_url
    if (!destUrl.startsWith("http://") && !destUrl.startsWith("https://")) {
      destUrl = "https://" + destUrl
    }

    let gaTrackingId: string | null = null
    if (qrcode.campaign_id) {
      const { data: campaign } = await supabase
        .from("campaigns")
        .select("ga_tracking_id")
        .eq("id", qrcode.campaign_id)
        .single()
      gaTrackingId = campaign?.ga_tracking_id || null
    }

    if (gaTrackingId && /^(G|UA|AW|DC)-[A-Za-z0-9-]+$/.test(gaTrackingId)) {
      const safeDestUrl = encodeURIComponent(destUrl)
      const safeName = encodeURIComponent(qrcode.name || shortCode)
      const safeCode = encodeURIComponent(shortCode)
      const gaHtml = `<!DOCTYPE html><html><head><meta charset="utf-8"><title>Redirecionando...</title><script async src="https://www.googletagmanager.com/gtag/js?id=${gaTrackingId}"></script><script>var d=decodeURIComponent;window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${gaTrackingId}');gtag('event','qr_scan',{qr_code:d('${safeCode}'),qr_name:d('${safeName}'),destination:d('${safeDestUrl}')});setTimeout(function(){window.location.href=d('${safeDestUrl}');},400);</script></head><body style="display:flex;min-height:100vh;align-items:center;justify-content:center;font-family:system-ui,sans-serif;margin:0"><p style="color:#64748b">Redirecionando...</p></body></html>`
      return new NextResponse(gaHtml, {
        status: 200,
        headers: {
          "Content-Type": "text/html; charset=utf-8",
          "Cache-Control": "no-store, no-cache, must-revalidate",
        },
      })
    }

    return NextResponse.redirect(destUrl, 302)
  } catch (err: any) {
    console.error("Scan redirect error:", err)
    return new NextResponse(
      `<!DOCTYPE html><html><head><meta charset="utf-8"><title>Erro</title></head><body style="display:flex;min-height:100vh;align-items:center;justify-content:center;font-family:system-ui,sans-serif;margin:0"><div style="text-align:center"><h1 style="font-size:1.5rem;font-weight:bold;color:#1e293b;margin-bottom:0.5rem">Erro ao processar</h1><p style="color:#64748b">Tente escanear novamente.</p></div></body></html>`,
      { status: 500, headers: { "Content-Type": "text/html; charset=utf-8" } }
    )
  }
}
