import { type NextRequest, NextResponse } from "next/server"
import { createClient } from "@supabase/supabase-js"

function getSupabaseAdmin() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL!
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY!
  return createClient(url, key, {
    auth: { autoRefreshToken: false, persistSession: false },
  })
}

export async function GET(request: NextRequest) {
  try {
    const authHeader = request.headers.get("authorization")
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return NextResponse.json({ error: "Não autorizado" }, { status: 401 })
    }

    const token = authHeader.replace("Bearer ", "")
    const admin = getSupabaseAdmin()

    const { data: { user }, error: authError } = await admin.auth.getUser(token)
    if (authError || !user) {
      return NextResponse.json({ error: "Token inválido" }, { status: 401 })
    }

    const searchParams = request.nextUrl.searchParams
    const dateRange = searchParams.get("range") || "7d"
    const campaignId = searchParams.get("campaign")
    const filterByCampaign = campaignId && campaignId !== "all"

    const now = new Date()
    const startDate = new Date()

    switch (dateRange) {
      case "7d":
        startDate.setDate(now.getDate() - 7)
        break
      case "30d":
        startDate.setDate(now.getDate() - 30)
        break
      case "90d":
        startDate.setDate(now.getDate() - 90)
        break
      case "1y":
        startDate.setFullYear(now.getFullYear() - 1)
        break
      case "all":
        startDate.setFullYear(2020)
        break
    }

    let scansQuery = admin
      .from("scans")
      .select("*")
      .eq("user_id", user.id)
      .gte("scanned_at", startDate.toISOString())
      .order("scanned_at", { ascending: true })

    if (filterByCampaign) {
      scansQuery = scansQuery.eq("campaign_id", campaignId)
    }

    let leadsQuery = admin
      .from("leads")
      .select("id", { count: "exact", head: true })
      .eq("user_id", user.id)
      .gte("created_at", startDate.toISOString())

    if (filterByCampaign) {
      leadsQuery = leadsQuery.eq("campaign_id", campaignId)
    }

    let qrcodesQuery = admin
      .from("qrcodes")
      .select("id, scan_count, campaign_id, name, short_code")
      .eq("user_id", user.id)

    if (filterByCampaign) {
      qrcodesQuery = qrcodesQuery.eq("campaign_id", campaignId)
    }

    const [scansRes, leadsRes, qrcodesRes, allCampaignsRes] = await Promise.all([
      scansQuery,
      leadsQuery,
      qrcodesQuery,
      admin
        .from("campaigns")
        .select("id, name, status")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false }),
    ])

    const scans = scansRes.data || []
    const totalLeads = leadsRes.count || 0
    const qrcodes = qrcodesRes.data || []
    const allCampaigns = allCampaignsRes.data || []

    const totalScansFromQR = qrcodes.reduce(
      (sum: number, qr: any) => sum + (qr.scan_count || 0),
      0
    )

    const totalScansFromTable = scans.length
    const totalScans = Math.max(totalScansFromTable, totalScansFromQR)

    const conversionRate = totalScans > 0
      ? (((totalLeads) / totalScans) * 100).toFixed(1)
      : "0"

    const campaignScanCounts: Record<string, number> = {}
    for (const scan of scans) {
      if (scan.campaign_id) {
        campaignScanCounts[scan.campaign_id] = (campaignScanCounts[scan.campaign_id] || 0) + 1
      }
    }

    const campaignsForRanking = filterByCampaign
      ? allCampaigns.filter((c: any) => c.id === campaignId)
      : allCampaigns

    const topCampaigns = campaignsForRanking.map((c: any) => {
      const campaignQRs = qrcodes.filter((qr: any) => qr.campaign_id === c.id)
      const scanCountFromQR = campaignQRs.reduce(
        (sum: number, qr: any) => sum + (qr.scan_count || 0),
        0
      )
      return {
        ...c,
        scans: Math.max(campaignScanCounts[c.id] || 0, scanCountFromQR),
        qrcodeCount: campaignQRs.length,
      }
    }).sort((a: any, b: any) => b.scans - a.scans)

    const deviceStats: Record<string, number> = {}
    const locationStats: Record<string, number> = {}
    const scansPerDay: Record<string, number> = {}
    const browserStats: Record<string, number> = {}
    const osStats: Record<string, number> = {}
    const hourStats: Record<string, number> = {}

    for (const scan of scans) {
      const device = scan.device_type || "unknown"
      deviceStats[device] = (deviceStats[device] || 0) + 1

      const country = scan.country || "Desconhecido"
      locationStats[country] = (locationStats[country] || 0) + 1

      const date = new Date(scan.scanned_at).toISOString().split("T")[0]
      scansPerDay[date] = (scansPerDay[date] || 0) + 1

      const browser = scan.browser || "Desconhecido"
      browserStats[browser] = (browserStats[browser] || 0) + 1

      const os = scan.os || "Desconhecido"
      osStats[os] = (osStats[os] || 0) + 1

      const hour = new Date(scan.scanned_at).getHours()
      const hourKey = `${hour.toString().padStart(2, "0")}:00`
      hourStats[hourKey] = (hourStats[hourKey] || 0) + 1
    }

    const topQRCodes = qrcodes
      .filter((qr: any) => (qr.scan_count || 0) > 0)
      .sort((a: any, b: any) => (b.scan_count || 0) - (a.scan_count || 0))
      .slice(0, 5)
      .map((qr: any) => ({
        id: qr.id,
        name: qr.name || qr.short_code,
        scans: qr.scan_count || 0,
      }))

    return NextResponse.json({
      overview: {
        totalScans,
        totalLeads,
        conversionRate: Number.parseFloat(conversionRate),
        totalCampaigns: allCampaigns.filter((c: any) => c.status === "active").length,
        totalQRCodes: qrcodes.length,
      },
      allCampaigns: allCampaigns.map((c: any) => ({ id: c.id, name: c.name, status: c.status })),
      topCampaigns: topCampaigns.slice(0, 5),
      topQRCodes,
      deviceStats,
      locationStats,
      browserStats,
      osStats,
      hourStats,
      scansPerDay,
      dateRange,
    })
  } catch (error) {
    console.error("Error fetching analytics:", error)
    return NextResponse.json({ error: "Erro interno" }, { status: 500 })
  }
}
