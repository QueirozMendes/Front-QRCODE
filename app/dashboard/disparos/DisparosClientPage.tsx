"use client"

import { useState, useEffect, useCallback, useRef } from "react"
import { useAuth } from "@/contexts/AuthContext"
import DashboardHeader from "@/components/dashboard/DashboardHeader"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { swalSuccess, swalError } from "@/lib/swal"
import {
  Send, Plus, Settings, CheckCircle, XCircle, Clock, Loader2,
  MessageSquare, Users, Zap, ChevronRight, X, RefreshCw,
  AlertCircle, Play, Wifi, WifiOff, Trash2, Eye, QrCode,
  SmartphoneNfc, LogOut, Pencil, ImagePlus, Image
} from "lucide-react"

interface WaInstance {
  id: string
  name: string
  instance_name: string
  api_url: string
  status: string
  connected_phone: string | null
}

interface ContactList {
  id: string
  name: string
  contact_count: string
}

interface Broadcast {
  id: string
  list_name: string
  instance_name: string
  template_message: string
  status: string
  total_contacts: number
  sent_count: number
  error_count: number
  delay_seconds: number
  started_at: string | null
  finished_at: string | null
  created_at: string
  image_url?: string | null
}

interface BroadcastLog {
  id: string
  phone: string
  name: string | null
  status: string
  error_message: string | null
  sent_at: string | null
}

export default function DisparosClientPage() {
  const { accessToken, user } = useAuth()
  const [instances, setInstances] = useState<WaInstance[]>([])
  const [lists, setLists] = useState<ContactList[]>([])
  const [broadcasts, setBroadcasts] = useState<Broadcast[]>([])
  const [loading, setLoading] = useState(true)

  const [showNewInstance, setShowNewInstance] = useState(false)
  const [instanceName, setInstanceName] = useState("")
  const [instanceSlug, setInstanceSlug] = useState("")
  const [apiUrl, setApiUrl] = useState("")
  const [apiKey, setApiKey] = useState("")
  const [savingInstance, setSavingInstance] = useState(false)
  const [checkingStatus, setCheckingStatus] = useState<string | null>(null)

  const [internalConnected, setInternalConnected] = useState(false)
  const [internalPhone, setInternalPhone] = useState<string | null>(null)
  const [qrCode, setQrCode] = useState<string | null>(null)
  const [qrLoading, setQrLoading] = useState(false)
  const [showQR, setShowQR] = useState(false)
  const [settingUp, setSettingUp] = useState(false)
  const qrPollRef = useRef<NodeJS.Timeout | null>(null)

  const [showNewBroadcast, setShowNewBroadcast] = useState(false)
  const [selectedInstanceId, setSelectedInstanceId] = useState("")
  const [selectedListId, setSelectedListId] = useState("")
  const [message, setMessage] = useState("")
  const [delay, setDelay] = useState(10)
  const [imageUrl, setImageUrl] = useState<string | null>(null)
  const [savingBroadcast, setSavingBroadcast] = useState(false)
  const [sending, setSending] = useState<string | null>(null)

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    if (file.size > 5 * 1024 * 1024) { swalError("Imagem muito grande", "O tamanho máximo é 5MB"); return }
    const reader = new FileReader()
    reader.onload = (ev) => setImageUrl(ev.target?.result as string)
    reader.readAsDataURL(file)
  }

  const [viewLogs, setViewLogs] = useState<Broadcast | null>(null)
  const [logs, setLogs] = useState<BroadcastLog[]>([])
  const [logsLoading, setLogsLoading] = useState(false)
  const [showQrModal, setShowQrModal] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editingText, setEditingText] = useState("")
  const [savingEdit, setSavingEdit] = useState(false)

  const [confirmState, setConfirmState] = useState<{ open: boolean; message: string; resolve: ((v: boolean) => void) | null }>({ open: false, message: "", resolve: null })
  const showConfirm = (message: string): Promise<boolean> => new Promise(resolve => setConfirmState({ open: true, message, resolve }))
  const handleConfirmOk = () => { confirmState.resolve?.(true); setConfirmState({ open: false, message: "", resolve: null }) }
  const handleConfirmCancel = () => { confirmState.resolve?.(false); setConfirmState({ open: false, message: "", resolve: null }) }

  const headers = { Authorization: `Bearer ${accessToken}`, "Content-Type": "application/json" }
  // Multi-tenant: every user has their own WhatsApp instance.
  const isCEO = true

  const fetchInternalStatus = useCallback(async () => {
    if (!accessToken) return
    const res = await fetch("/api/wa-status", { headers })
    if (res.ok) {
      const d = await res.json()
      setInternalConnected(d.connected)
      setInternalPhone(d.phone)
    }
  }, [accessToken])

  const fetchQR = useCallback(async (reset = false) => {
    if (!accessToken) return
    setQrLoading(true)
    const url = reset ? "/api/wa-qr?reset=true" : "/api/wa-qr"
    const res = await fetch(url, { headers })
    if (res.ok) {
      const d = await res.json()
      if (d.connected) {
        setInternalConnected(true)
        setQrCode(null)
        setShowQR(false)
        if (qrPollRef.current) { clearInterval(qrPollRef.current); qrPollRef.current = null }
        fetchAll()
      } else if (d.qr) {
        setQrCode(d.qr)
        setInternalConnected(false)
      }
    }
    setQrLoading(false)
  }, [accessToken])

  const startQRScan = async () => {
    setShowQR(true)
    await fetchQR()
    qrPollRef.current = setInterval(async () => {
      await fetchQR()
    }, 5000)
  }

  const stopQRScan = () => {
    setShowQR(false)
    setQrCode(null)
    if (qrPollRef.current) { clearInterval(qrPollRef.current); qrPollRef.current = null }
  }

  const handleDisconnectInternal = async () => {
    if (!await showConfirm("Desconectar o WhatsApp interno?")) return
    await fetch("/api/wa-status", { method: "DELETE", headers })
    setInternalConnected(false)
    setInternalPhone(null)
    fetchAll()
  }

  const fetchAll = useCallback(async () => {
    const [instRes, listRes, bcRes] = await Promise.all([
      fetch("/api/whatsapp-instances", { headers }),
      fetch("/api/contacts/lists", { headers }),
      fetch("/api/broadcasts", { headers }),
    ])
    if (instRes.ok) setInstances((await instRes.json()).instances || [])
    if (listRes.ok) setLists((await listRes.json()).lists || [])
    if (bcRes.ok) setBroadcasts((await bcRes.json()).broadcasts || [])
    setLoading(false)
  }, [accessToken])

  const runCEOSetup = useCallback(async () => {
    if (!accessToken) return
    const res = await fetch("/api/setup-internal", { method: "POST", headers })
    if (res.ok) {
      await fetchAll()
      if (isCEO) fetchInternalStatus()
    }
  }, [accessToken, isCEO])

  useEffect(() => {
    if (!accessToken) return
    fetchAll()
    return () => { if (qrPollRef.current) clearInterval(qrPollRef.current) }
  }, [accessToken])

  // Ensure tables exist + CEO auto-setup when user role is known
  useEffect(() => {
    if (!accessToken || !user) return
    if (isCEO) {
      fetchInternalStatus()
      setSettingUp(true)
    }
    fetch("/api/setup-internal", { method: "POST", headers })
      .then(() => fetchAll())
      .catch(() => {})
      .finally(() => { if (isCEO) setSettingUp(false) })
  }, [accessToken, user?.id])

  useEffect(() => {
    const hasSending = broadcasts.some(b => b.status === "sending")
    if (!hasSending) return
    const interval = setInterval(() => {
      fetch("/api/broadcasts", { headers }).then(r => r.json()).then(d => setBroadcasts(d.broadcasts || []))
    }, 3000)
    return () => clearInterval(interval)
  }, [broadcasts])

  const handleCheckStatus = async (id: string, isInternal?: boolean) => {
    if (isInternal) {
      await fetchInternalStatus()
      if (internalConnected) {
        swalSuccess("Conectado!", `Número: ${internalPhone || "conectado"}`)
      } else {
        swalError("Desconectado", "Escaneie o QR Code para conectar o WhatsApp.")
      }
      return
    }
    setCheckingStatus(id)
    const res = await fetch(`/api/whatsapp-instances/status?id=${id}`, { headers })
    const data = await res.json()
    if (data.connected) {
      await swalSuccess("Conectado!", `Número: ${data.phone || "desconhecido"}`)
    } else {
      swalError("Desconectado", "A instância não está conectada ao WhatsApp. Verifique a Evolution API.")
    }
    fetchAll()
    setCheckingStatus(null)
  }

  const handleDeleteInstance = async (id: string) => {
    if (!await showConfirm("Remover esta instância?")) return
    await fetch(`/api/whatsapp-instances?id=${id}`, { method: "DELETE", headers })
    fetchAll()
  }

  const handleSaveInstance = async () => {
    if (!instanceName || !instanceSlug || !apiUrl || !apiKey) {
      swalError("Erro", "Preencha todos os campos")
      return
    }
    setSavingInstance(true)
    const res = await fetch("/api/whatsapp-instances", {
      method: "POST",
      headers,
      body: JSON.stringify({ name: instanceName, instance_name: instanceSlug, api_url: apiUrl, api_key: apiKey }),
    })
    if (res.ok) {
      await swalSuccess("Instância salva!", "Clique em verificar para testar a conexão.")
      setShowNewInstance(false)
      setInstanceName(""); setInstanceSlug(""); setApiUrl(""); setApiKey("")
      fetchAll()
    } else {
      const d = await res.json(); swalError("Erro", d.error)
    }
    setSavingInstance(false)
  }

  const handleCreateBroadcast = async () => {
    if (!selectedInstanceId || !selectedListId || !message.trim()) {
      swalError("Erro", "Selecione instância, lista e escreva a mensagem")
      return
    }
    setSavingBroadcast(true)
    const res = await fetch("/api/broadcasts", {
      method: "POST",
      headers,
      body: JSON.stringify({ instance_id: selectedInstanceId, list_id: selectedListId, template_message: message, delay_seconds: delay, image_url: imageUrl }),
    })
    if (res.ok) {
      await swalSuccess("Disparo criado!", "Clique em Enviar para iniciar o disparo.")
      setShowNewBroadcast(false)
      setSelectedInstanceId(""); setSelectedListId(""); setMessage(""); setDelay(3); setImageUrl(null)
      fetchAll()
    } else {
      const d = await res.json(); swalError("Erro", d.error)
    }
    setSavingBroadcast(false)
  }

  const handleSend = async (broadcastId: string) => {
    if (!await showConfirm("Iniciar o disparo agora? As mensagens serão enviadas para todos os contatos da lista.")) return
    setSending(broadcastId)
    const res = await fetch("/api/broadcasts/send", {
      method: "POST",
      headers,
      body: JSON.stringify({ broadcast_id: broadcastId }),
    })
    if (res.ok) {
      await swalSuccess("Disparo iniciado!", "As mensagens estão sendo enviadas. Acompanhe o progresso abaixo.")
      fetchAll()
    } else {
      const d = await res.json(); swalError("Erro", d.error)
    }
    setSending(null)
  }

  const handleViewLogs = async (broadcast: Broadcast) => {
    setViewLogs(broadcast)
    setLogsLoading(true)
    const res = await fetch(`/api/broadcasts/logs?broadcast_id=${broadcast.id}`, { headers })
    if (res.ok) { const d = await res.json(); setLogs(d.logs || []) }
    setLogsLoading(false)
  }

  const handleDeleteBroadcast = async (id: string) => {
    if (!await showConfirm("Excluir este disparo e seu histórico?")) return
    await fetch(`/api/broadcasts?id=${id}`, { method: "DELETE", headers })
    fetchAll()
  }

  const handleSaveEdit = async (id: string) => {
    if (!editingText.trim()) return
    setSavingEdit(true)
    const res = await fetch("/api/broadcasts", {
      method: "PATCH",
      headers,
      body: JSON.stringify({ id, template_message: editingText }),
    })
    if (res.ok) {
      setBroadcasts(prev => prev.map(b => b.id === id ? { ...b, template_message: editingText } : b))
      setEditingId(null)
    }
    setSavingEdit(false)
  }

  const statusBadge = (status: string, sent: number, total: number) => {
    switch (status) {
      case "ready": return <Badge className="bg-blue-100 text-blue-700 border-blue-200">Pronto</Badge>
      case "sending": return <Badge className="bg-amber-100 text-amber-700 border-amber-200 flex items-center gap-1"><Loader2 className="h-3 w-3 animate-spin" /> Enviando {sent}/{total}</Badge>
      case "finished": return <Badge className="bg-green-100 text-green-700 border-green-200"><CheckCircle className="h-3 w-3 mr-1" /> Concluído</Badge>
      case "error": return <Badge className="bg-red-100 text-red-700 border-red-200"><XCircle className="h-3 w-3 mr-1" /> Erro</Badge>
      default: return <Badge className="bg-slate-100 text-slate-600">Rascunho</Badge>
    }
  }

  const variables = ["{nome}", "{telefone}", "{email}"]

  return (
    <div>
      <DashboardHeader />
      <div className="p-4 sm:p-6 lg:p-8 space-y-6 max-w-5xl mx-auto">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">Disparos WhatsApp</h1>
            <p className="text-slate-600 mt-1">Envie mensagens em massa para suas listas de contatos</p>
          </div>
          <div className="flex items-center gap-2">
            {isCEO && !internalConnected && (
              <Button
                onClick={() => { setShowQrModal(true); startQRScan() }}
                variant="outline"
                className="border-green-400 text-green-700 bg-white hover:bg-green-600 hover:text-slate-900 hover:border-green-600 gap-2"
              >
                <QrCode className="h-4 w-4" /> Conectar WhatsApp
              </Button>
            )}
            {isCEO && internalConnected && (
              <div className="flex items-center gap-1.5 px-3 py-2 bg-green-100 rounded-lg text-xs text-green-800 font-semibold">
                <CheckCircle className="h-3.5 w-3.5 text-green-600" /> WhatsApp conectado
              </div>
            )}
            <Button onClick={() => setShowNewBroadcast(true)} className="bg-green-600 hover:bg-green-700" disabled={instances.length === 0 || lists.length === 0}>
              <Send className="h-4 w-4 mr-2" /> Novo Disparo
            </Button>
          </div>
        </div>

        <Card className="p-4 bg-gradient-to-r from-green-50 to-emerald-50 border-green-200">
          <div className="flex items-start gap-3">
            <div className="w-8 h-8 rounded-lg bg-green-100 flex items-center justify-center shrink-0 mt-0.5">
              <Zap className="h-4 w-4 text-green-600" />
            </div>
            <div className="text-xs text-green-800 space-y-1">
              <p className="font-semibold text-green-900 text-sm">Como usar os Disparos</p>
              <p><span className="font-bold text-green-700">Passo 1:</span> Conecte um WhatsApp clicando em <strong>"Conectar WhatsApp"</strong> e escaneie o QR Code com seu celular</p>
              <p><span className="font-bold text-green-700">Passo 2:</span> Adicione seus contatos em <strong>Contatos</strong> no menu lateral — importe via CSV ou cadastre manualmente</p>
              <p><span className="font-bold text-green-700">Passo 3:</span> Clique em <strong>"Novo Disparo"</strong>, escolha a lista, escreva a mensagem e clique em <Play className="h-3 w-3 inline" /> para enviar</p>
              <p className="text-green-700 pt-0.5">Variáveis disponíveis: <span className="font-mono bg-green-100 px-1 rounded">{"{nome}"}</span> <span className="font-mono bg-green-100 px-1 rounded">{"{telefone}"}</span> <span className="font-mono bg-green-100 px-1 rounded">{"{email}"}</span></p>
            </div>
          </div>
        </Card>

        <div>
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-semibold text-slate-900 flex items-center gap-2">
              <Settings className="h-4 w-4 text-slate-600" /> WhatsApp Conectado ({instances.length})
            </h2>
            <Button onClick={() => setShowNewInstance(true)} size="sm" variant="outline">
              <Plus className="h-4 w-4 mr-1.5" /> Evolution API externa
            </Button>
          </div>

          {instances.length === 0 ? (
            <Card className="p-6 border-dashed text-center">
              <WifiOff className="h-10 w-10 mx-auto text-slate-300 mb-2" />
              <p className="text-sm text-slate-500 font-medium">
                {settingUp ? "Configurando instância interna…" : "Nenhum WhatsApp conectado"}
              </p>
              {isCEO && !settingUp && (
                <Button
                  size="sm"
                  variant="outline"
                  className="mt-3 text-xs"
                  onClick={() => {
                    setSettingUp(true)
                    fetch("/api/setup-internal", { method: "POST", headers })
                      .then(() => fetchAll())
                      .catch(() => {})
                      .finally(() => setSettingUp(false))
                  }}
                >
                  Configurar instância interna
                </Button>
              )}
            </Card>
          ) : (
            <div className="grid sm:grid-cols-2 gap-3">
              {instances.map(inst => {
                const isInternal = inst.api_url === "__internal__"
                const connected = isInternal ? internalConnected : inst.status === "connected"
                const phone = isInternal ? internalPhone : inst.connected_phone

                return (
                  <Card key={inst.id} className={`p-4 ${isInternal ? "border-green-200 bg-gradient-to-br from-green-50 to-emerald-50" : ""}`}>
                    <div className="flex items-start justify-between">
                      <div className="flex items-center gap-3">
                        <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${connected ? "bg-green-100" : "bg-slate-100"}`}>
                          {isInternal
                            ? <SmartphoneNfc className={`h-4 w-4 ${connected ? "text-green-600" : "text-slate-400"}`} />
                            : connected ? <Wifi className="h-4 w-4 text-green-600" /> : <WifiOff className="h-4 w-4 text-slate-400" />}
                        </div>
                        <div>
                          <div className="flex items-center gap-1.5">
                            <p className="font-semibold text-slate-900 text-sm">{inst.name}</p>
                            {isInternal && <Badge className="text-[10px] px-1.5 py-0 bg-purple-100 text-purple-700 border-purple-200">Interno</Badge>}
                          </div>
                          {phone && <p className="text-xs text-green-600 font-semibold mt-0.5">{phone}</p>}
                          {!phone && <p className="text-xs text-slate-500 mt-0.5">{connected ? "Conectado" : isInternal ? "Escaneie o QR Code" : "Desconectado"}</p>}
                        </div>
                      </div>
                      <Badge className={connected ? "bg-green-100 text-green-700 border-green-200" : "bg-slate-100 text-slate-500 border-slate-200"}>
                        {connected ? "Online" : "Offline"}
                      </Badge>
                    </div>

                    {isInternal && (
                      <div className="mt-3 space-y-2">
                        {connected ? (
                          <div className="flex gap-2">
                            <div className="flex-1 px-3 py-2 bg-green-100 rounded-lg text-xs text-green-800 font-medium flex items-center gap-1.5">
                              <CheckCircle className="h-3.5 w-3.5" /> WhatsApp pronto para enviar!
                            </div>
                            <Button onClick={handleDisconnectInternal} variant="outline" size="sm" className="text-red-500 hover:text-red-600 hover:bg-red-50 border-red-200 text-xs">
                              <LogOut className="h-3.5 w-3.5 mr-1" /> Sair
                            </Button>
                          </div>
                        ) : showQR ? (
                          <div className="space-y-2">
                            <div className="text-xs text-slate-600 font-medium flex items-center gap-1.5">
                              <QrCode className="h-3.5 w-3.5 text-green-600" />
                              Abra o WhatsApp → Aparelhos Conectados → QR Code
                            </div>
                            {qrLoading && !qrCode ? (
                              <div className="flex items-center justify-center py-6 bg-slate-50 rounded-xl">
                                <div className="text-center">
                                  <Loader2 className="h-8 w-8 animate-spin text-green-500 mx-auto mb-2" />
                                  <p className="text-xs text-slate-500">Gerando QR Code...</p>
                                </div>
                              </div>
                            ) : qrCode ? (
                              <div className="flex flex-col items-center gap-2">
                                <img src={qrCode} alt="QR Code WhatsApp" className="w-52 h-52 rounded-xl border-2 border-green-200 shadow-sm" />
                                <p className="text-xs text-amber-600 font-medium">⏱ QR Code expira em ~60 segundos. Atualizando automaticamente.</p>
                              </div>
                            ) : (
                              <div className="text-center py-4">
                                <p className="text-xs text-slate-500">Aguardando QR Code...</p>
                              </div>
                            )}
                            <Button onClick={stopQRScan} variant="outline" size="sm" className="w-full text-xs">
                              <X className="h-3 w-3 mr-1" /> Fechar
                            </Button>
                          </div>
                        ) : (
                          <Button onClick={startQRScan} size="sm" className="w-full bg-green-600 hover:bg-green-700 text-xs">
                            <QrCode className="h-3.5 w-3.5 mr-1.5" /> Escanear QR Code para conectar
                          </Button>
                        )}
                      </div>
                    )}

                    {!isInternal && (
                      <div className="flex gap-2 mt-3">
                        <Button
                          onClick={() => handleCheckStatus(inst.id)}
                          variant="outline" size="sm"
                          disabled={checkingStatus === inst.id}
                          className="flex-1 text-xs"
                        >
                          {checkingStatus === inst.id ? <Loader2 className="h-3 w-3 animate-spin mr-1" /> : <RefreshCw className="h-3 w-3 mr-1" />}
                          Verificar
                        </Button>
                        <Button onClick={() => handleDeleteInstance(inst.id)} variant="outline" size="sm" className="text-red-500 hover:text-red-600 hover:bg-red-50 border-red-200">
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                    )}
                  </Card>
                )
              })}
            </div>
          )}
        </div>

        <div>
          <h2 className="font-semibold text-slate-900 flex items-center gap-2 mb-3">
            <MessageSquare className="h-4 w-4 text-slate-600" /> Histórico de Disparos ({broadcasts.length})
          </h2>

          {loading ? (
            <div className="flex justify-center py-8"><Loader2 className="h-6 w-6 animate-spin text-slate-400" /></div>
          ) : broadcasts.length === 0 ? (
            <Card className="p-8 text-center border-dashed">
              <Send className="h-10 w-10 mx-auto text-slate-300 mb-2" />
              <p className="text-sm text-slate-500">Nenhum disparo ainda</p>
            </Card>
          ) : (
            <div className="space-y-3">
              {broadcasts.map(bc => (
                <Card key={bc.id} className="p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        {statusBadge(bc.status, bc.sent_count, bc.total_contacts)}
                        <span className="text-xs text-slate-500">Lista: <strong>{bc.list_name}</strong></span>
                        <span className="text-xs text-slate-400">via {bc.instance_name}</span>
                      </div>
                      {editingId === bc.id ? (
                        <div className="mt-2">
                          <textarea
                            value={editingText}
                            onChange={e => setEditingText(e.target.value)}
                            rows={4}
                            className="w-full px-3 py-2 border border-green-400 rounded-lg text-xs font-mono focus:ring-2 focus:ring-green-500 focus:border-transparent resize-none bg-white"
                            autoFocus
                          />
                          <div className="flex gap-2 mt-1.5">
                            <button
                              onClick={() => handleSaveEdit(bc.id)}
                              disabled={savingEdit}
                              className="flex items-center gap-1 px-3 py-1 bg-green-600 text-white rounded-md text-xs hover:bg-green-700 disabled:opacity-50"
                            >
                              {savingEdit ? <Loader2 className="h-3 w-3 animate-spin" /> : <CheckCircle className="h-3 w-3" />} Salvar
                            </button>
                            <button
                              onClick={() => setEditingId(null)}
                              className="px-3 py-1 bg-slate-100 text-slate-600 rounded-md text-xs hover:bg-slate-200"
                            >
                              Cancelar
                            </button>
                          </div>
                        </div>
                      ) : (
                        <div
                          className={`group relative mt-2 bg-slate-50 rounded-lg px-3 py-2 ${(bc.status === "ready" || bc.status === "draft") ? "cursor-pointer hover:bg-slate-100" : ""}`}
                          onClick={() => {
                            if (bc.status === "ready" || bc.status === "draft") {
                              setEditingId(bc.id)
                              setEditingText(bc.template_message)
                            }
                          }}
                          title={(bc.status === "ready" || bc.status === "draft") ? "Clique para editar a mensagem" : ""}
                        >
                          <p className="text-xs text-slate-700 font-mono whitespace-pre-wrap">{bc.template_message}</p>
                          {(bc.status === "ready" || bc.status === "draft") && (
                            <span className="absolute top-1.5 right-1.5 opacity-0 group-hover:opacity-100 transition-opacity">
                              <Pencil className="h-3 w-3 text-slate-400" />
                            </span>
                          )}
                        </div>
                      )}
                      {bc.image_url && (
                        <div className="mt-2 flex items-center gap-2">
                          <img src={bc.image_url} alt="Imagem do disparo" className="h-14 w-20 object-cover rounded-lg border border-slate-200" />
                          <span className="flex items-center gap-1 text-xs text-slate-400"><Image className="h-3 w-3" /> Imagem anexada</span>
                        </div>
                      )}
                      <div className="flex items-center gap-4 mt-2 text-xs text-slate-500">
                        <span className="flex items-center gap-1"><Users className="h-3 w-3" /> {bc.total_contacts} contatos</span>
                        {bc.sent_count > 0 && <span className="text-green-600 flex items-center gap-1"><CheckCircle className="h-3 w-3" /> {bc.sent_count} enviados</span>}
                        {bc.error_count > 0 && <span className="text-red-500 flex items-center gap-1"><XCircle className="h-3 w-3" /> {bc.error_count} erros</span>}
                        {bc.finished_at && <span className="flex items-center gap-1"><Clock className="h-3 w-3" /> {new Date(bc.finished_at).toLocaleDateString("pt-BR")}</span>}
                      </div>
                      {bc.status === "sending" && (
                        <div className="mt-2">
                          <div className="w-full bg-slate-200 rounded-full h-1.5">
                            <div className="bg-green-500 h-1.5 rounded-full transition-all" style={{ width: `${bc.total_contacts > 0 ? (bc.sent_count / bc.total_contacts) * 100 : 0}%` }} />
                          </div>
                        </div>
                      )}
                    </div>
                    <div className="flex flex-col gap-2 shrink-0">
                      {(bc.status === "ready" || bc.status === "draft") && (
                        <Button onClick={() => handleSend(bc.id)} size="sm" className="bg-green-600 hover:bg-green-700" disabled={sending === bc.id}>
                          {sending === bc.id ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Play className="h-3.5 w-3.5" />}
                        </Button>
                      )}
                      <Button onClick={() => handleViewLogs(bc)} variant="outline" size="sm">
                        <Eye className="h-3.5 w-3.5" />
                      </Button>
                      {bc.status !== "sending" && (
                        <Button onClick={() => handleDeleteBroadcast(bc.id)} variant="outline" size="sm" className="text-red-500 hover:text-red-600 hover:bg-red-50 border-red-200">
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                      )}
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </div>
      </div>

      {showNewInstance && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl w-full max-w-xl shadow-xl my-auto">
            <div className="flex items-center justify-between p-6 pb-0">
              <h3 className="text-lg font-semibold text-slate-900">Conectar Evolution API</h3>
              <button onClick={() => setShowNewInstance(false)} className="p-1.5 hover:bg-slate-100 rounded-lg"><X className="h-5 w-5" /></button>
            </div>

            <div className="p-6 space-y-5">
              <div className="rounded-xl border border-blue-200 bg-blue-50 overflow-hidden">
                <div className="px-4 py-2.5 bg-blue-100 border-b border-blue-200">
                  <p className="text-xs font-bold text-blue-900 uppercase tracking-wide flex items-center gap-1.5">
                    <AlertCircle className="h-3.5 w-3.5" /> O que é a Evolution API e onde pegar?
                  </p>
                </div>
                <div className="p-4 space-y-4 text-xs text-blue-900">
                  <div className="flex gap-3">
                    <div className="w-5 h-5 rounded-full bg-blue-600 text-white flex items-center justify-center text-[10px] font-bold shrink-0 mt-0.5">1</div>
                    <div>
                      <p className="font-semibold">O que é a Evolution API?</p>
                      <p className="text-blue-800 mt-0.5 leading-relaxed">É um serviço de terceiros (open source) que você instala no seu próprio servidor para conectar um número de WhatsApp e enviar mensagens via API. Não é um produto do QR Flow — você precisa ter ou contratar esse serviço separado.</p>
                    </div>
                  </div>
                  <div className="flex gap-3">
                    <div className="w-5 h-5 rounded-full bg-blue-600 text-white flex items-center justify-center text-[10px] font-bold shrink-0 mt-0.5">2</div>
                    <div>
                      <p className="font-semibold">Como obter a Evolution API?</p>
                      <div className="text-blue-800 mt-0.5 space-y-1 leading-relaxed">
                        <p><strong>Opção A — Hospedar você mesmo:</strong> Acesse o GitHub da Evolution API e instale no seu VPS. Link: <span className="font-mono bg-blue-100 px-1 rounded">github.com/EvolutionAPI/evolution-api</span></p>
                        <p><strong>Opção B — Contratar hospedado:</strong> Existem provedores que já hospedam a Evolution API por você (ex: DigitalZap, GrooveAPI, Baileys Host, entre outros). Basta criar uma conta e eles te fornecem os dados de conexão.</p>
                      </div>
                    </div>
                  </div>
                  <div className="flex gap-3">
                    <div className="w-5 h-5 rounded-full bg-blue-600 text-white flex items-center justify-center text-[10px] font-bold shrink-0 mt-0.5">3</div>
                    <div>
                      <p className="font-semibold">Onde achar cada dado abaixo?</p>
                      <div className="mt-1.5 space-y-2">
                        <div className="bg-white rounded-lg p-2.5 border border-blue-200 space-y-1.5">
                          <p><strong className="text-blue-900">URL da API:</strong> É o endereço do servidor onde a Evolution API está instalada. Ex: <span className="font-mono bg-slate-100 text-slate-700 px-1 rounded">https://api.seudominio.com</span> ou o endereço fornecido pelo provedor. Normalmente fica nas configurações do seu painel ou no e-mail de boas-vindas do provedor.</p>
                          <p><strong className="text-blue-900">Nome da instância:</strong> No painel da Evolution API, vá em <strong>Instâncias</strong> e copie o nome exato da instância que tem o número de WhatsApp conectado. Ex: <span className="font-mono bg-slate-100 text-slate-700 px-1 rounded">minha-instancia</span></p>
                          <p><strong className="text-blue-900">API Key:</strong> No painel da Evolution API, vá em <strong>Configurações → Autenticação</strong> e copie a chave global (Global API Key). Se o provedor hospeda para você, eles fornecem essa chave no painel deles.</p>
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="flex gap-3">
                    <div className="w-5 h-5 rounded-full bg-amber-500 text-white flex items-center justify-center text-[10px] font-bold shrink-0 mt-0.5">!</div>
                    <div>
                      <p className="font-semibold text-amber-800">Importante: o número já precisa estar conectado</p>
                      <p className="text-amber-700 mt-0.5 leading-relaxed">Antes de cadastrar aqui, o número de WhatsApp já deve estar conectado e ativo na instância da Evolution API (escaneado o QR Code no painel deles). Use o botão <strong>Verificar</strong> após salvar para confirmar a conexão.</p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="space-y-3">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1.5">Nome para identificar *</label>
                  <input type="text" value={instanceName} onChange={e => setInstanceName(e.target.value)} placeholder="Ex: WhatsApp Vendas, Suporte, Marketing..." className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-green-500 focus:border-transparent" />
                  <p className="text-xs text-slate-400 mt-1">Apelido interno para você identificar qual número é este.</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1.5">Nome da instância *</label>
                  <input type="text" value={instanceSlug} onChange={e => setInstanceSlug(e.target.value)} placeholder="Ex: minha-instancia (exatamente como aparece na Evolution API)" className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm font-mono focus:ring-2 focus:ring-green-500 focus:border-transparent" />
                  <p className="text-xs text-slate-400 mt-1">Copie o nome exato da instância do painel da Evolution API. Sensível a maiúsculas/minúsculas.</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1.5">URL da API *</label>
                  <input type="url" value={apiUrl} onChange={e => setApiUrl(e.target.value)} placeholder="https://api.seudominio.com" className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm font-mono focus:ring-2 focus:ring-green-500 focus:border-transparent" />
                  <p className="text-xs text-slate-400 mt-1">Endereço base do servidor. Sem barra no final. Ex: <span className="font-mono">https://api.seudominio.com</span></p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1.5">API Key (chave de autenticação) *</label>
                  <input type="text" value={apiKey} onChange={e => setApiKey(e.target.value)} placeholder="Cole a Global API Key aqui" className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm font-mono focus:ring-2 focus:ring-green-500 focus:border-transparent" />
                  <p className="text-xs text-slate-400 mt-1">Encontrada em Configurações → Autenticação na Evolution API, ou fornecida pelo seu provedor.</p>
                </div>
              </div>

              <div className="flex gap-3">
                <Button variant="outline" onClick={() => setShowNewInstance(false)} className="flex-1">Cancelar</Button>
                <Button onClick={handleSaveInstance} disabled={savingInstance} className="flex-1 bg-green-600 hover:bg-green-700">
                  {savingInstance ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Wifi className="h-4 w-4 mr-2" />}
                  Salvar e conectar
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}

      {showNewBroadcast && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl p-6 w-full max-w-lg shadow-xl">
            <div className="flex items-center justify-between mb-5">
              <h3 className="text-lg font-semibold text-slate-900">Novo Disparo</h3>
              <button onClick={() => setShowNewBroadcast(false)} className="p-1.5 hover:bg-slate-100 rounded-lg"><X className="h-5 w-5" /></button>
            </div>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">Instância WhatsApp *</label>
                <select value={selectedInstanceId} onChange={e => setSelectedInstanceId(e.target.value)} className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-green-500 focus:border-transparent">
                  <option value="">Selecione uma instância...</option>
                  {instances.map(i => <option key={i.id} value={i.id}>{i.name} ({i.status === "connected" ? "🟢 Online" : "🔴 Offline"})</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">Lista de Contatos *</label>
                {lists.length === 0 ? (
                  <div className="border border-dashed border-slate-300 rounded-xl p-4 text-center">
                    <Users className="h-6 w-6 text-slate-300 mx-auto mb-1.5" />
                    <p className="text-sm text-slate-400">Nenhuma lista criada ainda</p>
                    <a href="/dashboard/contatos" className="text-xs text-green-600 hover:underline mt-0.5 inline-block">Criar lista em Contatos →</a>
                  </div>
                ) : (
                  <div className="grid grid-cols-2 gap-2 max-h-44 overflow-y-auto pr-0.5">
                    {lists.map(l => {
                      const isSelected = selectedListId === l.id
                      return (
                        <button
                          key={l.id}
                          type="button"
                          onClick={() => setSelectedListId(isSelected ? "" : l.id)}
                          className={`flex items-center gap-2.5 p-3 rounded-xl border-2 text-left transition-all ${
                            isSelected
                              ? "border-green-500 bg-green-50"
                              : "border-slate-200 bg-white hover:border-green-300 hover:bg-green-50/40"
                          }`}
                        >
                          <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${isSelected ? "bg-green-500" : "bg-slate-100"}`}>
                            {isSelected
                              ? <CheckCircle className="h-4 w-4 text-white" />
                              : <Users className="h-4 w-4 text-slate-400" />}
                          </div>
                          <div className="min-w-0">
                            <p className={`text-xs font-semibold truncate ${isSelected ? "text-green-800" : "text-slate-700"}`}>{l.name}</p>
                            <p className={`text-xs ${isSelected ? "text-green-600" : "text-slate-400"}`}>{l.contact_count} contatos</p>
                          </div>
                        </button>
                      )
                    })}
                  </div>
                )}
              </div>
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-sm font-medium text-slate-700">Mensagem *</label>
                  <div className="flex gap-1">
                    {variables.map(v => (
                      <button key={v} onClick={() => setMessage(prev => prev + v)} className="text-xs px-2 py-0.5 bg-green-100 text-green-700 rounded-md hover:bg-green-200 font-mono transition-colors">
                        {v}
                      </button>
                    ))}
                  </div>
                </div>
                <textarea
                  value={message}
                  onChange={e => setMessage(e.target.value)}
                  rows={5}
                  placeholder={"Olá {nome}! Temos novidades exclusivas para você.\n\nAcesse agora mesmo!"}
                  className="w-full px-3 py-2.5 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-green-500 focus:border-transparent resize-none"
                />
                <p className="text-xs text-slate-400 mt-1">Clique nas variáveis acima para inserir na mensagem</p>
              </div>

              {/* Imagem opcional */}
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">
                  Imagem <span className="text-slate-400 font-normal">(opcional)</span>
                </label>
                {imageUrl ? (
                  <div className="relative rounded-xl overflow-hidden border border-slate-200">
                    <img src={imageUrl} alt="Preview" className="w-full max-h-40 object-cover" />
                    <button
                      type="button"
                      onClick={() => setImageUrl(null)}
                      className="absolute top-2 right-2 w-7 h-7 bg-black/60 hover:bg-black/80 rounded-full flex items-center justify-center transition-colors">
                      <X className="h-3.5 w-3.5 text-white" />
                    </button>
                  </div>
                ) : (
                  <label className="flex flex-col items-center justify-center gap-2 w-full h-24 border-2 border-dashed border-slate-300 rounded-xl cursor-pointer hover:border-green-400 hover:bg-green-50/40 transition-all">
                    <ImagePlus className="h-6 w-6 text-slate-400" />
                    <span className="text-xs text-slate-500">Clique para selecionar imagem (max 5MB)</span>
                    <input type="file" accept="image/*" className="hidden" onChange={handleImageUpload} />
                  </label>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">
                  Intervalo entre mensagens: <strong className={delay < 8 ? "text-red-600" : delay < 15 ? "text-amber-600" : "text-green-600"}>{delay}s</strong>
                  <span className="ml-2 text-xs font-normal text-slate-400">{delay < 8 ? "⚠️ risco de bloqueio" : delay < 15 ? "razoável" : "✅ seguro"}</span>
                </label>
                <input type="range" min={5} max={60} step={1} value={delay} onChange={e => setDelay(Number(e.target.value))} className="w-full accent-green-600" />
                <div className="flex justify-between text-xs text-slate-400 mt-0.5">
                  <span>5s</span>
                  <span>60s</span>
                </div>
                <p className="text-xs text-slate-500 mt-2 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2">
                  💡 <strong>Dica anti-bloqueio:</strong> O sistema adiciona ±3s aleatórios em cada envio. Recomendado mínimo <strong>10s</strong>. Para grandes volumes (+200 contatos) use <strong>20s+</strong>.
                </p>
              </div>
              <div className="flex gap-3 pt-2">
                <Button variant="outline" onClick={() => { setShowNewBroadcast(false); setImageUrl(null) }} className="flex-1">Cancelar</Button>
                <Button onClick={handleCreateBroadcast} disabled={savingBroadcast} className="flex-1 bg-green-600 hover:bg-green-700">
                  {savingBroadcast ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Send className="h-4 w-4 mr-2" />}
                  Criar Disparo
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ── QR Code Modal ── */}
      {showQrModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4"
          style={{ background: "rgba(0,0,0,0.7)" }}
          onClick={(e) => { if (e.target === e.currentTarget) { stopQRScan(); setShowQrModal(false) } }}>
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm overflow-hidden">
            <div className="px-6 py-5 border-b border-slate-100 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-green-100 flex items-center justify-center">
                  <QrCode className="h-5 w-5 text-green-600" />
                </div>
                <div>
                  <h3 className="font-bold text-slate-900">Conectar WhatsApp</h3>
                  <p className="text-xs text-slate-400">Escaneie com seu celular</p>
                </div>
              </div>
              <button
                onClick={() => { stopQRScan(); setShowQrModal(false) }}
                className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-slate-100 text-slate-400 transition-colors">
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="px-6 py-6 text-center">
              {internalConnected ? (
                <div className="py-6">
                  <div className="w-16 h-16 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-4">
                    <CheckCircle className="h-8 w-8 text-green-600" />
                  </div>
                  <p className="font-bold text-green-700 text-lg mb-1">WhatsApp Conectado!</p>
                  {internalPhone && <p className="text-sm text-green-600 font-semibold">{internalPhone}</p>}
                  <p className="text-sm text-slate-500 mt-2">Seu WhatsApp está pronto para enviar mensagens.</p>
                  <Button
                    onClick={() => { stopQRScan(); setShowQrModal(false) }}
                    className="mt-5 bg-green-600 hover:bg-green-700 w-full">
                    <CheckCircle className="h-4 w-4 mr-2" /> Fechar
                  </Button>
                </div>
              ) : qrLoading && !qrCode ? (
                <div className="py-8">
                  <Loader2 className="h-12 w-12 animate-spin text-green-500 mx-auto mb-3" />
                  <p className="text-sm text-slate-500 font-medium">Gerando QR Code...</p>
                  <p className="text-xs text-slate-400 mt-1">Aguarde um momento</p>
                </div>
              ) : qrCode ? (
                <div>
                  <div className="bg-slate-50 rounded-2xl p-4 inline-block mb-3 border-2 border-green-200">
                    <img src={qrCode} alt="QR Code WhatsApp" className="w-56 h-56 rounded-xl" />
                  </div>
                  <p className="text-xs font-semibold text-slate-600 mb-0.5">
                    Abra o WhatsApp no celular → Aparelhos Conectados → Conectar aparelho
                  </p>
                  <p className="text-xs text-amber-600 font-medium flex items-center justify-center gap-1">
                    <Clock className="h-3 w-3" /> QR Code atualiza automaticamente a cada 60s
                  </p>
                </div>
              ) : (
                <div className="py-8">
                  <AlertCircle className="h-10 w-10 text-slate-300 mx-auto mb-3" />
                  <p className="text-sm text-slate-500">Aguardando QR Code...</p>
                  <p className="text-xs text-slate-400 mt-1">Clique em "Tentar novamente" para reiniciar</p>
                  <Button onClick={() => fetchQR(true)} size="sm" variant="outline" className="mt-3">
                    <RefreshCw className="h-3.5 w-3.5 mr-1.5" /> Tentar novamente
                  </Button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {viewLogs && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl p-6 w-full max-w-2xl shadow-xl max-h-[80vh] flex flex-col">
            <div className="flex items-center justify-between mb-4 shrink-0">
              <div>
                <h3 className="text-lg font-semibold text-slate-900">Logs do Disparo</h3>
                <p className="text-sm text-slate-500">Lista: {viewLogs.list_name} • {viewLogs.total_contacts} contatos</p>
              </div>
              <button onClick={() => setViewLogs(null)} className="p-1.5 hover:bg-slate-100 rounded-lg"><X className="h-5 w-5" /></button>
            </div>
            <div className="grid grid-cols-3 gap-3 shrink-0 mb-4">
              <div className="p-3 bg-slate-50 rounded-xl text-center">
                <p className="text-2xl font-bold text-slate-900">{viewLogs.total_contacts}</p>
                <p className="text-xs text-slate-500">Total</p>
              </div>
              <div className="p-3 bg-green-50 rounded-xl text-center">
                <p className="text-2xl font-bold text-green-600">{viewLogs.sent_count}</p>
                <p className="text-xs text-green-600">Enviados</p>
              </div>
              <div className="p-3 bg-red-50 rounded-xl text-center">
                <p className="text-2xl font-bold text-red-500">{viewLogs.error_count}</p>
                <p className="text-xs text-red-500">Erros</p>
              </div>
            </div>
            <div className="overflow-y-auto flex-1">
              {logsLoading ? (
                <div className="flex justify-center py-6"><Loader2 className="h-6 w-6 animate-spin text-slate-400" /></div>
              ) : logs.length === 0 ? (
                <p className="text-center text-sm text-slate-400 py-6">Nenhum log ainda</p>
              ) : (
                <div className="space-y-1.5">
                  {logs.map(log => (
                    <div key={log.id} className={`flex items-center justify-between p-2.5 rounded-lg text-sm ${log.status === "sent" ? "bg-green-50" : "bg-red-50"}`}>
                      <div className="flex items-center gap-2.5">
                        {log.status === "sent"
                          ? <CheckCircle className="h-4 w-4 text-green-500 shrink-0" />
                          : <XCircle className="h-4 w-4 text-red-500 shrink-0" />}
                        <div>
                          <p className="font-medium text-slate-800 text-xs">{log.name || "Sem nome"}</p>
                          <p className="text-slate-500 text-xs font-mono">{log.phone}</p>
                          {log.error_message && <p className="text-red-600 text-xs">{log.error_message}</p>}
                        </div>
                      </div>
                      <span className="text-xs text-slate-400 shrink-0">
                        {log.sent_at ? new Date(log.sent_at).toLocaleTimeString("pt-BR") : "—"}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
      {/* ── Confirm Modal ── */}
      {confirmState.open && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4"
          style={{ background: "rgba(0,0,0,0.6)" }}>
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm overflow-hidden">
            <div className="px-6 py-5 border-b border-slate-100 flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-amber-100 flex items-center justify-center shrink-0">
                <AlertCircle className="h-5 w-5 text-amber-600" />
              </div>
              <h3 className="font-bold text-slate-900">Confirmação</h3>
            </div>
            <div className="px-6 py-5">
              <p className="text-sm text-slate-600 leading-relaxed">{confirmState.message}</p>
            </div>
            <div className="px-6 pb-5 flex gap-3">
              <Button variant="outline" className="flex-1" onClick={handleConfirmCancel}>
                Cancelar
              </Button>
              <Button className="flex-1 bg-violet-600 hover:bg-violet-700" onClick={handleConfirmOk}>
                Confirmar
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
