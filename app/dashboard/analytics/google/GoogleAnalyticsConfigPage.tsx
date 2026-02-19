"use client"

import { useState, useEffect, useCallback } from "react"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import {
  HelpCircle,
  CheckCircle2,
  ExternalLink,
  Save,
  Loader2,
  BarChart3,
  AlertCircle,
  ChevronDown,
  ChevronUp,
  Trash2,
  ArrowLeft,
} from "lucide-react"
import LoadingScreen from "@/components/LoadingScreen"
import { useAuth } from "@/contexts/AuthContext"
import { createBrowserClient } from "@/lib/supabase/client"
import { useToast } from "@/hooks/use-toast"
import Link from "next/link"

interface Campaign {
  id: string
  name: string
  status: string
  ga_tracking_id: string | null
}

export default function GoogleAnalyticsConfigPage() {
  const [isLoading, setIsLoading] = useState(true)
  const [campaigns, setCampaigns] = useState<Campaign[]>([])
  const [savingId, setSavingId] = useState<string | null>(null)
  const [gaInputs, setGaInputs] = useState<Record<string, string>>({})
  const [expandedStep, setExpandedStep] = useState<number | null>(1)
  const { accessToken, isLoading: authLoading } = useAuth()
  const { toast } = useToast()

  const fetchCampaigns = useCallback(async () => {
    setIsLoading(true)
    try {
      let token = accessToken
      if (!token) {
        const supabase = createBrowserClient()
        const { data: { session } } = await supabase.auth.getSession()
        token = session?.access_token || null
      }
      if (!token) { setIsLoading(false); return }

      const res = await fetch("/api/campaigns/list", {
        headers: { Authorization: `Bearer ${token}` },
      })
      if (!res.ok) throw new Error("Erro ao carregar campanhas")
      const data = await res.json()

      const campaignsWithGA = (data.campaigns || []).map((c: any) => ({
        ...c,
        ga_tracking_id: c.ga_tracking_id || null,
      }))
      setCampaigns(campaignsWithGA)

      const inputs: Record<string, string> = {}
      for (const c of campaignsWithGA) {
        inputs[c.id] = c.ga_tracking_id || ""
      }
      setGaInputs(inputs)
    } catch (err) {
      console.error(err)
      toast({ title: "Erro", description: "Não foi possível carregar as campanhas.", variant: "destructive" })
    } finally {
      setIsLoading(false)
    }
  }, [accessToken, toast])

  useEffect(() => {
    if (!authLoading) fetchCampaigns()
  }, [authLoading, fetchCampaigns])

  const saveGA = async (campaignId: string) => {
    setSavingId(campaignId)
    try {
      let token = accessToken
      if (!token) {
        const supabase = createBrowserClient()
        const { data: { session } } = await supabase.auth.getSession()
        token = session?.access_token || null
      }
      if (!token) return

      const gaTrackingId = gaInputs[campaignId]?.trim() || ""

      if (gaTrackingId && !/^(G|UA|AW|DC)-[A-Za-z0-9-]+$/.test(gaTrackingId)) {
        toast({ title: "ID inválido", description: "O formato deve ser G-XXXXXXX, UA-XXXXXXX, AW-XXXXXXX ou DC-XXXXXXX.", variant: "destructive" })
        setSavingId(null)
        return
      }

      const res = await fetch("/api/campaigns/update-ga", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ campaignId, gaTrackingId: gaTrackingId || null }),
      })

      if (!res.ok) throw new Error("Erro ao salvar")

      setCampaigns(prev => prev.map(c =>
        c.id === campaignId ? { ...c, ga_tracking_id: gaTrackingId || null } : c
      ))

      toast({
        title: gaTrackingId ? "GA vinculado" : "GA removido",
        description: gaTrackingId
          ? `ID ${gaTrackingId} salvo com sucesso.`
          : "Rastreamento removido desta campanha.",
      })
    } catch (err) {
      console.error(err)
      toast({ title: "Erro", description: "Não foi possível salvar o ID.", variant: "destructive" })
    } finally {
      setSavingId(null)
    }
  }

  const removeGA = async (campaignId: string) => {
    setSavingId(campaignId)
    try {
      let token = accessToken
      if (!token) {
        const supabase = createBrowserClient()
        const { data: { session } } = await supabase.auth.getSession()
        token = session?.access_token || null
      }
      if (!token) return

      const res = await fetch("/api/campaigns/update-ga", {
        method: "POST",
        headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
        body: JSON.stringify({ campaignId, gaTrackingId: null }),
      })
      if (!res.ok) throw new Error("Erro ao remover")

      setGaInputs(prev => ({ ...prev, [campaignId]: "" }))
      setCampaigns(prev => prev.map(c => c.id === campaignId ? { ...c, ga_tracking_id: null } : c))
      toast({ title: "GA removido", description: "Rastreamento removido desta campanha." })
    } catch (err) {
      console.error(err)
      toast({ title: "Erro", description: "Não foi possível remover o ID.", variant: "destructive" })
    } finally {
      setSavingId(null)
    }
  }

  if (isLoading || authLoading) return <LoadingScreen />

  const steps = [
    {
      number: 1,
      title: "Crie uma conta no Google Analytics",
      content: (
        <div className="space-y-3 text-sm text-slate-600">
          <p>Se você ainda não tem uma conta no Google Analytics, siga estes passos:</p>
          <ol className="list-decimal list-inside space-y-2 ml-2">
            <li>Acesse <a href="https://analytics.google.com" target="_blank" rel="noopener noreferrer" className="text-purple-600 underline inline-flex items-center gap-1">analytics.google.com <ExternalLink className="h-3 w-3" /></a></li>
            <li>Clique em <strong>&ldquo;Começar a medir&rdquo;</strong></li>
            <li>Preencha o nome da conta (ex: &ldquo;QR Flow&rdquo;)</li>
            <li>Crie uma propriedade com o nome do seu projeto</li>
            <li>Selecione o fuso horário e moeda (Brasil / BRL)</li>
          </ol>
        </div>
      ),
    },
    {
      number: 2,
      title: "Obtenha o ID de Medição (Measurement ID)",
      content: (
        <div className="space-y-3 text-sm text-slate-600">
          <p>Após criar a propriedade, você precisa do ID de medição:</p>
          <ol className="list-decimal list-inside space-y-2 ml-2">
            <li>No Google Analytics, vá em <strong>Administrador</strong> (ícone de engrenagem)</li>
            <li>Em &ldquo;Propriedade&rdquo;, clique em <strong>Fluxos de dados</strong></li>
            <li>Se não houver fluxo, clique em <strong>&ldquo;Adicionar fluxo&rdquo; &rarr; &ldquo;Web&rdquo;</strong></li>
            <li>Insira a URL do site destino e um nome para o fluxo</li>
            <li>Copie o <strong>ID de Medição</strong> (formato: <code className="bg-slate-100 px-1.5 py-0.5 rounded text-purple-600 font-mono">G-XXXXXXXXXX</code>)</li>
          </ol>
          <div className="mt-3 p-3 bg-amber-50 border border-amber-200 rounded-lg flex items-start gap-2">
            <AlertCircle className="h-4 w-4 text-amber-600 mt-0.5 shrink-0" />
            <p className="text-amber-800 text-xs">O ID de medição sempre começa com <strong>G-</strong> seguido de caracteres alfanuméricos. IDs antigos do Universal Analytics começam com <strong>UA-</strong>. Ambos são aceitos.</p>
          </div>
        </div>
      ),
    },
    {
      number: 3,
      title: "Cole o ID na campanha desejada abaixo",
      content: (
        <div className="space-y-3 text-sm text-slate-600">
          <p>Na lista de campanhas abaixo, cole o ID de medição na campanha que deseja rastrear. Você pode usar IDs diferentes para campanhas diferentes.</p>
          <p>Quando alguém escanear um QR code dessa campanha, o evento <code className="bg-slate-100 px-1.5 py-0.5 rounded text-purple-600 font-mono">qr_scan</code> será enviado automaticamente para o Google Analytics com os seguintes dados:</p>
          <ul className="list-disc list-inside space-y-1 ml-2">
            <li><strong>qr_code</strong> &mdash; código curto do QR</li>
            <li><strong>qr_name</strong> &mdash; nome do QR code</li>
            <li><strong>destination</strong> &mdash; URL de destino</li>
          </ul>
        </div>
      ),
    },
    {
      number: 4,
      title: "Visualize os dados no Google Analytics",
      content: (
        <div className="space-y-3 text-sm text-slate-600">
          <p>Após configurar, os dados de scan aparecerão em dois lugares:</p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mt-2">
            <div className="p-3 bg-purple-50 border border-purple-200 rounded-lg">
              <p className="font-medium text-purple-700 mb-1">QR Flow Analytics</p>
              <p className="text-xs text-purple-600">Os scans continuam aparecendo normalmente na nossa página de Analytics com todos os detalhes (dispositivo, navegador, localização, etc.)</p>
            </div>
            <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg">
              <p className="font-medium text-blue-700 mb-1">Google Analytics</p>
              <p className="text-xs text-blue-600">Em <strong>Relatórios &rarr; Eventos</strong>, procure pelo evento &ldquo;qr_scan&rdquo;. Você pode criar relatórios personalizados e audiências baseadas nos scans.</p>
            </div>
          </div>
          <div className="mt-3 p-3 bg-green-50 border border-green-200 rounded-lg flex items-start gap-2">
            <CheckCircle2 className="h-4 w-4 text-green-600 mt-0.5 shrink-0" />
            <p className="text-green-800 text-xs">Os dados podem levar até <strong>24-48 horas</strong> para aparecer no Google Analytics. Em tempo real, verifique em <strong>Relatórios &rarr; Tempo real</strong>.</p>
          </div>
        </div>
      ),
    },
  ]

  const configuredCount = campaigns.filter(c => c.ga_tracking_id).length

  return (
    <div>
      <div className="mb-2">
        <h1 className="text-2xl font-bold text-slate-900">Configurar Google Analytics</h1>
        <p className="text-slate-500 text-sm mt-1">Conecte o Google Analytics às suas campanhas para rastrear scans de QR codes</p>
      </div>

      <div className="mb-6">
        <Link href="/dashboard/analytics" className="inline-flex items-center gap-2 text-sm text-slate-600 hover:text-purple-600 transition-colors">
          <ArrowLeft className="h-4 w-4" />
          Voltar para Analytics
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-8">
        <Card className="p-5 border-slate-200">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-purple-100 flex items-center justify-center">
              <BarChart3 className="h-5 w-5 text-purple-600" />
            </div>
            <div>
              <div className="text-2xl font-bold text-slate-900">{campaigns.length}</div>
              <div className="text-sm text-slate-500">Total de Campanhas</div>
            </div>
          </div>
        </Card>
        <Card className="p-5 border-slate-200">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-green-100 flex items-center justify-center">
              <CheckCircle2 className="h-5 w-5 text-green-600" />
            </div>
            <div>
              <div className="text-2xl font-bold text-slate-900">{configuredCount}</div>
              <div className="text-sm text-slate-500">Com GA Configurado</div>
            </div>
          </div>
        </Card>
        <Card className="p-5 border-slate-200">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-amber-100 flex items-center justify-center">
              <AlertCircle className="h-5 w-5 text-amber-600" />
            </div>
            <div>
              <div className="text-2xl font-bold text-slate-900">{campaigns.length - configuredCount}</div>
              <div className="text-sm text-slate-500">Sem GA</div>
            </div>
          </div>
        </Card>
      </div>

      <Card className="p-6 border-purple-200 bg-gradient-to-r from-purple-50 to-white mb-8">
        <div className="flex items-start gap-3 mb-5">
          <div className="w-10 h-10 rounded-lg bg-purple-100 flex items-center justify-center shrink-0">
            <HelpCircle className="h-5 w-5 text-purple-600" />
          </div>
          <div>
            <h3 className="font-semibold text-slate-900 text-lg">Como funciona a integração?</h3>
            <p className="text-sm text-slate-600 mt-1">
              Ao vincular um ID do Google Analytics a uma campanha, toda vez que alguém escanear um QR code dessa campanha,
              um evento <code className="bg-white px-1.5 py-0.5 rounded text-purple-600 font-mono text-xs border">qr_scan</code> será
              enviado automaticamente para o seu Google Analytics. Isso permite que você veja os dados de scans junto com o
              restante do tráfego do seu site.
            </p>
          </div>
        </div>

        <div className="space-y-2">
          {steps.map((step) => (
            <div key={step.number} className="border border-slate-200 rounded-lg bg-white overflow-hidden">
              <button
                onClick={() => setExpandedStep(expandedStep === step.number ? null : step.number)}
                className="w-full flex items-center justify-between p-4 hover:bg-slate-50 transition-colors"
              >
                <div className="flex items-center gap-3">
                  <div className={`w-7 h-7 rounded-full flex items-center justify-center text-sm font-bold ${
                    expandedStep === step.number ? "bg-purple-600 text-white" : "bg-slate-200 text-slate-600"
                  }`}>
                    {step.number}
                  </div>
                  <span className="font-medium text-slate-800 text-sm">{step.title}</span>
                </div>
                {expandedStep === step.number ? (
                  <ChevronUp className="h-4 w-4 text-slate-400" />
                ) : (
                  <ChevronDown className="h-4 w-4 text-slate-400" />
                )}
              </button>
              {expandedStep === step.number && (
                <div className="px-4 pb-4 pt-0 border-t border-slate-100">
                  <div className="pt-3">{step.content}</div>
                </div>
              )}
            </div>
          ))}
        </div>
      </Card>

      <div className="mb-4 flex items-center justify-between">
        <h3 className="text-lg font-semibold text-slate-900">Suas Campanhas</h3>
        <Badge variant="outline" className="text-xs">
          {configuredCount} de {campaigns.length} configuradas
        </Badge>
      </div>

      {campaigns.length === 0 ? (
        <Card className="p-8 text-center border-slate-200">
          <BarChart3 className="h-12 w-12 text-slate-300 mx-auto mb-3" />
          <p className="text-slate-500 mb-2">Nenhuma campanha encontrada</p>
          <p className="text-sm text-slate-400">Crie uma campanha primeiro para poder vincular o Google Analytics.</p>
          <Link href="/dashboard/criar">
            <Button className="mt-4 bg-purple-600 hover:bg-purple-700">Criar QR Code</Button>
          </Link>
        </Card>
      ) : (
        <div className="space-y-3">
          {campaigns.map((campaign) => {
            const isConfigured = !!campaign.ga_tracking_id
            const currentInput = gaInputs[campaign.id] || ""
            const hasChanges = currentInput !== (campaign.ga_tracking_id || "")
            const isSaving = savingId === campaign.id

            return (
              <Card key={campaign.id} className={`p-5 border transition-all ${
                isConfigured ? "border-green-200 bg-green-50/30" : "border-slate-200"
              }`}>
                <div className="flex flex-col md:flex-row md:items-center gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-medium text-slate-900 truncate">{campaign.name}</span>
                      <Badge variant={campaign.status === "active" ? "default" : "secondary"} className={`text-xs ${
                        campaign.status === "active" ? "bg-green-100 text-green-700 border-green-200" : ""
                      }`}>
                        {campaign.status === "active" ? "Ativa" : "Inativa"}
                      </Badge>
                      {isConfigured && (
                        <Badge className="bg-purple-100 text-purple-700 border-purple-200 text-xs">
                          <CheckCircle2 className="h-3 w-3 mr-1" />
                          GA Ativo
                        </Badge>
                      )}
                    </div>
                    <p className="text-xs text-slate-500">ID: {campaign.id.substring(0, 8)}...</p>
                  </div>

                  <div className="flex items-center gap-2 flex-shrink-0">
                    <div className="relative">
                      <Input
                        placeholder="G-XXXXXXXXXX"
                        value={currentInput}
                        onChange={(e) => setGaInputs(prev => ({ ...prev, [campaign.id]: e.target.value }))}
                        className={`w-56 text-sm font-mono ${isConfigured && !hasChanges ? "border-green-300" : ""}`}
                      />
                    </div>
                    <Button
                      size="sm"
                      onClick={() => saveGA(campaign.id)}
                      disabled={isSaving || !hasChanges}
                      className="bg-purple-600 hover:bg-purple-700 disabled:opacity-50"
                    >
                      {isSaving ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <Save className="h-4 w-4" />
                      )}
                    </Button>
                    {isConfigured && (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => removeGA(campaign.id)}
                        disabled={isSaving}
                        className="text-red-600 border-red-200 hover:bg-red-50"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    )}
                  </div>
                </div>
              </Card>
            )
          })}
        </div>
      )}

      <Card className="mt-8 p-5 border-blue-200 bg-blue-50/50">
        <div className="flex items-start gap-3">
          <HelpCircle className="h-5 w-5 text-blue-600 mt-0.5 shrink-0" />
          <div className="text-sm text-blue-800">
            <p className="font-medium mb-1">Dúvidas frequentes</p>
            <ul className="space-y-2 text-blue-700">
              <li><strong>Posso usar IDs diferentes por campanha?</strong> Sim, cada campanha pode ter seu próprio ID do Google Analytics.</li>
              <li><strong>O que acontece quando alguém escaneia o QR code?</strong> Uma página intermediária rápida envia o evento para o GA e depois redireciona o usuário para o destino. O atraso é de apenas 0,4 segundo.</li>
              <li><strong>Preciso instalar algo no meu site?</strong> Não. O rastreamento é feito automaticamente no momento do scan, antes de chegar ao site de destino.</li>
              <li><strong>Os dados do QR Flow continuam funcionando?</strong> Sim. A integração com o GA é adicional &mdash; os dados de scans do QR Flow não são afetados.</li>
            </ul>
          </div>
        </div>
      </Card>
    </div>
  )
}
