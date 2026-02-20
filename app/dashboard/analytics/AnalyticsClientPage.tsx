"use client"

import { useState, useEffect, useCallback } from "react"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts"
import { TrendingUp, Users, Target, QrCode, Download, MapPin, Smartphone, HelpCircle, Globe, Clock, Monitor } from "lucide-react"
import LoadingScreen from "@/components/LoadingScreen"
import DashboardHeader from "@/components/dashboard/DashboardHeader"
import { useAuth } from "@/contexts/AuthContext"
import { createBrowserClient } from "@/lib/supabase/client"

const COLORS = ["#8b5cf6", "#ec4899", "#f59e0b", "#10b981", "#3b82f6", "#ef4444", "#6366f1"]

export default function AnalyticsClientPage() {
  const [isLoading, setIsLoading] = useState(true)
  const [dateRange, setDateRange] = useState("30d")
  const [selectedCampaign, setSelectedCampaign] = useState("all")
  const [analyticsData, setAnalyticsData] = useState<any>(null)
  const { accessToken, isLoading: authLoading } = useAuth()

  const fetchAnalytics = useCallback(async () => {
    setIsLoading(true)
    try {
      let token = accessToken
      if (!token) {
        const supabase = createBrowserClient()
        const { data: { session } } = await supabase.auth.getSession()
        token = session?.access_token || null
      }

      if (!token) {
        setIsLoading(false)
        return
      }

      const params = new URLSearchParams({
        range: dateRange,
        campaign: selectedCampaign,
      })

      const response = await fetch(`/api/analytics/overview?${params}`, {
        headers: { Authorization: `Bearer ${token}` },
      })
      if (!response.ok) throw new Error("Failed to fetch analytics")

      const data = await response.json()
      setAnalyticsData(data)
    } catch (error) {
      console.error("Error fetching analytics:", error)
    } finally {
      setIsLoading(false)
    }
  }, [dateRange, selectedCampaign, accessToken])

  useEffect(() => {
    if (authLoading) return
    fetchAnalytics()
  }, [authLoading, fetchAnalytics])

  const handleExport = () => {
    if (!analyticsData) return

    const { overview, topCampaigns, deviceStats, locationStats, scansPerDay, browserStats, osStats } = analyticsData

    let csv = "QR Flow - Relatório de Analytics\n"
    csv += `Período: ${dateRange === "7d" ? "7 dias" : dateRange === "30d" ? "30 dias" : dateRange === "90d" ? "90 dias" : dateRange === "1y" ? "1 ano" : "Todo período"}\n`
    csv += `Campanha: ${selectedCampaign === "all" ? "Todas" : analyticsData.allCampaigns?.find((c: any) => c.id === selectedCampaign)?.name || selectedCampaign}\n\n`

    csv += "RESUMO GERAL\n"
    csv += `Total de Scans,${overview.totalScans}\n`
    csv += `Leads Capturados,${overview.totalLeads}\n`
    csv += `Taxa de Conversão,${overview.conversionRate}%\n`
    csv += `Campanhas Ativas,${overview.totalCampaigns}\n`
    csv += `QR Codes,${overview.totalQRCodes}\n\n`

    csv += "SCANS POR DIA\n"
    csv += "Data,Scans\n"
    Object.entries(scansPerDay || {}).sort((a, b) => a[0].localeCompare(b[0])).forEach(([date, scans]) => {
      csv += `${date},${scans}\n`
    })
    csv += "\n"

    csv += "TOP CAMPANHAS\n"
    csv += "Campanha,Scans,QR Codes\n"
    topCampaigns?.forEach((c: any) => {
      csv += `${c.name},${c.scans},${c.qrcodeCount}\n`
    })
    csv += "\n"

    csv += "DISPOSITIVOS\n"
    csv += "Dispositivo,Scans\n"
    Object.entries(deviceStats || {}).forEach(([device, count]) => {
      csv += `${device},${count}\n`
    })
    csv += "\n"

    csv += "NAVEGADORES\n"
    csv += "Navegador,Scans\n"
    Object.entries(browserStats || {}).forEach(([browser, count]) => {
      csv += `${browser},${count}\n`
    })
    csv += "\n"

    csv += "SISTEMAS OPERACIONAIS\n"
    csv += "SO,Scans\n"
    Object.entries(osStats || {}).forEach(([os, count]) => {
      csv += `${os},${count}\n`
    })
    csv += "\n"

    csv += "LOCALIZAÇÃO\n"
    csv += "País,Scans\n"
    Object.entries(locationStats || {}).forEach(([country, count]) => {
      csv += `${country},${count}\n`
    })

    const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8;" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `analytics-qrflow-${new Date().toISOString().split("T")[0]}.csv`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }

  if (isLoading) {
    return <LoadingScreen text="Carregando Analytics..." variant="purple" />
  }

  if (!analyticsData) {
    return (
      <div>
        <DashboardHeader />
        <div className="p-4 sm:p-6 lg:p-8">
          <Card className="p-12 text-center">
            <QrCode className="h-16 w-16 text-slate-300 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-slate-900 mb-2">Analytics indisponível</h3>
            <p className="text-slate-600">Crie suas campanhas e QR Codes para começar a ver dados de analytics.</p>
          </Card>
        </div>
      </div>
    )
  }

  const { overview, topCampaigns, topQRCodes, deviceStats, locationStats, scansPerDay, browserStats, osStats, hourStats, allCampaigns } = analyticsData

  const deviceData = Object.entries(deviceStats || {}).map(([name, value], i) => ({
    name: name === "mobile" ? "Mobile" : name === "desktop" ? "Desktop" : name === "tablet" ? "Tablet" : name,
    value: value as number,
    color: COLORS[i % COLORS.length],
  }))

  const browserData = Object.entries(browserStats || {})
    .sort((a: any, b: any) => b[1] - a[1])
    .slice(0, 5)
    .map(([name, value], i) => ({
      name,
      value: value as number,
      color: COLORS[i % COLORS.length],
    }))

  const locationData = Object.entries(locationStats || {})
    .sort((a: any, b: any) => b[1] - a[1])
    .slice(0, 5)
    .map(([country, scans]) => ({
      country: country === "Desconhecido" ? "Não identificado" : country,
      scans: scans as number,
    }))

  const timelineData = Object.entries(scansPerDay || {})
    .sort((a, b) => a[0].localeCompare(b[0]))
    .map(([date, scans]) => ({
      date: new Date(date).toLocaleDateString("pt-BR", { day: "2-digit", month: "short" }),
      scans: scans as number,
    }))

  const hourData = Object.entries(hourStats || {})
    .sort((a, b) => a[0].localeCompare(b[0]))
    .map(([hour, scans]) => ({
      hour,
      scans: scans as number,
    }))

  const osData = Object.entries(osStats || {})
    .sort((a: any, b: any) => b[1] - a[1])
    .map(([name, value], i) => ({
      name,
      value: value as number,
      color: COLORS[i % COLORS.length],
    }))

  return (
    <div>
      <DashboardHeader />

      <div className="p-4 sm:p-6 lg:p-8 space-y-6">
        <Card className="p-4">
          <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-slate-900">Analytics em Tempo Real</h1>
              <p className="text-slate-600 mt-1">Acompanhe o desempenho das suas campanhas</p>
            </div>
            <div className="flex flex-wrap gap-2">
              <select
                value={selectedCampaign}
                onChange={(e) => setSelectedCampaign(e.target.value)}
                className="px-4 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 text-sm"
              >
                <option value="all">Todas as Campanhas</option>
                {(allCampaigns || []).map((c: any) => (
                  <option key={c.id} value={c.id}>
                    {c.name} {c.status === "active" ? "" : "(Inativa)"}
                  </option>
                ))}
              </select>
              <select
                value={dateRange}
                onChange={(e) => setDateRange(e.target.value)}
                className="px-4 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 text-sm"
              >
                <option value="7d">Últimos 7 dias</option>
                <option value="30d">Últimos 30 dias</option>
                <option value="90d">Últimos 90 dias</option>
                <option value="1y">Último ano</option>
                <option value="all">Todo período</option>
              </select>
              <Button variant="outline" className="gap-2 bg-transparent" onClick={handleExport}>
                <Download className="h-4 w-4" />
                <span className="hidden sm:inline">Exportar CSV</span>
              </Button>
            </div>
          </div>
        </Card>

        <Card className="p-5 bg-gradient-to-r from-purple-50 to-violet-50 border-purple-200">
          <div className="flex items-start gap-3">
            <div className="w-8 h-8 rounded-lg bg-purple-100 flex items-center justify-center flex-shrink-0 mt-0.5">
              <HelpCircle className="h-4 w-4 text-purple-600" />
            </div>
            <div className="space-y-2">
              <h3 className="font-semibold text-purple-900 text-sm">Entenda seus Analytics</h3>
              <p className="text-xs text-purple-800 leading-relaxed">
                Aqui você acompanha em detalhes o desempenho dos seus QR Codes e campanhas em tempo real. Use os filtros acima para analisar períodos e campanhas específicas.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2 pt-1 text-[11px] text-purple-700">
                <span className="flex items-center gap-1"><QrCode className="h-3 w-3" /> <strong>Scans:</strong> Total de escaneamentos recebidos</span>
                <span className="flex items-center gap-1"><Users className="h-3 w-3" /> <strong>Leads:</strong> Contatos capturados pelos formulários</span>
                <span className="flex items-center gap-1"><Target className="h-3 w-3" /> <strong>Conversão:</strong> % de scans que geraram leads</span>
                <span className="flex items-center gap-1"><Smartphone className="h-3 w-3" /> <strong>Dispositivos:</strong> Mobile, Desktop ou Tablet</span>
                <span className="flex items-center gap-1"><Clock className="h-3 w-3" /> <strong>Horários:</strong> Horas com mais atividade</span>
                <span className="flex items-center gap-1"><MapPin className="h-3 w-3" /> <strong>Localização:</strong> Países dos usuários</span>
              </div>
              <p className="text-[11px] text-purple-700 pt-0.5">
                <strong>Dica:</strong> Exporte o relatório em CSV para análise detalhada ou apresentação para sua equipe.
              </p>
            </div>
          </div>
        </Card>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
          <Card className="p-4 sm:p-6">
            <div className="flex items-center justify-between mb-3">
              <div className="w-10 h-10 rounded-lg bg-purple-100 flex items-center justify-center">
                <QrCode className="h-5 w-5 text-purple-600" />
              </div>
            </div>
            <p className="text-2xl font-bold text-slate-900">{overview.totalScans.toLocaleString()}</p>
            <p className="text-xs text-slate-600 mt-1">Total de Scans</p>
          </Card>

          <Card className="p-4 sm:p-6">
            <div className="flex items-center justify-between mb-3">
              <div className="w-10 h-10 rounded-lg bg-pink-100 flex items-center justify-center">
                <Users className="h-5 w-5 text-pink-600" />
              </div>
            </div>
            <p className="text-2xl font-bold text-slate-900">{overview.totalLeads.toLocaleString()}</p>
            <p className="text-xs text-slate-600 mt-1">Leads Capturados</p>
          </Card>

          <Card className="p-4 sm:p-6">
            <div className="flex items-center justify-between mb-3">
              <div className="w-10 h-10 rounded-lg bg-green-100 flex items-center justify-center">
                <Target className="h-5 w-5 text-green-600" />
              </div>
            </div>
            <p className="text-2xl font-bold text-slate-900">{overview.conversionRate}%</p>
            <p className="text-xs text-slate-600 mt-1">Taxa de Conversão</p>
          </Card>

          <Card className="p-4 sm:p-6">
            <div className="flex items-center justify-between mb-3">
              <div className="w-10 h-10 rounded-lg bg-blue-100 flex items-center justify-center">
                <TrendingUp className="h-5 w-5 text-blue-600" />
              </div>
            </div>
            <p className="text-2xl font-bold text-slate-900">{overview.totalCampaigns}</p>
            <p className="text-xs text-slate-600 mt-1">Campanhas Ativas</p>
          </Card>

          <Card className="p-4 sm:p-6">
            <div className="flex items-center justify-between mb-3">
              <div className="w-10 h-10 rounded-lg bg-amber-100 flex items-center justify-center">
                <QrCode className="h-5 w-5 text-amber-600" />
              </div>
            </div>
            <p className="text-2xl font-bold text-slate-900">{overview.totalQRCodes}</p>
            <p className="text-xs text-slate-600 mt-1">QR Codes</p>
          </Card>
        </div>

        <Card className="p-6">
          <h2 className="text-xl font-bold text-slate-900 mb-6">Evolução de Scans</h2>
          {timelineData.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={timelineData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="date" stroke="#64748b" fontSize={12} />
                <YAxis stroke="#64748b" fontSize={12} />
                <Tooltip
                  contentStyle={{ backgroundColor: "#ffffff", border: "1px solid #e2e8f0", borderRadius: "8px" }}
                />
                <Legend />
                <Line type="monotone" dataKey="scans" stroke="#8b5cf6" strokeWidth={2} name="Scans" dot={{ r: 3 }} />
              </LineChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-[300px] flex items-center justify-center text-slate-500">
              Nenhum scan registrado no período selecionado
            </div>
          )}
        </Card>

        {hourData.length > 0 && (
          <Card className="p-6">
            <h2 className="text-xl font-bold text-slate-900 mb-6 flex items-center gap-2">
              <Clock className="h-5 w-5" />
              Scans por Horário
            </h2>
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={hourData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="hour" stroke="#64748b" fontSize={11} />
                <YAxis stroke="#64748b" fontSize={12} />
                <Tooltip contentStyle={{ backgroundColor: "#ffffff", border: "1px solid #e2e8f0", borderRadius: "8px" }} />
                <Bar dataKey="scans" fill="#8b5cf6" name="Scans" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </Card>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card className="p-6">
            <h2 className="text-xl font-bold text-slate-900 mb-6 flex items-center gap-2">
              <Smartphone className="h-5 w-5" />
              Scans por Dispositivo
            </h2>
            {deviceData.length > 0 ? (
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={deviceData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, value, percent }) => `${name}: ${value} (${(percent * 100).toFixed(0)}%)`}
                    outerRadius={100}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {deviceData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-[300px] flex items-center justify-center text-slate-500">
                Nenhum dado de dispositivo disponível
              </div>
            )}
          </Card>

          <Card className="p-6">
            <h2 className="text-xl font-bold text-slate-900 mb-6 flex items-center gap-2">
              <Monitor className="h-5 w-5" />
              Navegadores
            </h2>
            {browserData.length > 0 ? (
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={browserData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, value, percent }) => `${name}: ${value} (${(percent * 100).toFixed(0)}%)`}
                    outerRadius={100}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {browserData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-[300px] flex items-center justify-center text-slate-500">
                Nenhum dado de navegador disponível
              </div>
            )}
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card className="p-6">
            <h2 className="text-xl font-bold text-slate-900 mb-6 flex items-center gap-2">
              <MapPin className="h-5 w-5" />
              Top Localizações
            </h2>
            {locationData.length > 0 ? (
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={locationData} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis type="number" stroke="#64748b" fontSize={12} />
                  <YAxis type="category" dataKey="country" stroke="#64748b" fontSize={12} width={120} />
                  <Tooltip contentStyle={{ backgroundColor: "#ffffff", border: "1px solid #e2e8f0", borderRadius: "8px" }} />
                  <Bar dataKey="scans" fill="#8b5cf6" name="Scans" radius={[0, 4, 4, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-[300px] flex items-center justify-center text-slate-500">
                Nenhum dado de localização disponível
              </div>
            )}
          </Card>

          <Card className="p-6">
            <h2 className="text-xl font-bold text-slate-900 mb-6 flex items-center gap-2">
              <Globe className="h-5 w-5" />
              Sistemas Operacionais
            </h2>
            {osData.length > 0 ? (
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={osData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, value, percent }) => `${name}: ${value} (${(percent * 100).toFixed(0)}%)`}
                    outerRadius={100}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {osData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-[300px] flex items-center justify-center text-slate-500">
                Nenhum dado de SO disponível
              </div>
            )}
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card className="p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold text-slate-900">Top Campanhas</h2>
              <Badge className="bg-purple-100 text-purple-700 border-0">Desempenho</Badge>
            </div>
            {topCampaigns && topCampaigns.length > 0 ? (
              <div className="space-y-3">
                {topCampaigns.map((campaign: any, index: number) => (
                  <div
                    key={campaign.id}
                    className="p-4 border border-slate-200 rounded-lg hover:border-purple-200 hover:bg-purple-50/30 transition-all"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-purple-100 text-purple-700 font-bold flex items-center justify-center text-sm">
                          #{index + 1}
                        </div>
                        <div>
                          <h3 className="font-semibold text-slate-900">{campaign.name}</h3>
                          <p className="text-sm text-slate-600">
                            {campaign.scans || 0} scans | {campaign.qrcodeCount || 0} QR Codes
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-12 text-slate-500">
                Nenhuma campanha criada ainda
              </div>
            )}
          </Card>

          <Card className="p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold text-slate-900">Top QR Codes</h2>
              <Badge className="bg-violet-100 text-violet-700 border-0">Mais escaneados</Badge>
            </div>
            {topQRCodes && topQRCodes.length > 0 ? (
              <div className="space-y-3">
                {topQRCodes.map((qr: any, index: number) => (
                  <div
                    key={qr.id}
                    className="p-4 border border-slate-200 rounded-lg hover:border-violet-200 hover:bg-violet-50/30 transition-all"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-violet-100 text-violet-700 font-bold flex items-center justify-center text-sm">
                          #{index + 1}
                        </div>
                        <div>
                          <h3 className="font-semibold text-slate-900">{qr.name}</h3>
                          <p className="text-sm text-slate-600">{qr.scans} scans</p>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-12 text-slate-500">
                Nenhum QR Code com scans ainda
              </div>
            )}
          </Card>
        </div>
      </div>
    </div>
  )
}
