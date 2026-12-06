"use client"

import { useState, useEffect } from "react"
import { swalConfirm, swalSuccess, swalError } from "@/lib/swal"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { LinkIcon, Plus, Search, Copy, Edit, Trash2, Eye, BarChart3, ExternalLink, Power, Calendar, HelpCircle } from "lucide-react"
import LoadingScreen from "@/components/LoadingScreen"
import DashboardHeader from "@/components/dashboard/DashboardHeader"
import { useAuth } from "@/contexts/AuthContext"
import Link from "next/link"
import { classifyDestination, summarizeDestinations } from "@/lib/qr-link-status"

export default function LinksClientPage() {
  const [isLoading, setIsLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState("")
  const [statusFilter, setStatusFilter] = useState("all")
  const [links, setLinks] = useState<any[]>([])
  const [monitorSummary, setMonitorSummary] = useState<{ configured: number; invalid: number; missing: number } | null>(null)
  const [monitorError, setMonitorError] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editUrl, setEditUrl] = useState("")
  const [saving, setSaving] = useState(false)
  const { accessToken, isLoading: authLoading } = useAuth()

  useEffect(() => {
    if (authLoading) return

    const loadLinks = async () => {
      const token = accessToken

      if (!token) {
        setIsLoading(false)
        return
      }

      try {
        const response = await fetch("/api/links/list", {
          headers: { Authorization: `Bearer ${token}` },
        })
        const data = await response.json()
        if (response.ok && data.links) {
          setLinks(data.links)
          const monitorResponse = await fetch("/api/qrcodes/monitor-summary", {
            headers: { Authorization: `Bearer ${token}` },
            cache: "no-store",
          })
          if (monitorResponse.ok) {
            const monitorData = await monitorResponse.json()
            setMonitorSummary(monitorData.summary)
            setMonitorError(false)
          } else {
            setMonitorError(true)
          }
        } else {
          console.error("Error loading links:", data.error)
        }
      } catch (error) {
        console.error("Error loading links:", error)
      }

      setIsLoading(false)
    }

    loadLinks()
  }, [authLoading, accessToken])

  const handleDelete = async (linkId: string) => {
    const result = await swalConfirm("Excluir link?", "O QR Code e seus dados de scan também serão removidos.")
    if (!result.isConfirmed) return
    if (!accessToken) return

    try {
      const response = await fetch("/api/links/delete", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${accessToken}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ qrcodeId: linkId }),
      })
      if (response.ok) {
        setLinks(links.filter((l) => l.id !== linkId))
        swalSuccess("Link excluído!")
      }
    } catch (error) {
      console.error("Error deleting link:", error)
    }
  }

  const handleUpdateUrl = async (qrcodeId: string) => {
    if (!editUrl.trim()) return
    setSaving(true)

    const token = accessToken

    if (!token) {
      setSaving(false)
      return
    }

    try {
      const response = await fetch("/api/campaigns/update-url", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ qrcodeId, newUrl: editUrl }),
      })

      const data = await response.json()
      if (response.ok && data.success) {
        const confirmedUrl = data.verified_url || editUrl
        setLinks(links.map((l) => l.id === qrcodeId ? { ...l, destination_url: confirmedUrl } : l))
        swalSuccess("URL atualizada!", "O QR Code agora redireciona para a nova URL.")
        setEditingId(null)
        setEditUrl("")
      } else {
        console.error("Update failed:", data)
        swalError("Erro ao atualizar", data.error || "Tente novamente.")
      }
    } catch (error) {
      console.error("Error updating URL:", error)
      swalError("Erro ao atualizar", "Não foi possível atualizar a URL.")
    } finally {
      setSaving(false)
    }
  }

  if (isLoading) {
    return <LoadingScreen text="Carregando Links..." variant="purple" />
  }

  const filteredLinks = links.filter((link) => {
    const matchesSearch =
      (link.name || "").toLowerCase().includes(searchTerm.toLowerCase()) ||
      (link.short_code || "").toLowerCase().includes(searchTerm.toLowerCase()) ||
      (link.destination_url || "").toLowerCase().includes(searchTerm.toLowerCase())
    const destinationStatus = classifyDestination(link.destination_url)
    const matchesStatus = statusFilter === "all" || destinationStatus === statusFilter
    return matchesSearch && matchesStatus
  })

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text)
  }

  const totalClicks = links.reduce((sum, l) => sum + (l.scan_count || 0), 0)
  const destinationStats = summarizeDestinations(links)

  return (
    <div>
      <DashboardHeader />

      <div className="p-4 sm:p-6 lg:p-8 space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <Card className="p-4 sm:p-6">
            <div className="flex items-center justify-between mb-2">
              <div className="w-10 h-10 rounded-lg bg-purple-100 flex items-center justify-center">
                <LinkIcon className="h-5 w-5 text-purple-600" />
              </div>
            </div>
            <p className="text-2xl font-bold text-slate-900">{links.length}</p>
            <p className="text-sm text-slate-600 mt-1">Total de Links</p>
          </Card>
          <Card className="p-4 sm:p-6">
            <div className="flex items-center justify-between mb-2">
              <div className="w-10 h-10 rounded-lg bg-blue-100 flex items-center justify-center">
                <BarChart3 className="h-5 w-5 text-blue-600" />
              </div>
            </div>
            <p className="text-2xl font-bold text-slate-900">{totalClicks.toLocaleString()}</p>
            <p className="text-sm text-slate-600 mt-1">Scans Totais</p>
          </Card>
          <Card className="p-4 sm:p-6">
            <div className="flex items-center justify-between mb-2">
              <div className="w-10 h-10 rounded-lg bg-green-100 flex items-center justify-center">
                <Eye className="h-5 w-5 text-green-600" />
              </div>
            </div>
            <p className="text-2xl font-bold text-slate-900">
              {links.length > 0 ? Math.round((totalClicks / links.length)) : 0}
            </p>
            <p className="text-sm text-slate-600 mt-1">Média por Link</p>
          </Card>
        </div>

        <Card className="p-4 sm:p-6">
          <h2 className="font-semibold text-slate-900">Central de diagnóstico</h2>
          <p className="text-xs text-slate-600 mt-1">
            Estado atual das configurações. Histórico e verificações externas ainda não estão disponíveis.
          </p>
          {monitorSummary ? (
            <div className="flex flex-wrap gap-3 mt-3 text-sm" role="status">
              <span>Formatos válidos: {monitorSummary.configured}</span>
              <span>URLs inválidas: {monitorSummary.invalid}</span>
              <span>Sem destino: {monitorSummary.missing}</span>
            </div>
          ) : (
            <p className="text-sm text-slate-500 mt-3" role="status">
              {monitorError ? "Não foi possível carregar o diagnóstico." : "Sem diagnóstico disponível."}
            </p>
          )}
          <p className="text-xs text-slate-500 mt-2">Resultados limitados aos 500 QR Codes mais recentes da conta.</p>
        </Card>

        <Card className="p-4 sm:p-6 border-amber-200">
          <h2 className="font-semibold text-slate-900">Monitoramento dos destinos</h2>
          <p className="text-xs text-slate-600 mt-1">Verificação local de formato. Não verifica se o site está online.</p>
          <div className="flex flex-wrap gap-3 mt-3 text-sm" aria-live="polite">
            <span className="rounded bg-green-50 text-green-800 px-3 py-2">Configurados: {destinationStats.configured}</span>
            <span className="rounded bg-amber-50 text-amber-800 px-3 py-2">URLs inválidas: {destinationStats.invalid}</span>
            <span className="rounded bg-slate-100 text-slate-700 px-3 py-2">Sem destino: {destinationStats.missing}</span>
          </div>
        </Card>

        <Card className="p-5 bg-gradient-to-r from-purple-50 to-violet-50 border-purple-200">
          <div className="flex items-start gap-3">
            <div className="w-8 h-8 rounded-lg bg-purple-100 flex items-center justify-center flex-shrink-0 mt-0.5">
              <HelpCircle className="h-4 w-4 text-purple-600" />
            </div>
            <div className="space-y-2">
              <h3 className="font-semibold text-purple-900 text-sm">O que são Links Dinâmicos?</h3>
              <p className="text-xs text-purple-800 leading-relaxed">
                Cada QR Code criado gera um link dinâmico (ex: /s/abc123). Quando alguém escaneia, é redirecionado para o destino configurado. A grande vantagem? Você pode <strong>alterar o destino a qualquer momento</strong> sem precisar reimprimir o QR Code!
              </p>
              <div className="flex flex-wrap gap-3 pt-1 text-[11px] text-purple-700">
                <span className="flex items-center gap-1"><Eye className="h-3 w-3" /> <strong>Scans:</strong> Quantas vezes o link foi acessado</span>
                <span className="flex items-center gap-1"><BarChart3 className="h-3 w-3" /> <strong>Média:</strong> Média de scans por link</span>
              </div>
              <p className="text-[11px] text-purple-700 pt-0.5">
                <strong>Dica:</strong> Clique no ícone de lápis ao lado da URL para alterar o destino do QR Code sem precisar criar um novo.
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
                  placeholder="Buscar links..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                />
              </div>
            </div>
            <Link href="/dashboard/criar">
              <Button className="bg-purple-600 hover:bg-purple-700">
                <Plus className="h-4 w-4 sm:mr-2" />
                <span className="hidden sm:inline">Criar QR Code + Link</span>
              </Button>
            </Link>
          </div>
        </Card>

        <div className="flex flex-wrap gap-2" role="group" aria-label="Filtrar por situação do destino">
          {([
            ["all", "Todos"],
            ["configured", "Formato válido"],
            ["invalid", "URL inválida"],
            ["missing", "Sem destino"],
          ] as const).map(([value, label]) => (
            <Button
              key={value}
              type="button"
              size="sm"
              variant={statusFilter === value ? "default" : "outline"}
              aria-pressed={statusFilter === value}
              onClick={() => setStatusFilter(value)}
            >
              {label}
            </Button>
          ))}
          <span className="self-center text-sm text-slate-600" role="status">
            {filteredLinks.length} de {links.length} links
          </span>
        </div>

        <div className="space-y-4">
          {filteredLinks.length === 0 && (
            <Card className="p-6 text-center text-sm text-slate-600">
              Nenhum link corresponde aos filtros selecionados.
            </Card>
          )}
          {filteredLinks.map((link) => (
            <Card key={link.id} className="p-4 sm:p-6 hover:shadow-lg transition-shadow">
              <div className="flex flex-col lg:flex-row gap-4">
                <div className="flex-1 min-w-0">
                  <div className="flex items-start gap-3 mb-3">
                    <div className="w-10 h-10 rounded-lg bg-purple-100 flex items-center justify-center flex-shrink-0">
                      <LinkIcon className="h-5 w-5 text-purple-600" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="font-semibold text-slate-900 truncate">{link.name || "Sem título"}</h3>
                      <div className="flex items-center gap-2 text-sm text-purple-600 mb-2">
                        <span className="truncate">/s/{link.short_code}</span>
                        <button
                          onClick={() => copyToClipboard(`${process.env.NEXT_PUBLIC_APP_URL || "https://qrflow.com.br"}/s/${link.short_code}`)}
                          className="hover:bg-purple-50 p-1 rounded"
                        >
                          <Copy className="h-3 w-3" />
                        </button>
                      </div>
                      {editingId === link.id ? (
                        <div className="flex items-center gap-2 mt-1">
                          <input
                            type="url"
                            value={editUrl}
                            onChange={(e) => setEditUrl(e.target.value)}
                            placeholder="Nova URL de destino"
                            className="flex-1 px-3 py-1.5 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                            autoFocus
                          />
                          <Button
                            size="sm"
                            className="bg-purple-600 hover:bg-purple-700 h-8 text-xs"
                            onClick={() => handleUpdateUrl(link.id)}
                            disabled={saving}
                          >
                            {saving ? "..." : "Salvar"}
                          </Button>
                          <Button
                            size="sm"
                            variant="ghost"
                            className="h-8 text-xs"
                            onClick={() => { setEditingId(null); setEditUrl("") }}
                          >
                            Cancelar
                          </Button>
                        </div>
                      ) : (
                        <div className="flex items-center gap-2 text-sm text-slate-600">
                          <ExternalLink className="h-3 w-3 flex-shrink-0" />
                          <span className="truncate">{link.destination_url || "Sem destino definido"}</span>
                          <Badge variant="outline" className="text-[10px]">
                            {classifyDestination(link.destination_url) === "configured" ? "Formato válido" : classifyDestination(link.destination_url) === "missing" ? "Sem destino" : "URL inválida"}
                          </Badge>
                          <button
                            onClick={() => { setEditingId(link.id); setEditUrl(link.destination_url) }}
                            className="text-slate-400 hover:text-purple-600 p-1 rounded hover:bg-purple-50"
                            title="Editar URL de destino"
                          >
                            <Edit className="h-3 w-3" />
                          </button>
                        </div>
                      )}
                      {link.campaigns && (
                        <Badge variant="outline" className="text-xs mt-2">
                          Campanha: {link.campaigns.name}
                        </Badge>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row lg:flex-col gap-4 lg:w-48">
                  <div>
                    <p className="text-xs text-slate-600">Total de Scans</p>
                    <p className="text-lg font-bold text-slate-900">{link.scan_count || 0}</p>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-slate-600">
                    <Calendar className="h-3 w-3" />
                    <span>Criado em {new Date(link.created_at).toLocaleDateString("pt-BR")}</span>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      className="text-red-600 hover:text-red-700 bg-transparent"
                      onClick={() => handleDelete(link.id)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </div>
            </Card>
          ))}
        </div>

        {filteredLinks.length === 0 && (
          <Card className="p-12 text-center">
            <LinkIcon className="h-16 w-16 text-slate-300 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-slate-900 mb-2">Nenhum link encontrado</h3>
            <p className="text-slate-600 mb-4">
              {searchTerm ? "Tente ajustar os filtros de busca" : "Crie seu primeiro QR Code para gerar links dinâmicos"}
            </p>
            <Link href="/dashboard/criar">
              <Button className="bg-purple-600 hover:bg-purple-700">
                <Plus className="h-4 w-4 mr-2" />
                Criar QR Code + Link
              </Button>
            </Link>
          </Card>
        )}
      </div>
    </div>
  )
}
