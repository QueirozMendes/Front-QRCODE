"use client"

import { useState, useEffect } from "react"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { QrCode, TrendingUp, Users, Eye, ArrowUpRight, ArrowDownRight } from "lucide-react"
import Link from "next/link"
import LoadingScreen from "@/components/LoadingScreen"
import DashboardHeader from "@/components/dashboard/DashboardHeader"

export default function DashboardClientPage() {
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const timer = setTimeout(() => setIsLoading(false), 2000)
    return () => clearTimeout(timer)
  }, [])

  if (isLoading) {
    return <LoadingScreen text="Carregando Dashboard..." variant="purple" />
  }

  const stats = [
    { label: "QR Codes Ativos", value: "12", change: "+3", trend: "up", icon: QrCode },
    { label: "Total de Scans", value: "2.847", change: "+340", trend: "up", icon: Eye },
    { label: "Leads Capturados", value: "156", change: "+23", trend: "up", icon: Users },
    { label: "Taxa de Conversão", value: "5.5%", change: "-0.2%", trend: "down", icon: TrendingUp },
  ]

  const recentCampaigns = [
    {
      name: "Campanha Verão 2024",
      scans: 845,
      leads: 42,
      active: true,
      url: "qrhub.com/verao2024",
    },
    {
      name: "Lançamento Produto X",
      scans: 612,
      leads: 38,
      active: true,
      url: "qrhub.com/produtox",
    },
    {
      name: "Black Friday 2023",
      scans: 1205,
      leads: 67,
      active: false,
      url: "qrhub.com/bf2023",
    },
  ]

  return (
    <div>
      <DashboardHeader />

      <div className="p-4 sm:p-6 lg:p-8 space-y-6 sm:space-y-8">
        {/* Stats Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          {stats.map((stat, index) => {
            const Icon = stat.icon
            return (
              <Card key={index} className="p-4 sm:p-6 hover:shadow-lg transition-shadow">
                <div className="flex items-center justify-between mb-4">
                  <div className="w-12 h-12 rounded-lg bg-purple-100 flex items-center justify-center">
                    <Icon className="h-6 w-6 text-purple-600" />
                  </div>
                  <div
                    className={`flex items-center space-x-1 text-sm font-medium ${
                      stat.trend === "up" ? "text-green-600" : "text-red-600"
                    }`}
                  >
                    {stat.trend === "up" ? (
                      <ArrowUpRight className="h-4 w-4" />
                    ) : (
                      <ArrowDownRight className="h-4 w-4" />
                    )}
                    <span>{stat.change}</span>
                  </div>
                </div>
                <div className="space-y-1">
                  <p className="text-2xl sm:text-3xl font-bold text-slate-900">{stat.value}</p>
                  <p className="text-sm text-slate-600">{stat.label}</p>
                </div>
              </Card>
            )
          })}
        </div>

        {/* Recent Campaigns */}
        <Card className="p-4 sm:p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold text-slate-900">Campanhas Recentes</h2>
            <Link href="/dashboard/campanhas">
              <Button variant="ghost" size="sm" className="text-purple-600 hover:text-purple-700">
                Ver todas
              </Button>
            </Link>
          </div>
          <div className="space-y-4">
            {recentCampaigns.map((campaign, index) => (
              <div
                key={index}
                className="flex flex-col sm:flex-row sm:items-center justify-between p-4 rounded-lg border border-slate-200 hover:border-purple-200 hover:bg-purple-50/50 transition-all gap-3"
              >
                <div className="flex-1 min-w-0">
                  <div className="flex items-center space-x-2 mb-1">
                    <h3 className="font-medium text-slate-900 truncate">{campaign.name}</h3>
                    {campaign.active && (
                      <span className="px-2 py-0.5 text-xs font-medium bg-green-100 text-green-700 rounded-full">
                        Ativa
                      </span>
                    )}
                  </div>
                  <p className="text-sm text-slate-600 truncate">{campaign.url}</p>
                </div>
                <div className="flex items-center space-x-6 text-sm">
                  <div>
                    <p className="text-slate-600">Scans</p>
                    <p className="font-semibold text-slate-900">{campaign.scans}</p>
                  </div>
                  <div>
                    <p className="text-slate-600">Leads</p>
                    <p className="font-semibold text-slate-900">{campaign.leads}</p>
                  </div>
                  <Button variant="outline" size="sm" className="whitespace-nowrap bg-transparent">
                    Ver detalhes
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  )
}
