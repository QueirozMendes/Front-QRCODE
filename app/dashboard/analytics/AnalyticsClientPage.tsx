"use client"

import { useState, useEffect } from "react"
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
import { TrendingUp, Users, Target, QrCode, Download, MapPin, Smartphone, HelpCircle } from "lucide-react"
import LoadingScreen from "@/components/LoadingScreen"
import DashboardHeader from "@/components/dashboard/DashboardHeader"
import { useAuth } from "@/contexts/AuthContext"
import { createBrowserClient } from "@/lib/supabase/client"

export default function AnalyticsClientPage() {
  const [isLoading, setIsLoading] = useState(true)
  const [dateRange, setDateRange] = useState("7d")
  const [selectedCampaign, setSelectedCampaign] = useState("all")
  const [analyticsData, setAnalyticsData] = useState<any>(null)
  const { accessToken, isLoading: authLoading } = useAuth()

  useEffect(() => {
    if (authLoading) return

    const fetchAnalytics = async () => {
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
        console.error("[v0] Error fetching analytics:", error)
      } finally {
        setIsLoading(false)
      }
    }

    fetchAnalytics()
  }, [dateRange, selectedCampaign, authLoading, accessToken])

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

  const { overview, topCampaigns, deviceStats, locationStats, scansPerDay } = analyticsData

  // Converter deviceStats para formato do gráfico
  const deviceData = Object.entries(deviceStats).map(([name, value]) => ({
    name: name === "mobile" ? "Mobile" : name === "desktop" ? "Desktop" : "Tablet",
    value: value as number,
    color: name === "mobile" ? "#8b5cf6" : name === "desktop" ? "#ec4899" : "#f59e0b",
  }))

  // Converter locationStats para top 5 países
  const locationData = Object.entries(locationStats)
    .sort((a: any, b: any) => b[1] - a[1])
    .slice(0, 5)
    .map(([country, scans]) => ({
      country,
      scans: scans as number,
    }))

  // Converter scansPerDay para gráfico temporal
  const timelineData = Object.entries(scansPerDay)
    .sort((a, b) => a[0].localeCompare(b[0]))
    .map(([date, scans]) => ({
      date: new Date(date).toLocaleDateString("pt-BR", { day: "2-digit", month: "short" }),
      scans: scans as number,
    }))

  return (
    <div>
      <DashboardHeader />

      <div className="p-4 sm:p-6 lg:p-8 space-y-6">
        {/* Header */}
        <Card className="p-4">
          <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-slate-900">Analytics em Tempo Real</h1>
              <p className="text-slate-600 mt-1">Acompanhe o desempenho das suas campanhas</p>
            </div>
            <div className="flex flex-wrap gap-2">
              <select
                value={dateRange}
                onChange={(e) => setDateRange(e.target.value)}
                className="px-4 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
              >
                <option value="7d">Últimos 7 dias</option>
                <option value="30d">Últimos 30 dias</option>
                <option value="90d">Últimos 90 dias</option>
                <option value="1y">Último ano</option>
              </select>
              <Button variant="outline" className="gap-2 bg-transparent">
                <Download className="h-4 w-4" />
                <span className="hidden sm:inline">Exportar</span>
              </Button>
            </div>
          </div>
        </Card>

        <Card className="p-4 bg-gradient-to-r from-purple-50 to-violet-50 border-purple-200">
          <div className="flex items-start gap-3">
            <div className="w-8 h-8 rounded-lg bg-purple-100 flex items-center justify-center flex-shrink-0">
              <HelpCircle className="h-4 w-4 text-purple-600" />
            </div>
            <div>
              <h3 className="font-semibold text-purple-900 text-sm mb-1">Como funciona?</h3>
              <p className="text-xs text-purple-800">
                Aqui voce acompanha em detalhes o desempenho dos seus QR Codes e campanhas. Veja quantas pessoas escanearam, de quais dispositivos e localizacoes, e quais horarios tem mais acessos. Use os filtros acima para analisar periodos e campanhas especificas.
              </p>
            </div>
          </div>
        </Card>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card className="p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="w-10 h-10 rounded-lg bg-purple-100 flex items-center justify-center">
                <QrCode className="h-5 w-5 text-purple-600" />
              </div>
            </div>
            <p className="text-2xl font-bold text-slate-900">{overview.totalScans.toLocaleString()}</p>
            <p className="text-sm text-slate-600 mt-1">Total de Scans</p>
          </Card>

          <Card className="p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="w-10 h-10 rounded-lg bg-pink-100 flex items-center justify-center">
                <Users className="h-5 w-5 text-pink-600" />
              </div>
            </div>
            <p className="text-2xl font-bold text-slate-900">{overview.totalLeads.toLocaleString()}</p>
            <p className="text-sm text-slate-600 mt-1">Leads Capturados</p>
          </Card>

          <Card className="p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="w-10 h-10 rounded-lg bg-green-100 flex items-center justify-center">
                <Target className="h-5 w-5 text-green-600" />
              </div>
            </div>
            <p className="text-2xl font-bold text-slate-900">{overview.conversionRate}%</p>
            <p className="text-sm text-slate-600 mt-1">Taxa de Conversão</p>
          </Card>

          <Card className="p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="w-10 h-10 rounded-lg bg-blue-100 flex items-center justify-center">
                <TrendingUp className="h-5 w-5 text-blue-600" />
              </div>
            </div>
            <p className="text-2xl font-bold text-slate-900">{overview.totalCampaigns}</p>
            <p className="text-sm text-slate-600 mt-1">Campanhas Ativas</p>
          </Card>
        </div>

        <Card className="p-6">
          <h2 className="text-xl font-bold text-slate-900 mb-6">Evolução de Scans</h2>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={timelineData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="date" stroke="#64748b" />
              <YAxis stroke="#64748b" />
              <Tooltip
                contentStyle={{ backgroundColor: "#ffffff", border: "1px solid #e2e8f0", borderRadius: "8px" }}
              />
              <Legend />
              <Line type="monotone" dataKey="scans" stroke="#8b5cf6" strokeWidth={2} name="Scans" />
            </LineChart>
          </ResponsiveContainer>
        </Card>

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
                    label={({ name, value }) => `${name}: ${value}`}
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
                Nenhum dado disponível ainda
              </div>
            )}
          </Card>

          <Card className="p-6">
            <h2 className="text-xl font-bold text-slate-900 mb-6 flex items-center gap-2">
              <MapPin className="h-5 w-5" />
              Top Países
            </h2>
            {locationData.length > 0 ? (
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={locationData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="country" stroke="#64748b" />
                  <YAxis stroke="#64748b" />
                  <Tooltip
                    contentStyle={{ backgroundColor: "#ffffff", border: "1px solid #e2e8f0", borderRadius: "8px" }}
                  />
                  <Bar dataKey="scans" fill="#8b5cf6" name="Scans" />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-[300px] flex items-center justify-center text-slate-500">
                Nenhum dado disponível ainda
              </div>
            )}
          </Card>
        </div>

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
                          {campaign.scans || 0} scans • {campaign.qrcodeCount || 0} QR Codes
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12 text-slate-500">
              Nenhuma campanha criada ainda. Crie sua primeira campanha para ver analytics!
            </div>
          )}
        </Card>
      </div>
    </div>
  )
}
