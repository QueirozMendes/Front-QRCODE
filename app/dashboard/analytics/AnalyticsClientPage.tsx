"use client"

import { useState, useEffect } from "react"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import {
  LineChart,
  Line,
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
import { TrendingUp, TrendingDown, DollarSign, Target, AlertCircle, Download } from "lucide-react"
import LoadingScreen from "@/components/LoadingScreen"
import DashboardHeader from "@/components/dashboard/DashboardHeader"

export default function AnalyticsClientPage() {
  const [isLoading, setIsLoading] = useState(true)
  const [dateRange, setDateRange] = useState("7d")
  const [selectedCampaign, setSelectedCampaign] = useState("all")

  useEffect(() => {
    const timer = setTimeout(() => setIsLoading(false), 2000)
    return () => clearTimeout(timer)
  }, [])

  if (isLoading) {
    return <LoadingScreen text="Carregando Analytics..." variant="purple" />
  }

  const lucroData = [
    { label: "Receita Bruta", value: 125430.5, change: 12.3, trend: "up" },
    { label: "Custos Operacionais", value: 45230.0, change: -5.2, trend: "down" },
    { label: "Gastos com Ads", value: 23400.0, change: 8.1, trend: "up" },
    { label: "Lucro Líquido", value: 56800.5, change: 15.7, trend: "up" },
  ]

  const rankingProdutos = [
    { name: "Campanha Verão 2024", lucro: 18450, scans: 2847, conversao: 28.5, roi: 325 },
    { name: "Produto X Premium", lucro: 15230, scans: 1632, conversao: 35.2, roi: 412 },
    { name: "Black Friday 2023", lucro: 12890, scans: 5432, conversao: 18.7, roi: 245 },
    { name: "Catálogo Digital", lucro: 8350, scans: 891, conversao: 42.1, roi: 198 },
    { name: "Landing Page Contato", lucro: 1880, scans: 412, conversao: 12.3, roi: 89 },
  ]

  const lucroTemporal = [
    { mes: "Jan", receita: 95000, custo: 45000, lucro: 50000 },
    { mes: "Fev", receita: 102000, custo: 48000, lucro: 54000 },
    { mes: "Mar", receita: 108000, custo: 46000, lucro: 62000 },
    { mes: "Abr", receita: 115000, custo: 50000, lucro: 65000 },
    { mes: "Mai", receita: 125000, custo: 52000, lucro: 73000 },
    { mes: "Jun", receita: 140000, custo: 55000, lucro: 85000 },
  ]

  const comparacaoQRCodes = [
    {
      nome: "QR Verão 2024",
      scans: 2847,
      leads: 812,
      conversao: 28.5,
      receita: 24500,
      custoAds: 2100,
      custoOperacional: 1200,
      lucro: 21200,
      roi: 635,
    },
    {
      nome: "QR Produto X",
      scans: 1632,
      leads: 574,
      conversao: 35.2,
      receita: 18300,
      custoAds: 1800,
      custoOperacional: 900,
      lucro: 15600,
      roi: 578,
    },
    {
      nome: "QR Catálogo",
      scans: 891,
      leads: 375,
      conversao: 42.1,
      receita: 12400,
      custoAds: 1200,
      custoOperacional: 600,
      lucro: 10600,
      roi: 589,
    },
  ]

  const custosPorCategoria = [
    { name: "Produto", value: 35, color: "#8b5cf6" },
    { name: "Frete", value: 20, color: "#ec4899" },
    { name: "Anúncios", value: 25, color: "#f59e0b" },
    { name: "Suporte", value: 12, color: "#10b981" },
    { name: "Outros", value: 8, color: "#6366f1" },
  ]

  const insights = [
    {
      type: "success",
      icon: TrendingUp,
      title: "Produto com Alta Performance",
      description: "Campanha Verão 2024 aumentou o lucro em 45% este mês",
      action: "Ver detalhes",
    },
    {
      type: "warning",
      icon: AlertCircle,
      title: "Atenção: Margem Baixa",
      description: "Landing Page Contato está com margem de lucro abaixo de 15%",
      action: "Analisar custos",
    },
    {
      type: "info",
      icon: Target,
      title: "Meta Atingida",
      description: "Você superou a meta de R$ 50k de lucro líquido este mês!",
      action: "Ver evolução",
    },
  ]

  return (
    <div>
      <DashboardHeader />

      <div className="p-4 sm:p-6 lg:p-8 space-y-6">
        <Card className="p-4">
          <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-slate-900">Analytics & Lucro</h1>
              <p className="text-slate-600 mt-1">Análise completa de performance e lucratividade</p>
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
              <select
                value={selectedCampaign}
                onChange={(e) => setSelectedCampaign(e.target.value)}
                className="px-4 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
              >
                <option value="all">Todas as campanhas</option>
                <option value="verao">Verão 2024</option>
                <option value="produtox">Produto X</option>
                <option value="catalogo">Catálogo</option>
              </select>
              <Button variant="outline" className="gap-2 bg-transparent">
                <Download className="h-4 w-4" />
                <span className="hidden sm:inline">Exportar</span>
              </Button>
            </div>
          </div>
        </Card>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {lucroData.map((item, index) => (
            <Card key={index} className="p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="w-10 h-10 rounded-lg bg-purple-100 flex items-center justify-center">
                  <DollarSign className="h-5 w-5 text-purple-600" />
                </div>
                <div
                  className={`flex items-center gap-1 text-sm font-medium ${
                    item.trend === "up" ? "text-green-600" : "text-red-600"
                  }`}
                >
                  {item.trend === "up" ? <TrendingUp className="h-4 w-4" /> : <TrendingDown className="h-4 w-4" />}
                  {item.change}%
                </div>
              </div>
              <p className="text-2xl font-bold text-slate-900">
                R$ {item.value.toLocaleString("pt-BR", { minimumFractionDigits: 2 })}
              </p>
              <p className="text-sm text-slate-600 mt-1">{item.label}</p>
            </Card>
          ))}
        </div>

        <Card className="p-6">
          <h2 className="text-xl font-bold text-slate-900 mb-6">Evolução de Lucro</h2>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={lucroTemporal}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="mes" stroke="#64748b" />
              <YAxis stroke="#64748b" />
              <Tooltip
                contentStyle={{ backgroundColor: "#ffffff", border: "1px solid #e2e8f0", borderRadius: "8px" }}
                formatter={(value) => `R$ ${Number(value).toLocaleString("pt-BR")}`}
              />
              <Legend />
              <Line type="monotone" dataKey="receita" stroke="#8b5cf6" strokeWidth={2} name="Receita" />
              <Line type="monotone" dataKey="custo" stroke="#ef4444" strokeWidth={2} name="Custos" />
              <Line type="monotone" dataKey="lucro" stroke="#10b981" strokeWidth={2} name="Lucro" />
            </LineChart>
          </ResponsiveContainer>
        </Card>

        <Card className="p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold text-slate-900">Ranking de Produtos por Lucro</h2>
            <Badge className="bg-green-100 text-green-700 border-0">Top Performers</Badge>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-slate-50 border-b border-slate-200">
                <tr>
                  <th className="text-left p-3 text-sm font-semibold text-slate-700">#</th>
                  <th className="text-left p-3 text-sm font-semibold text-slate-700">Produto/Campanha</th>
                  <th className="text-right p-3 text-sm font-semibold text-slate-700">Scans</th>
                  <th className="text-right p-3 text-sm font-semibold text-slate-700">Conversão</th>
                  <th className="text-right p-3 text-sm font-semibold text-slate-700">Lucro</th>
                  <th className="text-right p-3 text-sm font-semibold text-slate-700">ROI</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {rankingProdutos.map((produto, index) => (
                  <tr key={index} className="hover:bg-slate-50">
                    <td className="p-3">
                      <div
                        className={`w-8 h-8 rounded-full flex items-center justify-center font-bold ${
                          index === 0
                            ? "bg-amber-100 text-amber-700"
                            : index === 1
                              ? "bg-slate-200 text-slate-700"
                              : index === 2
                                ? "bg-orange-100 text-orange-700"
                                : "bg-slate-100 text-slate-600"
                        }`}
                      >
                        {index + 1}
                      </div>
                    </td>
                    <td className="p-3">
                      <span className="font-medium text-slate-900">{produto.name}</span>
                    </td>
                    <td className="p-3 text-right text-slate-700">{produto.scans.toLocaleString()}</td>
                    <td className="p-3 text-right">
                      <Badge
                        className={`${
                          produto.conversao > 30
                            ? "bg-green-100 text-green-700"
                            : produto.conversao > 20
                              ? "bg-blue-100 text-blue-700"
                              : "bg-slate-100 text-slate-700"
                        } border-0`}
                      >
                        {produto.conversao}%
                      </Badge>
                    </td>
                    <td className="p-3 text-right font-semibold text-slate-900">
                      R$ {produto.lucro.toLocaleString("pt-BR")}
                    </td>
                    <td className="p-3 text-right">
                      <span
                        className={`font-medium ${
                          produto.roi > 300 ? "text-green-600" : produto.roi > 200 ? "text-blue-600" : "text-slate-600"
                        }`}
                      >
                        {produto.roi}%
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>

        <Card className="p-6">
          <h2 className="text-xl font-bold text-slate-900 mb-6">Comparação de QR Codes Ativos</h2>
          <div className="space-y-4">
            {comparacaoQRCodes.map((qr, index) => (
              <div
                key={index}
                className="p-4 border border-slate-200 rounded-lg hover:border-purple-200 hover:bg-purple-50/30 transition-all"
              >
                <div className="flex flex-col lg:flex-row gap-4 items-start lg:items-center justify-between">
                  <div className="flex-1">
                    <h3 className="font-semibold text-slate-900 mb-2">{qr.nome}</h3>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-sm">
                      <div>
                        <p className="text-slate-600">Scans</p>
                        <p className="font-semibold text-slate-900">{qr.scans}</p>
                      </div>
                      <div>
                        <p className="text-slate-600">Leads</p>
                        <p className="font-semibold text-slate-900">{qr.leads}</p>
                      </div>
                      <div>
                        <p className="text-slate-600">Conversão</p>
                        <p className="font-semibold text-green-600">{qr.conversao}%</p>
                      </div>
                      <div>
                        <p className="text-slate-600">ROI</p>
                        <p className="font-semibold text-purple-600">{qr.roi}%</p>
                      </div>
                    </div>
                  </div>
                  <div className="w-full lg:w-auto lg:min-w-[280px] p-4 bg-slate-50 rounded-lg">
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span className="text-slate-600">Receita:</span>
                        <span className="font-semibold text-slate-900">R$ {qr.receita.toLocaleString()}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-600">Custo Ads:</span>
                        <span className="text-red-600">- R$ {qr.custoAds.toLocaleString()}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-600">Custo Operacional:</span>
                        <span className="text-red-600">- R$ {qr.custoOperacional.toLocaleString()}</span>
                      </div>
                      <div className="pt-2 border-t border-slate-200 flex justify-between">
                        <span className="font-semibold text-slate-700">Lucro Líquido:</span>
                        <span className="font-bold text-green-600">R$ {qr.lucro.toLocaleString()}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </Card>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card className="p-6">
            <h2 className="text-xl font-bold text-slate-900 mb-6">Distribuição de Custos</h2>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={custosPorCategoria}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, value }) => `${name}: ${value}%`}
                  outerRadius={100}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {custosPorCategoria.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip formatter={(value) => `${value}%`} />
              </PieChart>
            </ResponsiveContainer>
          </Card>

          <Card className="p-6">
            <h2 className="text-xl font-bold text-slate-900 mb-6">Insights Acionáveis</h2>
            <div className="space-y-4">
              {insights.map((insight, index) => {
                const Icon = insight.icon
                return (
                  <div
                    key={index}
                    className={`p-4 rounded-lg border-l-4 ${
                      insight.type === "success"
                        ? "border-green-500 bg-green-50"
                        : insight.type === "warning"
                          ? "border-amber-500 bg-amber-50"
                          : "border-blue-500 bg-blue-50"
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <Icon
                        className={`h-5 w-5 mt-0.5 ${
                          insight.type === "success"
                            ? "text-green-600"
                            : insight.type === "warning"
                              ? "text-amber-600"
                              : "text-blue-600"
                        }`}
                      />
                      <div className="flex-1">
                        <h3 className="font-semibold text-slate-900 mb-1">{insight.title}</h3>
                        <p className="text-sm text-slate-600 mb-2">{insight.description}</p>
                        <Button size="sm" variant="outline" className="text-xs bg-transparent">
                          {insight.action}
                        </Button>
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          </Card>
        </div>
      </div>
    </div>
  )
}
