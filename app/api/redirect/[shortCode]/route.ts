import { type NextRequest, NextResponse } from "next/server"
import { getPool } from "@/lib/db"
import { checkUserSubscription, notifyQrBlocked } from "@/lib/subscription"

export const dynamic = "force-dynamic"

export async function GET(request: NextRequest, context: { params: Promise<{ shortCode: string }> }) {
  const { shortCode } = await context.params
  try {
    const db = getPool()
    const qr = await db.query(
      "SELECT id, destination_url, user_id, campaign_id FROM qrcodes WHERE short_code = $1 LIMIT 1",
      [shortCode]
    )
    if (!qr.rows[0]?.destination_url) return new NextResponse("Não encontrado", { status: 404 })

    const qrcode = qr.rows[0]
    if (qrcode.user_id) {
      const sub = await checkUserSubscription(qrcode.user_id)
      if (!sub.active) {
        const camRes = await db.query("SELECT name FROM campaigns WHERE id = $1 LIMIT 1", [qrcode.campaign_id])
        const campName = camRes.rows[0]?.name || "Sem título"
        notifyQrBlocked({ userId: qrcode.user_id, campaignName: campName, campaignId: qrcode.campaign_id }).catch(() => {})
        return NextResponse.redirect(new URL("/qr-bloqueado", request.url), { status: 302 })
      }
    }

    let url = qrcode.destination_url
    if (!/^https?:\/\//i.test(url)) url = "https://" + url
    return NextResponse.redirect(url, { status: 302 })
  } catch {
    return new NextResponse("Erro interno", { status: 500 })
  }
}
