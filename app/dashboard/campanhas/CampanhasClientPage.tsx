"use client"

import { useState, useEffect } from "react"
import { swalConfirm, swalSuccess, swalError, Swal } from "@/lib/swal"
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
  Trash2,
  QrCode,
  Link2,
  Calendar,
  HelpCircle,
  ExternalLink,
  Copy,
  Check,
} from "lucide-react"
import LoadingScreen from "@/components/LoadingScreen"
import CampaignDetailModal from "@/components/CampaignDetailModal"
import Link from "next/link"
import { useAuth } from "@/contexts/AuthContext"

export default function CampanhasClientPage() {
  const [isLoading, setIsLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState("")
  const [filterStatus, setFilterStatus] = useState<"all" | "active" | "inactive">("all")
  const [campaigns, setCampaigns] = useState<any[]>([])
  const [copiedId, setCopiedId] = useState<string | null>(null)
  const [selectedCampaign, setSelectedCampaign] = useState<{ id: string; name: string } | null>(null)
  const { user, accessToken } = useAuth()

  useEffect(() => {
    const loadCampaigns = async () => {
      const token = accessToken

      if (!token) {
        setIsLoading(false)
        return
      }

      try {
        const response = await fetch("/api/campaigns/list", {
          headers: { "Authorization": `Bearer ${token}` },
        })

        if (response.ok) {
          const data = await response.json()
          setCampaigns(data.campaigns || [])
        } else {
          console.error("Error loading campaigns:", await response.text())
        }
      } catch (error) {
        console.error("Error loading campaigns:", error)
      }

      setIsLoading(false)
    }

    loadCampaigns()
  }, [accessToken])
  const authHeader = (): Record<string, string> => (accessToken ? { Authorization: `Bearer ${accessToken}` } : {})

  const handleDelete = async (campaignId: string) => {
    const confirmResult = await swalConfirm("Excluir campanha?", "Esta ação não pode ser desfeita. Todos os QR Codes e dados serão perdidos.")
    if (!confirmResult.isConfirmed) return

    const token = accessToken
    if (!token) return

    try {
      const response = await fetch("/api/campaigns/delete", {
        method: "POST",
        headers: { "Authorization": `Bearer ${token}`, "Content-Type": "application/json" },
        body: JSON.stringify({ campaignId }),
      })
      if (response.ok) {
        setCampaigns(campaigns.filter((c) => c.id !== campaignId))
      }
    } catch (error) {
      console.error("Error deleting campaign:", error)
    }
  }

  const toggleStatus = async (campaignId: string, currentStatus: string) => {
    const newStatus = currentStatus === "active" ? "paused" : "active"
    const token = accessToken
    if (!token) return

    try {
      const response = await fetch("/api/campaigns/toggle", {
        method: "POST",
        headers: { "Authorization": `Bearer ${token}`, "Content-Type": "application/json" },
        body: JSON.stringify({ campaignId, newStatus }),
      })
      if (response.ok) {
        setCampaigns(campaigns.map((c) => (c.id === campaignId ? { ...c, status: newStatus } : c)))
      }
    } catch (error) {
      console.error("Error toggling campaign:", error)
    }
  }

  const copyToClipboard = (text: string, id: string) => {
    navigator.clipboard.writeText(text)
    setCopiedId(id)
    setTimeout(() => setCopiedId(null), 2000)
  }

  const getAppUrl = () => {
    return process.env.NEXT_PUBLIC_APP_URL || "https://qrflow.com.br"
  }

  const handleCreateBlankCampaign = async () => {
    const { value: formValues } = await Swal.fire({
      title: "Nova campanha em branco",
      html:
        `<input id="swal-name" class="swal2-input" placeholder="Nome da campanha *" maxlength="80">` +
        `<textarea id="swal-desc" class="swal2-textarea" placeholder="Descrição (opcional)" maxlength="300"></textarea>`,
      focusConfirm: false,
      showCancelButton: true,
      confirmButtonText: "Criar",
      cancelButtonText: "Cancelar",
      confirmButtonColor: "#7c3aed",
      preConfirm: () => {
        const name = (document.getElementById("swal-name") as HTMLInputElement)?.value?.trim()
        const desc = (document.getElementById("swal-desc") as HTMLTextAreaElement)?.value?.trim()
        if (!name) {
          Swal.showValidationMessage("Informe um nome para a campanha")
          return false
        }
        return { name, desc }
      },
    })
    if (!formValues) return
    try {
      const res = await fetch("/api/campaigns/create", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
        },
        body: JSON.stringify({ campaignName: formValues.name, description: formValues.desc }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || "Erro ao criar campanha")
      setCampaigns((prev) => [
        {
          ...data.campaign,
          scans: 0,
          leads: 0,
          qrcodeCount: 0,
          qrcodes: [],
          totalClicks: 0,
          conversion: "0",
        },
        ...prev,
      ])
      await swalSuccess("Campanha criada!", "Você pode adicionar QR Codes a ela quando quiser.")
    } catch (err: any) {
      swalError("Erro", err.message)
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
        <div className="flex flex-col sm:flex-row gap-2 w-full sm:w-auto">
          <Button
            variant="outline"
            className="w-full sm:w-auto"
            onClick={handleCreateBlankCampaign}
          >
            <FolderKanban className="h-4 w-4 mr-2" />
            Campanha em branco
          </Button>
          <Link href="/dashboard/criar" className="w-full sm:w-auto">
            <Button className="bg-purple-600 hover:bg-purple-700 w-full sm:w-auto">
              <Plus className="h-4 w-4 mr-2" />
              Nova Campanha com QR Code
            </Button>
          </Link>
        </div>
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

      <Card className="p-5 bg-gradient-to-r from-purple-50 to-violet-50 border-purple-200">
        <div className="flex items-start gap-3">
          <div className="w-8 h-8 rounded-lg bg-purple-100 flex items-center justify-center flex-shrink-0 mt-0.5">
            <HelpCircle className="h-4 w-4 text-purple-600" />
          </div>
          <div className="space-y-2">
            <h3 className="font-semibold text-purple-900 text-sm">O que são Campanhas?</h3>
            <p className="text-xs text-purple-800 leading-relaxed">
              Campanhas organizam seus QR Codes por objetivo — como &apos;Promoção de Verão&apos;, &apos;Evento de Lançamento&apos; ou &apos;Cardápio Digital&apos;. Cada campanha agrupa QR Codes relacionados para você acompanhar os resultados separadamente.
            </p>
            <div className="flex flex-wrap gap-3 pt-1 text-[11px] text-purple-700">
              <span className="flex items-center gap-1"><Eye className="h-3 w-3" /> <strong>Scans:</strong> Total de escaneamentos da campanha</span>
              <span className="flex items-center gap-1"><Users className="h-3 w-3" /> <strong>Leads:</strong> Contatos capturados via formulários</span>
              <span className="flex items-center gap-1"><TrendingUp className="h-3 w-3" /> <strong>Conversão:</strong> % de scans que viraram leads</span>
            </div>
            <p className="text-[11px] text-purple-700 pt-0.5">
              <strong>Dica:</strong> Clique no nome de uma campanha para ver detalhes completos, incluindo gráficos de desempenho, lista de QR Codes e leads capturados.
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
            <div className="flex flex-col gap-4">
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center space-x-3 mb-2">
                    <h3 className="text-lg font-semibold text-purple-700 hover:text-purple-900 truncate cursor-pointer hover:underline" onClick={() => setSelectedCampaign({ id: campaign.id, name: campaign.name })}>{campaign.name}</h3>
                    {campaign.status === "active" ? (
                      <Badge className="bg-green-100 text-green-700 border-green-200">Ativa</Badge>
                    ) : (
                      <Badge variant="outline" className="text-slate-600">
                        {campaign.status === "paused" ? "Pausada" : campaign.status}
                      </Badge>
                    )}
                  </div>
                  <div className="flex flex-wrap gap-3 text-sm text-slate-600">
                    <div className="flex items-center space-x-1">
                      <Calendar className="h-4 w-4" />
                      <span>{new Date(campaign.created_at).toLocaleDateString("pt-BR")}</span>
                    </div>
                    <div className="flex items-center space-x-1">
                      <QrCode className="h-4 w-4" />
                      <span>{campaign.qrcodeCount || 0} QR Code{(campaign.qrcodeCount || 0) !== 1 ? "s" : ""}</span>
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

              {campaign.qrcodes && campaign.qrcodes.length > 0 && (
                <div className="border-t pt-4">
                  <h4 className="text-sm font-medium text-slate-700 mb-3 flex items-center gap-2">
                    <Link2 className="h-4 w-4" />
                    Links e QR Codes desta campanha
                  </h4>
                  <div className="space-y-2">
                    {campaign.qrcodes.map((qr: any) => (
                      <div key={qr.id} className="flex items-center justify-between bg-slate-50 rounded-lg p-3">
                        <div className="flex items-center gap-3 min-w-0 flex-1">
                          <QrCode className="h-5 w-5 text-purple-600 flex-shrink-0" />
                          <div className="min-w-0">
                            <p className="text-sm font-medium text-slate-900 truncate">
                              {getAppUrl()}/r/{qr.short_code}
                            </p>
                            <p className="text-xs text-slate-500 truncate">
                              Destino: {qr.destination_url}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-3 flex-shrink-0">
                          <div className="text-center px-3">
                            <p className="text-sm font-bold text-slate-900">{qr.scan_count || 0}</p>
                            <p className="text-xs text-slate-500">scans</p>
                          </div>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => copyToClipboard(`${getAppUrl()}/r/${qr.short_code}`, qr.id)}
                            className="text-slate-600"
                          >
                            {copiedId === qr.id ? <Check className="h-4 w-4 text-green-600" /> : <Copy className="h-4 w-4" />}
                          </Button>
                          <a
                            href={qr.destination_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-slate-600 hover:text-purple-600"
                          >
                            <ExternalLink className="h-4 w-4" />
                          </a>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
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

      {selectedCampaign && (
        <CampaignDetailModal
          campaignId={selectedCampaign.id}
          campaignName={selectedCampaign.name}
          accessToken={accessToken}
          onClose={() => setSelectedCampaign(null)}
          onUrlUpdated={() => {
            const loadCampaigns = async () => {
              const token = accessToken
              if (!token) return
              try {
                const response = await fetch("/api/campaigns/list", {
                  headers: { "Authorization": `Bearer ${token}` },
                })
                if (response.ok) {
                  const data = await response.json()
                  setCampaigns(data.campaigns || [])
                }
              } catch (error) {
                console.error("Error reloading campaigns:", error)
              }
            }
            loadCampaigns()
          }}
        />
      )}
    </div>
  )
}
