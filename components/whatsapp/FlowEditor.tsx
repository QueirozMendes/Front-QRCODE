"use client"

import { useRef, useState } from "react"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import {
  MessageSquare, HelpCircle, ListChecks, UserPlus, UserCog, Flag,
  Plus, Trash2, ArrowDown, GripVertical, Info, Save, Loader2, X, LayoutGrid, List
} from "lucide-react"
import { swalSuccess, swalError } from "@/lib/swal"
import dynamic from "next/dynamic"

// ReactFlow needs the browser (uses window/document at import time) and is
// known to misbehave under Next.js App Router SSR — load it on the client only.
const FlowCanvas = dynamic(() => import("./FlowCanvas"), {
  ssr: false,
  loading: () => (
    <div className="border-2 border-slate-200 rounded-lg bg-slate-50 flex items-center justify-center text-sm text-slate-500" style={{ height: 620 }}>
      Carregando editor visual…
    </div>
  ),
})

export type NodeType = "message" | "question" | "choice" | "capture_lead" | "handoff" | "end"

export interface FlowNode {
  id: string
  type: NodeType
  text?: string
  save_as?: string
  options?: Array<{ label: string; next: string }>
  next?: string | null
}

interface Flow {
  id?: string
  name: string
  description: string
  trigger_type: "any_message" | "keyword" | "first_message"
  trigger_keywords: string[]
  is_active: boolean
  nodes: FlowNode[]
}

const NODE_META: Record<NodeType, { label: string; icon: any; color: string; desc: string }> = {
  message:      { label: "Enviar mensagem",   icon: MessageSquare, color: "bg-blue-50 text-blue-700 border-blue-200",       desc: "Envia um texto e segue pro próximo bloco automaticamente." },
  question:     { label: "Fazer pergunta",    icon: HelpCircle,    color: "bg-purple-50 text-purple-700 border-purple-200",   desc: "Faz uma pergunta e ESPERA a resposta. Salva o que o cliente responder." },
  choice:       { label: "Oferecer opções",   icon: ListChecks,    color: "bg-indigo-50 text-indigo-700 border-indigo-200",   desc: "Apresenta opções numeradas. O cliente responde com o número e o bot segue pro fluxo escolhido." },
  capture_lead: { label: "Salvar como Lead",  icon: UserPlus,      color: "bg-emerald-50 text-emerald-700 border-emerald-200", desc: "Cria um lead no seu CRM com tudo que foi coletado até aqui." },
  handoff:      { label: "Chamar atendente",  icon: UserCog,       color: "bg-amber-50 text-amber-700 border-amber-200",       desc: "Encerra o bot e avisa você no painel que tem um cliente esperando atendimento humano." },
  end:          { label: "Finalizar",          icon: Flag,           color: "bg-slate-100 text-slate-700 border-slate-200",      desc: "Encerra a conversa com uma mensagem de despedida." },
}

function genId() {
  return "n_" + Math.random().toString(36).slice(2, 10)
}

function defaultNode(type: NodeType): FlowNode {
  if (type === "message") return { id: genId(), type, text: "Olá! Tudo bem?", next: null }
  if (type === "question") return { id: genId(), type, text: "Qual seu nome?", save_as: "name", next: null }
  if (type === "choice") return { id: genId(), type, text: "Como posso te ajudar?", options: [{ label: "Saber mais", next: "" }, { label: "Falar com vendas", next: "" }], next: null }
  if (type === "capture_lead") return { id: genId(), type, next: null }
  if (type === "handoff") return { id: genId(), type, text: "Vou te transferir pra um atendente. Aguarde um momento.", next: null }
  return { id: genId(), type: "end", text: "Obrigado pelo contato! 😊" }
}

interface Props {
  initialFlow?: Flow
  authHeader: () => Record<string, string>
  onSaved?: () => void
  onCancel?: () => void
}

export default function FlowEditor({ initialFlow, authHeader, onSaved, onCancel }: Props) {
  const [flow, setFlow] = useState<Flow>(
    initialFlow || {
      name: "",
      description: "",
      trigger_type: "any_message",
      trigger_keywords: [],
      is_active: true,
      nodes: [],
    }
  )
  const [saving, setSaving] = useState(false)
  const [keywordInput, setKeywordInput] = useState("")
  const [viewMode, setViewMode] = useState("visual" as "visual" | "list")
  const canvasPositionsRef = useRef<Record<string, { x: number; y: number }>>({})

  function update<K extends keyof Flow>(key: K, value: Flow[K]) {
    setFlow((f) => ({ ...f, [key]: value }))
  }

  function addNode(type: NodeType) {
    const node = defaultNode(type)
    setFlow((f) => {
      const nodes = [...f.nodes]
      // Wire previous last node's "next" to this new node automatically (for linear UX)
      if (nodes.length) {
        const prev = nodes[nodes.length - 1]
        if (prev.type !== "choice" && prev.type !== "end" && !prev.next) {
          nodes[nodes.length - 1] = { ...prev, next: node.id }
        }
      }
      nodes.push(node)
      return { ...f, nodes }
    })
  }

  function updateNode(id: string, patch: Partial<FlowNode>) {
    setFlow((f) => ({
      ...f,
      nodes: f.nodes.map((n) => (n.id === id ? { ...n, ...patch } : n)),
    }))
  }

  function removeNode(id: string) {
    setFlow((f) => {
      const nodes = f.nodes.filter((n) => n.id !== id)
      // Clear any references to removed node
      const cleaned = nodes.map((n) => ({
        ...n,
        next: n.next === id ? null : n.next,
        options: n.options?.map((o) => ({ ...o, next: o.next === id ? "" : o.next })),
      }))
      return { ...f, nodes: cleaned }
    })
  }

  function moveNode(id: string, dir: -1 | 1) {
    setFlow((f) => {
      const idx = f.nodes.findIndex((n) => n.id === id)
      if (idx < 0) return f
      const newIdx = idx + dir
      if (newIdx < 0 || newIdx >= f.nodes.length) return f
      const nodes = [...f.nodes]
      ;[nodes[idx], nodes[newIdx]] = [nodes[newIdx], nodes[idx]]
      return { ...f, nodes }
    })
  }

  function addKeyword() {
    const v = keywordInput.trim()
    if (!v) return
    if (flow.trigger_keywords.includes(v)) return
    update("trigger_keywords", [...flow.trigger_keywords, v])
    setKeywordInput("")
  }

  function removeKeyword(kw: string) {
    update("trigger_keywords", flow.trigger_keywords.filter((k) => k !== kw))
  }

  async function handleSave() {
    if (!flow.name.trim()) {
      swalError("Nome obrigatório", "Dê um nome pro seu bot.")
      return
    }
    if (flow.nodes.length === 0) {
      swalError("Fluxo vazio", "Adicione pelo menos um bloco no fluxo.")
      return
    }
    setSaving(true)
    try {
      const method = initialFlow?.id ? "PUT" : "POST"
      const url = initialFlow?.id ? `/api/whatsapp-bot/flows/${initialFlow.id}` : "/api/whatsapp-bot/flows"
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json", ...authHeader() },
        body: JSON.stringify(flow),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || "Erro ao salvar")
      await swalSuccess("Salvo!", "Seu bot foi salvo com sucesso.")
      onSaved?.()
    } catch (err: any) {
      swalError("Erro", err.message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="space-y-5">
      {/* Help banner */}
      <Card className="p-4 bg-gradient-to-r from-purple-50 to-indigo-50 border-purple-200">
        <div className="flex items-start gap-3">
          <Info className="h-5 w-5 text-purple-600 flex-shrink-0 mt-0.5" />
          <div className="text-sm text-purple-900 space-y-1">
            <p className="font-semibold">Como criar seu bot:</p>
            <p>1. Dê um nome (ex: "Captação de leads", "Tira-dúvidas")</p>
            <p>2. Escolha QUANDO o bot deve ativar (palavra-chave, primeira mensagem ou sempre)</p>
            <p>3. Monte o fluxo adicionando blocos — eles executam em ordem, de cima pra baixo</p>
            <p>4. Use <code className="px-1 bg-purple-100 rounded">{`{nome}`}</code>, <code className="px-1 bg-purple-100 rounded">{`{email}`}</code> nos textos pra personalizar com o que o cliente respondeu</p>
          </div>
        </div>
      </Card>

      {/* Basic info */}
      <Card className="p-5">
        <h3 className="font-semibold text-slate-900 mb-4">1. Informações básicas</h3>
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">Nome do bot *</label>
            <input
              type="text"
              value={flow.name}
              onChange={(e) => update("name", e.target.value)}
              placeholder="Ex: Captação de leads"
              className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">Descrição (interno, só você vê)</label>
            <input
              type="text"
              value={flow.description}
              onChange={(e) => update("description", e.target.value)}
              placeholder="Ex: Bot que captura nome e email pra newsletter"
              className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
            />
          </div>
          <label className="flex items-center gap-3 p-3 bg-slate-50 rounded-lg cursor-pointer">
            <input
              type="checkbox"
              checked={flow.is_active}
              onChange={(e) => update("is_active", e.target.checked)}
              className="rounded text-purple-600 h-5 w-5"
            />
            <div>
              <p className="text-sm font-semibold text-slate-900">Bot ativo</p>
              <p className="text-xs text-slate-500">Desligue se quiser pausar o bot sem apagar.</p>
            </div>
          </label>
        </div>
      </Card>

      {/* Trigger */}
      <Card className="p-5">
        <h3 className="font-semibold text-slate-900 mb-1">2. Quando o bot deve ativar?</h3>
        <p className="text-xs text-slate-500 mb-4">Escolha o gatilho que dispara esse fluxo quando alguém te manda mensagem no WhatsApp.</p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {[
            { v: "any_message", title: "Qualquer mensagem", desc: "Toda vez que alguém manda QUALQUER mensagem. Use pra UM bot padrão." },
            { v: "first_message", title: "Primeira mensagem", desc: "Só quando é um contato novo que nunca te mandou nada antes." },
            { v: "keyword", title: "Palavra-chave", desc: "Quando a mensagem contém uma palavra específica (ex: 'preço', 'oi', 'atendente')." },
          ].map((opt) => (
            <label
              key={opt.v}
              className={`p-3 rounded-lg border-2 cursor-pointer transition-all ${
                flow.trigger_type === opt.v
                  ? "border-purple-500 bg-purple-50"
                  : "border-slate-200 hover:border-slate-300"
              }`}
            >
              <input
                type="radio"
                name="trigger"
                value={opt.v}
                checked={flow.trigger_type === opt.v}
                onChange={() => update("trigger_type", opt.v as any)}
                className="sr-only"
              />
              <p className="font-semibold text-sm text-slate-900">{opt.title}</p>
              <p className="text-xs text-slate-600 mt-1">{opt.desc}</p>
            </label>
          ))}
        </div>

        {flow.trigger_type === "keyword" && (
          <div className="mt-4 p-4 bg-slate-50 rounded-lg space-y-3">
            <label className="block text-sm font-medium text-slate-700">Palavras-chave (qualquer uma ativa o bot)</label>
            <div className="flex gap-2">
              <input
                type="text"
                value={keywordInput}
                onChange={(e) => setKeywordInput(e.target.value)}
                onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); addKeyword() } }}
                placeholder="Digite e aperte Enter (ex: preço)"
                className="flex-1 px-3 py-2 border border-slate-300 rounded-lg text-sm"
              />
              <Button type="button" onClick={addKeyword} variant="outline">Adicionar</Button>
            </div>
            <div className="flex flex-wrap gap-2">
              {flow.trigger_keywords.map((kw) => (
                <Badge key={kw} className="bg-purple-100 text-purple-700 border-purple-200 gap-1">
                  {kw}
                  <button onClick={() => removeKeyword(kw)} className="hover:bg-purple-200 rounded-full p-0.5">
                    <X className="h-3 w-3" />
                  </button>
                </Badge>
              ))}
              {flow.trigger_keywords.length === 0 && (
                <p className="text-xs text-slate-400">Nenhuma palavra-chave adicionada ainda.</p>
              )}
            </div>
          </div>
        )}
      </Card>

      {/* Nodes */}
      <Card className="p-5">
        <div className="flex items-start justify-between gap-3 mb-4 flex-wrap">
          <div>
            <h3 className="font-semibold text-slate-900 mb-1">3. Fluxo da conversa</h3>
            <p className="text-xs text-slate-500">
              {viewMode === "visual"
                ? "Arraste os blocos pra montar o fluxo. Conecte os pontos coloridos pra ligar um ao outro."
                : "Os blocos rodam em ordem, de cima pra baixo. Pergunta e Opções esperam resposta — os outros seguem direto."}
            </p>
          </div>
          <div className="inline-flex rounded-lg border border-slate-200 bg-white p-0.5">
            <button
              type="button"
              onClick={() => setViewMode("visual")}
              className={`px-3 py-1.5 rounded-md text-xs font-semibold flex items-center gap-1.5 transition ${
                viewMode === "visual" ? "bg-purple-600 text-white" : "text-slate-600 hover:bg-slate-50"
              }`}
            >
              <LayoutGrid className="h-3.5 w-3.5" /> Visual
            </button>
            <button
              type="button"
              onClick={() => setViewMode("list")}
              className={`px-3 py-1.5 rounded-md text-xs font-semibold flex items-center gap-1.5 transition ${
                viewMode === "list" ? "bg-purple-600 text-white" : "text-slate-600 hover:bg-slate-50"
              }`}
            >
              <List className="h-3.5 w-3.5" /> Lista
            </button>
          </div>
        </div>

        {viewMode === "visual" ? (
          <FlowCanvas
            nodes={flow.nodes}
            onChange={(nodes) => update("nodes", nodes)}
            positionsRef={canvasPositionsRef}
          />
        ) : (
          <div>
        {/* Add buttons */}
        <div className="grid grid-cols-2 md:grid-cols-3 gap-2 mb-5 p-3 bg-slate-50 rounded-lg">
          {(Object.keys(NODE_META) as NodeType[]).map((type) => {
            const m = NODE_META[type]
            const Icon = m.icon
            return (
              <button
                key={type}
                type="button"
                onClick={() => addNode(type)}
                className={`p-2.5 rounded-lg border-2 border-dashed hover:border-solid transition-all text-left ${m.color}`}
              >
                <div className="flex items-center gap-2">
                  <Icon className="h-4 w-4" />
                  <span className="text-xs font-semibold">{m.label}</span>
                  <Plus className="h-3 w-3 ml-auto" />
                </div>
              </button>
            )
          })}
        </div>

        {/* Node list */}
        {flow.nodes.length === 0 ? (
          <div className="text-center py-12 text-slate-400 border-2 border-dashed border-slate-200 rounded-lg">
            <p className="text-sm font-medium">Nenhum bloco ainda</p>
            <p className="text-xs mt-1">Clique em um dos botões acima pra começar.</p>
          </div>
        ) : (
          <div className="space-y-2">
            {flow.nodes.map((node, idx) => {
              const meta = NODE_META[node.type]
              const Icon = meta.icon
              return (
                <div key={node.id}>
                  <div className={`p-4 rounded-lg border-2 ${meta.color}`}>
                    <div className="flex items-start justify-between gap-2 mb-3">
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="text-xs font-bold opacity-60">#{idx + 1}</span>
                        <Icon className="h-4 w-4 flex-shrink-0" />
                        <span className="font-semibold text-sm truncate">{meta.label}</span>
                      </div>
                      <div className="flex items-center gap-1 flex-shrink-0">
                        <button onClick={() => moveNode(node.id, -1)} disabled={idx === 0} className="p-1 hover:bg-white/50 rounded disabled:opacity-30" title="Subir">
                          <GripVertical className="h-3.5 w-3.5 rotate-180" />
                        </button>
                        <button onClick={() => moveNode(node.id, 1)} disabled={idx === flow.nodes.length - 1} className="p-1 hover:bg-white/50 rounded disabled:opacity-30" title="Descer">
                          <GripVertical className="h-3.5 w-3.5" />
                        </button>
                        <button onClick={() => removeNode(node.id)} className="p-1 hover:bg-red-100 rounded text-red-600">
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>

                    <p className="text-xs opacity-75 mb-3 italic">{meta.desc}</p>

                    {(node.type === "message" || node.type === "question" || node.type === "handoff" || node.type === "end") && (
                      <textarea
                        value={node.text || ""}
                        onChange={(e) => updateNode(node.id, { text: e.target.value })}
                        placeholder={
                          node.type === "message" ? "Mensagem que o bot vai enviar..." :
                          node.type === "question" ? "Pergunta que o bot vai fazer..." :
                          node.type === "handoff" ? "Mensagem antes de transferir..." :
                          "Mensagem final..."
                        }
                        rows={2}
                        className="w-full px-3 py-2 bg-white border border-current/20 rounded-lg text-sm text-slate-900 resize-none"
                      />
                    )}

                    {node.type === "question" && (
                      <div className="mt-3">
                        <label className="block text-xs font-medium mb-1">Salvar resposta como:</label>
                        <select
                          value={node.save_as || "name"}
                          onChange={(e) => updateNode(node.id, { save_as: e.target.value })}
                          className="w-full px-3 py-2 bg-white border border-current/20 rounded-lg text-sm text-slate-900"
                        >
                          <option value="name">Nome</option>
                          <option value="email">E-mail</option>
                          <option value="company">Empresa</option>
                          <option value="message">Mensagem/observação</option>
                          <option value="custom1">Personalizado 1</option>
                          <option value="custom2">Personalizado 2</option>
                        </select>
                        <p className="text-xs opacity-60 mt-1">Use depois em mensagens com <code className="px-1 bg-white/50 rounded">{`{${node.save_as || "name"}}`}</code></p>
                      </div>
                    )}

                    {node.type === "choice" && (
                      <div className="mt-3 space-y-2">
                        <textarea
                          value={node.text || ""}
                          onChange={(e) => updateNode(node.id, { text: e.target.value })}
                          placeholder="Texto antes das opções (ex: Como posso te ajudar?)"
                          rows={2}
                          className="w-full px-3 py-2 bg-white border border-current/20 rounded-lg text-sm text-slate-900 resize-none"
                        />
                        <p className="text-xs font-semibold mt-2">Opções (o cliente responde com o número):</p>
                        {(node.options || []).map((opt, oi) => (
                          <div key={oi} className="flex gap-2 items-center">
                            <span className="text-xs font-bold w-5">{oi + 1}.</span>
                            <input
                              type="text"
                              value={opt.label}
                              onChange={(e) => {
                                const newOpts = [...(node.options || [])]
                                newOpts[oi] = { ...newOpts[oi], label: e.target.value }
                                updateNode(node.id, { options: newOpts })
                              }}
                              placeholder="Texto da opção"
                              className="flex-1 px-3 py-1.5 bg-white border border-current/20 rounded-lg text-sm text-slate-900"
                            />
                            <select
                              value={opt.next || ""}
                              onChange={(e) => {
                                const newOpts = [...(node.options || [])]
                                newOpts[oi] = { ...newOpts[oi], next: e.target.value }
                                updateNode(node.id, { options: newOpts })
                              }}
                              className="px-2 py-1.5 bg-white border border-current/20 rounded-lg text-xs text-slate-900"
                            >
                              <option value="">→ Próximo da lista</option>
                              {flow.nodes.filter((n) => n.id !== node.id).map((n, ni) => (
                                <option key={n.id} value={n.id}>→ Ir para #{flow.nodes.findIndex(x => x.id === n.id) + 1} ({NODE_META[n.type].label})</option>
                              ))}
                            </select>
                            <button
                              onClick={() => {
                                const newOpts = (node.options || []).filter((_, i) => i !== oi)
                                updateNode(node.id, { options: newOpts })
                              }}
                              className="p-1 hover:bg-red-100 rounded text-red-600"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        ))}
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            const newOpts = [...(node.options || []), { label: "", next: "" }]
                            updateNode(node.id, { options: newOpts })
                          }}
                        >
                          <Plus className="h-3 w-3 mr-1" /> Adicionar opção
                        </Button>
                      </div>
                    )}

                    {node.type === "capture_lead" && (
                      <p className="text-xs">
                        Vai criar um lead com os dados coletados (nome, email, telefone do WhatsApp) na primeira etapa do seu funil padrão.
                      </p>
                    )}
                  </div>

                  {idx < flow.nodes.length - 1 && (
                    <div className="flex justify-center py-1">
                      <ArrowDown className="h-4 w-4 text-slate-300" />
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        )}
          </div>
        )}
      </Card>

      {/* Actions */}
      <div className="flex gap-3 sticky bottom-0 bg-white py-3 border-t border-slate-200">
        {onCancel && (
          <Button variant="outline" onClick={onCancel} disabled={saving}>
            Cancelar
          </Button>
        )}
        <Button onClick={handleSave} disabled={saving} className="bg-purple-600 hover:bg-purple-700 flex-1">
          {saving ? <><Loader2 className="h-4 w-4 mr-2 animate-spin" /> Salvando...</> : <><Save className="h-4 w-4 mr-2" /> Salvar bot</>}
        </Button>
      </div>
    </div>
  )
}
