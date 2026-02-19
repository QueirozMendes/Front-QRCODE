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
    }

    let scansQuery = admin
      .from("scans")
      .select("*")
      .eq("user_id", user.id)
      .gte("scanned_at", startDate.toISOString())

    if (campaignId && campaignId !== "all") {
      scansQuery = scansQuery.eq("campaign_id", campaignId)
    }

    const [scansRes, leadsRes, qrcodesRes, campaignsRes] = await Promise.all([
      scansQuery,
      admin
        .from("leads")
        .select("id", { count: "exact", head: true })
        .eq("user_id", user.id)
        .gte("created_at", startDate.toISOString()),
      admin
        .from("qrcodes")
        .select("id, scan_count, campaign_id")
        .eq("user_id", user.id),
      admin
        .from("campaigns")
        .select("id, name")
        .eq("user_id", user.id)
        .eq("status", "active")
        .order("created_at", { ascending: false })
        .limit(5),
    ])

    const scans = scansRes.data || []
    const totalScans = scans.length
    const totalLeads = leadsRes.count || 0
    const qrcodes = qrcodesRes.data || []

    const conversionRate = totalScans > 0
      ? (((totalLeads) / totalScans) * 100).toFixed(1)
      : "0"

    const campaignScanCounts: Record<string, number> = {}
    for (const scan of scans) {
      if (scan.campaign_id) {
        campaignScanCounts[scan.campaign_id] = (campaignScanCounts[scan.campaign_id] || 0) + 1
      }
    }

    const topCampaigns = (campaignsRes.data || []).map((c: any) => {
      const campaignQRs = qrcodes.filter((qr: any) => qr.campaign_id === c.id)
      return {
        ...c,
        scans: campaignScanCounts[c.id] || 0,
        qrcodeCount: campaignQRs.length,
      }
    }).sort((a: any, b: any) => b.scans - a.scans)

    const deviceStats = scans.reduce((acc: any, scan: any) => {
      const device = scan.device_type || "unknown"
      acc[device] = (acc[device] || 0) + 1
      return acc
    }, {})

    const locationStats = scans.reduce((acc: any, scan: any) => {
      const country = scan.country || "Desconhecido"
      acc[country] = (acc[country] || 0) + 1
      return acc
    }, {})

    const scansPerDay = scans.reduce((acc: any, scan: any) => {
      const date = new Date(scan.scanned_at).toISOString().split("T")[0]
      acc[date] = (acc[date] || 0) + 1
      return acc
    }, {})

    return NextResponse.json({
      overview: {
        totalScans,
        totalLeads,
        conversionRate: Number.parseFloat(conversionRate),
        totalCampaigns: (campaignsRes.data || []).length,
      },
      topCampaigns,
      deviceStats,
      locationStats,
      scansPerDay,
      dateRange,
    })
  } catch (error) {
    console.error("Error fetching analytics:", error)
    return NextResponse.json({ error: "Erro interno" }, { status: 500 })
  }
}
