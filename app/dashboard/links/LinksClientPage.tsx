"use client"

import { useState, useEffect } from "react"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { LinkIcon, Plus, Search, Copy, Edit, Trash2, Eye, BarChart3, ExternalLink, Power, Calendar } from "lucide-react"
import LoadingScreen from "@/components/LoadingScreen"
import DashboardHeader from "@/components/dashboard/DashboardHeader"

export default function LinksClientPage() {
  const [isLoading, setIsLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState("")
  const [statusFilter, setStatusFilter] = useState("all")
  const [showCreateModal, setShowCreateModal] = useState(false)

  useEffect(() => {
    const timer = setTimeout(() => setIsLoading(false), 2000)
    return () => clearTimeout(timer)
  }, [])

  if (isLoading) {
    return <LoadingScreen text="Carregando Links..." variant="purple" />
  }

  const mockLinks = [
    {
      id: 1,
      shortUrl: "qrhub.com/verao2024",
      destinationUrl: "https://minhaempresa.com/promocao-verao",
      title: "Campanha Verão 2024",
      qrCode: "QR-VER2024",
      clicks: 2847,
      uniqueClicks: 1923,
      active: true,
      createdAt: "2024-01-10",
      lastClick: "Há 5 minutos",
    },
    {
      id: 2,
      shortUrl: "qrhub.com/produtox",
      destinationUrl: "https://minhaempresa.com/produto-lancamento",
      title: "Lançamento Produto X",
      qrCode: "QR-PRODX",
      clicks: 1632,
      uniqueClicks: 1121,
      active: true,
      createdAt: "2024-01-08",
      lastClick: "Há 1 hora",
    },
    {
      id: 3,
      shortUrl: "qrhub.com/bf2023",
      destinationUrl: "https://minhaempresa.com/black-friday",
      title: "Black Friday 2023",
      qrCode: "QR-BF2023",
      clicks: 5432,
      uniqueClicks: 3876,
      active: false,
      createdAt: "2023-11-15",
      lastClick: "Há 45 dias",
    },
    {
      id: 4,
      shortUrl: "qrhub.com/contato",
      destinationUrl: "https://minhaempresa.com/fale-conosco",
      title: "Página de Contato",
      qrCode: null,
      clicks: 891,
      uniqueClicks: 654,
      active: true,
      createdAt: "2023-12-01",
      lastClick: "Há 2 horas",
    },
    {
      id: 5,
      shortUrl: "qrhub.com/catalogo",
      destinationUrl: "https://minhaempresa.com/produtos",
      title: "Catálogo de Produtos",
      qrCode: "QR-CAT2024",
      clicks: 412,
      uniqueClicks: 287,
      active: false,
      createdAt: "2023-10-20",
      lastClick: "Há 15 dias",
    },
  ]

  const stats = [
    { label: "Total de Links", value: mockLinks.length.toString(), icon: LinkIcon, color: "purple" },
    { label: "Links Ativos", value: mockLinks.filter((l) => l.active).length.toString(), icon: Power, color: "green" },
    { label: "Clicks Totais", value: "11.214", icon: BarChart3, color: "blue" },
    { label: "Taxa de Cliques Únicos", value: "68%", icon: Eye, color: "amber" },
  ]

  const filteredLinks = mockLinks.filter((link) => {
    const matchesSearch =
      link.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      link.shortUrl.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesStatus =
      statusFilter === "all" ||
      (statusFilter === "active" && link.active) ||
      (statusFilter === "inactive" && !link.active)
    return matchesSearch && matchesStatus
  })

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text)
    // Aqui você pode adicionar um toast de confirmação
  }

  const toggleLinkStatus = (linkId: number) => {
    // Aqui você implementaria a lógica para ativar/desativar o link
    console.log(`Toggle link ${linkId}`)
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
                  placeholder="Buscar links..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                />
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="px-4 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
              >
                <option value="all">Todos os links</option>
                <option value="active">Ativos</option>
                <option value="inactive">Inativos</option>
              </select>
              <Button onClick={() => setShowCreateModal(true)} className="bg-purple-600 hover:bg-purple-700">
                <Plus className="h-4 w-4 sm:mr-2" />
                <span className="hidden sm:inline">Criar Link</span>
              </Button>
            </div>
          </div>
        </Card>

        {/* Links List */}
        <div className="space-y-4">
          {filteredLinks.map((link) => (
            <Card key={link.id} className="p-4 sm:p-6 hover:shadow-lg transition-shadow">
              <div className="flex flex-col lg:flex-row gap-4">
                {/* Left Section - Link Info */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-start gap-3 mb-3">
                    <div
                      className={`w-10 h-10 rounded-lg ${link.active ? "bg-purple-100" : "bg-slate-100"} flex items-center justify-center flex-shrink-0`}
                    >
                      <LinkIcon className={`h-5 w-5 ${link.active ? "text-purple-600" : "text-slate-400"}`} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <h3 className="font-semibold text-slate-900 truncate">{link.title}</h3>
                        {link.active ? (
                          <Badge className="bg-green-100 text-green-700 border-0">Ativo</Badge>
                        ) : (
                          <Badge className="bg-slate-100 text-slate-600 border-0">Inativo</Badge>
                        )}
                      </div>
                      <div className="flex items-center gap-2 text-sm text-purple-600 mb-2">
                        <span className="truncate">{link.shortUrl}</span>
                        <button
                          onClick={() => copyToClipboard(`https://${link.shortUrl}`)}
                          className="hover:bg-purple-50 p-1 rounded"
                        >
                          <Copy className="h-3 w-3" />
                        </button>
                      </div>
                      <div className="flex items-center gap-2 text-sm text-slate-600 mb-2">
                        <ExternalLink className="h-3 w-3 flex-shrink-0" />
                        <span className="truncate">{link.destinationUrl}</span>
                      </div>
                      {link.qrCode && (
                        <Badge variant="outline" className="text-xs">
                          QR Code: {link.qrCode}
                        </Badge>
                      )}
                    </div>
                  </div>
                </div>

                {/* Right Section - Stats & Actions */}
                <div className="flex flex-col sm:flex-row lg:flex-col gap-4 lg:w-64">
                  {/* Stats */}
                  <div className="grid grid-cols-2 gap-4 flex-1">
                    <div>
                      <p className="text-xs text-slate-600">Total de Clicks</p>
                      <p className="text-lg font-bold text-slate-900">{link.clicks}</p>
                    </div>
                    <div>
                      <p className="text-xs text-slate-600">Clicks Únicos</p>
                      <p className="text-lg font-bold text-slate-900">{link.uniqueClicks}</p>
                    </div>
                    <div className="col-span-2">
                      <div className="flex items-center gap-2 text-xs text-slate-600">
                        <Calendar className="h-3 w-3" />
                        <span>Criado em {link.createdAt}</span>
                      </div>
                      <div className="flex items-center gap-2 text-xs text-slate-600 mt-1">
                        <Eye className="h-3 w-3" />
                        <span>Último click: {link.lastClick}</span>
                      </div>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex flex-wrap gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => toggleLinkStatus(link.id)}
                      className={link.active ? "text-slate-600" : "text-green-600"}
                    >
                      <Power className="h-4 w-4 sm:mr-1" />
                      <span className="hidden sm:inline">{link.active ? "Desativar" : "Ativar"}</span>
                    </Button>
                    <Button variant="outline" size="sm">
                      <BarChart3 className="h-4 w-4 sm:mr-1" />
                      <span className="hidden sm:inline">Stats</span>
                    </Button>
                    <Button variant="outline" size="sm">
                      <Edit className="h-4 w-4" />
                    </Button>
                    <Button variant="outline" size="sm" className="text-red-600 hover:text-red-700 bg-transparent">
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </div>
            </Card>
          ))}
        </div>

        {/* Empty State */}
        {filteredLinks.length === 0 && (
          <Card className="p-12 text-center">
            <LinkIcon className="h-16 w-16 text-slate-300 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-slate-900 mb-2">Nenhum link encontrado</h3>
            <p className="text-slate-600 mb-4">
              {searchTerm || statusFilter !== "all"
                ? "Tente ajustar os filtros de busca"
                : "Crie seu primeiro link dinâmico"}
            </p>
            <Button onClick={() => setShowCreateModal(true)} className="bg-purple-600 hover:bg-purple-700">
              <Plus className="h-4 w-4 mr-2" />
              Criar Primeiro Link
            </Button>
          </Card>
        )}

        {/* Create Link Modal */}
        {showCreateModal && (
          <>
            <div className="fixed inset-0 bg-black/50 z-50" onClick={() => setShowCreateModal(false)} />
            <div className="fixed inset-4 sm:inset-auto sm:left-1/2 sm:top-1/2 sm:-translate-x-1/2 sm:-translate-y-1/2 sm:w-full sm:max-w-2xl bg-white rounded-lg shadow-xl z-50 flex flex-col max-h-[90vh]">
              <div className="p-6 border-b border-slate-200">
                <h2 className="text-xl font-bold text-slate-900">Criar Novo Link</h2>
              </div>

              <div className="p-6 overflow-y-auto flex-1">
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">Título do Link</label>
                    <input
                      type="text"
                      placeholder="Ex: Campanha de Verão"
                      className="w-full px-4 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">URL de Destino</label>
                    <input
                      type="url"
                      placeholder="https://suaempresa.com/pagina"
                      className="w-full px-4 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">Link Curto (opcional)</label>
                    <div className="flex gap-2">
                      <span className="px-4 py-2 bg-slate-100 border border-slate-200 rounded-lg text-slate-600">
                        qrhub.com/
                      </span>
                      <input
                        type="text"
                        placeholder="verao2024"
                        className="flex-1 px-4 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                      />
                    </div>
                    <p className="text-xs text-slate-500 mt-1">Deixe em branco para gerar automaticamente</p>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">
                      Vincular a um QR Code (opcional)
                    </label>
                    <select className="w-full px-4 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500">
                      <option value="">Selecione um QR Code</option>
                      <option value="qr1">Campanha Verão 2024</option>
                      <option value="qr2">Lançamento Produto X</option>
                      <option value="qr3">Black Friday 2023</option>
                    </select>
                  </div>

                  <div className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      id="active"
                      defaultChecked
                      className="w-4 h-4 text-purple-600 border-slate-300 rounded focus:ring-purple-500"
                    />
                    <label htmlFor="active" className="text-sm text-slate-700">
                      Ativar link imediatamente
                    </label>
                  </div>
                </div>
              </div>

              <div className="p-6 border-t border-slate-200 flex gap-3">
                <Button variant="outline" onClick={() => setShowCreateModal(false)} className="flex-1">
                  Cancelar
                </Button>
                <Button onClick={() => setShowCreateModal(false)} className="flex-1 bg-purple-600 hover:bg-purple-700">
                  Criar Link
                </Button>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  )
}
