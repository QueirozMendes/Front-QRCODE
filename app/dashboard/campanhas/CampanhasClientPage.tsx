"use client"

import { useState, useEffect } from "react"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import {
  FolderKanban,
  Plus,
  Search,
  Eye,
  Users,
  TrendingUp,
  Edit,
  Trash2,
  Download,
  Copy,
  QrCode,
  Link2,
  Calendar,
  HelpCircle,
} from "lucide-react"
import LoadingScreen from "@/components/LoadingScreen"
import Link from "next/link"
import { createBrowserClient } from "@/lib/supabase/client"
import { useAuth } from "@/contexts/AuthContext"

export default function CampanhasClientPage() {
  const [isLoading, setIsLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState("")
  const [filterStatus, setFilterStatus] = useState<"all" | "active" | "inactive">("all")
  const [campaigns, setCampaigns] = useState<any[]>([])
  const { user } = useAuth()

  useEffect(() => {
    const loadCampaigns = async () => {
      const supabase = createBrowserClient()
      const {
        data: { user: authUser },
      } = await supabase.auth.getUser()

      if (!authUser) {
        setIsLoading(false)
        return
      }

      const { data: campaignsData, error } = await supabase
        .from("campaigns")
        .select("*")
        .eq("user_id", authUser.id)
        .order("created_at", { ascending: false })

      if (error) {
        console.error("Error loading campaigns:", error)
        setIsLoading(false)
        return
      }

      if (campaignsData && campaignsData.length > 0) {
        const enriched = await Promise.all(
          campaignsData.map(async (c: any) => {
            const [scanRes, qrRes, leadRes] = await Promise.all([
              supabase.from("scans").select("id", { count: "exact" }).eq("campaign_id", c.id),
              supabase.from("qrcodes").select("id, short_code", { count: "exact" }).eq("campaign_id", c.id),
              supabase.from("leads").select("id", { count: "exact" }).eq("campaign_id", c.id),
            ])
            const scans = scanRes.count || 0
            const leads = leadRes.count || 0
            return {
              ...c,
              scans,
              leads,
              qrcodeCount: qrRes.count || 0,
              conversion: scans > 0 ? ((leads / scans) * 100).toFixed(1) : "0",
            }
          })
        )
        setCampaigns(enriched)
      }

      setIsLoading(false)
    }

    loadCampaigns()
  }, [])

  const handleDelete = async (campaignId: string) => {
    if (!confirm("Tem certeza que deseja excluir esta campanha? Esta ação não pode ser desfeita.")) return
    const supabase = createBrowserClient()
    const { error } = await supabase.from("campaigns").delete().eq("id", campaignId)
    if (!error) {
      setCampaigns(campaigns.filter((c) => c.id !== campaignId))
    }
  }

  const toggleStatus = async (campaignId: string, currentStatus: string) => {
    const newStatus = currentStatus === "active" ? "paused" : "active"
    const supabase = createBrowserClient()
    const { error } = await supabase.from("campaigns").update({ status: newStatus }).eq("id", campaignId)
    if (!error) {
      setCampaigns(campaigns.map((c) => (c.id === campaignId ? { ...c, status: newStatus } : c)))
    }
  }

  if (isLoading) {
    return <LoadingScreen text="Carregando Campanhas..." variant="purple" />
  }

  const filteredCampaigns = campaigns.filter((campaign) => {
    const matchesSearch = campaign.name.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesFilter =
      filterStatus === "all" ||
      (filterStatus === "active" && campaign.status === "active") ||
      (filterStatus === "inactive" && campaign.status !== "active")
    return matchesSearch && matchesFilter
  })

  const stats = {
    total: campaigns.length,
    active: campaigns.filter((c) => c.status === "active").length,
    totalScans: campaigns.reduce((sum: number, c: any) => sum + (c.scans || 0), 0),
    totalLeads: campaigns.reduce((sum: number, c: any) => sum + (c.leads || 0), 0),
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">Minhas Campanhas</h1>
          <p className="text-slate-600 mt-1">Gerencie todos os seus QR Codes em um só lugar</p>
        </div>
        <Link href="/dashboard/criar">
          <Button className="bg-purple-600 hover:bg-purple-700 w-full sm:w-auto">
            <Plus className="h-4 w-4 mr-2" />
            Nova Campanha
          </Button>
        </Link>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="p-4">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-lg bg-purple-100 flex items-center justify-center">
              <FolderKanban className="h-5 w-5 text-purple-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-slate-900">{stats.total}</p>
              <p className="text-sm text-slate-600">Total</p>
            </div>
          </div>
        </Card>
        <Card className="p-4">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-lg bg-green-100 flex items-center justify-center">
              <QrCode className="h-5 w-5 text-green-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-slate-900">{stats.active}</p>
              <p className="text-sm text-slate-600">Ativas</p>
            </div>
          </div>
        </Card>
        <Card className="p-4">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-lg bg-blue-100 flex items-center justify-center">
              <Eye className="h-5 w-5 text-blue-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-slate-900">{stats.totalScans.toLocaleString()}</p>
              <p className="text-sm text-slate-600">Scans</p>
            </div>
          </div>
        </Card>
        <Card className="p-4">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-lg bg-orange-100 flex items-center justify-center">
              <Users className="h-5 w-5 text-orange-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-slate-900">{stats.totalLeads}</p>
              <p className="text-sm text-slate-600">Leads</p>
            </div>
          </div>
        </Card>
      </div>

      <Card className="p-4 bg-gradient-to-r from-purple-50 to-violet-50 border-purple-200">
        <div className="flex items-start gap-3">
          <div className="w-8 h-8 rounded-lg bg-purple-100 flex items-center justify-center flex-shrink-0">
            <HelpCircle className="h-4 w-4 text-purple-600" />
          </div>
          <div>
            <h3 className="font-semibold text-purple-900 text-sm mb-1">Como funciona?</h3>
            <p className="text-xs text-purple-800">
              Campanhas agrupam seus QR Codes por objetivo (ex: 'Promoção de Verão', 'Evento de Lançamento'). Crie uma campanha, depois vincule QR Codes a ela para organizar e acompanhar os resultados de cada ação.
            </p>
          </div>
        </div>
      </Card>

      <Card className="p-4">
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-slate-400" />
            <input
              type="text"
              placeholder="Buscar campanhas..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
            />
          </div>
          <div className="flex space-x-2">
            <Button
              variant={filterStatus === "all" ? "default" : "outline"}
              size="sm"
              onClick={() => setFilterStatus("all")}
              className={filterStatus === "all" ? "bg-purple-600 hover:bg-purple-700" : ""}
            >
              Todas
            </Button>
            <Button
              variant={filterStatus === "active" ? "default" : "outline"}
              size="sm"
              onClick={() => setFilterStatus("active")}
              className={filterStatus === "active" ? "bg-purple-600 hover:bg-purple-700" : ""}
            >
              Ativas
            </Button>
            <Button
              variant={filterStatus === "inactive" ? "default" : "outline"}
              size="sm"
              onClick={() => setFilterStatus("inactive")}
              className={filterStatus === "inactive" ? "bg-purple-600 hover:bg-purple-700" : ""}
            >
              Inativas
            </Button>
          </div>
        </div>
      </Card>

      <div className="space-y-4">
        {filteredCampaigns.map((campaign) => (
          <Card key={campaign.id} className="p-6 hover:shadow-lg transition-shadow">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div className="flex-1 min-w-0">
                <div className="flex items-center space-x-3 mb-2">
                  <h3 className="text-lg font-semibold text-slate-900 truncate">{campaign.name}</h3>
                  {campaign.status === "active" ? (
                    <Badge className="bg-green-100 text-green-700 border-green-200">Ativa</Badge>
                  ) : (
                    <Badge variant="outline" className="text-slate-600">
                      {campaign.status === "paused" ? "Pausada" : campaign.status}
                    </Badge>
                  )}
                </div>
                <div className="space-y-1 text-sm text-slate-600">
                  <div className="flex items-center space-x-2">
                    <Calendar className="h-4 w-4" />
                    <span>Criado em {new Date(campaign.created_at).toLocaleDateString("pt-BR")}</span>
                  </div>
                </div>
              </div>

              <div className="flex items-center space-x-6 text-sm">
                <div className="text-center">
                  <div className="flex items-center space-x-1 text-slate-600 mb-1">
                    <Eye className="h-4 w-4" />
                    <span>Scans</span>
                  </div>
                  <p className="text-lg font-bold text-slate-900">{campaign.scans}</p>
                </div>
                <div className="text-center">
                  <div className="flex items-center space-x-1 text-slate-600 mb-1">
                    <Users className="h-4 w-4" />
                    <span>Leads</span>
                  </div>
                  <p className="text-lg font-bold text-slate-900">{campaign.leads}</p>
                </div>
                <div className="text-center">
                  <div className="flex items-center space-x-1 text-slate-600 mb-1">
                    <TrendingUp className="h-4 w-4" />
                    <span>Conversão</span>
                  </div>
                  <p className="text-lg font-bold text-green-600">{campaign.conversion}%</p>
                </div>
              </div>

              <div className="flex items-center space-x-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => toggleStatus(campaign.id, campaign.status)}
                >
                  {campaign.status === "active" ? "Pausar" : "Ativar"}
                </Button>
                <Button variant="ghost" size="sm" className="text-red-600 hover:bg-red-50" onClick={() => handleDelete(campaign.id)}>
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </Card>
        ))}
      </div>

      {filteredCampaigns.length === 0 && (
        <Card className="p-12">
          <div className="text-center">
            <FolderKanban className="h-12 w-12 text-slate-400 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-slate-900 mb-2">Nenhuma campanha encontrada</h3>
            <p className="text-slate-600 mb-4">
              {searchTerm ? "Tente buscar com outros termos" : "Crie sua primeira campanha para começar"}
            </p>
            <Link href="/dashboard/criar">
              <Button className="bg-purple-600 hover:bg-purple-700">
                <Plus className="h-4 w-4 mr-2" />
                Criar Primeira Campanha
              </Button>
            </Link>
          </div>
        </Card>
      )}
    </div>
  )
}
