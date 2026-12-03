"use client"

import { useState, useEffect } from "react"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Globe, Plus, Trash2, X, Loader2, CheckCircle, Clock, AlertTriangle, Copy, Check, Shield, Server } from "lucide-react"
import DashboardHeader from "@/components/dashboard/DashboardHeader"
import LoadingScreen from "@/components/LoadingScreen"
import { useAuth } from "@/contexts/AuthContext"
import { swalSuccess, swalError, swalConfirm } from "@/lib/swal"

interface CustomDomain {
  id: string
  domain: string
  status: string
  verification_token: string
  dns_records: any[]
  verified_at: string | null
  created_at: string
}

export default function DominiosClientPage() {
  const [isLoading, setIsLoading] = useState(true)
  const [domains, setDomains] = useState<CustomDomain[]>([])
  const [showAdd, setShowAdd] = useState(false)
  const [newDomain, setNewDomain] = useState("")
  const [saving, setSaving] = useState(false)
  const [copiedField, setCopiedField] = useState("")
  const { accessToken } = useAuth()

  const authHeader = (): Record<string, string> => accessToken ? { Authorization: `Bearer ${accessToken}` } : {}

  const fetchDomains = async () => {
    if (!accessToken) { setIsLoading(false); return }
    try {
      const res = await fetch("/api/domains", { headers: authHeader() })
      if (res.ok) {
        const data = await res.json()
        setDomains(data.domains || [])
      }
    } catch (err) { console.error(err) }
    setIsLoading(false)
  }

  useEffect(() => { if (accessToken !== undefined) fetchDomains() }, [accessToken])

  const handleAdd = async () => {
    if (!newDomain.trim() || !accessToken) return
    setSaving(true)
    try {
      const res = await fetch("/api/domains", {
        method: "POST",
        headers: { ...authHeader(), "Content-Type": "application/json" },
        body: JSON.stringify({ domain: newDomain.trim() }),
      })
      const data = await res.json()
      if (res.ok) {
        await swalSuccess("Domínio adicionado!", "Configure os registros DNS para ativar.")
        setShowAdd(false)
        setNewDomain("")
        fetchDomains()
      } else {
        swalError("Erro", data.error || "Erro ao adicionar domínio")
      }
    } catch (err) {
      swalError("Erro", "Erro ao adicionar domínio")
    }
    setSaving(false)
  }

  const handleDelete = async (domain: CustomDomain) => {
    const result = await swalConfirm(`Remover domínio "${domain.domain}"?`, "Você poderá adicionar novamente quando quiser.")
    if (!result.isConfirmed) return
    if (!accessToken) return
    try {
      await fetch(`/api/domains?id=${domain.id}`, { method: "DELETE", headers: authHeader() })
      swalSuccess("Domínio removido!", "")
      fetchDomains()
    } catch (err) {
      swalError("Erro", "Erro ao remover domínio")
    }
  }

  const copyToClipboard = (text: string, field: string) => {
    navigator.clipboard.writeText(text)
    setCopiedField(field)
    setTimeout(() => setCopiedField(""), 2000)
  }

  const getDnsRecordsArray = (dns_records: any): any[] => {
    if (!dns_records) return []
    if (Array.isArray(dns_records)) return dns_records
    // Legacy format: object with cname/txt keys
    return Object.values(dns_records).filter(Boolean) as any[]
  }

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "active": return <Badge className="bg-green-100 text-green-700 border-green-200"><CheckCircle className="h-3 w-3 mr-1" /> Ativo</Badge>
      case "pending": return <Badge className="bg-amber-100 text-amber-700 border-amber-200"><Clock className="h-3 w-3 mr-1" /> Pendente</Badge>
      case "verifying": return <Badge className="bg-blue-100 text-blue-700 border-blue-200"><Loader2 className="h-3 w-3 mr-1 animate-spin" /> Verificando</Badge>
      case "failed": return <Badge className="bg-red-100 text-red-700 border-red-200"><AlertTriangle className="h-3 w-3 mr-1" /> Falhou</Badge>
      default: return <Badge variant="outline">{status}</Badge>
    }
  }

  if (isLoading) return <LoadingScreen text="Carregando domínios..." variant="purple" />

  return (
    <div>
      <DashboardHeader />
      <div className="p-4 sm:p-6 lg:p-8 space-y-6 max-w-5xl mx-auto">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">Domínio Personalizado</h1>
            <p className="text-slate-600 mt-1">Use seu próprio domínio para os QR Codes (white-label)</p>
          </div>
          <Button onClick={() => setShowAdd(true)} className="bg-purple-600 hover:bg-purple-700">
            <Plus className="h-4 w-4 mr-2" /> Adicionar Domínio
          </Button>
        </div>

        <Card className="p-5 bg-gradient-to-r from-purple-50 to-violet-50 border-purple-200">
          <div className="flex items-start gap-3">
            <div className="w-8 h-8 rounded-lg bg-purple-100 flex items-center justify-center flex-shrink-0 mt-0.5">
              <Globe className="h-4 w-4 text-purple-600" />
            </div>
            <div className="space-y-1">
              <h3 className="font-semibold text-purple-900 text-sm">White-Label: Seu domínio, sua marca</h3>
              <p className="text-xs text-purple-800 leading-relaxed">
                Em vez de usar qrflow.com.br/s/codigo, use seu próprio domínio como qr.suaempresa.com.br/s/codigo. Isso fortalece sua marca e transmite mais confiança aos clientes. Configure o CNAME e TXT no DNS do seu domínio para ativar.
              </p>
            </div>
          </div>
        </Card>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card className="p-4 text-center">
            <Globe className="h-8 w-8 mx-auto text-purple-600 mb-2" />
            <h3 className="font-semibold text-slate-900 text-sm">1. Adicione seu domínio</h3>
            <p className="text-xs text-slate-500 mt-1">Ex: qr.suaempresa.com.br</p>
          </Card>
          <Card className="p-4 text-center">
            <Server className="h-8 w-8 mx-auto text-blue-600 mb-2" />
            <h3 className="font-semibold text-slate-900 text-sm">2. Configure o DNS</h3>
            <p className="text-xs text-slate-500 mt-1">Adicione os registros CNAME e TXT</p>
          </Card>
          <Card className="p-4 text-center">
            <Shield className="h-8 w-8 mx-auto text-green-600 mb-2" />
            <h3 className="font-semibold text-slate-900 text-sm">3. Verificação automática</h3>
            <p className="text-xs text-slate-500 mt-1">SSL configurado automaticamente</p>
          </Card>
        </div>

        {domains.length === 0 ? (
          <Card className="p-12 text-center">
            <Globe className="h-16 w-16 mx-auto text-slate-300 mb-4" />
            <h2 className="text-xl font-semibold text-slate-700 mb-2">Nenhum domínio configurado</h2>
            <p className="text-slate-500 mb-6">Adicione seu domínio personalizado para começar</p>
            <Button onClick={() => setShowAdd(true)} className="bg-purple-600 hover:bg-purple-700">
              <Plus className="h-4 w-4 mr-2" /> Adicionar Domínio
            </Button>
          </Card>
        ) : (
          <div className="space-y-4">
            {domains.map((domain) => (
              <Card key={domain.id} className="p-6">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <Globe className="h-6 w-6 text-purple-600" />
                    <div>
                      <h3 className="font-semibold text-slate-900">{domain.domain}</h3>
                      <p className="text-xs text-slate-500">Adicionado em {new Date(domain.created_at).toLocaleDateString("pt-BR")}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {getStatusBadge(domain.status)}
                    <button onClick={() => handleDelete(domain)} className="p-1.5 hover:bg-red-50 rounded-lg">
                      <Trash2 className="h-4 w-4 text-red-500" />
                    </button>
                  </div>
                </div>

                {domain.status === "pending" && getDnsRecordsArray(domain.dns_records).length > 0 && (
                  <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 space-y-3">
                    <h4 className="text-sm font-semibold text-amber-900">Configure estes registros DNS:</h4>
                    {getDnsRecordsArray(domain.dns_records).map((record: any, i: number) => (
                      <div key={i} className="bg-white rounded-lg p-3 border border-amber-100">
                        <div className="flex items-center justify-between mb-1">
                          <Badge variant="outline" className="text-xs">{record.type}</Badge>
                          <span className="text-xs text-slate-500">{record.purpose}</span>
                        </div>
                        <div className="grid grid-cols-2 gap-2 mt-2">
                          <div>
                            <p className="text-xs text-slate-500 mb-0.5">Nome</p>
                            <div className="flex items-center gap-1">
                              <code className="text-xs bg-slate-100 px-2 py-1 rounded flex-1 break-all">{record.name}</code>
                              <button onClick={() => copyToClipboard(record.name, `name-${i}`)} className="p-1 hover:bg-slate-100 rounded">
                                {copiedField === `name-${i}` ? <Check className="h-3 w-3 text-green-500" /> : <Copy className="h-3 w-3 text-slate-400" />}
                              </button>
                            </div>
                          </div>
                          <div>
                            <p className="text-xs text-slate-500 mb-0.5">Valor</p>
                            <div className="flex items-center gap-1">
                              <code className="text-xs bg-slate-100 px-2 py-1 rounded flex-1 break-all">{record.value}</code>
                              <button onClick={() => copyToClipboard(record.value, `value-${i}`)} className="p-1 hover:bg-slate-100 rounded">
                                {copiedField === `value-${i}` ? <Check className="h-3 w-3 text-green-500" /> : <Copy className="h-3 w-3 text-slate-400" />}
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                    <p className="text-xs text-amber-700">Após configurar os registros, a verificação pode levar até 24 horas para propagar.</p>
                  </div>
                )}
              </Card>
            ))}
          </div>
        )}
      </div>

      {showAdd && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <Card className="w-full max-w-md p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-lg font-semibold">Adicionar Domínio</h2>
              <button onClick={() => setShowAdd(false)} className="p-1 hover:bg-slate-100 rounded"><X className="h-5 w-5" /></button>
            </div>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">Domínio *</label>
                <input type="text" value={newDomain} onChange={(e) => setNewDomain(e.target.value)} placeholder="qr.suaempresa.com.br" className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent" />
                <p className="text-xs text-slate-500 mt-1">Use um subdomínio como qr.seudominio.com.br</p>
              </div>
              <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg">
                <p className="text-xs text-blue-800">
                  <strong>Requisito:</strong> Você precisa ter acesso ao painel DNS do seu domínio para configurar os registros necessários (CNAME e TXT).
                </p>
              </div>
              <div className="flex gap-3 pt-2">
                <Button variant="outline" onClick={() => setShowAdd(false)} className="flex-1">Cancelar</Button>
                <Button onClick={handleAdd} disabled={saving || !newDomain.trim()} className="flex-1 bg-purple-600 hover:bg-purple-700">
                  {saving ? <><Loader2 className="h-4 w-4 mr-2 animate-spin" /> Adicionando...</> : "Adicionar"}
                </Button>
              </div>
            </div>
          </Card>
        </div>
      )}
    </div>
  )
}
