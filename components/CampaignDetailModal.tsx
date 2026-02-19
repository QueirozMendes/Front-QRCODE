"use client"

import { useState, useEffect, useRef } from "react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import {
  X, Eye, Users, TrendingUp, QrCode, Link2, Calendar,
  Smartphone, Monitor, Tablet, Globe, Clock, Lightbulb,
  Download, Edit2, Check, Copy, ExternalLink, FileText, BarChart3,
  MapPin, ChevronDown, ChevronUp, AlertCircle,
} from "lucide-react"
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, LineChart, Line, Legend, Area, AreaChart,
} from "recharts"

const COLORS = ["#7c3aed", "#a78bfa", "#c4b5fd", "#ddd6fe", "#ede9fe", "#f5f3ff"]

interface CampaignDetailModalProps {
  campaignId: string
  campaignName: string
  accessToken: string | null
  onClose: () => void
  onUrlUpdated?: () => void
}

export default function CampaignDetailModal({ campaignId, campaignName, accessToken, onClose, onUrlUpdated }: CampaignDetailModalProps) {
  const [loading, setLoading] = useState(true)
  const [data, setData] = useState<any>(null)
  const [error, setError] = useState<string | null>(null)
  const [editingQr, setEditingQr] = useState<string | null>(null)
  const [newUrl, setNewUrl] = useState("")
  const [saving, setSaving] = useState(false)
  const [copiedId, setCopiedId] = useState<string | null>(null)
  const [activeTab, setActiveTab] = useState<"overview" | "qrcodes" | "leads" | "tips">("overview")
  const [generatingPdf, setGeneratingPdf] = useState(false)
  const [gaId, setGaId] = useState("")
  const [showGaInput, setShowGaInput] = useState(false)
  const [qrPreview, setQrPreview] = useState<{ shortCode: string; name: string; color?: string; bgColor?: string } | null>(null)
  const qrCanvasRef = useRef<HTMLDivElement>(null)
  const modalRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const fetchDetail = async () => {
      if (!accessToken) {
        setError("Sessão expirada. Faça login novamente.")
        setLoading(false)
        return
      }
      try {
        const response = await fetch(`/api/campaigns/detail?id=${campaignId}`, {
          headers: { Authorization: `Bearer ${accessToken}` },
        })
        if (!response.ok) throw new Error("Erro ao carregar detalhes")
        const result = await response.json()
        setData(result)
        setGaId(result.campaign.ga_tracking_id || "")
      } catch (err: any) {
        setError(err.message)
      } finally {
        setLoading(false)
      }
    }
    fetchDetail()
  }, [campaignId, accessToken])

  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose()
    }
    document.addEventListener("keydown", handleEsc)
    return () => document.removeEventListener("keydown", handleEsc)
  }, [onClose])

  const handleUpdateUrl = async (qrcodeId: string) => {
    if (!newUrl.trim()) return
    setSaving(true)
    try {
      const response = await fetch("/api/campaigns/update-url", {
        method: "POST",
        headers: { Authorization: `Bearer ${accessToken}`, "Content-Type": "application/json" },
        body: JSON.stringify({ qrcodeId, newUrl: newUrl.trim() }),
      })
      if (response.ok) {
        setData((prev: any) => ({
          ...prev,
          qrcodes: prev.qrcodes.map((qr: any) =>
            qr.id === qrcodeId ? { ...qr, destination_url: newUrl.trim() } : qr
          ),
        }))
        setEditingQr(null)
        setNewUrl("")
        onUrlUpdated?.()
      }
    } catch (err) {
      console.error("Error updating URL:", err)
    } finally {
      setSaving(false)
    }
  }

  const copyLink = (text: string, id: string) => {
    navigator.clipboard.writeText(text)
    setCopiedId(id)
    setTimeout(() => setCopiedId(null), 2000)
  }

  const generatePdf = async () => {
    setGeneratingPdf(true)
    try {
      const response = await fetch("/api/campaigns/pdf", {
        method: "POST",
        headers: { Authorization: `Bearer ${accessToken}`, "Content-Type": "application/json" },
        body: JSON.stringify({ campaignId }),
      })
      if (response.ok) {
        const blob = await response.blob()
        const url = window.URL.createObjectURL(blob)
        const a = document.createElement("a")
        a.href = url
        a.download = `relatorio-${campaignName.replace(/\s+/g, "-").toLowerCase()}.pdf`
        document.body.appendChild(a)
        a.click()
        document.body.removeChild(a)
        window.URL.revokeObjectURL(url)
      }
    } catch (err) {
      console.error("Error generating PDF:", err)
    } finally {
      setGeneratingPdf(false)
    }
  }

  const getAppUrl = () => process.env.NEXT_PUBLIC_APP_URL || (typeof window !== "undefined" ? window.location.origin : "")

  if (loading) {
    return (
      <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4" onClick={onClose}>
        <div className="bg-white rounded-2xl p-8 text-center" onClick={(e) => e.stopPropagation()}>
          <div className="animate-spin h-8 w-8 border-4 border-purple-600 border-t-transparent rounded-full mx-auto mb-4" />
          <p className="text-slate-600">Carregando detalhes da campanha...</p>
        </div>
      </div>
    )
  }

  if (error || !data) {
    return (
      <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4" onClick={onClose}>
        <div className="bg-white rounded-2xl p-8 text-center max-w-md" onClick={(e) => e.stopPropagation()}>
          <AlertCircle className="h-12 w-12 text-red-500 mx-auto mb-4" />
          <h3 className="text-lg font-bold text-slate-900 mb-2">Erro ao carregar</h3>
          <p className="text-slate-600 mb-4">{error || "Não foi possível carregar os detalhes"}</p>
          <Button onClick={onClose} variant="outline">Fechar</Button>
        </div>
      </div>
    )
  }

  const { campaign, qrcodes, metrics, charts, leads, tips } = data

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-start justify-center overflow-y-auto p-4 pt-8" onClick={onClose}>
      <div ref={modalRef} className="bg-white rounded-2xl w-full max-w-4xl shadow-2xl mb-8" onClick={(e) => e.stopPropagation()}>
        <div className="sticky top-0 bg-white rounded-t-2xl border-b z-10 p-6 flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold text-slate-900">{campaign.name}</h2>
            <div className="flex items-center gap-2 mt-1">
              <Badge className={campaign.status === "active" ? "bg-green-100 text-green-700" : "bg-slate-100 text-slate-600"}>
                {campaign.status === "active" ? "Ativa" : "Pausada"}
              </Badge>
              <span className="text-sm text-slate-500">
                Criada em {new Date(campaign.created_at).toLocaleDateString("pt-BR")}
              </span>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button onClick={generatePdf} variant="outline" size="sm" disabled={generatingPdf}>
              <FileText className="h-4 w-4 mr-1" />
              {generatingPdf ? "Gerando..." : "PDF"}
            </Button>
            <button onClick={onClose} className="p-2 hover:bg-slate-100 rounded-full transition-colors">
              <X className="h-5 w-5 text-slate-500" />
            </button>
          </div>
        </div>

        <div className="border-b px-6">
          <div className="flex space-x-1 overflow-x-auto">
            {[
              { key: "overview", label: "Visão Geral", icon: BarChart3 },
              { key: "qrcodes", label: "QR Codes e Links", icon: QrCode },
              { key: "leads", label: "Leads", icon: Users },
              { key: "tips", label: "Dicas e Insights", icon: Lightbulb },
            ].map(({ key, label, icon: Icon }) => (
              <button
                key={key}
                onClick={() => setActiveTab(key as any)}
                className={`flex items-center gap-2 px-4 py-3 text-sm font-medium border-b-2 transition-colors whitespace-nowrap ${
                  activeTab === key
                    ? "border-purple-600 text-purple-600"
                    : "border-transparent text-slate-500 hover:text-slate-700"
                }`}
              >
                <Icon className="h-4 w-4" />
                {label}
              </button>
            ))}
          </div>
        </div>

        <div className="p-6 space-y-6">
          {activeTab === "overview" && (
            <>
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <Card className="p-4">
                  <div className="flex items-center gap-2 text-slate-600 mb-1">
                    <Eye className="h-4 w-4" />
                    <span className="text-xs">Total de Scans</span>
                  </div>
                  <p className="text-2xl font-bold text-slate-900">{metrics.totalScans}</p>
                  <p className="text-xs text-slate-500 mt-1">Últimos 7 dias: {metrics.last7Days}</p>
                </Card>
                <Card className="p-4">
                  <div className="flex items-center gap-2 text-slate-600 mb-1">
                    <Users className="h-4 w-4" />
                    <span className="text-xs">Total de Leads</span>
                  </div>
                  <p className="text-2xl font-bold text-slate-900">{metrics.totalLeads}</p>
                </Card>
                <Card className="p-4">
                  <div className="flex items-center gap-2 text-slate-600 mb-1">
                    <TrendingUp className="h-4 w-4" />
                    <span className="text-xs">Conversão</span>
                  </div>
                  <p className="text-2xl font-bold text-green-600">{metrics.conversion}%</p>
                </Card>
                <Card className="p-4">
                  <div className="flex items-center gap-2 text-slate-600 mb-1">
                    <QrCode className="h-4 w-4" />
                    <span className="text-xs">QR Codes</span>
                  </div>
                  <p className="text-2xl font-bold text-purple-600">{metrics.qrcodeCount}</p>
                </Card>
              </div>

              {charts.scansByDate.length > 0 ? (
                <Card className="p-4">
                  <h3 className="text-sm font-semibold text-slate-700 mb-4">Scans ao longo do tempo</h3>
                  <ResponsiveContainer width="100%" height={250}>
                    <AreaChart data={charts.scansByDate}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                      <XAxis dataKey="date" tick={{ fontSize: 11 }} tickFormatter={(v) => new Date(v).toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit" })} />
                      <YAxis tick={{ fontSize: 11 }} />
                      <Tooltip labelFormatter={(v) => new Date(v).toLocaleDateString("pt-BR")} />
                      <Area type="monotone" dataKey="count" stroke="#7c3aed" fill="#ede9fe" name="Scans" />
                    </AreaChart>
                  </ResponsiveContainer>
                </Card>
              ) : (
                <Card className="p-8 text-center">
                  <BarChart3 className="h-12 w-12 text-slate-300 mx-auto mb-3" />
                  <h3 className="text-sm font-semibold text-slate-700 mb-1">Ainda sem dados de scans</h3>
                  <p className="text-xs text-slate-500">Quando pessoas escanearem seu QR Code, os gráficos aparecerão aqui.</p>
                </Card>
              )}

              <div className="grid md:grid-cols-2 gap-4">
                <Card className="p-4">
                  <h3 className="text-sm font-semibold text-slate-700 mb-4 flex items-center gap-2">
                    <Smartphone className="h-4 w-4" /> Dispositivos
                  </h3>
                  {charts.deviceBreakdown.some((d: any) => d.count > 0) ? (
                    <ResponsiveContainer width="100%" height={200}>
                      <PieChart>
                        <Pie data={charts.deviceBreakdown.filter((d: any) => d.count > 0)} dataKey="count" nameKey="device" cx="50%" cy="50%" outerRadius={70} label={({ device, count }: any) => `${device === "mobile" ? "Celular" : device === "desktop" ? "PC" : "Tablet"}: ${count}`}>
                          {charts.deviceBreakdown.map((_: any, i: number) => (
                            <Cell key={i} fill={COLORS[i % COLORS.length]} />
                          ))}
                        </Pie>
                        <Tooltip />
                      </PieChart>
                    </ResponsiveContainer>
                  ) : (
                    <p className="text-center text-slate-400 text-sm py-8">Sem dados</p>
                  )}
                </Card>

                <Card className="p-4">
                  <h3 className="text-sm font-semibold text-slate-700 mb-4 flex items-center gap-2">
                    <Clock className="h-4 w-4" /> Horários de Pico
                  </h3>
                  {charts.hourBreakdown.some((h: any) => h.count > 0) ? (
                    <ResponsiveContainer width="100%" height={200}>
                      <BarChart data={charts.hourBreakdown}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                        <XAxis dataKey="hour" tick={{ fontSize: 10 }} tickFormatter={(v) => `${v}h`} />
                        <YAxis tick={{ fontSize: 10 }} />
                        <Tooltip labelFormatter={(v) => `${v}:00`} />
                        <Bar dataKey="count" fill="#7c3aed" name="Scans" radius={[4, 4, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  ) : (
                    <p className="text-center text-slate-400 text-sm py-8">Sem dados</p>
                  )}
                </Card>
              </div>

              {charts.countryBreakdown.length > 0 && (
                <Card className="p-4">
                  <h3 className="text-sm font-semibold text-slate-700 mb-3 flex items-center gap-2">
                    <Globe className="h-4 w-4" /> Localização dos Scans
                  </h3>
                  <div className="space-y-2">
                    {charts.countryBreakdown.map((item: any) => (
                      <div key={item.country} className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <MapPin className="h-3 w-3 text-slate-400" />
                          <span className="text-sm text-slate-700">{item.country}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <div className="h-2 bg-purple-200 rounded-full" style={{ width: `${Math.min((item.count / metrics.totalScans) * 200, 200)}px` }}>
                            <div className="h-full bg-purple-600 rounded-full" style={{ width: "100%" }} />
                          </div>
                          <span className="text-sm font-medium text-slate-700">{item.count}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </Card>
              )}

              {charts.sourceBreakdown.length > 0 && (
                <Card className="p-4">
                  <h3 className="text-sm font-semibold text-slate-700 mb-3 flex items-center gap-2">
                    <Link2 className="h-4 w-4" /> Fontes de Tráfego
                  </h3>
                  <div className="space-y-2">
                    {charts.sourceBreakdown.map((item: any) => (
                      <div key={item.source} className="flex items-center justify-between">
                        <span className="text-sm text-slate-700">{item.source}</span>
                        <span className="text-sm font-medium text-slate-700">{item.count} scans</span>
                      </div>
                    ))}
                  </div>
                </Card>
              )}

              <Card className="p-4 bg-blue-50 border-blue-200">
                <h3 className="text-sm font-semibold text-blue-900 mb-2 flex items-center gap-2">
                  <BarChart3 className="h-4 w-4" /> Google Analytics
                </h3>
                <p className="text-xs text-blue-800 mb-3">
                  Conecte o Google Analytics para acompanhar dados avançados da sua página de destino diretamente aqui.
                </p>
                {showGaInput ? (
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={gaId}
                      onChange={(e) => setGaId(e.target.value)}
                      placeholder="Ex: G-XXXXXXXXXX ou UA-XXXXXXXX-X"
                      className="flex-1 px-3 py-2 text-sm border border-blue-300 rounded-lg focus:ring-2 focus:ring-blue-500 bg-white"
                    />
                    <Button size="sm" className="bg-blue-600 hover:bg-blue-700" onClick={async () => {
                      try {
                        await fetch("/api/campaigns/update-ga", {
                          method: "POST",
                          headers: { Authorization: `Bearer ${accessToken}`, "Content-Type": "application/json" },
                          body: JSON.stringify({ campaignId, gaTrackingId: gaId }),
                        })
                        setShowGaInput(false)
                      } catch (err) {
                        console.error(err)
                      }
                    }}>
                      Salvar
                    </Button>
                  </div>
                ) : (
                  <Button size="sm" variant="outline" className="border-blue-300 text-blue-700" onClick={() => setShowGaInput(true)}>
                    {gaId ? `Conectado: ${gaId}` : "Vincular Google Analytics"}
                  </Button>
                )}
                {gaId && (
                  <p className="text-xs text-blue-700 mt-2">
                    Adicione o script do GA na sua página de destino com o ID {gaId} para acompanhar métricas avançadas como taxa de rejeição, tempo na página e funil de conversão.
                  </p>
                )}
              </Card>
            </>
          )}

          {activeTab === "qrcodes" && (
            <>
              <div className="space-y-3">
                {qrcodes.length === 0 ? (
                  <Card className="p-8 text-center">
                    <QrCode className="h-12 w-12 text-slate-300 mx-auto mb-3" />
                    <p className="text-slate-600">Nenhum QR Code nesta campanha</p>
                  </Card>
                ) : (
                  qrcodes.map((qr: any) => (
                    <Card key={qr.id} className="p-4">
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-2">
                            <QrCode className="h-5 w-5 text-purple-600" />
                            <h4 className="font-medium text-slate-900">{qr.name || "QR Code"}</h4>
                            <Badge variant="outline" className="text-green-600 border-green-200 text-xs">Dinâmico</Badge>
                          </div>

                          <div className="space-y-2 text-sm">
                            <div className="flex items-center gap-2">
                              <Link2 className="h-3 w-3 text-slate-400" />
                              <span className="text-slate-500">Link curto:</span>
                              <code className="text-purple-700 bg-purple-50 px-2 py-0.5 rounded text-xs">
                                {getAppUrl()}/s/{qr.short_code}
                              </code>
                              <button onClick={() => copyLink(`${getAppUrl()}/s/${qr.short_code}`, `link-${qr.id}`)} className="text-slate-400 hover:text-purple-600">
                                {copiedId === `link-${qr.id}` ? <Check className="h-3 w-3 text-green-600" /> : <Copy className="h-3 w-3" />}
                              </button>
                            </div>

                            <div className="flex items-start gap-2">
                              <ExternalLink className="h-3 w-3 text-slate-400 mt-1" />
                              <span className="text-slate-500">Destino:</span>
                              {editingQr === qr.id ? (
                                <div className="flex-1 flex gap-2">
                                  <input
                                    type="url"
                                    value={newUrl}
                                    onChange={(e) => setNewUrl(e.target.value)}
                                    placeholder="Nova URL de destino"
                                    className="flex-1 px-2 py-1 text-xs border rounded focus:ring-2 focus:ring-purple-500"
                                    autoFocus
                                  />
                                  <Button size="sm" className="bg-purple-600 h-7 text-xs" onClick={() => handleUpdateUrl(qr.id)} disabled={saving}>
                                    {saving ? "..." : "Salvar"}
                                  </Button>
                                  <Button size="sm" variant="ghost" className="h-7 text-xs" onClick={() => { setEditingQr(null); setNewUrl("") }}>
                                    Cancelar
                                  </Button>
                                </div>
                              ) : (
                                <>
                                  <a href={qr.destination_url} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline truncate max-w-xs">
                                    {qr.destination_url}
                                  </a>
                                  <button onClick={() => { setEditingQr(qr.id); setNewUrl(qr.destination_url) }} className="text-slate-400 hover:text-purple-600" title="Editar URL (QR Code dinâmico)">
                                    <Edit2 className="h-3 w-3" />
                                  </button>
                                </>
                              )}
                            </div>

                            <div className="flex items-center gap-4 mt-2">
                              <span className="flex items-center gap-1 text-xs">
                                <Eye className="h-3 w-3" /> {qr.scan_count || 0} scans
                              </span>
                              <span className="text-xs text-slate-400">
                                Criado em {new Date(qr.created_at).toLocaleDateString("pt-BR")}
                              </span>
                              <Button
                                size="sm"
                                variant="outline"
                                className="h-7 text-xs border-purple-200 text-purple-600 hover:bg-purple-100"
                                onClick={() => setQrPreview({ shortCode: qr.short_code, name: qr.name || "QR Code", color: qr.qr_color, bgColor: qr.qr_bg_color })}
                              >
                                <QrCode className="h-3 w-3 mr-1" /> Ver QR Code
                              </Button>
                            </div>
                          </div>
                        </div>
                      </div>

                      <div className="mt-3 p-3 bg-amber-50 border border-amber-200 rounded-lg">
                        <p className="text-xs text-amber-800">
                          <strong>QR Code Dinâmico:</strong> Você pode trocar a URL de destino a qualquer momento clicando no botão de editar acima. O QR Code impresso continuará funcionando - ele redireciona automaticamente para a nova URL.
                        </p>
                      </div>
                    </Card>
                  ))
                )}
              </div>
            </>
          )}

          {activeTab === "leads" && (
            <>
              {leads.length === 0 ? (
                <Card className="p-8 text-center">
                  <Users className="h-12 w-12 text-slate-300 mx-auto mb-3" />
                  <h3 className="text-sm font-semibold text-slate-700 mb-1">Nenhum lead capturado</h3>
                  <p className="text-xs text-slate-500">Leads são pessoas que preencheram formulários vinculados aos seus QR Codes.</p>
                </Card>
              ) : (
                <div className="space-y-3">
                  <p className="text-sm text-slate-600">{leads.length} leads capturados nesta campanha</p>
                  {leads.map((lead: any) => (
                    <Card key={lead.id} className="p-3">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm font-medium text-slate-900">{lead.name || lead.email}</p>
                          <p className="text-xs text-slate-500">{lead.email}</p>
                          {lead.phone && <p className="text-xs text-slate-500">{lead.phone}</p>}
                        </div>
                        <span className="text-xs text-slate-400">{new Date(lead.created_at).toLocaleDateString("pt-BR")}</span>
                      </div>
                    </Card>
                  ))}
                </div>
              )}
            </>
          )}

          {activeTab === "tips" && (
            <div className="space-y-4">
              <Card className="p-4 bg-gradient-to-r from-purple-50 to-violet-50 border-purple-200">
                <h3 className="text-sm font-semibold text-purple-900 mb-3 flex items-center gap-2">
                  <Lightbulb className="h-4 w-4" /> Análise e Recomendações
                </h3>
                <div className="space-y-3">
                  {tips.map((tip: string, i: number) => (
                    <div key={i} className="flex items-start gap-3 p-3 bg-white rounded-lg border border-purple-100">
                      <div className="w-6 h-6 rounded-full bg-purple-100 flex items-center justify-center flex-shrink-0 mt-0.5">
                        <span className="text-xs font-bold text-purple-600">{i + 1}</span>
                      </div>
                      <p className="text-sm text-slate-700">{tip}</p>
                    </div>
                  ))}
                </div>
              </Card>

              <Card className="p-4">
                <h3 className="text-sm font-semibold text-slate-700 mb-3">Resumo da Campanha</h3>
                <div className="space-y-2 text-sm text-slate-600">
                  <p>
                    {metrics.totalScans === 0
                      ? "Sua campanha ainda não recebeu scans. Compartilhe o QR Code em materiais impressos ou digitais para começar a receber acessos."
                      : `Sua campanha recebeu ${metrics.totalScans} scan${metrics.totalScans > 1 ? "s" : ""} no total, com ${metrics.last7Days} nos últimos 7 dias e ${metrics.last30Days} nos últimos 30 dias.`
                    }
                  </p>
                  {metrics.totalScans > 0 && (
                    <p>
                      {Number(metrics.conversion) > 10
                        ? `Excelente! Sua taxa de conversão de ${metrics.conversion}% está acima da média. Continue investindo nesta estratégia.`
                        : Number(metrics.conversion) > 3
                        ? `Sua taxa de conversão de ${metrics.conversion}% está na média. Otimize a página de destino para melhorar.`
                        : `Sua taxa de conversão de ${metrics.conversion}% pode melhorar. Revise sua página de destino e torne-a mais atrativa com CTAs claros.`
                      }
                    </p>
                  )}
                </div>
              </Card>

              <Card className="p-4 bg-green-50 border-green-200">
                <h3 className="text-sm font-semibold text-green-900 mb-3">Onde usar seu QR Code</h3>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    "Cartões de visita",
                    "Cardápios de restaurante",
                    "Embalagens de produtos",
                    "Banners e outdoors",
                    "Flyers e panfletos",
                    "Posts em redes sociais",
                    "E-mails marketing",
                    "Apresentações",
                    "Vitrines de lojas",
                    "Crachás de eventos",
                    "Adesivos e etiquetas",
                    "Materiais educativos",
                  ].map((place) => (
                    <div key={place} className="flex items-center gap-2 p-2 bg-white rounded border border-green-100">
                      <Check className="h-3 w-3 text-green-600" />
                      <span className="text-xs text-slate-700">{place}</span>
                    </div>
                  ))}
                </div>
              </Card>
            </div>
          )}
        </div>
      </div>

      {qrPreview && (
        <QrPreviewPopup
          shortCode={qrPreview.shortCode}
          name={qrPreview.name}
          color={qrPreview.color}
          bgColor={qrPreview.bgColor}
          onClose={() => setQrPreview(null)}
        />
      )}
    </div>
  )
}

function QrPreviewPopup({ shortCode, name, color, bgColor, onClose }: { shortCode: string; name: string; color?: string; bgColor?: string; onClose: () => void }) {
  const canvasRef = useRef<HTMLDivElement>(null)
  const qrInstance = useRef<any>(null)

  useEffect(() => {
    let mounted = true
    const loadQR = async () => {
      const QRCodeStyling = (await import("qr-code-styling")).default
      if (!mounted || !canvasRef.current) return

      const appUrl = process.env.NEXT_PUBLIC_APP_URL || window.location.origin
      const redirectUrl = `${appUrl}/s/${shortCode}`

      qrInstance.current = new QRCodeStyling({
        width: 280,
        height: 280,
        data: redirectUrl,
        dotsOptions: { type: "rounded", color: color || "#7c3aed" },
        backgroundOptions: { color: bgColor || "#ffffff" },
        cornersSquareOptions: { type: "extra-rounded", color: color || "#7c3aed" },
        cornersDotOptions: { type: "dot", color: color || "#7c3aed" },
        imageOptions: { crossOrigin: "anonymous", margin: 5 },
      })

      canvasRef.current.innerHTML = ""
      qrInstance.current.append(canvasRef.current)
    }
    loadQR()
    return () => { mounted = false }
  }, [shortCode, color, bgColor])

  const downloadPng = () => {
    if (qrInstance.current) {
      qrInstance.current.download({ name: `qrcode-${name}`, extension: "png" })
    }
  }

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50" onClick={onClose}>
      <div className="bg-white rounded-xl shadow-2xl p-6 max-w-sm w-full mx-4" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-semibold text-slate-900">{name}</h3>
          <button onClick={onClose} className="p-1 hover:bg-slate-100 rounded">
            <X className="h-4 w-4 text-slate-500" />
          </button>
        </div>

        <div className="flex justify-center mb-4">
          <div ref={canvasRef} className="rounded-lg overflow-hidden" />
        </div>

        <p className="text-xs text-center text-slate-500 mb-4">
          {process.env.NEXT_PUBLIC_APP_URL || window.location.origin}/s/{shortCode}
        </p>

        <Button onClick={downloadPng} className="w-full bg-purple-600 hover:bg-purple-700">
          <Download className="h-4 w-4 mr-2" /> Baixar PNG
        </Button>
      </div>
    </div>
  )
}
