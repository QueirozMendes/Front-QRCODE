import { type NextRequest, NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"

export async function GET(request: NextRequest) {
  try {
    const supabase = await createClient()
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser()

    if (authError || !user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const searchParams = request.nextUrl.searchParams
    const dateRange = searchParams.get("range") || "7d"
    const campaignId = searchParams.get("campaign")

    // Calculate date range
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

    let scansQuery = supabase
      .from("scans")
      .select("*", { count: "exact" })
      .eq("user_id", user.id)
      .gte("scanned_at", startDate.toISOString())

    if (campaignId && campaignId !== "all") {
      scansQuery = scansQuery.eq("campaign_id", campaignId)
    }

    const { data: scans, count: totalScans, error: scansError } = await scansQuery

    if (scansError) throw scansError

    const { count: totalLeads, error: leadsError } = await supabase
      .from("leads")
      .select("*", { count: "exact" })
      .eq("user_id", user.id)
      .gte("created_at", startDate.toISOString())

    if (leadsError) throw leadsError

    const conversionRate = totalScans && totalScans > 0 ? (((totalLeads || 0) / totalScans) * 100).toFixed(1) : 0

    const { data: topCampaigns, error: campaignsError } = await supabase
      .from("campaigns")
      .select(`
        id,
        name,
        scans:scans(count),
        qrcodes:qrcodes(count)
      `)
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })
      .limit(5)

    if (campaignsError) throw campaignsError

    const deviceStats = scans?.reduce((acc: any, scan: any) => {
      const device = scan.device_type || "unknown"
      acc[device] = (acc[device] || 0) + 1
      return acc
    }, {})

    const locationStats = scans?.reduce((acc: any, scan: any) => {
      const country = scan.country || "Unknown"
      acc[country] = (acc[country] || 0) + 1
      return acc
    }, {})

    const scansPerDay = scans?.reduce((acc: any, scan: any) => {
      const date = new Date(scan.scanned_at).toISOString().split("T")[0]
      acc[date] = (acc[date] || 0) + 1
      return acc
    }, {})

    return NextResponse.json({
      overview: {
        totalScans: totalScans || 0,
        totalLeads: totalLeads || 0,
        conversionRate: Number.parseFloat(conversionRate as string),
        totalCampaigns: topCampaigns?.length || 0,
      },
      topCampaigns: topCampaigns || [],
      deviceStats: deviceStats || {},
      locationStats: locationStats || {},
      scansPerDay: scansPerDay || {},
      dateRange,
    })
  } catch (error) {
    console.error("[v0] Error fetching analytics:", error)
    return NextResponse.json({ error: "Failed to fetch analytics" }, { status: 500 })
  }
}
