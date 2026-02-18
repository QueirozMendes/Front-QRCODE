"use client"

import { useState, useEffect } from "react"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { QrCode, TrendingUp, Users, Eye, ArrowUpRight, Plus, HelpCircle } from "lucide-react"
import Link from "next/link"
import LoadingScreen from "@/components/LoadingScreen"
import DashboardHeader from "@/components/dashboard/DashboardHeader"
import { createBrowserClient } from "@/lib/supabase/client"
import { useAuth } from "@/contexts/AuthContext"

export default function DashboardClientPage() {
  const [isLoading, setIsLoading] = useState(true)
  const { user } = useAuth()
  const [stats, setStats] = useState({
    qrcodes: 0,
    scans: 0,
    leads: 0,
    campaigns: 0,
  })
  const [recentCampaigns, setRecentCampaigns] = useState<any[]>([])

  useEffect(() => {
    const loadDashboard = async () => {
      const supabase = createBrowserClient()
      const {
        data: { user: authUser },
      } = await supabase.auth.getUser()

      if (!authUser) {
        setIsLoading(false)
        return
      }

      const [qrcodesRes, scansRes, leadsRes, campaignsRes] = await Promise.all([
        supabase.from("qrcodes").select("id", { count: "exact" }).eq("user_id", authUser.id),
        supabase.from("scans").select("id", { count: "exact" }).eq("user_id", authUser.id),
        supabase.from("leads").select("id", { count: "exact" }).eq("user_id", authUser.id),
        supabase
          .from("campaigns")
          .select("id, name, status, created_at")
          .eq("user_id", authUser.id)
          .order("created_at", { ascending: false })
          .limit(5),
      ])

      setStats({
        qrcodes: qrcodesRes.count || 0,
        scans: scansRes.count || 0,
        leads: leadsRes.count || 0,
        campaigns: campaignsRes.data?.length || 0,
      })

      if (campaignsRes.data) {
        const campaignsWithStats = await Promise.all(
          campaignsRes.data.map(async (campaign: any) => {
            const [scanCount, qrCount] = await Promise.all([
              supabase.from("scans").select("id", { count: "exact" }).eq("campaign_id", campaign.id),
              supabase.from("qrcodes").select("id", { count: "exact" }).eq("campaign_id", campaign.id),
            ])
            return {
              ...campaign,
              scans: scanCount.count || 0,
              qrcodes: qrCount.count || 0,
            }
          })
        )
        setRecentCampaigns(campaignsWithStats)
      }

      setIsLoading(false)
    }

    loadDashboard()
  }, [])

  if (isLoading) {
    return <LoadingScreen text="Carregando Dashboard..." variant="purple" />
  }

  const statCards = [
    { label: "QR Codes Ativos", value: stats.qrcodes.toString(), icon: QrCode },
    { label: "Total de Scans", value: stats.scans.toLocaleString(), icon: Eye },
    { label: "Leads Capturados", value: stats.leads.toString(), icon: Users },
    { label: "Campanhas", value: stats.campaigns.toString(), icon: TrendingUp },
  ]

  return (
    <div>
      <DashboardHeader />

      <div className="p-4 sm:p-6 lg:p-8 space-y-6 sm:space-y-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          {statCards.map((stat, index) => {
            const Icon = stat.icon
            return (
              <Card key={index} className="p-4 sm:p-6 hover:shadow-lg transition-shadow">
                <div className="flex items-center justify-between mb-4">
                  <div className="w-12 h-12 rounded-lg bg-purple-100 flex items-center justify-center">
                    <Icon className="h-6 w-6 text-purple-600" />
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

        <Card className="p-4 bg-gradient-to-r from-purple-50 to-violet-50 border-purple-200">
          <div className="flex items-start gap-3">
            <div className="w-8 h-8 rounded-lg bg-purple-100 flex items-center justify-center flex-shrink-0">
              <HelpCircle className="h-4 w-4 text-purple-600" />
            </div>
            <div>
              <h3 className="font-semibold text-purple-900 text-sm mb-1">Como funciona?</h3>
              <p className="text-xs text-purple-800">
                Este é seu painel principal. Aqui você vê um resumo rápido de tudo: quantos QR Codes você criou, quantas vezes foram escaneados, quantos leads capturou e suas campanhas recentes. Use o botão 'Criar QR Code' para começar.
              </p>
            </div>
          </div>
        </Card>

        <Card className="p-4 sm:p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold text-slate-900">Campanhas Recentes</h2>
            <Link href="/dashboard/campanhas">
              <Button variant="ghost" size="sm" className="text-purple-600 hover:text-purple-700">
                Ver todas
              </Button>
            </Link>
          </div>
          {recentCampaigns.length > 0 ? (
            <div className="space-y-4">
              {recentCampaigns.map((campaign) => (
                <div
                  key={campaign.id}
                  className="flex flex-col sm:flex-row sm:items-center justify-between p-4 rounded-lg border border-slate-200 hover:border-purple-200 hover:bg-purple-50/50 transition-all gap-3"
                >
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center space-x-2 mb-1">
                      <h3 className="font-medium text-slate-900 truncate">{campaign.name}</h3>
                      {campaign.status === "active" && (
                        <span className="px-2 py-0.5 text-xs font-medium bg-green-100 text-green-700 rounded-full">
                          Ativa
                        </span>
                      )}
                    </div>
                    <p className="text-sm text-slate-600">
                      Criada em {new Date(campaign.created_at).toLocaleDateString("pt-BR")}
                    </p>
                  </div>
                  <div className="flex items-center space-x-6 text-sm">
                    <div>
                      <p className="text-slate-600">Scans</p>
                      <p className="font-semibold text-slate-900">{campaign.scans}</p>
                    </div>
                    <div>
                      <p className="text-slate-600">QR Codes</p>
                      <p className="font-semibold text-slate-900">{campaign.qrcodes}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <QrCode className="h-12 w-12 text-slate-300 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-slate-900 mb-2">Nenhuma campanha ainda</h3>
              <p className="text-slate-600 mb-4">Crie sua primeira campanha e QR Code para começar</p>
              <Link href="/dashboard/criar">
                <Button className="bg-purple-600 hover:bg-purple-700">
                  <Plus className="h-4 w-4 mr-2" />
                  Criar Primeira Campanha
                </Button>
              </Link>
            </div>
          )}
        </Card>
      </div>
    </div>
  )
}
