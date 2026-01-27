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
} from "lucide-react"
import LoadingScreen from "@/components/LoadingScreen"
import Link from "next/link"

export default function CampanhasClientPage() {
  const [isLoading, setIsLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState("")
  const [filterStatus, setFilterStatus] = useState<"all" | "active" | "inactive">("all")

  useEffect(() => {
    const timer = setTimeout(() => setIsLoading(false), 1500)
    return () => clearTimeout(timer)
  }, [])

  if (isLoading) {
    return <LoadingScreen text="Carregando Campanhas..." variant="purple" />
  }

  const campaigns = [
    {
      id: 1,
      name: "Campanha Verão 2024",
      url: "qrhub.com/verao2024",
      destination: "https://meusite.com/verao",
      active: true,
      scans: 845,
      leads: 42,
      conversion: 5.0,
      created: "15/01/2024",
      lastEdited: "20/01/2024",
    },
    {
      id: 2,
      name: "Lançamento Produto X",
      url: "qrhub.com/produtox",
      destination: "https://meusite.com/produto-x",
      active: true,
      scans: 612,
      leads: 38,
      conversion: 6.2,
      created: "10/01/2024",
      lastEdited: "18/01/2024",
    },
    {
      id: 3,
      name: "Black Friday 2023",
      url: "qrhub.com/bf2023",
      destination: "https://meusite.com/black-friday",
      active: false,
      scans: 1205,
      leads: 67,
      conversion: 5.6,
      created: "20/11/2023",
      lastEdited: "01/12/2023",
    },
    {
      id: 4,
      name: "Natal 2023",
      url: "qrhub.com/natal2023",
      destination: "https://meusite.com/natal",
      active: false,
      scans: 489,
      leads: 31,
      conversion: 6.3,
      created: "01/12/2023",
      lastEdited: "26/12/2023",
    },
    {
      id: 5,
      name: "Webinar Marketing Digital",
      url: "qrhub.com/webinar-md",
      destination: "https://meusite.com/webinar",
      active: true,
      scans: 234,
      leads: 18,
      conversion: 7.7,
      created: "05/01/2024",
      lastEdited: "19/01/2024",
    },
  ]

  const filteredCampaigns = campaigns.filter((campaign) => {
    const matchesSearch = campaign.name.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesFilter =
      filterStatus === "all" ||
      (filterStatus === "active" && campaign.active) ||
      (filterStatus === "inactive" && !campaign.active)
    return matchesSearch && matchesFilter
  })

  const stats = {
    total: campaigns.length,
    active: campaigns.filter((c) => c.active).length,
    totalScans: campaigns.reduce((sum, c) => sum + c.scans, 0),
    totalLeads: campaigns.reduce((sum, c) => sum + c.leads, 0),
  }

  return (
    <div className="space-y-6">
      {/* Header */}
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

      {/* Stats Grid */}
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

      {/* Filters and Search */}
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

      {/* Campaigns List */}
      <div className="space-y-4">
        {filteredCampaigns.map((campaign) => (
          <Card key={campaign.id} className="p-6 hover:shadow-lg transition-shadow">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              {/* Left Side - Campaign Info */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center space-x-3 mb-2">
                  <h3 className="text-lg font-semibold text-slate-900 truncate">{campaign.name}</h3>
                  {campaign.active ? (
                    <Badge className="bg-green-100 text-green-700 border-green-200">Ativa</Badge>
                  ) : (
                    <Badge variant="outline" className="text-slate-600">
                      Inativa
                    </Badge>
                  )}
                </div>

                <div className="space-y-1 text-sm text-slate-600">
                  <div className="flex items-center space-x-2">
                    <Link2 className="h-4 w-4" />
                    <span className="font-mono">{campaign.url}</span>
                    <button className="text-purple-600 hover:text-purple-700">
                      <Copy className="h-3 w-3" />
                    </button>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Calendar className="h-4 w-4" />
                    <span>Criado em {campaign.created}</span>
                    <span>•</span>
                    <span>Editado em {campaign.lastEdited}</span>
                  </div>
                </div>
              </div>

              {/* Middle - Stats */}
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

              {/* Right Side - Actions */}
              <div className="flex items-center space-x-2">
                <Button variant="outline" size="sm">
                  <Eye className="h-4 w-4 mr-1" />
                  Ver
                </Button>
                <Button variant="outline" size="sm">
                  <Edit className="h-4 w-4 mr-1" />
                  Editar
                </Button>
                <Button variant="outline" size="sm">
                  <Download className="h-4 w-4 mr-1" />
                  QR
                </Button>
                <Button variant="ghost" size="sm" className="text-red-600 hover:bg-red-50">
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </Card>
        ))}
      </div>

      {/* Empty State */}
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
