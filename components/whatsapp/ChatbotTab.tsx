"use client"

import { useEffect, useState } from "react"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Bot, Plus, Edit, Trash2, Power, PowerOff, MessageSquare, Users, Loader2, Sparkles, Info, AlertTriangle } from "lucide-react"
import { swalConfirm, swalError, swalSuccess } from "@/lib/swal"
import FlowEditor, { type FlowNode } from "./FlowEditor"

interface Flow {
  id: string
  name: string
  description: string | null
  trigger_type: "any_message" | "keyword" | "first_message"
  trigger_keywords: string[]
  is_active: boolean
  nodes: FlowNode[]
  sessions_count: number
  leads_count: number
}

interface Props {
  authHeader: () => Record<string, string>
}

const TRIGGER_LABEL: Record<string, string> = {
  any_message: "Qualquer mensagem",
  first_message: "Primeira mensagem",
  keyword: "Palavra-chave",
}

const TEMPLATES: Array<{ label: string; desc: string; flow: Partial<Flow> & { nodes: FlowNode[] } }> = [
  {
    label: "Captação de Lead (simples)",
    desc: "Pede nome e email do cliente e salva como lead no CRM.",
    flow: {
      name: "Captação de Lead",
      description: "Bot que coleta nome e email",
      trigger_type: "first_message",
      trigger_keywords: [],
      is_active: true,
      nodes: [
        { id: "n1", type: "message",  text: "Olá! Tudo bem? 👋 Obrigado por entrar em contato.", next: "n2" },
        { id: "n2", type: "question", text: "Pra te atender melhor, qual seu nome?", save_as: "name", next: "n3" },
        { id: "n3", type: "question", text: "Prazer, {name}! Qual seu melhor e-mail?", save_as: "email", next: "n4" },
        { id: "n4", type: "capture_lead", next: "n5" },
        { id: "n5", type: "end", text: "Perfeito, {name}! Anotei tudo. Em breve um atendente vai te chamar. 😊" },
      ],
    },
  },
  {
    label: "Menu de atendimento",
    desc: "Pergunta o que o cliente quer (vendas, suporte, etc) e direciona.",
    flow: {
      name: "Menu inicial",
      description: "Direciona o cliente conforme o interesse",
      trigger_type: "first_message",
      trigger_keywords: [],
      is_active: true,
      nodes: [
        { id: "n1", type: "message", text: "Olá! 👋 Bem-vindo. Sou o assistente virtual.", next: "n2" },
        { id: "n2", type: "choice", text: "Como posso te ajudar hoje?", options: [
          { label: "Falar com vendas", next: "n3" },
          { label: "Suporte", next: "n4" },
          { label: "Outro assunto", next: "n5" },
        ], next: null },
        { id: "n3", type: "handoff", text: "Ótimo! Já vou te conectar com nosso time comercial. Aguarde um instante." },
        { id: "n4", type: "handoff", text: "Entendi. Vou te transferir pro suporte. Já já alguém te responde." },
        { id: "n5", type: "question", text: "Sem problema! Me conta rapidinho do que se trata?", save_as: "message", next: "n6" },
        { id: "n6", type: "capture_lead", next: "n7" },
        { id: "n7", type: "end", text: "Anotado! Um atendente vai te responder em breve. Obrigado!" },
      ],
    },
  },
  {
    label: "Tirar dúvida sobre preço",
    desc: "Dispara quando o cliente escreve 'preço', 'valor', 'quanto custa'.",
    flow: {
      name: "Informações de preço",
      description: "Responde dúvidas sobre preços",
      trigger_type: "keyword",
      trigger_keywords: ["preço", "preco", "valor", "quanto custa", "quanto e", "quanto é"],
      is_active: true,
      nodes: [
        { id: "n1", type: "message", text: "Oi! Vi que você tem interesse em saber valores. 💰", next: "n2" },
        { id: "n2", type: "question", text: "Pra te passar a melhor proposta, qual seu nome?", save_as: "name", next: "n3" },
        { id: "n3", type: "question", text: "Perfeito, {name}! Me passa seu email pra eu te enviar a tabela completa?", save_as: "email", next: "n4" },
        { id: "n4", type: "capture_lead", next: "n5" },
        { id: "n5", type: "end", text: "Pronto, {name}! Vou te mandar todos os valores no email em alguns minutos. Qualquer dúvida é só responder por aqui. 🚀" },
      ],
    },
  },
]

export default function ChatbotTab({ authHeader }: Props) {
  const [flows, setFlows] = useState<Flow[]>([])
  const [loading, setLoading] = useState(true)
  const [editing, setEditing] = useState<Flow | null>(null)
  const [creating, setCreating] = useState(false)
  const [showTemplates, setShowTemplates] = useState(false)
  const [ownership, setOwnership] = useState<{ owner: { id: string; name: string; email: string } | null; isOwner: boolean } | null>(null)
  const [claiming, setClaiming] = useState(false)

  async function loadOwnership() {
    try {
      const res = await fetch("/api/whatsapp-bot/ownership", { headers: authHeader() })
      if (res.ok) setOwnership(await res.json())
    } catch {}
  }

  async function load() {
    setLoading(true)
    try {
      await fetch("/api/whatsapp-bot/init", { method: "POST", headers: authHeader() })
      const res = await fetch("/api/whatsapp-bot/flows", { headers: authHeader() })
      const data = await res.json()
      setFlows(data.flows || [])
      await loadOwnership()
    } catch (err: any) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load() }, [])

  async function claimOwnership() {
    setClaiming(true)
    try {
      const res = await fetch("/api/whatsapp-bot/ownership", { method: "POST", headers: authHeader() })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || "Erro")
      await loadOwnership()
      await swalSuccess("Tudo certo!", "Agora as mensagens recebidas no WhatsApp vão acionar os SEUS bots.")
    } catch (err: any) {
      swalError("Erro", err.message)
    } finally {
      setClaiming(false)
    }
  }

  async function toggleActive(flow: Flow) {
    try {
      const res = await fetch(`/api/whatsapp-bot/flows/${flow.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json", ...authHeader() },
        body: JSON.stringify({ is_active: !flow.is_active }),
      })
      if (!res.ok) throw new Error("Erro ao alterar status")
      load()
    } catch (err: any) {
      swalError("Erro", err.message)
    }
  }

  async function handleDelete(flow: Flow) {
    const result = await swalConfirm("Apagar bot?", `"${flow.name}" será removido permanentemente. Conversas em andamento serão encerradas.`)
    if (!result.isConfirmed) return
    try {
      const res = await fetch(`/api/whatsapp-bot/flows/${flow.id}`, { method: "DELETE", headers: authHeader() })
      if (!res.ok) throw new Error("Erro ao apagar")
      await swalSuccess("Apagado", "Bot removido.")
      load()
    } catch (err: any) {
      swalError("Erro", err.message)
    }
  }

  async function createFromTemplate(tpl: Partial<Flow> & { nodes: FlowNode[] }) {
    try {
      const res = await fetch("/api/whatsapp-bot/flows", {
        method: "POST",
        headers: { "Content-Type": "application/json", ...authHeader() },
        body: JSON.stringify(tpl),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || "Erro")
      setShowTemplates(false)
      load()
      await swalSuccess("Criado!", `"${tpl.name}" foi criado. Clique em Editar pra ajustar antes de ativar.`)
    } catch (err: any) {
      swalError("Erro", err.message)
    }
  }

  if (editing || creating) {
    return (
      <FlowEditor
        initialFlow={editing ? { ...editing, description: editing.description || "" } : undefined}
        authHeader={authHeader}
        onSaved={() => { setEditing(null); setCreating(false); load() }}
        onCancel={() => { setEditing(null); setCreating(false) }}
      />
    )
  }

  return (
    <div className="space-y-5">
      {/* Ownership banner — critical for multi-tenant safety */}
      {ownership && !ownership.isOwner && (
        <Card className="p-4 bg-amber-50 border-amber-300">
          <div className="flex items-start gap-3">
            <AlertTriangle className="h-5 w-5 text-amber-600 flex-shrink-0 mt-0.5" />
            <div className="flex-1 space-y-2">
              <p className="text-sm font-semibold text-amber-900">
                {ownership.owner
                  ? `O WhatsApp está vinculado à conta de ${ownership.owner.name || ownership.owner.email}.`
                  : "Ninguém reivindicou esse WhatsApp ainda."}
              </p>
              <p className="text-xs text-amber-800 leading-relaxed">
                Como o servidor compartilha uma única conexão de WhatsApp, todas as mensagens recebidas vão pros bots da pessoa que reivindicou. Os SEUS bots só vão responder se você for o dono.
              </p>
              <Button size="sm" onClick={claimOwnership} disabled={claiming} className="bg-amber-600 hover:bg-amber-700 text-white">
                {claiming ? <Loader2 className="h-3.5 w-3.5 mr-1.5 animate-spin" /> : null}
                Reivindicar pra minha conta
              </Button>
            </div>
          </div>
        </Card>
      )}
      {ownership?.isOwner && flows.some(f => f.is_active) && (
        <div className="text-xs text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-md px-3 py-2 flex items-center gap-2">
          <Bot className="h-3.5 w-3.5" /> Seus bots estão ativos e recebendo mensagens do WhatsApp.
        </div>
      )}

      {/* Intro card */}
      <Card className="p-5 bg-gradient-to-r from-purple-50 to-indigo-50 border-purple-200">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-lg bg-purple-100 flex items-center justify-center flex-shrink-0">
            <Bot className="h-5 w-5 text-purple-600" />
          </div>
          <div className="space-y-1">
            <h3 className="font-semibold text-purple-900">O que é o Chatbot?</h3>
            <p className="text-sm text-purple-900 leading-relaxed">
              Um robô que responde automaticamente no seu WhatsApp quando alguém te chama. Ele pode <strong>tirar dúvidas, capturar lead pro seu CRM, oferecer um menu de opções</strong> e até transferir pra você quando precisar de atendimento humano. Tudo configurável aqui, sem código.
            </p>
            <p className="text-xs text-purple-800 mt-2">
              <strong>Importante:</strong> seu WhatsApp precisa estar conectado (aba "Conexão" acima) pra o bot funcionar.
            </p>
          </div>
        </div>
      </Card>

      {/* Templates */}
      {flows.length === 0 && !loading && (
        <Card className="p-5 border-2 border-dashed border-slate-300">
          <div className="text-center mb-4">
            <Sparkles className="h-10 w-10 text-purple-500 mx-auto mb-2" />
            <h3 className="font-semibold text-slate-900">Comece com um modelo pronto</h3>
            <p className="text-sm text-slate-600 mt-1">Escolha um template e personalize do seu jeito. Mais rápido que começar do zero.</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {TEMPLATES.map((tpl) => (
              <button
                key={tpl.label}
                onClick={() => createFromTemplate(tpl.flow)}
                className="p-4 text-left rounded-lg border-2 border-slate-200 hover:border-purple-400 hover:bg-purple-50 transition-all"
              >
                <p className="font-semibold text-sm text-slate-900">{tpl.label}</p>
                <p className="text-xs text-slate-600 mt-1.5">{tpl.desc}</p>
              </button>
            ))}
          </div>
          <div className="mt-4 text-center">
            <Button variant="outline" onClick={() => setCreating(true)}>
              <Plus className="h-4 w-4 mr-1" /> Ou criar do zero
            </Button>
          </div>
        </Card>
      )}

      {/* Flows list */}
      {flows.length > 0 && (
        <>
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-semibold text-slate-900">Seus bots</h2>
              <p className="text-xs text-slate-500">Quanto mais alta a prioridade, antes ele é checado.</p>
            </div>
            <div className="flex gap-2">
              <Button variant="outline" onClick={() => setShowTemplates(!showTemplates)}>
                <Sparkles className="h-4 w-4 mr-1" /> Modelos prontos
              </Button>
              <Button onClick={() => setCreating(true)} className="bg-purple-600 hover:bg-purple-700">
                <Plus className="h-4 w-4 mr-1" /> Novo bot
              </Button>
            </div>
          </div>

          {showTemplates && (
            <Card className="p-4 bg-purple-50 border-purple-200">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                {TEMPLATES.map((tpl) => (
                  <button
                    key={tpl.label}
                    onClick={() => createFromTemplate(tpl.flow)}
                    className="p-3 text-left rounded-lg border-2 border-purple-200 bg-white hover:border-purple-400 transition-all"
                  >
                    <p className="font-semibold text-sm text-slate-900">{tpl.label}</p>
                    <p className="text-xs text-slate-600 mt-1">{tpl.desc}</p>
                  </button>
                ))}
              </div>
            </Card>
          )}

          <div className="space-y-3">
            {flows.map((flow) => (
              <Card key={flow.id} className="p-4 hover:shadow-md transition-all">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3 min-w-0 flex-1">
                    <div className={`w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0 ${flow.is_active ? "bg-purple-100" : "bg-slate-100"}`}>
                      <Bot className={`h-5 w-5 ${flow.is_active ? "text-purple-600" : "text-slate-400"}`} />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h3 className="font-semibold text-slate-900 truncate">{flow.name}</h3>
                        {flow.is_active ? (
                          <Badge className="bg-emerald-100 text-emerald-700 border-emerald-200">Ativo</Badge>
                        ) : (
                          <Badge className="bg-slate-100 text-slate-600 border-slate-200">Pausado</Badge>
                        )}
                        <Badge variant="outline" className="text-xs">{TRIGGER_LABEL[flow.trigger_type]}</Badge>
                      </div>
                      {flow.description && <p className="text-xs text-slate-500 mt-0.5">{flow.description}</p>}
                      {flow.trigger_type === "keyword" && flow.trigger_keywords?.length > 0 && (
                        <p className="text-xs text-slate-500 mt-1">
                          <span className="font-medium">Palavras:</span> {flow.trigger_keywords.join(", ")}
                        </p>
                      )}
                      <div className="flex items-center gap-4 mt-2 text-xs text-slate-600">
                        <span className="flex items-center gap-1"><MessageSquare className="h-3 w-3" /> {flow.sessions_count || 0} conversa{flow.sessions_count !== 1 ? "s" : ""}</span>
                        <span className="flex items-center gap-1"><Users className="h-3 w-3" /> {flow.leads_count || 0} lead{flow.leads_count !== 1 ? "s" : ""}</span>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-1 flex-shrink-0">
                    <button
                      onClick={() => toggleActive(flow)}
                      className={`p-2 rounded-lg transition-all ${flow.is_active ? "hover:bg-amber-100 text-amber-600" : "hover:bg-emerald-100 text-emerald-600"}`}
                      title={flow.is_active ? "Pausar" : "Ativar"}
                    >
                      {flow.is_active ? <PowerOff className="h-4 w-4" /> : <Power className="h-4 w-4" />}
                    </button>
                    <button
                      onClick={() => setEditing(flow)}
                      className="p-2 rounded-lg hover:bg-slate-100 text-slate-600"
                      title="Editar"
                    >
                      <Edit className="h-4 w-4" />
                    </button>
                    <button
                      onClick={() => handleDelete(flow)}
                      className="p-2 rounded-lg hover:bg-red-100 text-red-600"
                      title="Apagar"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </>
      )}

      {loading && (
        <div className="flex justify-center py-10">
          <Loader2 className="h-6 w-6 text-purple-500 animate-spin" />
        </div>
      )}

      {/* Tip footer */}
      <Card className="p-4 bg-amber-50 border-amber-200">
        <div className="flex items-start gap-3">
          <Info className="h-4 w-4 text-amber-600 flex-shrink-0 mt-0.5" />
          <div className="text-xs text-amber-900 space-y-1">
            <p className="font-semibold">Dica de prioridade:</p>
            <p>Se você tem vários bots ativos, eles são checados nesta ordem: <strong>palavra-chave</strong> primeiro (vence se a mensagem contém a palavra), depois <strong>primeira mensagem</strong> (só pra contatos novos), e por último <strong>qualquer mensagem</strong> (fallback). Use isso pra fazer um bot principal + bots específicos por palavra.</p>
          </div>
        </div>
      </Card>
    </div>
  )
}
