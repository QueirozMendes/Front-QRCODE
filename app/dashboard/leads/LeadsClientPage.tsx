"use client"

import { useState, useEffect } from "react"
import { swalConfirm, swalSuccess } from "@/lib/swal"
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
  HelpCircle,
} from "lucide-react"
import LoadingScreen from "@/components/LoadingScreen"
import DashboardHeader from "@/components/dashboard/DashboardHeader"
import Link from "next/link"
import { createBrowserClient } from "@/lib/supabase/client"

export default function LeadsClientPage() {
  const [isLoading, setIsLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState("")
  const [leads, setLeads] = useState<any[]>([])
  const [totalLeads, setTotalLeads] = useState(0)

  useEffect(() => {
    const loadLeads = async () => {
      const supabase = createBrowserClient()
      const {
        data: { user },
      } = await supabase.auth.getUser()

      if (!user) {
        setIsLoading(false)
        return
      }

      const { data, error, count } = await supabase
        .from("leads")
        .select("*, campaigns(name)", { count: "exact" })
        .eq("user_id", user.id)
        .order("created_at", { ascending: false })
        .limit(100)

      if (error) {
        console.error("Error loading leads:", error)
      } else if (data) {
        setLeads(data)
        setTotalLeads(count || data.length)
      }

      setIsLoading(false)
    }

    loadLeads()
  }, [])

  const handleDelete = async (leadId: string) => {
    const result = await swalConfirm("Excluir lead?", "Tem certeza que deseja excluir este lead?")
    if (!result.isConfirmed) return
    const supabase = createBrowserClient()
    const { error } = await supabase.from("leads").delete().eq("id", leadId)
    if (!error) {
      setLeads(leads.filter((l) => l.id !== leadId))
      setTotalLeads(totalLeads - 1)
      swalSuccess("Lead excluído!")
    }
  }

  const exportLeads = () => {
    if (leads.length === 0) return
    const headers = ["Nome", "Email", "Telefone", "Empresa", "Campanha", "Data"]
    const csvRows = [headers.join(",")]
    leads.forEach((lead) => {
      csvRows.push(
        [
          lead.name || "",
          lead.email || "",
          lead.phone || "",
          lead.company || "",
          lead.campaigns?.name || "",
          new Date(lead.created_at).toLocaleDateString("pt-BR"),
        ]
          .map((v) => `"${v}"`)
          .join(",")
      )
    })
    const blob = new Blob([csvRows.join("\n")], { type: "text/csv" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `leads_${new Date().toISOString().split("T")[0]}.csv`
    a.click()
    URL.revokeObjectURL(url)
  }

  if (isLoading) {
    return <LoadingScreen text="Carregando Leads..." variant="purple" />
  }

  const filteredLeads = leads.filter((lead) => {
    const term = searchTerm.toLowerCase()
    return (
      (lead.name || "").toLowerCase().includes(term) ||
      (lead.email || "").toLowerCase().includes(term) ||
      (lead.company || "").toLowerCase().includes(term)
    )
  })

  return (
    <div>
      <DashboardHeader />

      <div className="p-4 sm:p-6 lg:p-8 space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <Card className="p-4 sm:p-6">
            <div className="flex items-center justify-between mb-2">
              <div className="w-10 h-10 rounded-lg bg-purple-100 flex items-center justify-center">
                <Users className="h-5 w-5 text-purple-600" />
              </div>
            </div>
            <p className="text-2xl font-bold text-slate-900">{totalLeads}</p>
            <p className="text-sm text-slate-600 mt-1">Total de Leads</p>
          </Card>
          <Card className="p-4 sm:p-6">
            <div className="flex items-center justify-between mb-2">
              <div className="w-10 h-10 rounded-lg bg-green-100 flex items-center justify-center">
                <Mail className="h-5 w-5 text-green-600" />
              </div>
            </div>
            <p className="text-2xl font-bold text-slate-900">
              {leads.filter((l) => l.email).length}
            </p>
            <p className="text-sm text-slate-600 mt-1">Com Email</p>
          </Card>
          <Card className="p-4 sm:p-6">
            <div className="flex items-center justify-between mb-2">
              <div className="w-10 h-10 rounded-lg bg-blue-100 flex items-center justify-center">
                <Phone className="h-5 w-5 text-blue-600" />
              </div>
            </div>
            <p className="text-2xl font-bold text-slate-900">
              {leads.filter((l) => l.phone).length}
            </p>
            <p className="text-sm text-slate-600 mt-1">Com Telefone</p>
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
                Leads são os contatos capturados através dos seus formulários e QR Codes. Cada pessoa que preenche um formulário de captura aparece aqui com nome, email e outras informações. Você pode exportar esses dados para usar no seu CRM ou ferramenta de email marketing.
              </p>
            </div>
          </div>
        </Card>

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
              <Button variant="outline" className="gap-2 bg-transparent" onClick={exportLeads}>
                <Download className="h-4 w-4" />
                <span className="hidden sm:inline">Exportar CSV</span>
              </Button>
              <Link href="/dashboard/leads/formularios">
                <Button className="bg-purple-600 hover:bg-purple-700 gap-2">
                  <Plus className="h-4 w-4" />
                  <span className="hidden sm:inline">Formulários</span>
                </Button>
              </Link>
            </div>
          </div>
        </Card>

        {filteredLeads.length > 0 ? (
          <Card>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-slate-50 border-b border-slate-200">
                  <tr>
                    <th className="text-left p-4 text-sm font-semibold text-slate-700">Nome</th>
                    <th className="text-left p-4 text-sm font-semibold text-slate-700">Email</th>
                    <th className="text-left p-4 text-sm font-semibold text-slate-700">Telefone</th>
                    <th className="text-left p-4 text-sm font-semibold text-slate-700">Empresa</th>
                    <th className="text-left p-4 text-sm font-semibold text-slate-700">Campanha</th>
                    <th className="text-left p-4 text-sm font-semibold text-slate-700">Data</th>
                    <th className="text-right p-4 text-sm font-semibold text-slate-700">Ações</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredLeads.map((lead) => (
                    <tr key={lead.id} className="hover:bg-slate-50">
                      <td className="p-4">
                        <div className="font-medium text-slate-900">{lead.name || "-"}</div>
                      </td>
                      <td className="p-4">
                        <div className="flex items-center gap-2 text-sm text-slate-600">
                          <Mail className="h-3 w-3" />
                          {lead.email || "-"}
                        </div>
                      </td>
                      <td className="p-4">
                        <div className="flex items-center gap-2 text-sm text-slate-600">
                          <Phone className="h-3 w-3" />
                          {lead.phone || "-"}
                        </div>
                      </td>
                      <td className="p-4">
                        <div className="text-sm text-slate-900">{lead.company || "-"}</div>
                      </td>
                      <td className="p-4">
                        <div className="text-sm text-slate-900">{lead.campaigns?.name || "-"}</div>
                      </td>
                      <td className="p-4">
                        <div className="flex items-center gap-2 text-sm text-slate-600">
                          <Calendar className="h-3 w-3" />
                          {new Date(lead.created_at).toLocaleDateString("pt-BR")}
                        </div>
                      </td>
                      <td className="p-4">
                        <div className="flex items-center justify-end gap-2">
                          <Button
                            variant="ghost"
                            size="sm"
                            className="text-red-600 hover:text-red-700"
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
        ) : (
          <Card className="p-12 text-center">
            <Users className="h-16 w-16 text-slate-300 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-slate-900 mb-2">Nenhum lead encontrado</h3>
            <p className="text-slate-600 mb-4">
              {searchTerm
                ? "Tente ajustar os filtros de busca"
                : "Seus leads aparecerão aqui quando alguém preencher um formulário vinculado ao seu QR Code"}
            </p>
          </Card>
        )}
      </div>
    </div>
  )
}
