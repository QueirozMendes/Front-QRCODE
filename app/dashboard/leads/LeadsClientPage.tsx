"use client"

import { type ChangeEvent, useState, useEffect, useCallback } from "react"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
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
  Eye,
  X,
  MessageSquare,
  User,
  Clock,
  Zap,
  Tag,
  Copy,
  CheckCircle,
  ExternalLink,
  Pencil,
  Save,
  RefreshCw,
  CreditCard,
  Plus,
  LayoutGrid,
  List as ListIcon,
} from "lucide-react"
import LoadingScreen from "@/components/LoadingScreen"
import DashboardHeader from "@/components/dashboard/DashboardHeader"
import PipelineKanban from "@/components/leads/PipelineKanban"
import { useAuth } from "@/contexts/AuthContext"
import { useToast } from "@/hooks/use-toast"
import { swalConfirm } from "@/lib/swal"

export default function LeadsClientPage() {
  const [isLoading, setIsLoading] = useState(true)
  const [searchInput, setSearchInput] = useState("")
  const [searchTerm, setSearchTerm] = useState("")
  const [leads, setLeads] = useState<any[]>([])
  const [campaigns, setCampaigns] = useState<any[]>([])
  const [selectedCampaign, setSelectedCampaign] = useState("all")
  const [stats, setStats] = useState({ total: 0, withEmail: 0, withPhone: 0, withCompany: 0 })
  const [pagination, setPagination] = useState({ page: 1, limit: 50, totalPages: 1 })
  const [selectedLead, setSelectedLead] = useState<any>(null)
  const [editMode, setEditMode] = useState(false)
  const [editForm, setEditForm] = useState({ name: "", email: "", phone: "", cpf: "", company: "", campaign_id: "" })
  const [saving, setSaving] = useState(false)
  const [copiedField, setCopiedField] = useState("")
  const [showCreateModal, setShowCreateModal] = useState(false)
  const [creating, setCreating] = useState(false)
  const [createForm, setCreateForm] = useState({ name: "", email: "", phone: "", cpf: "", company: "", message: "", campaign_id: "" })
  const [viewMode, setViewMode] = useState<"kanban" | "list">("kanban")
  const [kanbanRefreshKey, setKanbanRefreshKey] = useState(0)
  const { accessToken, isLoading: authLoading } = useAuth()
  const { toast } = useToast()

  const authHeader = (): Record<string, string> => (accessToken ? { Authorization: `Bearer ${accessToken}` } : {})

  const copyToClipboard = (text: string, field: string) => {
    navigator.clipboard.writeText(text)
    setCopiedField(field)
    setTimeout(() => setCopiedField(""), 2000)
  }

  const fetchLeads = useCallback(async (page = 1) => {
    setIsLoading(true)
    try {
      if (!accessToken) { setIsLoading(false); return }
      const params = new URLSearchParams({ page: String(page), limit: "50" })
      if (searchTerm) params.set("search", searchTerm)
      if (selectedCampaign !== "all") params.set("campaign_id", selectedCampaign)

      const res = await fetch(`/api/leads/list?${params}`, { headers: authHeader() })
      if (!res.ok) throw new Error("Erro ao carregar leads")
      const data = await res.json()
      setLeads(data.leads || [])
      setCampaigns(data.campaigns || [])
      setStats(data.stats || { total: 0, withEmail: 0, withPhone: 0, withCompany: 0 })
      setPagination(data.pagination || { page: 1, limit: 50, totalPages: 1 })
    } catch {
      toast({ title: "Erro", description: "Não foi possível carregar os leads.", variant: "destructive" })
    } finally {
      setIsLoading(false)
    }
  }, [accessToken, searchTerm, selectedCampaign, toast])

  useEffect(() => { if (!authLoading) fetchLeads() }, [authLoading, fetchLeads])

  const openLead = (lead: any) => {
    setSelectedLead(lead)
    setEditMode(false)
    setEditForm({
      name: lead.name || "",
      email: lead.email || "",
      phone: lead.phone || "",
      cpf: lead.cpf || "",
      company: lead.company || "",
      campaign_id: lead.campaign_id || "",
    })
  }

  const handleSave = async () => {
    if (!selectedLead) return
    setSaving(true)
    try {
      const res = await fetch("/api/leads/update", {
        method: "PUT",
        headers: { "Content-Type": "application/json", ...authHeader() },
        body: JSON.stringify({ id: selectedLead.id, ...editForm }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error)

      const updated = data.lead
      setLeads(prev => prev.map(l => l.id === updated.id ? { ...l, ...updated } : l))
      setSelectedLead({ ...selectedLead, ...updated })
      setEditMode(false)
      toast({ title: "Lead atualizado", description: "As informações foram salvas com sucesso." })
    } catch (err: any) {
      toast({ title: "Erro", description: err.message || "Não foi possível salvar.", variant: "destructive" })
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (leadId: string) => {
    const result = await swalConfirm("Excluir lead?", "Esta ação não pode ser desfeita.")
    if (!result.isConfirmed) return
    try {
      const res = await fetch("/api/leads/delete", {
        method: "POST",
        headers: { "Content-Type": "application/json", ...authHeader() },
        body: JSON.stringify({ leadId }),
      })
      if (!res.ok) throw new Error()
      setLeads(prev => prev.filter(l => l.id !== leadId))
      setStats(prev => ({ ...prev, total: prev.total - 1 }))
      if (selectedLead?.id === leadId) setSelectedLead(null)
      toast({ title: "Lead excluído", description: "O lead foi removido com sucesso." })
    } catch {
      toast({ title: "Erro", description: "Não foi possível excluir o lead.", variant: "destructive" })
    }
  }

  const maskPhone = (value: string) => {
    const d = value.replace(/\D/g, "").slice(0, 11)
    if (d.length <= 2) return d
    if (d.length <= 6) return `(${d.slice(0, 2)}) ${d.slice(2)}`
    if (d.length <= 10) return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`
    return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`
  }

  const maskCPF = (value: string) => {
    const d = value.replace(/\D/g, "").slice(0, 11)
    if (d.length <= 3) return d
    if (d.length <= 6) return `${d.slice(0, 3)}.${d.slice(3)}`
    if (d.length <= 9) return `${d.slice(0, 3)}.${d.slice(3, 6)}.${d.slice(6)}`
    return `${d.slice(0, 3)}.${d.slice(3, 6)}.${d.slice(6, 9)}-${d.slice(9)}`
  }

  const handleCreateChange = (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target
    let v = value
    if (name === "phone") v = maskPhone(value)
    if (name === "cpf") v = maskCPF(value)
    setCreateForm(prev => ({ ...prev, [name]: v }))
  }

  const handleCreate = async () => {
    if (!createForm.name.trim() && !createForm.email.trim() && !createForm.phone.trim()) {
      toast({ title: "Atenção", description: "Informe pelo menos nome, email ou telefone.", variant: "destructive" })
      return
    }
    setCreating(true)
    try {
      const res = await fetch("/api/leads/create", {
        method: "POST",
        headers: { "Content-Type": "application/json", ...authHeader() },
        body: JSON.stringify(createForm),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error)
      setLeads(prev => [data.lead, ...prev])
      setStats(prev => ({ ...prev, total: prev.total + 1 }))
      setShowCreateModal(false)
      setCreateForm({ name: "", email: "", phone: "", cpf: "", company: "", message: "", campaign_id: "" })
      toast({ title: "Lead cadastrado!", description: "O lead foi adicionado com sucesso." })
    } catch (err: any) {
      toast({ title: "Erro", description: err.message || "Não foi possível cadastrar o lead.", variant: "destructive" })
    } finally {
      setCreating(false)
    }
  }

  const exportLeads = async () => {
    if (stats.total === 0) {
      toast({ title: "Sem dados", description: "Não há leads para exportar.", variant: "destructive" })
      return
    }
    toast({ title: "Preparando...", description: "Gerando arquivo CSV com todos os leads." })
    try {
      const params = new URLSearchParams({ export: "true" })
      if (searchTerm) params.set("search", searchTerm)
      if (selectedCampaign !== "all") params.set("campaign_id", selectedCampaign)
      const res = await fetch(`/api/leads/list?${params}`, { headers: authHeader() })
      if (!res.ok) throw new Error()
      const data = await res.json()
      const allLeads = data.leads || []
      const headers = ["Nome", "Email", "Telefone", "CPF", "Empresa", "Mensagem", "Campanha", "Fonte", "Data"]
      const csvRows = [headers.join(",")]
      allLeads.forEach((lead: any) => {
        csvRows.push(
          [
            lead.name || "",
            lead.email || "",
            lead.phone || "",
            lead.cpf || "",
            lead.company || "",
            (lead.message || "").replace(/"/g, '""'),
            lead.campaigns?.name || lead.campaign_name || "",
            lead.source === "api_external" ? "API Externa" : "QR Code",
            new Date(lead.created_at).toLocaleDateString("pt-BR"),
          ].map((v) => `"${v}"`).join(",")
        )
      })
      const blob = new Blob(["\uFEFF" + csvRows.join("\n")], { type: "text/csv;charset=utf-8" })
      const url = URL.createObjectURL(blob)
      const a = document.createElement("a")
      a.href = url
      a.download = `leads_${new Date().toISOString().split("T")[0]}.csv`
      a.click()
      URL.revokeObjectURL(url)
      toast({ title: "Exportado", description: `${allLeads.length} leads exportados.` })
    } catch {
      toast({ title: "Erro", description: "Não foi possível exportar.", variant: "destructive" })
    }
  }

  const campaignName = (lead: any) => lead.campaigns?.name || lead.campaign_name || null

  if (isLoading && leads.length === 0) return <LoadingScreen text="Carregando Leads..." variant="purple" />

  return (
    <div>
      <DashboardHeader />

      <div className="p-4 sm:p-6 lg:p-8 space-y-6">
        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { label: "Total de Leads", value: stats.total, icon: Users, color: "purple" },
            { label: "Com Email", value: stats.withEmail, icon: Mail, color: "green" },
            { label: "Com Telefone", value: stats.withPhone, icon: Phone, color: "blue" },
            { label: "Com Empresa", value: stats.withCompany, icon: Building2, color: "amber" },
          ].map((s) => (
            <Card key={s.label} className="p-4 sm:p-6">
              <div className={`w-10 h-10 rounded-lg bg-${s.color}-100 flex items-center justify-center mb-2`}>
                <s.icon className={`h-5 w-5 text-${s.color}-600`} />
              </div>
              <p className="text-2xl font-bold text-slate-900">{s.value}</p>
              <p className="text-sm text-slate-600 mt-1">{s.label}</p>
            </Card>
          ))}
        </div>

        {/* Help card */}
        <Card className="p-4 bg-gradient-to-r from-purple-50 to-violet-50 border-purple-200">
          <div className="flex items-start gap-3">
            <div className="w-8 h-8 rounded-lg bg-purple-100 flex items-center justify-center shrink-0 mt-0.5">
              <HelpCircle className="h-4 w-4 text-purple-600" />
            </div>
            <div>
              <h3 className="font-semibold text-purple-900 text-sm mb-1">CRM de vendas estilo Kanban</h3>
              <p className="text-xs text-purple-800 leading-relaxed">
                Organize seus leads em funis com etapas customizáveis, arraste cards entre estágios, registre o valor de cada negócio e acompanhe ganhos e perdas. Alterne entre <strong>Kanban</strong> (visão de funil) e <strong>Lista</strong> (visão tabular) a qualquer momento.
              </p>
            </div>
          </div>
        </Card>

        {/* View mode toggle */}
        <div className="flex items-center justify-between gap-3 flex-wrap">
          <div className="inline-flex items-center bg-white dark:bg-slate-900 border-2 border-purple-200 dark:border-purple-900 rounded-xl p-1 shadow-sm">
            <button
              onClick={() => setViewMode("kanban")}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition-all ${
                viewMode === "kanban"
                  ? "bg-gradient-to-r from-purple-600 to-violet-600 text-white shadow"
                  : "text-slate-600 dark:text-slate-300 hover:text-purple-600"
              }`}
            >
              <LayoutGrid className="h-4 w-4" />
              Kanban
            </button>
            <button
              onClick={() => setViewMode("list")}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition-all ${
                viewMode === "list"
                  ? "bg-gradient-to-r from-purple-600 to-violet-600 text-white shadow"
                  : "text-slate-600 dark:text-slate-300 hover:text-purple-600"
              }`}
            >
              <ListIcon className="h-4 w-4" />
              Lista
            </button>
          </div>

          {viewMode === "kanban" && (
            <div className="flex gap-2">
              <Button variant="outline" size="sm" onClick={() => setKanbanRefreshKey((k) => k + 1)}>
                <RefreshCw className="h-4 w-4" />
              </Button>
              <Button
                size="sm"
                className="gap-2 text-white"
                style={{ background: "linear-gradient(to right, #7c3aed, #8b5cf6)" }}
                onClick={() => { setShowCreateModal(true); setCreateForm({ name: "", email: "", phone: "", cpf: "", company: "", message: "", campaign_id: "" }) }}
              >
                <Plus className="h-4 w-4" />
                Novo Lead
              </Button>
            </div>
          )}
        </div>

        {viewMode === "kanban" && (
          <PipelineKanban
            authHeader={authHeader}
            refreshKey={kanbanRefreshKey}
            onOpenLead={(leadId) => {
              const lead = leads.find((l) => l.id === leadId)
              if (lead) openLead(lead)
              else {
                fetch(`/api/leads/list?search=${leadId}`, { headers: authHeader() })
                  .then((r) => r.json())
                  .then((d) => { const l = (d.leads || []).find((x: any) => x.id === leadId); if (l) openLead(l) })
                  .catch(() => {})
              }
            }}
          />
        )}

        {viewMode === "list" && (
        <>
        {/* Filters */}
        <Card className="p-4">
          <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
            <div className="flex flex-1 w-full gap-2 flex-wrap">
              <div className="relative flex-1 min-w-[200px]">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                <input
                  type="text"
                  placeholder="Buscar por nome, email, telefone, empresa..."
                  value={searchInput}
                  onChange={(e) => setSearchInput(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && setSearchTerm(searchInput)}
                  className="w-full pl-10 pr-4 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 text-sm"
                />
              </div>
              <select
                value={selectedCampaign}
                onChange={(e) => setSelectedCampaign(e.target.value)}
                className="px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-purple-500 bg-white min-w-[180px]"
              >
                <option value="all">Todas as Campanhas</option>
                {campaigns.map((c: any) => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
              <Button
                size="sm"
                className="bg-purple-600 hover:bg-purple-700 text-white gap-1.5"
                onClick={() => setSearchTerm(searchInput)}
              >
                <Search className="h-4 w-4" /> Buscar
              </Button>
              {(searchTerm || selectedCampaign !== "all") && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => { setSearchTerm(""); setSearchInput(""); setSelectedCampaign("all") }}
                  className="gap-1.5 text-slate-500"
                >
                  <X className="h-3.5 w-3.5" /> Limpar
                </Button>
              )}
            </div>
            <div className="flex gap-2 shrink-0">
              <Button variant="outline" size="sm" onClick={() => { void fetchLeads() }} disabled={isLoading}>
                <RefreshCw className={`h-4 w-4 ${isLoading ? "animate-spin" : ""}`} />
              </Button>
              <Button variant="outline" size="sm" className="gap-2" onClick={exportLeads}>
                <Download className="h-4 w-4" />
                <span className="hidden sm:inline">Exportar CSV</span>
              </Button>
              <Button
                size="sm"
                className="gap-2 text-white"
                style={{ background: "linear-gradient(to right, #7c3aed, #8b5cf6)" }}
                onClick={() => { setShowCreateModal(true); setCreateForm({ name: "", email: "", phone: "", cpf: "", company: "", message: "", campaign_id: "" }) }}
              >
                <Plus className="h-4 w-4" />
                <span className="hidden sm:inline">Novo Lead</span>
              </Button>
            </div>
          </div>
          {selectedCampaign !== "all" && (
            <div className="mt-2 text-xs text-purple-700 flex items-center gap-1.5">
              <Tag className="h-3 w-3" />
              Filtrando: <strong>{campaigns.find(c => c.id === selectedCampaign)?.name || selectedCampaign}</strong>
              <button onClick={() => setSelectedCampaign("all")} className="ml-1 hover:text-red-500">
                <X className="h-3 w-3" />
              </button>
            </div>
          )}
        </Card>
        </>
        )}

        {/* Create Lead Modal */}
        {showCreateModal && (
          <>
            <div className="fixed inset-0 bg-black/50 z-50 backdrop-blur-sm" onClick={() => setShowCreateModal(false)} />
            <div className="fixed inset-4 sm:inset-auto sm:left-1/2 sm:top-1/2 sm:-translate-x-1/2 sm:-translate-y-1/2 sm:w-full sm:max-w-lg bg-white rounded-2xl shadow-2xl z-50 flex flex-col overflow-hidden max-h-[90vh]">
              <div className="bg-gradient-to-br from-purple-600 to-violet-700 p-5 relative">
                <button
                  onClick={() => setShowCreateModal(false)}
                  className="absolute top-4 right-4 p-1.5 rounded-full bg-white/20 hover:bg-white/30 text-white"
                >
                  <X className="h-4 w-4" />
                </button>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center">
                    <Plus className="h-5 w-5 text-white" />
                  </div>
                  <div>
                    <h3 className="text-white font-bold text-base">Cadastrar Novo Lead</h3>
                    <p className="text-purple-200 text-xs mt-0.5">Preencha as informações do contato</p>
                  </div>
                </div>
              </div>

              <div className="overflow-y-auto flex-1 p-5 space-y-4">
                <p className="text-xs text-amber-700 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2">
                  Informe pelo menos <strong>nome</strong>, <strong>email</strong> ou <strong>telefone</strong>.
                </p>

                <div className="grid grid-cols-1 gap-3">
                  <div className="space-y-1">
                    <Label className="text-xs text-slate-600">Nome completo</Label>
                    <div className="relative">
                      <User className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
                      <Input name="name" value={createForm.name} onChange={handleCreateChange} placeholder="Nome do lead" className="pl-9 h-9 text-sm" />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <Label className="text-xs text-slate-600">E-mail</Label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
                      <Input name="email" type="email" value={createForm.email} onChange={handleCreateChange} placeholder="email@exemplo.com" className="pl-9 h-9 text-sm" />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <Label className="text-xs text-slate-600">Telefone / WhatsApp</Label>
                      <div className="relative">
                        <Phone className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
                        <Input name="phone" value={createForm.phone} onChange={handleCreateChange} placeholder="(11) 99999-9999" className="pl-9 h-9 text-sm" inputMode="numeric" />
                      </div>
                    </div>
                    <div className="space-y-1">
                      <Label className="text-xs text-slate-600">CPF</Label>
                      <div className="relative">
                        <CreditCard className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
                        <Input name="cpf" value={createForm.cpf} onChange={handleCreateChange} placeholder="000.000.000-00" className="pl-9 h-9 text-sm" inputMode="numeric" />
                      </div>
                    </div>
                  </div>

                  <div className="space-y-1">
                    <Label className="text-xs text-slate-600">Empresa</Label>
                    <div className="relative">
                      <Building2 className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
                      <Input name="company" value={createForm.company} onChange={handleCreateChange} placeholder="Nome da empresa" className="pl-9 h-9 text-sm" />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <Label className="text-xs text-slate-600">Campanha</Label>
                    <div className="relative">
                      <Tag className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
                      <select
                        name="campaign_id"
                        value={createForm.campaign_id}
                        onChange={handleCreateChange}
                        className="w-full pl-9 pr-3 py-2 border border-slate-200 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-purple-400 bg-white h-9"
                      >
                        <option value="">Sem campanha</option>
                        {campaigns.map((c: any) => (
                          <option key={c.id} value={c.id}>{c.name}</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="space-y-1">
                    <Label className="text-xs text-slate-600">Observação / Mensagem</Label>
                    <textarea
                      name="message"
                      value={createForm.message}
                      onChange={handleCreateChange}
                      placeholder="Anotações sobre o lead..."
                      rows={3}
                      className="w-full px-3 py-2 border border-slate-200 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-purple-400 resize-none"
                    />
                  </div>
                </div>
              </div>

              <div className="p-4 border-t border-slate-100 flex gap-2 justify-end bg-slate-50/50">
                <Button variant="outline" size="sm" onClick={() => setShowCreateModal(false)} disabled={creating}>
                  Cancelar
                </Button>
                <Button
                  size="sm"
                  onClick={handleCreate}
                  disabled={creating}
                  className="text-white gap-2"
                  style={{ background: "linear-gradient(to right, #7c3aed, #8b5cf6)" }}
                >
                  {creating ? (
                    <><div className="h-3.5 w-3.5 border-2 border-white rounded-full animate-spin" style={{ borderTopColor: "transparent" }} /> Salvando...</>
                  ) : (
                    <><Save className="h-3.5 w-3.5" /> Cadastrar Lead</>
                  )}
                </Button>
              </div>
            </div>
          </>
        )}

        {/* Lead detail/edit modal */}
        {selectedLead && (
          <>
            <div className="fixed inset-0 bg-black/50 z-50 backdrop-blur-sm" onClick={() => setSelectedLead(null)} />
            <div className="fixed inset-4 sm:inset-auto sm:left-1/2 sm:top-1/2 sm:-translate-x-1/2 sm:-translate-y-1/2 sm:w-full sm:max-w-lg bg-white rounded-2xl shadow-2xl z-50 flex flex-col overflow-hidden max-h-[90vh]">

              {/* Header */}
              <div className="bg-gradient-to-br from-purple-600 to-violet-700 p-5 relative">
                <button
                  onClick={() => setSelectedLead(null)}
                  className="absolute top-4 right-4 p-1.5 rounded-full bg-white/20 hover:bg-white/30 text-white"
                >
                  <X className="h-4 w-4" />
                </button>
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-2xl bg-white/20 flex items-center justify-center text-white font-bold text-lg shrink-0">
                    {selectedLead.name
                      ? selectedLead.name.split(" ").map((n: string) => n[0]).slice(0, 2).join("").toUpperCase()
                      : <User className="h-6 w-6" />}
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="text-white font-bold text-base leading-tight truncate">
                      {selectedLead.name || selectedLead.email || selectedLead.phone || "Lead sem identificação"}
                    </h3>
                    {campaignName(selectedLead) && (
                      <p className="text-purple-200 text-xs mt-0.5 truncate flex items-center gap-1">
                        <Tag className="h-3 w-3" /> {campaignName(selectedLead)}
                      </p>
                    )}
                  </div>
                  <button
                    onClick={() => setEditMode(!editMode)}
                    className={`p-2 rounded-lg transition-colors ${editMode ? "bg-white text-purple-700" : "bg-white/20 hover:bg-white/30 text-white"}`}
                    title={editMode ? "Cancelar edição" : "Editar lead"}
                  >
                    <Pencil className="h-4 w-4" />
                  </button>
                </div>
              </div>

              {/* Body */}
              <div className="overflow-y-auto flex-1 p-5 space-y-4">

                {editMode ? (
                  <div className="space-y-4">
                    <p className="text-xs text-purple-700 bg-purple-50 border border-purple-200 rounded-lg px-3 py-2">
                      ✏️ Edite as informações do lead abaixo e clique em <strong>Salvar</strong>.
                    </p>

                    <div className="grid grid-cols-1 gap-3">
                      <div className="space-y-1">
                        <Label className="text-xs text-slate-600">Nome completo</Label>
                        <div className="relative">
                          <User className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
                          <Input
                            value={editForm.name}
                            onChange={(e) => setEditForm(p => ({ ...p, name: e.target.value }))}
                            placeholder="Nome do lead"
                            className="pl-9 h-9 text-sm"
                          />
                        </div>
                      </div>
                      <div className="space-y-1">
                        <Label className="text-xs text-slate-600">E-mail</Label>
                        <div className="relative">
                          <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
                          <Input
                            value={editForm.email}
                            onChange={(e) => setEditForm(p => ({ ...p, email: e.target.value }))}
                            placeholder="email@exemplo.com"
                            type="email"
                            className="pl-9 h-9 text-sm"
                          />
                        </div>
                      </div>
                      <div className="space-y-1">
                        <Label className="text-xs text-slate-600">Telefone / WhatsApp</Label>
                        <div className="relative">
                          <Phone className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
                          <Input
                            value={editForm.phone}
                            onChange={(e) => setEditForm(p => ({ ...p, phone: e.target.value }))}
                            placeholder="(11) 99999-9999"
                            className="pl-9 h-9 text-sm"
                          />
                        </div>
                      </div>
                      <div className="space-y-1">
                        <Label className="text-xs text-slate-600">CPF</Label>
                        <div className="relative">
                          <CreditCard className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
                          <Input
                            value={editForm.cpf}
                            onChange={(e) => setEditForm(p => ({ ...p, cpf: e.target.value }))}
                            placeholder="000.000.000-00"
                            className="pl-9 h-9 text-sm"
                          />
                        </div>
                      </div>
                      <div className="space-y-1">
                        <Label className="text-xs text-slate-600">Empresa</Label>
                        <div className="relative">
                          <Building2 className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
                          <Input
                            value={editForm.company}
                            onChange={(e) => setEditForm(p => ({ ...p, company: e.target.value }))}
                            placeholder="Nome da empresa"
                            className="pl-9 h-9 text-sm"
                          />
                        </div>
                      </div>
                      <div className="space-y-1">
                        <Label className="text-xs text-slate-600">Campanha</Label>
                        <div className="relative">
                          <Tag className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
                          <select
                            value={editForm.campaign_id}
                            onChange={(e) => setEditForm(p => ({ ...p, campaign_id: e.target.value }))}
                            className="w-full pl-9 pr-3 py-2 border border-slate-200 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-purple-400 bg-white h-9"
                          >
                            <option value="">Sem campanha</option>
                            {campaigns.map((c: any) => (
                              <option key={c.id} value={c.id}>{c.name}</option>
                            ))}
                          </select>
                        </div>
                        <p className="text-[11px] text-slate-400">Selecione a campanha que este lead pertence</p>
                      </div>
                    </div>
                  </div>
                ) : (
                  <>
                    {/* Informações de contato */}
                    <div>
                      <h4 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Informações de Contato</h4>
                      <div className="space-y-2">
                        {selectedLead.email && (
                          <div className="flex items-center gap-3 p-3 rounded-xl bg-slate-50 group">
                            <div className="w-8 h-8 rounded-lg bg-blue-100 flex items-center justify-center shrink-0">
                              <Mail className="h-4 w-4 text-blue-600" />
                            </div>
                            <div className="flex-1 min-w-0">
                              <p className="text-xs text-slate-500">E-mail</p>
                              <p className="text-sm font-medium text-slate-900 truncate">{selectedLead.email}</p>
                            </div>
                            <button onClick={() => copyToClipboard(selectedLead.email, "email")} className="opacity-0 group-hover:opacity-100 p-1.5 rounded-lg hover:bg-slate-200">
                              {copiedField === "email" ? <CheckCircle className="h-4 w-4 text-green-600" /> : <Copy className="h-4 w-4 text-slate-400" />}
                            </button>
                          </div>
                        )}
                        {selectedLead.phone && (
                          <div className="flex items-center gap-3 p-3 rounded-xl bg-slate-50 group">
                            <div className="w-8 h-8 rounded-lg bg-green-100 flex items-center justify-center shrink-0">
                              <Phone className="h-4 w-4 text-green-600" />
                            </div>
                            <div className="flex-1 min-w-0">
                              <p className="text-xs text-slate-500">Telefone / WhatsApp</p>
                              <p className="text-sm font-medium text-slate-900">{selectedLead.phone}</p>
                            </div>
                            <div className="flex gap-1 opacity-0 group-hover:opacity-100">
                              <a href={`https://wa.me/${selectedLead.phone.replace(/\D/g, "")}`} target="_blank" rel="noopener noreferrer" className="p-1.5 rounded-lg hover:bg-green-100 text-green-600">
                                <ExternalLink className="h-4 w-4" />
                              </a>
                              <button onClick={() => copyToClipboard(selectedLead.phone, "phone")} className="p-1.5 rounded-lg hover:bg-slate-200">
                                {copiedField === "phone" ? <CheckCircle className="h-4 w-4 text-green-600" /> : <Copy className="h-4 w-4 text-slate-400" />}
                              </button>
                            </div>
                          </div>
                        )}
                        {selectedLead.cpf && (
                          <div className="flex items-center gap-3 p-3 rounded-xl bg-slate-50 group">
                            <div className="w-8 h-8 rounded-lg bg-purple-100 flex items-center justify-center shrink-0">
                              <CreditCard className="h-4 w-4 text-purple-600" />
                            </div>
                            <div className="flex-1 min-w-0">
                              <p className="text-xs text-slate-500">CPF</p>
                              <p className="text-sm font-medium text-slate-900">{selectedLead.cpf}</p>
                            </div>
                            <button onClick={() => copyToClipboard(selectedLead.cpf, "cpf")} className="opacity-0 group-hover:opacity-100 p-1.5 rounded-lg hover:bg-slate-200">
                              {copiedField === "cpf" ? <CheckCircle className="h-4 w-4 text-green-600" /> : <Copy className="h-4 w-4 text-slate-400" />}
                            </button>
                          </div>
                        )}
                        {!selectedLead.email && !selectedLead.phone && !selectedLead.cpf && (
                          <p className="text-sm text-slate-400 italic px-1">Nenhuma informação de contato</p>
                        )}
                      </div>
                    </div>

                    {/* Empresa / Campanha */}
                    {(selectedLead.company || campaignName(selectedLead)) && (
                      <div>
                        <h4 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Dados Comerciais</h4>
                        <div className="space-y-2">
                          {selectedLead.company && (
                            <div className="flex items-center gap-3 p-3 rounded-xl bg-slate-50">
                              <div className="w-8 h-8 rounded-lg bg-orange-100 flex items-center justify-center shrink-0">
                                <Building2 className="h-4 w-4 text-orange-600" />
                              </div>
                              <div>
                                <p className="text-xs text-slate-500">Empresa</p>
                                <p className="text-sm font-medium text-slate-900">{selectedLead.company}</p>
                              </div>
                            </div>
                          )}
                          {campaignName(selectedLead) && (
                            <div className="flex items-center gap-3 p-3 rounded-xl bg-slate-50">
                              <div className="w-8 h-8 rounded-lg bg-purple-100 flex items-center justify-center shrink-0">
                                <Tag className="h-4 w-4 text-purple-600" />
                              </div>
                              <div className="flex-1 min-w-0">
                                <p className="text-xs text-slate-500">Campanha</p>
                                <p className="text-sm font-medium text-slate-900 truncate">{campaignName(selectedLead)}</p>
                              </div>
                              <button
                                onClick={() => { setSelectedCampaign(selectedLead.campaign_id); setSelectedLead(null) }}
                                className="text-xs text-purple-600 hover:underline shrink-0"
                              >
                                Filtrar
                              </button>
                            </div>
                          )}
                        </div>
                      </div>
                    )}

                    {/* Mensagem */}
                    {selectedLead.message && (
                      <div>
                        <h4 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Mensagem</h4>
                        <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
                          <p className="text-sm text-slate-700 leading-relaxed">{selectedLead.message}</p>
                        </div>
                      </div>
                    )}

                    {/* Custom fields */}
                    {selectedLead.custom_fields && Object.keys(selectedLead.custom_fields).length > 0 && (
                      <div>
                        <h4 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Campos Adicionais</h4>
                        <div className="space-y-2">
                          {Object.entries(selectedLead.custom_fields).map(([key, val]) => (
                            <div key={key} className="flex items-start gap-3 p-3 rounded-xl bg-slate-50">
                              <div className="w-8 h-8 rounded-lg bg-violet-100 flex items-center justify-center shrink-0">
                                <Zap className="h-4 w-4 text-violet-600" />
                              </div>
                              <div>
                                <p className="text-xs text-slate-500 capitalize">{key.replace(/_/g, " ")}</p>
                                <p className="text-sm font-medium text-slate-900">{String(val)}</p>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    <div className="flex items-center gap-2 pt-1 border-t border-slate-100">
                      <Clock className="h-3.5 w-3.5 text-slate-400" />
                      <p className="text-xs text-slate-400">
                        Capturado em{" "}
                        {new Date(selectedLead.created_at).toLocaleDateString("pt-BR", {
                          day: "2-digit", month: "long", year: "numeric", hour: "2-digit", minute: "2-digit",
                        })}
                      </p>
                    </div>
                  </>
                )}
              </div>

              {/* Footer */}
              <div className="p-4 border-t border-slate-100 flex gap-2">
                {editMode ? (
                  <>
                    <Button variant="outline" size="sm" onClick={() => setEditMode(false)} className="gap-1.5">
                      <X className="h-4 w-4" /> Cancelar
                    </Button>
                    <Button
                      size="sm"
                      className="flex-1 bg-purple-600 hover:bg-purple-700 text-white gap-1.5"
                      onClick={handleSave}
                      disabled={saving}
                    >
                      {saving ? <RefreshCw className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                      {saving ? "Salvando..." : "Salvar Alterações"}
                    </Button>
                  </>
                ) : (
                  <>
                    {selectedLead.phone && (
                      <a
                        href={`https://wa.me/${selectedLead.phone.replace(/\D/g, "")}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 bg-green-500 hover:bg-green-600 text-white rounded-xl text-sm font-medium transition-colors"
                      >
                        <MessageSquare className="h-4 w-4" /> WhatsApp
                      </a>
                    )}
                    {selectedLead.email && (
                      <a
                        href={`mailto:${selectedLead.email}`}
                        className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 bg-blue-500 hover:bg-blue-600 text-white rounded-xl text-sm font-medium transition-colors"
                      >
                        <Mail className="h-4 w-4" /> E-mail
                      </a>
                    )}
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setEditMode(true)}
                      className="gap-1.5 text-purple-600 border-purple-200 hover:bg-purple-50"
                    >
                      <Pencil className="h-4 w-4" /> Editar
                    </Button>
                    <button
                      onClick={() => { handleDelete(selectedLead.id); setSelectedLead(null) }}
                      className="p-2.5 rounded-xl border border-red-200 text-red-500 hover:bg-red-50 transition-colors"
                      title="Excluir lead"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </>
                )}
              </div>
            </div>
          </>
        )}

        {viewMode === "list" && (
        <>
        {/* Table */}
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
                      <th className="text-right p-4 text-sm font-semibold text-slate-700">Ações</th>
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
                            <span className="truncate max-w-[160px]">{lead.email || "-"}</span>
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
                          <div className="text-sm text-slate-900">
                            {campaignName(lead) ? (
                              <button
                                onClick={() => setSelectedCampaign(lead.campaign_id)}
                                className="text-purple-600 hover:underline text-left"
                              >
                                {campaignName(lead)}
                              </button>
                            ) : "-"}
                          </div>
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
                              onClick={() => openLead(lead)}
                              className="text-slate-600 hover:text-purple-600"
                              title="Ver detalhes"
                            >
                              <Eye className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => { openLead(lead); setEditMode(true) }}
                              className="text-slate-600 hover:text-blue-600"
                              title="Editar lead"
                            >
                              <Pencil className="h-4 w-4" />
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
                  Página {pagination.page} de {pagination.totalPages} ({stats.total} leads)
                </p>
                <div className="flex gap-2">
                  <Button variant="outline" size="sm" disabled={pagination.page <= 1} onClick={() => fetchLeads(pagination.page - 1)}>
                    <ChevronLeft className="h-4 w-4" /> Anterior
                  </Button>
                  <Button variant="outline" size="sm" disabled={pagination.page >= pagination.totalPages} onClick={() => fetchLeads(pagination.page + 1)}>
                    Próxima <ChevronRight className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            )}
          </>
        ) : !isLoading ? (
          <Card className="p-12 text-center">
            <div className="w-16 h-16 bg-purple-50 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <Users className="h-8 w-8 text-purple-400" />
            </div>
            <h3 className="text-slate-700 font-semibold mb-1">
              {searchTerm || selectedCampaign !== "all" ? "Nenhum lead encontrado" : "Nenhum lead ainda"}
            </h3>
            <p className="text-slate-500 text-sm">
              {searchTerm || selectedCampaign !== "all"
                ? "Tente ajustar os filtros de busca."
                : "Os leads capturados pelos seus formulários e QR Codes aparecerão aqui."}
            </p>
            {(searchTerm || selectedCampaign !== "all") && (
              <Button variant="outline" size="sm" className="mt-4" onClick={() => { setSearchTerm(""); setSearchInput(""); setSelectedCampaign("all") }}>
                Limpar filtros
              </Button>
            )}
          </Card>
        ) : null}
        </>
        )}
      </div>
    </div>
  )
}
