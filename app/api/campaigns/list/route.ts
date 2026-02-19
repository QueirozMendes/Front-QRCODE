import { type NextRequest, NextResponse } from "next/server"
import { createClient } from "@supabase/supabase-js"

function getSupabaseAdmin() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY
  if (!url || !key) {
    throw new Error("Supabase environment variables not configured")
  }
  return createClient(url, key, {
    auth: { autoRefreshToken: false, persistSession: false },
  })
}

export async function GET(request: NextRequest) {
  try {
    const authHeader = request.headers.get("Authorization")
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return NextResponse.json({ error: "Não autenticado" }, { status: 401 })
    }

    const token = authHeader.split(" ")[1]
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
    const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!

    const supabaseAuth = createClient(supabaseUrl, supabaseAnonKey, {
      global: { headers: { Authorization: `Bearer ${token}` } },
    })

    const {
      data: { user },
      error: authError,
    } = await supabaseAuth.auth.getUser()

    if (authError || !user) {
      return NextResponse.json({ error: "Não autenticado" }, { status: 401 })
    }

    const admin = getSupabaseAdmin()

    const { data: campaignsData, error } = await admin
      .from("campaigns")
      .select("*")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })

    if (error) {
      console.error("Error loading campaigns:", error)
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    if (!campaignsData || campaignsData.length === 0) {
      return NextResponse.json({ campaigns: [] })
    }

    const enriched = await Promise.all(
      campaignsData.map(async (c: any) => {
        const [scanRes, qrRes, leadRes] = await Promise.all([
          admin.from("scans").select("id", { count: "exact", head: true }).eq("campaign_id", c.id),
          admin.from("qrcodes").select("id, short_code, destination_url, scan_count, name", { count: "exact" }).eq("campaign_id", c.id),
          admin.from("leads").select("id", { count: "exact", head: true }).eq("campaign_id", c.id),
        ])

        const scans = scanRes.count || 0
        const leads = leadRes.count || 0
        const qrcodes = qrRes.data || []
        const totalQrScans = qrcodes.reduce((sum: number, qr: any) => sum + (qr.scan_count || 0), 0)

        const qrIds = qrcodes.map((qr: any) => qr.id)
        let linksData: any[] = []
        if (qrIds.length > 0) {
          const { data: links } = await admin
            .from("links")
            .select("id, qrcode_id, short_code, destination_url, title, click_count")
            .in("qrcode_id", qrIds)
          linksData = links || []
        }

        const qrcodesWithLinks = qrcodes.map((qr: any) => {
          const link = linksData.find((l: any) => l.qrcode_id === qr.id)
          return {
            ...qr,
            link: link || null,
            totalClicks: (qr.scan_count || 0) + (link?.click_count || 0),
          }
        })

        return {
          ...c,
          scans: totalQrScans || scans,
          leads,
          qrcodeCount: qrRes.count || 0,
          qrcodes: qrcodesWithLinks,
          totalClicks: qrcodesWithLinks.reduce((sum: number, qr: any) => sum + qr.totalClicks, 0),
          conversion: totalQrScans > 0 ? ((leads / totalQrScans) * 100).toFixed(1) : "0",
        }
      })
    )

    return NextResponse.json({ campaigns: enriched })
  } catch (error: any) {
    console.error("Error listing campaigns:", error)
    return NextResponse.json({ error: error.message || "Erro interno" }, { status: 500 })
  }
}
