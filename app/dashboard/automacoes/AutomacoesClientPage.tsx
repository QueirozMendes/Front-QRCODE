"use client"

import { useState, useEffect } from "react"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Zap, Plus, Trash2, X, Loader2, Play, Pause, Mail, MessageCircle, Webhook, Bell, Tag, FolderInput, QrCode, Users, FileText, Clock } from "lucide-react"
import DashboardHeader from "@/components/dashboard/DashboardHeader"
import LoadingScreen from "@/components/LoadingScreen"
import { useAuth } from "@/contexts/AuthContext"
import { createBrowserClient } from "@/lib/supabase/client"
import { swalSuccess, swalError } from "@/lib/swal"

interface Automation {
  id: string
  name: string
  description: string | null
  status: string
  trigger_type: string
  trigger_config: any
  action_type: string
  action_config: any
  executions_count: number
  last_executed_at: string | null
  created_at: string
}

const TRIGGERS = [
  { value: "scan", label: "QR Code escaneado", icon: QrCode, description: "Quando alguém escaneia um QR Code" },
  { value: "lead_captured", label: "Lead capturado", icon: Users, description: "Quando um novo lead é registrado" },
  { value: "scan_milestone", label: "Meta de scans atingida", icon: Zap, description: "Quando o QR Code atinge X scans" },
  { value: "form_submitted", label: "Formulário enviado", icon: FileText, description: "Quando alguém preenche um formulário" },
  { value: "campaign_created", label: "Campanha criada", icon: FolderInput, description: "Quando uma nova campanha é criada" },
  { value: "schedule", label: "Agendamento", icon: Clock, description: "Executar em horários programados" },
]

const ACTIONS = [
  { value: "send_email", label: "Enviar email", icon: Mail, description: "Enviar email automático" },
  { value: "send_whatsapp", label: "Enviar WhatsApp", icon: MessageCircle, description: "Enviar mensagem via WhatsApp" },
  { value: "webhook", label: "Chamar Webhook", icon: Webhook, description: "Enviar dados para URL externa" },
  { value: "notify_team", label: "Notificar equipe", icon: Bell, description: "Enviar notificação para a equipe" },
  { value: "tag_lead", label: "Marcar lead", icon: Tag, description: "Adicionar tag ao lead" },
  { value: "move_folder", label: "Mover para pasta", icon: FolderInput, description: "Mover QR Code para uma pasta" },
]

export default function AutomacoesClientPage() {
  const [isLoading, setIsLoading] = useState(true)
  const [automations, setAutomations] = useState<Automation[]>([])
  const [showCreate, setShowCreate] = useState(false)
  const [name, setName] = useState("")
  const [description, setDescription] = useState("")
  const [triggerType, setTriggerType] = useState("")
  const [actionType, setActionType] = useState("")
  const [triggerConfig, setTriggerConfig] = useState<any>({})
  const [actionConfig, setActionConfig] = useState<any>({})
  const [saving, setSaving] = useState(false)
  const [step, setStep] = useState(1)
  const { accessToken } = useAuth()

  const getToken = async () => {
    if (accessToken) return accessToken
    const supabase = createBrowserClient()
    const { data: { session } } = await supabase.auth.getSession()
    return session?.access_token || null
  }

  const fetchAutomations = async () => {
    const token = await getToken()
    if (!token) { setIsLoading(false); return }
    try {
      const res = await fetch("/api/automations", { headers: { Authorization: `Bearer ${token}` } })
      if (res.ok) {
        const data = await res.json()
        setAutomations(data.automations || [])
      }
    } catch (err) { console.error(err) }
    setIsLoading(false)
  }

  useEffect(() => { fetchAutomations() }, [])

  const handleCreate = async () => {
    if (!name.trim() || !triggerType || !actionType) return
    setSaving(true)
    const token = await getToken()
    if (!token) { setSaving(false); return }

    try {
      const res = await fetch("/api/automations", {
        method: "POST",
        headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
        body: JSON.stringify({ name: name.trim(), description, trigger_type: triggerType, trigger_config: triggerConfig, action_type: actionType, action_config: actionConfig }),
      })
      if (res.ok) {
        await swalSuccess("Automação criada!", "Sua automação está ativa e funcionando.")
        setShowCreate(false)
        resetForm()
        fetchAutomations()
      } else {
        const data = await res.json()
        swalError("Erro", data.error || "Erro ao criar automação")
      }
    } catch (err) {
      swalError("Erro", "Erro ao criar automação")
    }
    setSaving(false)
  }

  const toggleStatus = async (automation: Automation) => {
    const token = await getToken()
    if (!token) return
    const newStatus = automation.status === "active" ? "paused" : "active"
    try {
      await fetch("/api/automations", {
        method: "PUT",
        headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
        body: JSON.stringify({ id: automation.id, status: newStatus }),
      })
      fetchAutomations()
    } catch (err) { console.error(err) }
  }

  const handleDelete = async (automation: Automation) => {
    if (!confirm(`Excluir a automação "${automation.name}"?`)) return
    const token = await getToken()
    if (!token) return
    try {
      await fetch(`/api/automations?id=${automation.id}`, { method: "DELETE", headers: { Authorization: `Bearer ${token}` } })
      swalSuccess("Automação excluída!", "")
      fetchAutomations()
    } catch (err) {
      swalError("Erro", "Erro ao excluir automação")
    }
  }

  const resetForm = () => {
    setName(""); setDescription(""); setTriggerType(""); setActionType("")
    setTriggerConfig({}); setActionConfig({}); setStep(1)
  }

  const getTriggerLabel = (type: string) => TRIGGERS.find((t) => t.value === type)?.label || type
  const getActionLabel = (type: string) => ACTIONS.find((a) => a.value === type)?.label || type

  if (isLoading) return <LoadingScreen text="Carregando automações..." variant="purple" />

  return (
    <div>
      <DashboardHeader />
      <div className="p-4 sm:p-6 lg:p-8 space-y-6 max-w-7xl mx-auto">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">Automações de Marketing</h1>
            <p className="text-slate-600 mt-1">Configure ações automáticas baseadas em eventos</p>
          </div>
          <Button onClick={() => { resetForm(); setShowCreate(true) }} className="bg-purple-600 hover:bg-purple-700">
            <Plus className="h-4 w-4 mr-2" /> Nova Automação
          </Button>
        </div>

        <Card className="p-5 bg-gradient-to-r from-purple-50 to-violet-50 border-purple-200">
          <div className="flex items-start gap-3">
            <div className="w-8 h-8 rounded-lg bg-purple-100 flex items-center justify-center flex-shrink-0 mt-0.5">
              <Zap className="h-4 w-4 text-purple-600" />
            </div>
            <div className="space-y-1">
              <h3 className="font-semibold text-purple-900 text-sm">Como funcionam as automações?</h3>
              <p className="text-xs text-purple-800 leading-relaxed">
                Crie regras automáticas que são executadas quando eventos específicos acontecem. Por exemplo: "Quando um lead for capturado, enviar email de boas-vindas" ou "Quando um QR Code atingir 100 scans, notificar a equipe". Combine gatilhos e ações para criar fluxos poderosos.
              </p>
            </div>
          </div>
        </Card>

        {automations.length === 0 ? (
          <Card className="p-12 text-center">
            <Zap className="h-16 w-16 mx-auto text-slate-300 mb-4" />
            <h2 className="text-xl font-semibold text-slate-700 mb-2">Nenhuma automação configurada</h2>
            <p className="text-slate-500 mb-6">Crie sua primeira automação para automatizar tarefas repetitivas</p>
            <Button onClick={() => { resetForm(); setShowCreate(true) }} className="bg-purple-600 hover:bg-purple-700">
              <Plus className="h-4 w-4 mr-2" /> Criar Primeira Automação
            </Button>
          </Card>
        ) : (
          <div className="space-y-4">
            {automations.map((auto) => (
              <Card key={auto.id} className="p-5">
                <div className="flex items-start justify-between">
                  <div className="flex items-start gap-4 flex-1">
                    <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${auto.status === "active" ? "bg-green-100" : "bg-slate-100"}`}>
                      <Zap className={`h-5 w-5 ${auto.status === "active" ? "text-green-600" : "text-slate-400"}`} />
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <h3 className="font-semibold text-slate-900">{auto.name}</h3>
                        <Badge className={auto.status === "active" ? "bg-green-100 text-green-700" : "bg-slate-100 text-slate-600"}>
                          {auto.status === "active" ? "Ativa" : "Pausada"}
                        </Badge>
                      </div>
                      {auto.description && <p className="text-sm text-slate-600 mb-2">{auto.description}</p>}
                      <div className="flex flex-wrap items-center gap-2 text-xs">
                        <Badge variant="outline" className="text-purple-600 border-purple-200">
                          Gatilho: {getTriggerLabel(auto.trigger_type)}
                        </Badge>
                        <span className="text-slate-400">→</span>
                        <Badge variant="outline" className="text-blue-600 border-blue-200">
                          Ação: {getActionLabel(auto.action_type)}
                        </Badge>
                        <span className="text-slate-400 ml-2">{auto.executions_count} execuções</span>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-1">
                    <button onClick={() => toggleStatus(auto)} className="p-2 hover:bg-slate-100 rounded-lg" title={auto.status === "active" ? "Pausar" : "Ativar"}>
                      {auto.status === "active" ? <Pause className="h-4 w-4 text-amber-500" /> : <Play className="h-4 w-4 text-green-500" />}
                    </button>
                    <button onClick={() => handleDelete(auto)} className="p-2 hover:bg-red-50 rounded-lg" title="Excluir">
                      <Trash2 className="h-4 w-4 text-red-500" />
                    </button>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>

      {showCreate && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <Card className="w-full max-w-2xl p-6 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-lg font-semibold">Nova Automação</h2>
                <p className="text-xs text-slate-500">Passo {step} de 3</p>
              </div>
              <button onClick={() => setShowCreate(false)} className="p-1 hover:bg-slate-100 rounded"><X className="h-5 w-5" /></button>
            </div>

            {step === 1 && (
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1.5">Nome da Automação *</label>
                  <input type="text" value={name} onChange={(e) => setName(e.target.value)} placeholder="Ex: Boas-vindas ao novo lead" className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1.5">Descrição (opcional)</label>
                  <textarea value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Descreva o que esta automação faz..." rows={2} className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent resize-none" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">Quando isso acontecer (Gatilho) *</label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {TRIGGERS.map((trigger) => {
                      const Icon = trigger.icon
                      return (
                        <button key={trigger.value} onClick={() => setTriggerType(trigger.value)} className={`flex items-start gap-3 p-3 rounded-lg border-2 transition-all text-left ${triggerType === trigger.value ? "border-purple-600 bg-purple-50" : "border-slate-200 hover:border-slate-300"}`}>
                          <Icon className="h-5 w-5 text-purple-600 mt-0.5" />
                          <div>
                            <p className="text-sm font-medium text-slate-900">{trigger.label}</p>
                            <p className="text-xs text-slate-500">{trigger.description}</p>
                          </div>
                        </button>
                      )
                    })}
                  </div>
                </div>
                <Button onClick={() => setStep(2)} disabled={!name.trim() || !triggerType} className="w-full bg-purple-600 hover:bg-purple-700">
                  Próximo: Escolher Ação
                </Button>
              </div>
            )}

            {step === 2 && (
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">Executar esta ação *</label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {ACTIONS.map((action) => {
                      const Icon = action.icon
                      return (
                        <button key={action.value} onClick={() => setActionType(action.value)} className={`flex items-start gap-3 p-3 rounded-lg border-2 transition-all text-left ${actionType === action.value ? "border-purple-600 bg-purple-50" : "border-slate-200 hover:border-slate-300"}`}>
                          <Icon className="h-5 w-5 text-blue-600 mt-0.5" />
                          <div>
                            <p className="text-sm font-medium text-slate-900">{action.label}</p>
                            <p className="text-xs text-slate-500">{action.description}</p>
                          </div>
                        </button>
                      )
                    })}
                  </div>
                </div>

                {actionType === "send_email" && (
                  <div className="space-y-3 p-4 bg-slate-50 rounded-lg">
                    <h4 className="text-sm font-medium text-slate-700">Configurar Email</h4>
                    <input type="text" value={actionConfig.subject || ""} onChange={(e) => setActionConfig({ ...actionConfig, subject: e.target.value })} placeholder="Assunto do email" className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm" />
                    <textarea value={actionConfig.body || ""} onChange={(e) => setActionConfig({ ...actionConfig, body: e.target.value })} placeholder="Corpo do email..." rows={3} className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm resize-none" />
                  </div>
                )}

                {actionType === "send_whatsapp" && (
                  <div className="space-y-3 p-4 bg-slate-50 rounded-lg">
                    <h4 className="text-sm font-medium text-slate-700">Configurar WhatsApp</h4>
                    <textarea value={actionConfig.message || ""} onChange={(e) => setActionConfig({ ...actionConfig, message: e.target.value })} placeholder="Mensagem do WhatsApp..." rows={3} className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm resize-none" />
                  </div>
                )}

                {actionType === "webhook" && (
                  <div className="space-y-3 p-4 bg-slate-50 rounded-lg">
                    <h4 className="text-sm font-medium text-slate-700">Configurar Webhook</h4>
                    <input type="url" value={actionConfig.url || ""} onChange={(e) => setActionConfig({ ...actionConfig, url: e.target.value })} placeholder="https://seu-endpoint.com/webhook" className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm" />
                  </div>
                )}

                <div className="flex gap-3">
                  <Button variant="outline" onClick={() => setStep(1)} className="flex-1">Voltar</Button>
                  <Button onClick={() => setStep(3)} disabled={!actionType} className="flex-1 bg-purple-600 hover:bg-purple-700">Próximo: Revisar</Button>
                </div>
              </div>
            )}

            {step === 3 && (
              <div className="space-y-4">
                <div className="p-4 bg-slate-50 rounded-lg space-y-3">
                  <h4 className="text-sm font-medium text-slate-900">Resumo da Automação</h4>
                  <div className="flex items-center gap-2">
                    <Badge className="bg-purple-100 text-purple-700">Gatilho</Badge>
                    <span className="text-sm text-slate-700">{getTriggerLabel(triggerType)}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-slate-400 ml-4">↓</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge className="bg-blue-100 text-blue-700">Ação</Badge>
                    <span className="text-sm text-slate-700">{getActionLabel(actionType)}</span>
                  </div>
                </div>
                <div className="flex gap-3">
                  <Button variant="outline" onClick={() => setStep(2)} className="flex-1">Voltar</Button>
                  <Button onClick={handleCreate} disabled={saving} className="flex-1 bg-purple-600 hover:bg-purple-700">
                    {saving ? <><Loader2 className="h-4 w-4 mr-2 animate-spin" /> Criando...</> : <><Zap className="h-4 w-4 mr-2" /> Criar Automação</>}
                  </Button>
                </div>
              </div>
            )}
          </Card>
        </div>
      )}
    </div>
  )
}
