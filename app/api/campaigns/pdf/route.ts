import { type NextRequest, NextResponse } from "next/server"
import { createClient } from "@supabase/supabase-js"

function getSupabaseAdmin() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY
  if (!url || !key) throw new Error("Supabase not configured")
  return createClient(url, key, { auth: { autoRefreshToken: false, persistSession: false } })
}

export async function POST(request: NextRequest) {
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

    const { campaignId } = await request.json()
    if (!campaignId) return NextResponse.json({ error: "ID obrigatório" }, { status: 400 })

    const admin = getSupabaseAdmin()

    const { data: campaign } = await admin.from("campaigns").select("*").eq("id", campaignId).eq("user_id", user.id).single()
    if (!campaign) return NextResponse.json({ error: "Campanha não encontrada" }, { status: 404 })

    const [qrRes, scansRes, leadsRes] = await Promise.all([
      admin.from("qrcodes").select("id, name, short_code, destination_url, scan_count, created_at").eq("campaign_id", campaignId),
      admin.from("scans").select("id, scanned_at, device_type, browser, os, country, city").eq("campaign_id", campaignId).order("scanned_at", { ascending: false }),
      admin.from("leads").select("id, name, email, phone, created_at").eq("campaign_id", campaignId).order("created_at", { ascending: false }),
    ])

    const qrcodes = qrRes.data || []
    const scans = scansRes.data || []
    const leads = leadsRes.data || []

    const totalScans = scans.length
    const totalLeads = leads.length
    const conversion = totalScans > 0 ? ((totalLeads / totalScans) * 100).toFixed(1) : "0"

    const deviceBreakdown: Record<string, number> = {}
    const countryBreakdown: Record<string, number> = {}
    const browserBreakdown: Record<string, number> = {}
    scans.forEach((scan: any) => {
      if (scan.device_type) deviceBreakdown[scan.device_type] = (deviceBreakdown[scan.device_type] || 0) + 1
      if (scan.country) countryBreakdown[scan.country] = (countryBreakdown[scan.country] || 0) + 1
      if (scan.browser) browserBreakdown[scan.browser] = (browserBreakdown[scan.browser] || 0) + 1
    })

    const PDFDocument = (await import("pdfkit")).default

    const doc = new PDFDocument({ size: "A4", margin: 50 })
    const chunks: Buffer[] = []
    doc.on("data", (chunk: Buffer) => chunks.push(chunk))

    const pdfReady = new Promise<Buffer>((resolve) => {
      doc.on("end", () => resolve(Buffer.concat(chunks)))
    })

    doc.fontSize(24).fillColor("#7c3aed").text("QR Flow", { align: "center" })
    doc.fontSize(10).fillColor("#64748b").text("Relatório de Campanha", { align: "center" })
    doc.moveDown(2)

    doc.fontSize(18).fillColor("#1e293b").text(campaign.name)
    doc.fontSize(10).fillColor("#64748b").text(`Status: ${campaign.status === "active" ? "Ativa" : "Pausada"}`)
    doc.text(`Criada em: ${new Date(campaign.created_at).toLocaleDateString("pt-BR")}`)
    doc.text(`Relatório gerado em: ${new Date().toLocaleDateString("pt-BR")} às ${new Date().toLocaleTimeString("pt-BR")}`)
    doc.moveDown(2)

    doc.fontSize(16).fillColor("#1e293b").text("Métricas Gerais")
    doc.moveDown(0.5)

    const drawMetricBox = (label: string, value: string, x: number, y: number) => {
      doc.save()
      doc.roundedRect(x, y, 120, 60, 5).fillAndStroke("#f8fafc", "#e2e8f0")
      doc.fontSize(20).fillColor("#1e293b").text(value, x, y + 10, { width: 120, align: "center" })
      doc.fontSize(9).fillColor("#64748b").text(label, x, y + 38, { width: 120, align: "center" })
      doc.restore()
    }

    const metricsY = doc.y
    drawMetricBox("Total de Scans", String(totalScans), 50, metricsY)
    drawMetricBox("Total de Leads", String(totalLeads), 185, metricsY)
    drawMetricBox("Conversão", `${conversion}%`, 320, metricsY)
    drawMetricBox("QR Codes", String(qrcodes.length), 455, metricsY)

    doc.y = metricsY + 80
    doc.moveDown(1)

    if (qrcodes.length > 0) {
      doc.fontSize(16).fillColor("#1e293b").text("QR Codes")
      doc.moveDown(0.5)

      const appUrl = process.env.NEXT_PUBLIC_APP_URL || "https://qrflow.com.br"
      qrcodes.forEach((qr: any) => {
        doc.fontSize(11).fillColor("#1e293b").text(`${qr.name || "QR Code"}`)
        doc.fontSize(9).fillColor("#64748b")
        doc.text(`Link curto: ${appUrl}/s/${qr.short_code}`)
        doc.text(`Destino: ${qr.destination_url}`)
        doc.text(`Scans: ${qr.scan_count || 0}`)
        doc.text(`Criado em: ${new Date(qr.created_at).toLocaleDateString("pt-BR")}`)
        doc.moveDown(0.5)
      })
      doc.moveDown(0.5)
    }

    if (Object.keys(deviceBreakdown).length > 0) {
      doc.fontSize(16).fillColor("#1e293b").text("Dispositivos")
      doc.moveDown(0.5)
      const deviceLabels: Record<string, string> = { mobile: "Celular", desktop: "Computador", tablet: "Tablet" }
      Object.entries(deviceBreakdown).forEach(([device, count]) => {
        const pct = totalScans > 0 ? ((count / totalScans) * 100).toFixed(1) : "0"
        doc.fontSize(10).fillColor("#475569").text(`${deviceLabels[device] || device}: ${count} (${pct}%)`)
      })
      doc.moveDown(1)
    }

    if (Object.keys(countryBreakdown).length > 0) {
      doc.fontSize(16).fillColor("#1e293b").text("Localização")
      doc.moveDown(0.5)
      Object.entries(countryBreakdown).sort((a, b) => b[1] - a[1]).slice(0, 10).forEach(([country, count]) => {
        doc.fontSize(10).fillColor("#475569").text(`${country}: ${count} scans`)
      })
      doc.moveDown(1)
    }

    if (Object.keys(browserBreakdown).length > 0) {
      doc.fontSize(16).fillColor("#1e293b").text("Navegadores")
      doc.moveDown(0.5)
      Object.entries(browserBreakdown).sort((a, b) => b[1] - a[1]).forEach(([browser, count]) => {
        doc.fontSize(10).fillColor("#475569").text(`${browser}: ${count} scans`)
      })
      doc.moveDown(1)
    }

    if (leads.length > 0) {
      doc.addPage()
      doc.fontSize(16).fillColor("#1e293b").text("Leads Capturados")
      doc.moveDown(0.5)
      doc.fontSize(9).fillColor("#64748b").text(`Total: ${leads.length} leads`)
      doc.moveDown(0.5)

      leads.slice(0, 50).forEach((lead: any, i: number) => {
        doc.fontSize(10).fillColor("#1e293b").text(`${i + 1}. ${lead.name || lead.email}`)
        doc.fontSize(9).fillColor("#64748b")
        if (lead.email) doc.text(`   Email: ${lead.email}`)
        if (lead.phone) doc.text(`   Telefone: ${lead.phone}`)
        doc.text(`   Data: ${new Date(lead.created_at).toLocaleDateString("pt-BR")}`)
        doc.moveDown(0.3)
      })
    }

    doc.addPage()
    doc.fontSize(16).fillColor("#1e293b").text("Recomendações")
    doc.moveDown(0.5)

    const tips = []
    if (totalScans === 0) tips.push("Seu QR Code ainda não recebeu scans. Compartilhe-o em materiais impressos e digitais.")
    if (totalScans > 0 && totalLeads === 0) tips.push("Adicione um formulário de captura na página de destino para gerar leads.")
    if (Number(conversion) < 5 && totalScans > 0) tips.push("Melhore a página de destino com CTAs claros para aumentar a conversão.")
    tips.push("Use UTM parameters para rastrear diferentes canais de divulgação.")
    tips.push("Coloque o QR Code em: cartões de visita, cardápios, embalagens, banners, flyers, e-mails e redes sociais.")

    tips.forEach((tip, i) => {
      doc.fontSize(10).fillColor("#475569").text(`${i + 1}. ${tip}`)
      doc.moveDown(0.3)
    })

    doc.moveDown(2)
    doc.fontSize(8).fillColor("#94a3b8").text("Relatório gerado automaticamente pelo QR Flow - qrflow.com.br", { align: "center" })

    doc.end()

    const pdfBuffer = await pdfReady

    return new NextResponse(new Uint8Array(pdfBuffer), {
      status: 200,
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="relatorio-${campaign.name.replace(/\s+/g, "-").toLowerCase()}.pdf"`,
      },
    })
  } catch (error: any) {
    console.error("Error generating PDF:", error)
    return NextResponse.json({ error: error.message || "Erro interno" }, { status: 500 })
  }
}
