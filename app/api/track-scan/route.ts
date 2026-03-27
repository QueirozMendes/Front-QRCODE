import { type NextRequest, NextResponse } from "next/server"
import { getPool } from "@/lib/db"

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
  if (/opera|opr\//i.test(ua)) return "Opera"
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

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { qrcodeId, shortCode, campaignId, userId, referrer, utmSource, utmMedium, utmCampaign, utmContent, utmTerm } = body

    const userAgent = request.headers.get("user-agent") || ""
    const ipRaw = request.headers.get("x-forwarded-for") || request.headers.get("x-real-ip") || ""
    const ip = ipRaw.split(",")[0].trim()

    const db = getPool()

    if (!qrcodeId && !shortCode) return NextResponse.json({ error: "qrcodeId ou shortCode obrigatório" }, { status: 400 })

    let resolvedQrId = qrcodeId
    let resolvedUserId = userId
    let resolvedCampaignId = campaignId

    if (!resolvedQrId && shortCode) {
      const qr = await db.query("SELECT id, user_id, campaign_id FROM qrcodes WHERE short_code = $1", [shortCode])
      if (qr.rows[0]) {
        resolvedQrId = qr.rows[0].id
        resolvedUserId = qr.rows[0].user_id
        resolvedCampaignId = qr.rows[0].campaign_id
      }
    }

    if (!resolvedQrId) return NextResponse.json({ error: "QR Code não encontrado" }, { status: 404 })

    const ownerCheck = await db.query("SELECT id, user_id, campaign_id FROM qrcodes WHERE id = $1", [resolvedQrId])
    if (!ownerCheck.rows[0]) return NextResponse.json({ error: "QR Code não encontrado" }, { status: 404 })

    resolvedUserId = ownerCheck.rows[0].user_id
    resolvedCampaignId = resolvedCampaignId || ownerCheck.rows[0].campaign_id

    const device = detectDevice(userAgent)
    const browser = detectBrowser(userAgent)
    const os = detectOS(userAgent)

    await db.query(
      `INSERT INTO scans (qrcode_id, campaign_id, user_id, ip_address, user_agent, device_type, browser, os,
       referrer, utm_source, utm_medium, utm_campaign, utm_content, utm_term)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14)`,
      [resolvedQrId, resolvedCampaignId, resolvedUserId, ip, userAgent, device, browser, os,
       referrer || null, utmSource || null, utmMedium || null, utmCampaign || null, utmContent || null, utmTerm || null]
    )

    await db.query("UPDATE qrcodes SET scan_count = scan_count + 1 WHERE id = $1", [resolvedQrId])

    return NextResponse.json({ success: true })
  } catch (error: any) {
    console.error("Track scan error:", error)
    return NextResponse.json({ error: "Erro interno" }, { status: 500 })
  }
}
