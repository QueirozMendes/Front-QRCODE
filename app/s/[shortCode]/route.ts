import { type NextRequest, NextResponse } from "next/server"
import { getPool } from "@/lib/db"
import { checkUserSubscription, notifyQrBlocked } from "@/lib/subscription"

export const dynamic = "force-dynamic"
export const revalidate = 0

function detectDevice(ua: string): string {
  if (/tablet|ipad|playbook|silk/i.test(ua)) return "tablet"
  if (/mobile|iphone|android|blackberry|opera mini|windows phone/i.test(ua)) return "mobile"
  return "desktop"
}
function detectBrowser(ua: string): string {
  if (/edg\//i.test(ua)) return "Edge"
  if (/chrome/i.test(ua) && !/chromium/i.test(ua)) return "Chrome"
  if (/firefox/i.test(ua)) return "Firefox"
  if (/safari/i.test(ua) && !/chrome/i.test(ua)) return "Safari"
  return "Outro"
}
function detectOS(ua: string): string {
  if (/windows nt/i.test(ua)) return "Windows"
  if (/android/i.test(ua)) return "Android"
  if (/iphone|ipad|ipod/i.test(ua)) return "iOS"
  if (/mac os x/i.test(ua)) return "macOS"
  if (/linux/i.test(ua)) return "Linux"
  return "Outro"
}

export async function GET(request: NextRequest, context: { params: Promise<{ shortCode: string }> }) {
  const { shortCode } = await context.params
  const { searchParams } = new URL(request.url)

  try {
    const db = getPool()
    const qr = await db.query(
      "SELECT id, destination_url, campaign_id, user_id, is_dynamic FROM qrcodes WHERE short_code = $1 LIMIT 1",
      [shortCode]
    )

    if (!qr.rows[0]) {
      return new NextResponse("QR Code não encontrado", { status: 404 })
    }

    const qrcode = qr.rows[0]

    if (!qrcode.destination_url) {
      return new NextResponse("URL de destino não configurada", { status: 404 })
    }

    if (qrcode.user_id) {
      const sub = await checkUserSubscription(qrcode.user_id)
      if (!sub.active) {
        const camRes = await db.query("SELECT name FROM campaigns WHERE id = $1 LIMIT 1", [qrcode.campaign_id])
        const campName = camRes.rows[0]?.name || "Sem título"
        notifyQrBlocked({ userId: qrcode.user_id, campaignName: campName, campaignId: qrcode.campaign_id }).catch(() => {})
        return NextResponse.redirect(new URL("/qr-bloqueado", request.url), { status: 302 })
      }
    }

    const ua = request.headers.get("user-agent") || ""
    const ip = (request.headers.get("x-forwarded-for") || request.headers.get("x-real-ip") || "").split(",")[0].trim()
    const referrer = request.headers.get("referer") || null

    Promise.all([
      db.query(
        `INSERT INTO scans (qrcode_id, campaign_id, user_id, ip_address, user_agent, device_type, browser, os,
         referrer, utm_source, utm_medium, utm_campaign, utm_content, utm_term)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14)`,
        [qrcode.id, qrcode.campaign_id, qrcode.user_id, ip, ua,
         detectDevice(ua), detectBrowser(ua), detectOS(ua),
         referrer,
         searchParams.get("utm_source"), searchParams.get("utm_medium"),
         searchParams.get("utm_campaign"), searchParams.get("utm_content"), searchParams.get("utm_term")]
      ),
      db.query("UPDATE qrcodes SET scan_count = scan_count + 1 WHERE id = $1", [qrcode.id]),
    ]).catch((err) => console.error("scan tracking error:", err))

    // Ensure URL has a protocol prefix
    let url = qrcode.destination_url
    if (!/^https?:\/\//i.test(url)) {
      url = "https://" + url
    }

    return NextResponse.redirect(url, { status: 302 })
  } catch (error) {
    console.error("Redirect error:", error)
    return new NextResponse("Erro interno", { status: 500 })
  }
}
