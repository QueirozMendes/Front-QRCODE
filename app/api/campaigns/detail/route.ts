import { type NextRequest, NextResponse } from "next/server"
import { getPool, getAuthUser } from "@/lib/db"
import { ensureDeletedAtColumn } from "@/lib/lead-trash"

export async function GET(request: NextRequest) {
  try {
    const user = await getAuthUser(request)
    if (!user) return NextResponse.json({ error: "Não autenticado" }, { status: 401 })

    const campaignId = request.nextUrl.searchParams.get("id")
    if (!campaignId) return NextResponse.json({ error: "ID da campanha obrigatório" }, { status: 400 })

    await ensureDeletedAtColumn()

    const db = getPool()
    const campaignRes = await db.query("SELECT * FROM campaigns WHERE id = $1 AND user_id = $2", [campaignId, user.id])
    if (!campaignRes.rows[0]) return NextResponse.json({ error: "Campanha não encontrada" }, { status: 404 })
    const campaign = campaignRes.rows[0]

    const qrRes = await db.query(
      "SELECT id, name, short_code, destination_url, scan_count, qr_color, qr_bg_color, qr_style, qr_data, created_at FROM qrcodes WHERE campaign_id = $1",
      [campaignId]
    )
    const qrList = qrRes.rows
    const qrIds = qrList.map((qr: any) => qr.id)
    const totalQrScans = qrList.reduce((sum: number, qr: any) => sum + (qr.scan_count || 0), 0)

    let scans: any[] = []
    let leads: any[] = []
    let links: any[] = []

    if (qrIds.length > 0) {
      const [scansByQr, scansByCamp, leadsRes, linksRes] = await Promise.all([
        db.query(
          "SELECT id, scanned_at, device_type, browser, os, country, city, referrer, utm_source, utm_medium, utm_campaign FROM scans WHERE qrcode_id = ANY($1) ORDER BY scanned_at DESC",
          [qrIds]
        ),
        db.query(
          "SELECT id, scanned_at, device_type, browser, os, country, city, referrer, utm_source, utm_medium, utm_campaign FROM scans WHERE campaign_id = $1 ORDER BY scanned_at DESC",
          [campaignId]
        ),
        db.query(
          `SELECT id, name, email, phone, created_at FROM leads WHERE deleted_at IS NULL AND (campaign_id = $1 OR qrcode_id = ANY($2)) ORDER BY created_at DESC`,
          [campaignId, qrIds]
        ),
        db.query("SELECT id, qrcode_id, short_code, destination_url, click_count FROM links WHERE qrcode_id = ANY($1)", [qrIds]),
      ])

      const scanMap = new Map()
      for (const s of scansByQr.rows) scanMap.set(s.id, s)
      for (const s of scansByCamp.rows) scanMap.set(s.id, s)
      scans = Array.from(scanMap.values()).sort((a: any, b: any) => new Date(b.scanned_at).getTime() - new Date(a.scanned_at).getTime())
      leads = leadsRes.rows
      links = linksRes.rows
    } else {
      const [scansByCamp, leadsRes] = await Promise.all([
        db.query("SELECT id, scanned_at, device_type, browser, os, country, city, referrer, utm_source, utm_medium, utm_campaign FROM scans WHERE campaign_id = $1 ORDER BY scanned_at DESC", [campaignId]),
        db.query("SELECT id, name, email, phone, created_at FROM leads WHERE campaign_id = $1 AND deleted_at IS NULL ORDER BY created_at DESC", [campaignId]),
      ])
      scans = scansByCamp.rows
      leads = leadsRes.rows
    }

    const qrcodesWithLinks = qrList.map((qr: any) => ({ ...qr, link: links.find((l: any) => l.qrcode_id === qr.id) || null }))

    const scansByDate: Record<string, number> = {}
    const deviceBreakdown: Record<string, number> = { mobile: 0, desktop: 0, tablet: 0 }
    const browserBreakdown: Record<string, number> = {}
    const osBreakdown: Record<string, number> = {}
    const countryBreakdown: Record<string, number> = {}
    const cityBreakdown: Record<string, number> = {}
    const sourceBreakdown: Record<string, number> = {}
    const hourBreakdown: Record<number, number> = {}

    scans.forEach((scan: any) => {
      const date = scan.scanned_at
        ? new Intl.DateTimeFormat("sv-SE", { timeZone: "America/Sao_Paulo" }).format(new Date(scan.scanned_at))
        : null
      if (date) scansByDate[date] = (scansByDate[date] || 0) + 1
      const hour = scan.scanned_at
        ? parseInt(new Intl.DateTimeFormat("pt-BR", { timeZone: "America/Sao_Paulo", hour: "2-digit", hour12: false }).format(new Date(scan.scanned_at)))
        : null
      if (hour !== null) hourBreakdown[hour] = (hourBreakdown[hour] || 0) + 1
      if (scan.device_type) deviceBreakdown[scan.device_type] = (deviceBreakdown[scan.device_type] || 0) + 1
      if (scan.browser) browserBreakdown[scan.browser] = (browserBreakdown[scan.browser] || 0) + 1
      if (scan.os) osBreakdown[scan.os] = (osBreakdown[scan.os] || 0) + 1
      if (scan.country) countryBreakdown[scan.country] = (countryBreakdown[scan.country] || 0) + 1
      if (scan.city) cityBreakdown[scan.city] = (cityBreakdown[scan.city] || 0) + 1
      const source = scan.utm_source || scan.referrer || "Direto"
      sourceBreakdown[source] = (sourceBreakdown[source] || 0) + 1
    })

    const totalScans = Math.max(scans.length, totalQrScans)
    const totalLeads = leads.length
    const conversion = totalScans > 0 ? ((totalLeads / totalScans) * 100).toFixed(1) : "0"
    const today = new Date()
    const last7Days = scans.filter((s: any) => (today.getTime() - new Date(s.scanned_at).getTime()) < 7 * 86400000).length
    const last30Days = scans.filter((s: any) => (today.getTime() - new Date(s.scanned_at).getTime()) < 30 * 86400000).length

    const tips: string[] = []
    if (totalScans === 0) tips.push("Seu QR Code ainda não recebeu nenhum scan. Comece compartilhando em materiais impressos ou redes sociais.")
    if (totalScans > 0 && totalLeads === 0) tips.push("Você tem scans mas nenhum lead. Considere adicionar um formulário de captura de leads.")
    if (totalScans > 0 && Number(conversion) < 5) tips.push("Sua taxa de conversão está baixa. Revise a página de destino e garanta que ela seja mobile-friendly.")
    if (deviceBreakdown.mobile > deviceBreakdown.desktop) tips.push("A maioria dos scans vem de dispositivos móveis. Otimize sua página para celular.")
    tips.push("Dica: Use parâmetros UTM para rastrear diferentes canais de divulgação (?utm_source=flyer&utm_medium=impresso).")

    return NextResponse.json({
      campaign,
      qrcodes: qrcodesWithLinks,
      metrics: { totalScans, totalLeads, conversion, last7Days, last30Days, qrcodeCount: qrList.length },
      charts: {
        scansByDate: Object.entries(scansByDate).map(([date, count]) => ({ date, count })).sort((a, b) => a.date.localeCompare(b.date)),
        deviceBreakdown: Object.entries(deviceBreakdown).map(([device, count]) => ({ device, count })),
        browserBreakdown: Object.entries(browserBreakdown).map(([browser, count]) => ({ browser, count })),
        osBreakdown: Object.entries(osBreakdown).map(([os, count]) => ({ os, count })),
        countryBreakdown: Object.entries(countryBreakdown).map(([country, count]) => ({ country, count })),
        cityBreakdown: Object.entries(cityBreakdown).map(([city, count]) => ({ city, count })).slice(0, 10),
        sourceBreakdown: Object.entries(sourceBreakdown).map(([source, count]) => ({ source, count })),
        hourBreakdown: Array.from({ length: 24 }, (_, i) => ({ hour: i, count: hourBreakdown[i] || 0 })),
      },
      leads: leads.slice(0, 20),
      tips,
    })
  } catch (error: any) {
    console.error("Error fetching campaign detail:", error)
    return NextResponse.json({ error: error.message || "Erro interno" }, { status: 500 })
  }
}
