import { type NextRequest, NextResponse } from "next/server"
import { getPool, getAuthUser } from "@/lib/db"
import { ensureDeletedAtColumn } from "@/lib/lead-trash"

export async function GET(request: NextRequest) {
  try {
    const user = await getAuthUser(request)
    if (!user) return NextResponse.json({ error: "Não autenticado" }, { status: 401 })

    const { searchParams } = new URL(request.url)
    const days = parseInt(searchParams.get("days") || "30")
    const campaignId = searchParams.get("campaign_id")

    await ensureDeletedAtColumn()

    const db = getPool()
    const dateFrom = new Date(Date.now() - days * 86400000).toISOString()
    const dateRange = { from: dateFrom, to: new Date().toISOString() }

    let scanWhere = "WHERE s.user_id = $1 AND s.scanned_at >= $2"
    const scanParams: any[] = [user.id, dateFrom]
    if (campaignId) { scanWhere += " AND s.campaign_id = $3"; scanParams.push(campaignId) }

    const [scansRes, qrRes, leadsRes, campaignsRes] = await Promise.all([
      db.query(`SELECT s.device_type, s.browser, s.os, s.country, s.city, s.scanned_at, s.referrer, s.utm_source FROM scans s ${scanWhere}`, scanParams),
      db.query("SELECT id, name, short_code, scan_count, campaign_id FROM qrcodes WHERE user_id = $1", [user.id]),
      db.query("SELECT COUNT(*) as count FROM leads WHERE user_id = $1 AND deleted_at IS NULL", [user.id]),
      db.query("SELECT id, name, status FROM campaigns WHERE user_id = $1 ORDER BY created_at DESC", [user.id]),
    ])

    const scans = scansRes.rows
    const qrcodes = qrRes.rows
    const totalScans = scans.length
    const totalLeads = parseInt(leadsRes.rows[0]?.count || "0")
    const conversionRate = totalScans > 0 ? ((totalLeads / totalScans) * 100).toFixed(1) : "0"

    const deviceStats: Record<string, number> = {}
    const locationStats: Record<string, number> = {}
    const browserStats: Record<string, number> = {}
    const osStats: Record<string, number> = {}
    const hourStats: Record<string, number> = {}
    const scansPerDay: Record<string, number> = {}

    scans.forEach((scan: any) => {
      if (scan.device_type) deviceStats[scan.device_type] = (deviceStats[scan.device_type] || 0) + 1
      if (scan.country) locationStats[scan.country] = (locationStats[scan.country] || 0) + 1
      if (scan.browser) browserStats[scan.browser] = (browserStats[scan.browser] || 0) + 1
      if (scan.os) osStats[scan.os] = (osStats[scan.os] || 0) + 1
      const scanDate = new Date(scan.scanned_at)
      const date = new Intl.DateTimeFormat("sv-SE", { timeZone: "America/Sao_Paulo" }).format(scanDate)
      scansPerDay[date] = (scansPerDay[date] || 0) + 1
      const hour = parseInt(new Intl.DateTimeFormat("pt-BR", { timeZone: "America/Sao_Paulo", hour: "2-digit", hour12: false }).format(scanDate))
      const hourKey = `${hour.toString().padStart(2, "0")}:00`
      hourStats[hourKey] = (hourStats[hourKey] || 0) + 1
    })

    const topQRCodes = qrcodes
      .filter((qr: any) => (qr.scan_count || 0) > 0)
      .sort((a: any, b: any) => (b.scan_count || 0) - (a.scan_count || 0))
      .slice(0, 5)
      .map((qr: any) => ({ id: qr.id, name: qr.name || qr.short_code, scans: qr.scan_count || 0 }))

    const campaignScanMap: Record<string, number> = {}
    for (const qr of qrcodes) {
      if (qr.campaign_id) campaignScanMap[qr.campaign_id] = (campaignScanMap[qr.campaign_id] || 0) + (qr.scan_count || 0)
    }
    const topCampaigns = campaignsRes.rows
      .map((c: any) => ({ ...c, scans: campaignScanMap[c.id] || 0 }))
      .sort((a: any, b: any) => b.scans - a.scans)
      .slice(0, 5)

    return NextResponse.json({
      overview: {
        totalScans,
        totalLeads,
        conversionRate: parseFloat(conversionRate),
        totalCampaigns: campaignsRes.rows.filter((c: any) => c.status === "active").length,
        totalQRCodes: qrcodes.length,
      },
      allCampaigns: campaignsRes.rows.map((c: any) => ({ id: c.id, name: c.name, status: c.status })),
      topCampaigns,
      topQRCodes,
      deviceStats,
      locationStats,
      browserStats,
      osStats,
      hourStats,
      scansPerDay,
      dateRange,
    })
  } catch (error: any) {
    return NextResponse.json({ error: "Erro interno" }, { status: 500 })
  }
}
