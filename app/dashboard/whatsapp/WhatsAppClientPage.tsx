"use client"

import { useState, useEffect } from "react"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { MessageCircle, Phone, Bell, Save, Loader2, CheckCircle, XCircle, Plus, Trash2, Smartphone, Bot, Inbox, QrCode } from "lucide-react"
import DashboardHeader from "@/components/dashboard/DashboardHeader"
import LoadingScreen from "@/components/LoadingScreen"
import { useAuth } from "@/contexts/AuthContext"
import { swalSuccess, swalError } from "@/lib/swal"
import ChatbotTab from "@/components/whatsapp/ChatbotTab"
import ConversationsTab from "@/components/whatsapp/ConversationsTab"
import ConnectionTab from "@/components/whatsapp/ConnectionTab"

interface WhatsAppConfig {
  id: string
  phone_number: string | null
  api_provider: string
  is_connected: boolean
  notifications_enabled: boolean
  notify_on_scan: boolean
  notify_on_lead: boolean
  notify_on_milestone: boolean
  message_templates: any[]
}

type Tab = "connection" | "chatbot" | "conversations" | "notifications"

export default function WhatsAppClientPage() {
  const [activeTab, setActiveTab] = useState<Tab>("connection")
  const [isLoading, setIsLoading] = useState(true)
  const [config, setConfig] = useState<WhatsAppConfig | null>(null)
  const [phoneNumber, setPhoneNumber] = useState("")
  const [notifyOnScan, setNotifyOnScan] = useState(false)
  const [notifyOnLead, setNotifyOnLead] = useState(true)
  const [notifyOnMilestone, setNotifyOnMilestone] = useState(true)
  const [notificationsEnabled, setNotificationsEnabled] = useState(true)
  const [templates, setTemplates] = useState<{ name: string; message: string }[]>([])
  const [saving, setSaving] = useState(false)
  const { accessToken } = useAuth()
  const authHeader = (): Record<string, string> => (accessToken ? { Authorization: `Bearer ${accessToken}` } : {})

  const fetchConfig = async () => {
    const token = accessToken
    if (!token) { setIsLoading(false); return }
    try {
      const res = await fetch("/api/whatsapp", { headers: { Authorization: `Bearer ${token}` } })
      if (res.ok) {
        const data = await res.json()
        if (data.config) {
          setConfig(data.config)
          setPhoneNumber(formatPhone(data.config.phone_number || ""))
          setNotifyOnScan(data.config.notify_on_scan)
          setNotifyOnLead(data.config.notify_on_lead)
          setNotifyOnMilestone(data.config.notify_on_milestone)
          setNotificationsEnabled(data.config.notifications_enabled)
          setTemplates(data.config.message_templates || [])
        }
      }
    } catch (err) { console.error(err) }
    setIsLoading(false)
  }

  useEffect(() => { fetchConfig() }, [])

  const handleSave = async () => {
    setSaving(true)
    const token = accessToken
    if (!token) { setSaving(false); return }

    try {
      const res = await fetch("/api/whatsapp", {
        method: "POST",
        headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
        body: JSON.stringify({
          phone_number: phoneNumber.replace(/\D/g, ""),
          api_provider: "manual",
          notifications_enabled: notificationsEnabled,
          notify_on_scan: notifyOnScan,
          notify_on_lead: notifyOnLead,
          notify_on_milestone: notifyOnMilestone,
          message_templates: templates,
        }),
      })
      if (res.ok) {
        await swalSuccess("Configurações salvas!", "Suas preferências de WhatsApp foram atualizadas.")
        fetchConfig()
      } else {
        const data = await res.json()
        swalError("Erro", data.error || "Erro ao salvar configurações")
      }
    } catch (err) {
      swalError("Erro", "Erro ao salvar configurações")
    }
    setSaving(false)
  }

  const formatPhone = (value: string) => {
    const digits = value.replace(/\D/g, "").slice(0, 11)
    if (digits.length <= 2) return digits
    if (digits.length <= 7) return `(${digits.slice(0, 2)}) ${digits.slice(2)}`
    return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`
  }

  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const formatted = formatPhone(e.target.value)
    setPhoneNumber(formatted)
  }

  const addTemplate = () => setTemplates([...templates, { name: "", message: "" }])
  const updateTemplate = (index: number, field: string, value: string) => {
    const updated = [...templates]
    updated[index] = { ...updated[index], [field]: value }
    setTemplates(updated)
  }
  const removeTemplate = (index: number) => setTemplates(templates.filter((_, i) => i !== index))

  if (isLoading) return <LoadingScreen text="Carregando WhatsApp..." variant="purple" />

  const TABS: Array<{ id: Tab; label: string; icon: any }> = [
    { id: "connection",    label: "Conexão",       icon: QrCode },
    { id: "chatbot",       label: "Chatbot",       icon: Bot },
    { id: "conversations", label: "Conversas",     icon: Inbox },
    { id: "notifications", label: "Notificações",  icon: Bell },
  ]

  return (
    <div>
      <DashboardHeader />
      <div className="p-4 sm:p-6 lg:p-8 space-y-6 max-w-5xl mx-auto">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">WhatsApp</h1>
          <p className="text-slate-600 mt-1">Configure seu chatbot, gerencie conversas e ajuste notificações.</p>
        </div>

        {/* Tabs */}
        <div className="border-b border-slate-200">
          <div className="flex gap-1 overflow-x-auto -mb-px">
            {TABS.map((t) => {
              const Icon = t.icon
              const active = activeTab === t.id
              return (
                <button
                  key={t.id}
                  onClick={() => setActiveTab(t.id)}
                  className={`flex items-center gap-2 px-4 py-3 text-sm font-medium border-b-2 transition-all whitespace-nowrap ${
                    active
                      ? "border-purple-600 text-purple-700"
                      : "border-transparent text-slate-600 hover:text-slate-900 hover:border-slate-300"
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  {t.label}
                </button>
              )
            })}
          </div>
        </div>

        {/* Tab content */}
        {activeTab === "connection" && <ConnectionTab authHeader={authHeader} />}
        {activeTab === "chatbot" && <ChatbotTab authHeader={authHeader} onGoToConnection={() => setActiveTab("connection")} />}
        {activeTab === "conversations" && <ConversationsTab authHeader={authHeader} />}

        {activeTab === "notifications" && (
          <div className="space-y-6">
            <Card className="p-5 bg-gradient-to-r from-green-50 to-emerald-50 border-green-200">
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-lg bg-green-100 flex items-center justify-center flex-shrink-0 mt-0.5">
                  <MessageCircle className="h-4 w-4 text-green-600" />
                </div>
                <div className="space-y-1">
                  <h3 className="font-semibold text-green-900 text-sm">Como funciona?</h3>
                  <p className="text-xs text-green-800 leading-relaxed">
                    Configure SEU número de WhatsApp pra receber notificações automáticas quando seus QR Codes forem escaneados, novos leads forem capturados ou metas forem atingidas.
                  </p>
                </div>
              </div>
            </Card>

            <Card className="p-6">
              <h2 className="text-lg font-semibold text-slate-900 mb-4 flex items-center gap-2">
                <Phone className="h-5 w-5 text-green-600" /> Configuração do Número
              </h2>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1.5">Número do WhatsApp (com DDD)</label>
                  <div className="flex gap-3">
                    <div className="flex items-center gap-2 px-3 bg-slate-100 rounded-lg border border-slate-200">
                      <span className="text-sm text-slate-600">🇧🇷 +55</span>
                    </div>
                    <input type="tel" value={phoneNumber} onChange={handlePhoneChange} placeholder="(11) 99999-9999" className="flex-1 px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent" />
                  </div>
                  <p className="text-xs text-slate-500 mt-1">Este número receberá as notificações via WhatsApp</p>
                </div>
                <div className="flex items-center gap-3">
                  <Badge className={config?.is_connected ? "bg-green-100 text-green-700 border-green-200" : "bg-slate-100 text-slate-600 border-slate-200"}>
                    {config?.is_connected ? <><CheckCircle className="h-3 w-3 mr-1" /> Conectado</> : <><XCircle className="h-3 w-3 mr-1" /> Não conectado</>}
                  </Badge>
                </div>
              </div>
            </Card>

            <Card className="p-6">
              <h2 className="text-lg font-semibold text-slate-900 mb-4 flex items-center gap-2">
                <Bell className="h-5 w-5 text-green-600" /> Preferências de Notificação
              </h2>
              <div className="space-y-4">
                <label className="flex items-center justify-between p-3 rounded-lg border border-slate-200 hover:bg-slate-50 cursor-pointer">
                  <div className="flex items-center gap-3">
                    <Smartphone className="h-5 w-5 text-slate-600" />
                    <div>
                      <p className="text-sm font-medium text-slate-900">Notificações ativas</p>
                      <p className="text-xs text-slate-500">Ativar ou desativar todas as notificações</p>
                    </div>
                  </div>
                  <input type="checkbox" checked={notificationsEnabled} onChange={(e) => setNotificationsEnabled(e.target.checked)} className="rounded text-green-600 focus:ring-green-500 h-5 w-5" />
                </label>
                <label className="flex items-center justify-between p-3 rounded-lg border border-slate-200 hover:bg-slate-50 cursor-pointer">
                  <div>
                    <p className="text-sm font-medium text-slate-900">Notificar ao escanear QR Code</p>
                    <p className="text-xs text-slate-500">Receber mensagem quando alguém escanear seus QR Codes</p>
                  </div>
                  <input type="checkbox" checked={notifyOnScan} onChange={(e) => setNotifyOnScan(e.target.checked)} className="rounded text-green-600 focus:ring-green-500 h-5 w-5" />
                </label>
                <label className="flex items-center justify-between p-3 rounded-lg border border-slate-200 hover:bg-slate-50 cursor-pointer">
                  <div>
                    <p className="text-sm font-medium text-slate-900">Notificar novo lead</p>
                    <p className="text-xs text-slate-500">Receber mensagem quando um novo lead for capturado</p>
                  </div>
                  <input type="checkbox" checked={notifyOnLead} onChange={(e) => setNotifyOnLead(e.target.checked)} className="rounded text-green-600 focus:ring-green-500 h-5 w-5" />
                </label>
                <label className="flex items-center justify-between p-3 rounded-lg border border-slate-200 hover:bg-slate-50 cursor-pointer">
                  <div>
                    <p className="text-sm font-medium text-slate-900">Notificar metas atingidas</p>
                    <p className="text-xs text-slate-500">Receber mensagem ao atingir marcos (100, 500, 1000 scans)</p>
                  </div>
                  <input type="checkbox" checked={notifyOnMilestone} onChange={(e) => setNotifyOnMilestone(e.target.checked)} className="rounded text-green-600 focus:ring-green-500 h-5 w-5" />
                </label>
              </div>
            </Card>

            <Card className="p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-semibold text-slate-900 flex items-center gap-2">
                  <MessageCircle className="h-5 w-5 text-green-600" /> Templates de Mensagem
                </h2>
                <Button onClick={addTemplate} variant="outline" size="sm">
                  <Plus className="h-4 w-4 mr-1" /> Adicionar
                </Button>
              </div>
              {templates.length === 0 ? (
                <div className="text-center py-8 text-slate-500">
                  <MessageCircle className="h-10 w-10 mx-auto text-slate-300 mb-2" />
                  <p className="text-sm">Nenhum template criado</p>
                  <p className="text-xs text-slate-400 mt-1">Templates são usados nas automações de marketing</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {templates.map((template, index) => (
                    <div key={index} className="p-4 border border-slate-200 rounded-lg space-y-3">
                      <div className="flex items-center justify-between">
                        <input type="text" value={template.name} onChange={(e) => updateTemplate(index, "name", e.target.value)} placeholder="Nome do template" className="text-sm font-medium border-0 focus:ring-0 p-0 text-slate-900 bg-transparent" />
                        <button onClick={() => removeTemplate(index)} className="p-1 hover:bg-red-50 rounded"><Trash2 className="h-4 w-4 text-red-500" /></button>
                      </div>
                      <textarea value={template.message} onChange={(e) => updateTemplate(index, "message", e.target.value)} placeholder="Olá {nome}! Obrigado por se cadastrar..." rows={3} className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm resize-none" />
                      <p className="text-xs text-slate-400">Variáveis: {"{nome}"}, {"{email}"}, {"{telefone}"}, {"{campanha}"}, {"{scans}"}</p>
                    </div>
                  ))}
                </div>
              )}
            </Card>

            <Button onClick={handleSave} disabled={saving} className="w-full bg-green-600 hover:bg-green-700" size="lg">
              {saving ? <><Loader2 className="h-4 w-4 mr-2 animate-spin" /> Salvando...</> : <><Save className="h-4 w-4 mr-2" /> Salvar Configurações</>}
            </Button>
          </div>
        )}
      </div>
    </div>
  )
}
