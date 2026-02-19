import { NextRequest, NextResponse } from "next/server"
import { createClient } from "@supabase/supabase-js"

function getSupabaseAdmin() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL!
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY!
  return createClient(url, key)
}

export async function GET(req: NextRequest) {
  try {
    const authHeader = req.headers.get("authorization")
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return NextResponse.json({ error: "Não autorizado" }, { status: 401 })
    }

    const token = authHeader.replace("Bearer ", "")
    const admin = getSupabaseAdmin()

    const { data: { user }, error: authError } = await admin.auth.getUser(token)
    if (authError || !user) {
      return NextResponse.json({ error: "Token inválido" }, { status: 401 })
    }

    const [qrcodesRes, leadsRes, campaignsRes] = await Promise.all([
      admin.from("qrcodes").select("id, scan_count").eq("user_id", user.id),
      admin.from("leads").select("id", { count: "exact", head: true }).eq("user_id", user.id),
      admin
        .from("campaigns")
        .select("id, name, status, created_at")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false })
        .limit(5),
    ])

    const totalCampaigns = await admin
      .from("campaigns")
      .select("id", { count: "exact", head: true })
      .eq("user_id", user.id)

    const totalScans = (qrcodesRes.data || []).reduce(
      (sum: number, qr: any) => sum + (qr.scan_count || 0),
      0
    )

    let recentCampaigns: any[] = []
    if (campaignsRes.data && campaignsRes.data.length > 0) {
      recentCampaigns = await Promise.all(
        campaignsRes.data.map(async (campaign: any) => {
          const { data: qrcodes } = await admin
            .from("qrcodes")
            .select("id, scan_count")
            .eq("campaign_id", campaign.id)

          const campaignScans = (qrcodes || []).reduce(
            (sum: number, qr: any) => sum + (qr.scan_count || 0),
            0
          )

          return {
            ...campaign,
            scans: campaignScans,
            qrcodes: (qrcodes || []).length,
          }
        })
      )
    }

    return NextResponse.json({
      stats: {
        qrcodes: (qrcodesRes.data || []).length,
        scans: totalScans,
        leads: leadsRes.count || 0,
        campaigns: totalCampaigns.count || 0,
      },
      recentCampaigns,
    })
  } catch (error) {
    console.error("Dashboard stats error:", error)
    return NextResponse.json({ error: "Erro interno" }, { status: 500 })
  }
}
