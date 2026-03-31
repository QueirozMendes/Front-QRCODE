"use client"

import { useState, useEffect, useCallback } from "react"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import {
  Users,
  Search,
  Download,
  Mail,
  Phone,
  Calendar,
  Trash2,
  HelpCircle,
  Building2,
  ChevronLeft,
  ChevronRight,
  Filter,
  Eye,
  X,
  MessageSquare,
  Globe,
} from "lucide-react"
import LoadingScreen from "@/components/LoadingScreen"
import DashboardHeader from "@/components/dashboard/DashboardHeader"
import { useAuth } from "@/contexts/AuthContext"
import { createBrowserClient } from "@/lib/supabase/client"
import { useToast } from "@/hooks/use-toast"
import { swalConfirm, swalSuccess, swalError } from "@/lib/swal"

export default function LeadsClientPage() {
  const [isLoading, setIsLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState("")
  const [searchInput, setSearchInput] = useState("")
  const [leads, setLeads] = useState<any[]>([])
  const [campaigns, setCampaigns] = useState<any[]>([])
  const [selectedCampaign, setSelectedCampaign] = useState("all")
  const [stats, setStats] = useState({ total: 0, withEmail: 0, withPhone: 0, withCompany: 0 })
  const [pagination, setPagination] = useState({ page: 1, limit: 50, totalPages: 1 })
  const [selectedLead, setSelectedLead] = useState<any>(null)
  const { accessToken, isLoading: authLoading } = useAuth()
  const { toast } = useToast()

  const fetchLeads = useCallback(async (page = 1) => {
    setIsLoading(true)
    try {
      let token = accessToken
      if (!token) {
        const supabase = createBrowserClient()
        const { data: { session } } = await supabase.auth.getSession()
        token = session?.access_token || null
      }
      if (!token) { setIsLoading(false); return }

      const params = new URLSearchParams({
        page: String(page),
        limit: "50",
      })
      if (searchTerm) params.set("search", searchTerm)
      if (selectedCampaign !== "all") params.set("campaign", selectedCampaign)

      const res = await fetch(`/api/leads/list?${params}`, {
        headers: { Authorization: `Bearer ${token}` },
      })

      if (!res.ok) throw new Error("Erro ao carregar leads")
      const data = await res.json()

      setLeads(data.leads || [])
      setCampaigns(data.campaigns || [])
      setStats(data.stats || { total: 0, withEmail: 0, withPhone: 0, withCompany: 0 })
      setPagination(data.pagination || { page: 1, limit: 50, totalPages: 1 })
    } catch (err) {
      console.error(err)
      toast({ title: "Erro", description: "Não foi possível carregar os leads.", variant: "destructive" })
    } finally {
      setIsLoading(false)
    }
  }, [accessToken, searchTerm, selectedCampaign, toast])

  useEffect(() => {
    if (!authLoading) fetchLeads()
  }, [authLoading, fetchLeads])

  const handleDelete = async (leadId: string) => {
    const result = await swalConfirm("Excluir lead?", "Esta ação não pode ser desfeita.")
    if (!result.isConfirmed) return

    try {
      let token = accessToken
      if (!token) {
        const supabase = createBrowserClient()
        const { data: { session } } = await supabase.auth.getSession()
        token = session?.access_token || null
      }
      if (!token) return

      const res = await fetch("/api/leads/delete", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ leadId }),
      })

      if (!res.ok) throw new Error("Erro ao excluir")

      setLeads(prev => prev.filter(l => l.id !== leadId))
      setStats(prev => ({ ...prev, total: prev.total - 1 }))
      if (selectedLead?.id === leadId) setSelectedLead(null)
      toast({ title: "Lead excluído", description: "O lead foi removido com sucesso." })
    } catch (err) {
      console.error(err)
      toast({ title: "Erro", description: "Não foi possível excluir o lead.", variant: "destructive" })
    }
  }

  const exportLeads = async () => {
    if (stats.total === 0) {
      toast({ title: "Sem dados", description: "Não há leads para exportar.", variant: "destructive" })
      return
    }

    toast({ title: "Preparando...", description: "Gerando arquivo CSV com todos os leads." })

    try {
      let token = accessToken
      if (!token) {
        const supabase = createBrowserClient()
        const { data: { session } } = await supabase.auth.getSession()
        token = session?.access_token || null
      }
      if (!token) return

      const params = new URLSearchParams({ export: "true" })
      if (searchTerm) params.set("search", searchTerm)
      if (selectedCampaign !== "all") params.set("campaign", selectedCampaign)

      const res = await fetch(`/api/leads/list?${params}`, {
        headers: { Authorization: `Bearer ${token}` },
      })
      if (!res.ok) throw new Error("Erro ao exportar")
      const data = await res.json()
      const allLeads = data.leads || []

      const headers = ["Nome", "Email", "Telefone", "Empresa", "Mensagem", "Campanha", "Fonte", "Data"]
      const csvRows = [headers.join(",")]
      allLeads.forEach((lead: any) => {
        csvRows.push(
          [
            lead.name || "",
            lead.email || "",
            lead.phone || "",
            lead.company || "",
            (lead.message || "").replace(/"/g, '""'),
            lead.campaigns?.name || "",
            lead.source === "api_external" ? "API Externa" : "QR Code",
            new Date(lead.created_at).toLocaleDateString("pt-BR"),
          ]
            .map((v) => `"${v}"`)
            .join(",")
        )
      })
      const bom = "\uFEFF"
      const blob = new Blob([bom + csvRows.join("\n")], { type: "text/csv;charset=utf-8" })
      const url = URL.createObjectURL(blob)
      const a = document.createElement("a")
      a.href = url
      a.download = `leads_${new Date().toISOString().split("T")[0]}.csv`
      a.click()
      URL.revokeObjectURL(url)
      toast({ title: "Exportado", description: `${allLeads.length} leads exportados com sucesso.` })
    } catch (err) {
      console.error(err)
      toast({ title: "Erro", description: "Não foi possível exportar os leads.", variant: "destructive" })
    }
  }

  const handleSearch = () => {
    setSearchTerm(searchInput)
  }

  if (isLoading && leads.length === 0) {
    return <LoadingScreen text="Carregando Leads..." variant="purple" />
  }

  return (
    <div>
      <DashboardHeader />

      <div className="p-4 sm:p-6 lg:p-8 space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card className="p-4 sm:p-6">
            <div className="flex items-center justify-between mb-2">
              <div className="w-10 h-10 rounded-lg bg-purple-100 flex items-center justify-center">
                <Users className="h-5 w-5 text-purple-600" />
              </div>
            </div>
            <p className="text-2xl font-bold text-slate-900">{stats.total}</p>
            <p className="text-sm text-slate-600 mt-1">Total de Leads</p>
          </Card>
          <Card className="p-4 sm:p-6">
            <div className="flex items-center justify-between mb-2">
              <div className="w-10 h-10 rounded-lg bg-green-100 flex items-center justify-center">
                <Mail className="h-5 w-5 text-green-600" />
              </div>
            </div>
            <p className="text-2xl font-bold text-slate-900">{stats.withEmail}</p>
            <p className="text-sm text-slate-600 mt-1">Com Email</p>
          </Card>
          <Card className="p-4 sm:p-6">
            <div className="flex items-center justify-between mb-2">
              <div className="w-10 h-10 rounded-lg bg-blue-100 flex items-center justify-center">
                <Phone className="h-5 w-5 text-blue-600" />
              </div>
            </div>
            <p className="text-2xl font-bold text-slate-900">{stats.withPhone}</p>
            <p className="text-sm text-slate-600 mt-1">Com Telefone</p>
          </Card>
          <Card className="p-4 sm:p-6">
            <div className="flex items-center justify-between mb-2">
              <div className="w-10 h-10 rounded-lg bg-amber-100 flex items-center justify-center">
                <Building2 className="h-5 w-5 text-amber-600" />
              </div>
            </div>
            <p className="text-2xl font-bold text-slate-900">{stats.withCompany}</p>
            <p className="text-sm text-slate-600 mt-1">Com Empresa</p>
          </Card>
        </div>

        <Card className="p-5 bg-gradient-to-r from-purple-50 to-violet-50 border-purple-200">
          <div className="flex items-start gap-3">
            <div className="w-8 h-8 rounded-lg bg-purple-100 flex items-center justify-center flex-shrink-0 mt-0.5">
              <HelpCircle className="h-4 w-4 text-purple-600" />
            </div>
            <div className="space-y-2">
              <h3 className="font-semibold text-purple-900 text-sm">O que são Leads?</h3>
              <p className="text-xs text-purple-800 leading-relaxed">
                Leads são os contatos capturados através dos seus formulários e QR Codes. Cada pessoa que preenche um formulário de captura aparece aqui com nome, email, telefone e outras informações.
              </p>
              <div className="flex flex-wrap gap-3 pt-1 text-[11px] text-purple-700">
                <span className="flex items-center gap-1"><Mail className="h-3 w-3" /> <strong>Com Email:</strong> Leads com email para contato</span>
                <span className="flex items-center gap-1"><Phone className="h-3 w-3" /> <strong>Com Telefone:</strong> Leads com telefone disponível</span>
                <span className="flex items-center gap-1"><Building2 className="h-3 w-3" /> <strong>Com Empresa:</strong> Leads corporativos identificados</span>
              </div>
              <p className="text-[11px] text-purple-700 pt-0.5">
                <strong>Dica:</strong> Use o botão &quot;Exportar CSV&quot; para baixar todos os leads e importar no seu CRM, planilha ou ferramenta de email marketing. Você também pode filtrar por campanha e usar a busca para encontrar leads específicos.
              </p>
            </div>
          </div>
        </Card>

        <Card className="p-4">
          <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
            <div className="flex flex-1 w-full sm:w-auto gap-2">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                <input
                  type="text"
                  placeholder="Buscar por nome, email, empresa..."
                  value={searchInput}
                  onChange={(e) => setSearchInput(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleSearch()}
                  className="w-full pl-10 pr-4 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 text-sm"
                />
              </div>
              <select
                value={selectedCampaign}
                onChange={(e) => setSelectedCampaign(e.target.value)}
                className="px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-purple-500 bg-white"
              >
                <option value="all">Todas as Campanhas</option>
                {campaigns.map((c: any) => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
            </div>
            <div className="flex flex-wrap gap-2">
              <Button variant="outline" className="gap-2 bg-transparent text-sm" onClick={exportLeads}>
                <Download className="h-4 w-4" />
                <span className="hidden sm:inline">Exportar CSV</span>
              </Button>
            </div>
          </div>
        </Card>

        {selectedLead && (
          <Card className="p-6 border-purple-200 bg-purple-50/30">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold text-slate-900">Detalhes do Lead</h3>
              <Button variant="ghost" size="sm" onClick={() => setSelectedLead(null)}>
                <X className="h-4 w-4" />
              </Button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              <div>
                <label className="text-xs font-medium text-slate-500 uppercase">Nome</label>
                <p className="text-sm text-slate-900 mt-1">{selectedLead.name || "-"}</p>
              </div>
              <div>
                <label className="text-xs font-medium text-slate-500 uppercase">Email</label>
                <p className="text-sm text-slate-900 mt-1">{selectedLead.email || "-"}</p>
              </div>
              <div>
                <label className="text-xs font-medium text-slate-500 uppercase">Telefone</label>
                <p className="text-sm text-slate-900 mt-1">{selectedLead.phone || "-"}</p>
              </div>
              <div>
                <label className="text-xs font-medium text-slate-500 uppercase">Empresa</label>
                <p className="text-sm text-slate-900 mt-1">{selectedLead.company || "-"}</p>
              </div>
              <div>
                <label className="text-xs font-medium text-slate-500 uppercase">Campanha</label>
                <p className="text-sm text-slate-900 mt-1">{selectedLead.campaigns?.name || "-"}</p>
              </div>
              <div>
                <label className="text-xs font-medium text-slate-500 uppercase">Fonte</label>
                <div className="flex items-center gap-1 mt-1">
                  <Globe className="h-3 w-3 text-slate-400" />
                  <p className="text-sm text-slate-900">{selectedLead.source === "api_external" ? "API Externa" : "QR Code"}</p>
                </div>
              </div>
              <div>
                <label className="text-xs font-medium text-slate-500 uppercase">Data de Captura</label>
                <p className="text-sm text-slate-900 mt-1">
                  {new Date(selectedLead.created_at).toLocaleDateString("pt-BR", {
                    day: "2-digit",
                    month: "long",
                    year: "numeric",
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </p>
              </div>
              {selectedLead.message && (
                <div className="md:col-span-2">
                  <label className="text-xs font-medium text-slate-500 uppercase">Mensagem</label>
                  <p className="text-sm text-slate-900 mt-1 bg-white p-3 rounded-lg border border-slate-200">{selectedLead.message}</p>
                </div>
              )}
            </div>
          </Card>
        )}

        {leads.length > 0 ? (
          <>
            <Card>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-slate-50 border-b border-slate-200">
                    <tr>
                      <th className="text-left p-4 text-sm font-semibold text-slate-700">Nome</th>
                      <th className="text-left p-4 text-sm font-semibold text-slate-700">Email</th>
                      <th className="text-left p-4 text-sm font-semibold text-slate-700 hidden md:table-cell">Telefone</th>
                      <th className="text-left p-4 text-sm font-semibold text-slate-700 hidden lg:table-cell">Empresa</th>
                      <th className="text-left p-4 text-sm font-semibold text-slate-700 hidden lg:table-cell">Campanha</th>
                      <th className="text-left p-4 text-sm font-semibold text-slate-700">Data</th>
                      <th className="text-right p-4 text-sm font-semibold text-slate-700">A&ccedil;&otilde;es</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {leads.map((lead) => (
                      <tr key={lead.id} className="hover:bg-slate-50 transition-colors">
                        <td className="p-4">
                          <div className="font-medium text-slate-900 text-sm">{lead.name || "-"}</div>
                          {lead.source === "api_external" && (
                            <Badge variant="outline" className="text-[10px] mt-1 border-blue-200 text-blue-600">API</Badge>
                          )}
                        </td>
                        <td className="p-4">
                          <div className="flex items-center gap-2 text-sm text-slate-600">
                            <Mail className="h-3 w-3 shrink-0" />
                            <span className="truncate max-w-[180px]">{lead.email || "-"}</span>
                          </div>
                        </td>
                        <td className="p-4 hidden md:table-cell">
                          <div className="flex items-center gap-2 text-sm text-slate-600">
                            <Phone className="h-3 w-3 shrink-0" />
                            {lead.phone || "-"}
                          </div>
                        </td>
                        <td className="p-4 hidden lg:table-cell">
                          <div className="text-sm text-slate-900">{lead.company || "-"}</div>
                        </td>
                        <td className="p-4 hidden lg:table-cell">
                          <div className="text-sm text-slate-900">{lead.campaigns?.name || "-"}</div>
                        </td>
                        <td className="p-4">
                          <div className="flex items-center gap-2 text-sm text-slate-600">
                            <Calendar className="h-3 w-3 shrink-0" />
                            {new Date(lead.created_at).toLocaleDateString("pt-BR")}
                          </div>
                        </td>
                        <td className="p-4">
                          <div className="flex items-center justify-end gap-1">
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => setSelectedLead(lead)}
                              className="text-slate-600 hover:text-purple-600"
                            >
                              <Eye className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              className="text-red-600 hover:text-red-700 hover:bg-red-50"
                              onClick={() => handleDelete(lead.id)}
                            >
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

            {pagination.totalPages > 1 && (
              <div className="flex items-center justify-between">
                <p className="text-sm text-slate-500">
                  P&aacute;gina {pagination.page} de {pagination.totalPages} ({stats.total} leads)
                </p>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={pagination.page <= 1}
                    onClick={() => fetchLeads(pagination.page - 1)}
                  >
                    <ChevronLeft className="h-4 w-4" />
                    Anterior
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={pagination.page >= pagination.totalPages}
                    onClick={() => fetchLeads(pagination.page + 1)}
                  >
                    Pr&oacute;xima
                    <ChevronRight className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            )}
          </>
        ) : (
          <Card className="p-12 text-center">
            <Users className="h-16 w-16 text-slate-300 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-slate-900 mb-2">Nenhum lead encontrado</h3>
            <p className="text-slate-600 mb-4">
              {searchTerm || selectedCampaign !== "all"
                ? "Tente ajustar os filtros de busca"
                : "Seus leads aparecer\u00E3o aqui quando algu\u00E9m preencher um formul\u00E1rio vinculado ao seu QR Code"}
            </p>
          </Card>
        )}
      </div>
    </div>
  )
}
