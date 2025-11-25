"use client"

import { useState, useEffect } from "react"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import {
  Users,
  Plus,
  Search,
  Download,
  Mail,
  Phone,
  MapPin,
  Calendar,
  Eye,
  Trash2,
  Edit,
  ChevronDown,
} from "lucide-react"
import LoadingScreen from "@/components/LoadingScreen"
import DashboardHeader from "@/components/dashboard/DashboardHeader"
import Link from "next/link"

export default function LeadsClientPage() {
  const [isLoading, setIsLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState("")
  const [selectedStatus, setSelectedStatus] = useState("all")
  const [selectedCampaign, setSelectedCampaign] = useState("all")

  useEffect(() => {
    const timer = setTimeout(() => setIsLoading(false), 2000)
    return () => clearTimeout(timer)
  }, [])

  if (isLoading) {
    return <LoadingScreen text="Carregando Leads..." variant="purple" />
  }

  const mockLeads = [
    {
      id: 1,
      name: "João Silva",
      email: "joao.silva@email.com",
      phone: "(11) 98765-4321",
      company: "Tech Solutions",
      position: "Gerente de TI",
      city: "São Paulo",
      state: "SP",
      campaign: "Campanha Verão 2024",
      status: "new",
      source: "QR Code",
      createdAt: "2024-01-15 14:30",
      customFields: {
        interesse: "Produto Premium",
        orcamento: "R$ 10.000 - R$ 20.000",
      },
    },
    {
      id: 2,
      name: "Maria Santos",
      email: "maria.santos@empresa.com",
      phone: "(21) 97654-3210",
      company: "Empresa ABC",
      position: "Diretora Comercial",
      city: "Rio de Janeiro",
      state: "RJ",
      campaign: "Lançamento Produto X",
      status: "contacted",
      source: "QR Code",
      createdAt: "2024-01-14 10:15",
      customFields: {
        interesse: "Consultoria",
        orcamento: "R$ 5.000 - R$ 10.000",
      },
    },
    {
      id: 3,
      name: "Carlos Oliveira",
      email: "carlos@startup.io",
      phone: "(11) 96543-2109",
      company: "Startup Innovation",
      position: "CEO",
      city: "São Paulo",
      state: "SP",
      campaign: "Black Friday 2023",
      status: "qualified",
      source: "QR Code",
      createdAt: "2024-01-13 16:45",
      customFields: {
        interesse: "Pacote Completo",
        orcamento: "Acima de R$ 20.000",
      },
    },
  ]

  const stats = [
    { label: "Total de Leads", value: "156", icon: Users, color: "purple" },
    { label: "Novos (7 dias)", value: "23", icon: Plus, color: "green" },
    { label: "Qualificados", value: "45", icon: Eye, color: "blue" },
    { label: "Taxa de Conversão", value: "28%", icon: ChevronDown, color: "amber" },
  ]

  const getStatusBadge = (status: string) => {
    const statusConfig = {
      new: { label: "Novo", color: "bg-blue-100 text-blue-700" },
      contacted: { label: "Contatado", color: "bg-yellow-100 text-yellow-700" },
      qualified: { label: "Qualificado", color: "bg-green-100 text-green-700" },
      lost: { label: "Perdido", color: "bg-red-100 text-red-700" },
    }
    const config = statusConfig[status as keyof typeof statusConfig]
    return <Badge className={`${config.color} border-0`}>{config.label}</Badge>
  }

  return (
    <div>
      <DashboardHeader />

      <div className="p-4 sm:p-6 lg:p-8 space-y-6">
        {/* Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {stats.map((stat, index) => {
            const Icon = stat.icon
            return (
              <Card key={index} className="p-4 sm:p-6">
                <div className="flex items-center justify-between mb-2">
                  <div className={`w-10 h-10 rounded-lg bg-${stat.color}-100 flex items-center justify-center`}>
                    <Icon className={`h-5 w-5 text-${stat.color}-600`} />
                  </div>
                </div>
                <p className="text-2xl font-bold text-slate-900">{stat.value}</p>
                <p className="text-sm text-slate-600 mt-1">{stat.label}</p>
              </Card>
            )
          })}
        </div>

        {/* Actions Bar */}
        <Card className="p-4">
          <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
            <div className="flex-1 w-full sm:w-auto">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                <input
                  type="text"
                  placeholder="Buscar leads..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                />
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              <select
                value={selectedStatus}
                onChange={(e) => setSelectedStatus(e.target.value)}
                className="px-4 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
              >
                <option value="all">Todos os status</option>
                <option value="new">Novo</option>
                <option value="contacted">Contatado</option>
                <option value="qualified">Qualificado</option>
                <option value="lost">Perdido</option>
              </select>
              <select
                value={selectedCampaign}
                onChange={(e) => setSelectedCampaign(e.target.value)}
                className="px-4 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
              >
                <option value="all">Todas as campanhas</option>
                <option value="verao2024">Verão 2024</option>
                <option value="produtox">Produto X</option>
                <option value="bf2023">Black Friday</option>
              </select>
              <Button variant="outline" className="gap-2 bg-transparent">
                <Download className="h-4 w-4" />
                <span className="hidden sm:inline">Exportar</span>
              </Button>
              <Link href="/dashboard/leads/formularios">
                <Button className="bg-purple-600 hover:bg-purple-700 gap-2">
                  <Plus className="h-4 w-4" />
                  <span className="hidden sm:inline">Criar Formulário</span>
                </Button>
              </Link>
            </div>
          </div>
        </Card>

        {/* Leads List */}
        <Card>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-slate-50 border-b border-slate-200">
                <tr>
                  <th className="text-left p-4 text-sm font-semibold text-slate-700">Lead</th>
                  <th className="text-left p-4 text-sm font-semibold text-slate-700">Contato</th>
                  <th className="text-left p-4 text-sm font-semibold text-slate-700">Empresa</th>
                  <th className="text-left p-4 text-sm font-semibold text-slate-700">Localização</th>
                  <th className="text-left p-4 text-sm font-semibold text-slate-700">Campanha</th>
                  <th className="text-left p-4 text-sm font-semibold text-slate-700">Status</th>
                  <th className="text-left p-4 text-sm font-semibold text-slate-700">Data</th>
                  <th className="text-right p-4 text-sm font-semibold text-slate-700">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {mockLeads.map((lead) => (
                  <tr key={lead.id} className="hover:bg-slate-50">
                    <td className="p-4">
                      <div>
                        <div className="font-medium text-slate-900">{lead.name}</div>
                        <div className="text-sm text-slate-600">{lead.position}</div>
                      </div>
                    </td>
                    <td className="p-4">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2 text-sm text-slate-600">
                          <Mail className="h-3 w-3" />
                          {lead.email}
                        </div>
                        <div className="flex items-center gap-2 text-sm text-slate-600">
                          <Phone className="h-3 w-3" />
                          {lead.phone}
                        </div>
                      </div>
                    </td>
                    <td className="p-4">
                      <div className="text-sm text-slate-900">{lead.company}</div>
                    </td>
                    <td className="p-4">
                      <div className="flex items-center gap-2 text-sm text-slate-600">
                        <MapPin className="h-3 w-3" />
                        {lead.city}, {lead.state}
                      </div>
                    </td>
                    <td className="p-4">
                      <div className="text-sm text-slate-900">{lead.campaign}</div>
                    </td>
                    <td className="p-4">{getStatusBadge(lead.status)}</td>
                    <td className="p-4">
                      <div className="flex items-center gap-2 text-sm text-slate-600">
                        <Calendar className="h-3 w-3" />
                        {lead.createdAt}
                      </div>
                    </td>
                    <td className="p-4">
                      <div className="flex items-center justify-end gap-2">
                        <Button variant="ghost" size="sm">
                          <Eye className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="sm">
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="sm" className="text-red-600 hover:text-red-700">
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      </div>
    </div>
  )
}
