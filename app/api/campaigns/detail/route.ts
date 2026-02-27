import { type NextRequest, NextResponse } from "next/server"
import { createClient } from "@supabase/supabase-js"

function getSupabaseAdmin() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY
  if (!url || !key) throw new Error("Supabase not configured")
  return createClient(url, key, { auth: { autoRefreshToken: false, persistSession: false } })
}

export async function GET(request: NextRequest) {
  try {
    const authHeader = request.headers.get("Authorization")
    if (!authHeader?.startsWith("Bearer ")) {
      return NextResponse.json({ error: "Não autenticado" }, { status: 401 })
    }

    const token = authHeader.split(" ")[1]
    const supabaseAuth = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      { global: { headers: { Authorization: `Bearer ${token}` } } }
    )
    const { data: { user }, error: authError } = await supabaseAuth.auth.getUser()
    if (authError || !user) return NextResponse.json({ error: "Não autenticado" }, { status: 401 })

    const campaignId = request.nextUrl.searchParams.get("id")
    if (!campaignId) return NextResponse.json({ error: "ID da campanha obrigatório" }, { status: 400 })

    const admin = getSupabaseAdmin()

    const { data: campaign, error: campaignError } = await admin
      .from("campaigns")
      .select("*")
      .eq("id", campaignId)
      .eq("user_id", user.id)
      .single()

    if (campaignError || !campaign) {
      return NextResponse.json({ error: "Campanha não encontrada" }, { status: 404 })
    }

    const { data: qrcodes } = await admin
      .from("qrcodes")
      .select("id, name, short_code, destination_url, scan_count, qr_color, qr_bg_color, qr_style, qr_data, created_at")
      .eq("campaign_id", campaignId)

    const qrList = qrcodes || []
    const qrIds = qrList.map((qr: any) => qr.id)

    const totalQrScans = qrList.reduce((sum: number, qr: any) => sum + (qr.scan_count || 0), 0)

    let scans: any[] = []
    let leads: any[] = []
    let links: any[] = []

    if (qrIds.length > 0) {
      const [scansRes, scansByCampaignRes, leadsRes, linksRes] = await Promise.all([
        admin.from("scans")
          .select("id, scanned_at, device_type, browser, os, country, city, referrer, utm_source, utm_medium, utm_campaign")
          .in("qrcode_id", qrIds)
          .order("scanned_at", { ascending: false }),
        admin.from("scans")
          .select("id, scanned_at, device_type, browser, os, country, city, referrer, utm_source, utm_medium, utm_campaign")
          .eq("campaign_id", campaignId)
          .order("scanned_at", { ascending: false }),
        admin.from("leads")
          .select("id, name, email, phone, created_at")
          .or(`campaign_id.eq.${campaignId}${qrIds.length > 0 ? `,qrcode_id.in.(${qrIds.join(",")})` : ""}`)
          .order("created_at", { ascending: false }),
        admin.from("links")
          .select("id, qrcode_id, short_code, destination_url, click_count")
          .in("qrcode_id", qrIds),
      ])

      const scanMap = new Map()
      for (const s of (scansRes.data || [])) scanMap.set(s.id, s)
      for (const s of (scansByCampaignRes.data || [])) scanMap.set(s.id, s)
      scans = Array.from(scanMap.values()).sort((a: any, b: any) =>
        new Date(b.scanned_at).getTime() - new Date(a.scanned_at).getTime()
      )

      leads = leadsRes.data || []
      links = linksRes.data || []
    } else {
      const [scansByCampaignRes, leadsRes] = await Promise.all([
        admin.from("scans")
          .select("id, scanned_at, device_type, browser, os, country, city, referrer, utm_source, utm_medium, utm_campaign")
          .eq("campaign_id", campaignId)
          .order("scanned_at", { ascending: false }),
        admin.from("leads")
          .select("id, name, email, phone, created_at")
          .eq("campaign_id", campaignId)
          .order("created_at", { ascending: false }),
      ])
      scans = scansByCampaignRes.data || []
      leads = leadsRes.data || []
    }

    const qrcodesWithLinks = qrList.map((qr: any) => ({
      ...qr,
      link: links.find((l: any) => l.qrcode_id === qr.id) || null,
    }))

    const scansByDate: Record<string, number> = {}
    const deviceBreakdown: Record<string, number> = { mobile: 0, desktop: 0, tablet: 0 }
    const browserBreakdown: Record<string, number> = {}
    const osBreakdown: Record<string, number> = {}
    const countryBreakdown: Record<string, number> = {}
    const cityBreakdown: Record<string, number> = {}
    const sourceBreakdown: Record<string, number> = {}
    const hourBreakdown: Record<number, number> = {}

    scans.forEach((scan: any) => {
      const date = scan.scanned_at ? new Date(scan.scanned_at).toISOString().split("T")[0] : null
      if (date) {
        scansByDate[date] = (scansByDate[date] || 0) + 1
      }

      const hour = scan.scanned_at ? new Date(scan.scanned_at).getHours() : null
      if (hour !== null) {
        hourBreakdown[hour] = (hourBreakdown[hour] || 0) + 1
      }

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
    const last7Days = scans.filter((s: any) => {
      const d = new Date(s.scanned_at)
      return (today.getTime() - d.getTime()) < 7 * 24 * 60 * 60 * 1000
    }).length

    const last30Days = scans.filter((s: any) => {
      const d = new Date(s.scanned_at)
      return (today.getTime() - d.getTime()) < 30 * 24 * 60 * 60 * 1000
    }).length

    const tips: string[] = []

    if (totalScans === 0) {
      tips.push("Seu QR Code ainda não recebeu nenhum scan. Comece compartilhando em materiais impressos, redes sociais ou no seu site.")
      tips.push("Dica: Coloque o QR Code em locais de grande visibilidade como cartões de visita, flyers, banners e embalagens.")
    }

    if (totalScans > 0 && totalLeads === 0) {
      tips.push("Você tem scans mas nenhum lead capturado. Considere adicionar um formulário de captura de leads ao destino do QR Code.")
    }

    if (totalScans > 0 && Number(conversion) < 5) {
      tips.push("Sua taxa de conversão está baixa. Revise a página de destino - ela deve ter um CTA (chamada para ação) claro e ser mobile-friendly.")
    }

    if (deviceBreakdown.mobile > deviceBreakdown.desktop) {
      tips.push("A maioria dos seus scans vem de dispositivos móveis. Garanta que sua página de destino seja otimizada para celular.")
    }

    if (Object.keys(sourceBreakdown).length <= 1) {
      tips.push("Seus acessos vêm de uma única fonte. Diversifique: use UTM parameters para rastrear diferentes canais de divulgação.")
    }

    const peakHour = Object.entries(hourBreakdown).sort((a, b) => b[1] - a[1])[0]
    if (peakHour) {
      tips.push(`O horário de pico dos seus scans é às ${peakHour[0]}h. Considere publicar conteúdo e promoções nesse horário.`)
    }

    tips.push("Onde usar seu QR Code: cartões de visita, cardápios, embalagens de produtos, banners, posts em redes sociais, e-mails marketing, apresentações, e vitrines de lojas.")
    tips.push("Dica profissional: Adicione parâmetros UTM à sua URL de destino para rastrear exatamente de onde vêm os cliques (ex: ?utm_source=flyer&utm_medium=impresso&utm_campaign=verao).")

    return NextResponse.json({
      campaign,
      qrcodes: qrcodesWithLinks,
      metrics: {
        totalScans,
        totalLeads,
        conversion,
        last7Days,
        last30Days,
        qrcodeCount: qrList.length,
      },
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
