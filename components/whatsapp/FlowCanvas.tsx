"use client"

import { useCallback, useEffect, useMemo, useRef, useState } from "react"
import ReactFlow, {
  ReactFlowProvider,
  Background,
  Controls,
  MiniMap,
  Handle,
  Position,
  MarkerType,
  useReactFlow,
  type Node,
  type Edge,
  type NodeChange,
  type EdgeChange,
  type Connection,
  type NodeProps,
} from "reactflow"
import "reactflow/dist/style.css"
import {
  MessageSquare, HelpCircle, ListChecks, UserPlus, UserCog, Flag,
  Plus, Trash2, X, ChevronRight, Wand2,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import type { FlowNode, NodeType } from "./FlowEditor"

const NODE_META: Record<NodeType, { label: string; icon: any; bg: string; border: string; text: string }> = {
  message:      { label: "Mensagem",     icon: MessageSquare, bg: "bg-blue-50",     border: "border-blue-400",     text: "text-blue-900" },
  question:     { label: "Pergunta",     icon: HelpCircle,    bg: "bg-purple-50",   border: "border-purple-400",   text: "text-purple-900" },
  choice:       { label: "Opções",       icon: ListChecks,    bg: "bg-indigo-50",   border: "border-indigo-400",   text: "text-indigo-900" },
  capture_lead: { label: "Salvar Lead",  icon: UserPlus,      bg: "bg-emerald-50",  border: "border-emerald-400",  text: "text-emerald-900" },
  handoff:      { label: "Atendente",    icon: UserCog,       bg: "bg-amber-50",    border: "border-amber-400",    text: "text-amber-900" },
  end:          { label: "Fim",           icon: Flag,           bg: "bg-slate-100",    border: "border-slate-400",    text: "text-slate-900" },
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

// ============================================================================
// CUSTOM NODE COMPONENTS
// ============================================================================

function ChatNodeCard({ data, selected }: NodeProps) {
  const node: FlowNode = data.node
  const meta = NODE_META[node.type]
  const Icon = meta.icon
  const isChoice = node.type === "choice"
  const isEnd = node.type === "end"
  const isStart = data.isStart as boolean

  return (
    <div
      className={`rounded-lg border-2 shadow-sm bg-white min-w-[220px] max-w-[260px] transition-all ${meta.border} ${selected ? "ring-2 ring-purple-500 ring-offset-2" : ""}`}
    >
      {/* Inbound handle — every node except those that are pure roots */}
      <Handle type="target" position={Position.Top} className="!w-3 !h-3 !bg-slate-400 !border-2 !border-white" />

      <div className={`px-3 py-2 rounded-t-md ${meta.bg} ${meta.text} flex items-center gap-2 border-b ${meta.border}`}>
        <Icon className="h-4 w-4 flex-shrink-0" />
        <span className="text-xs font-bold uppercase tracking-wide">{meta.label}</span>
        {isStart && (
          <span className="ml-auto text-[10px] font-bold bg-white px-1.5 py-0.5 rounded text-purple-600">INÍCIO</span>
        )}
      </div>

      <div className="p-3 text-xs text-slate-700">
        {node.text ? (
          <p className="whitespace-pre-wrap break-words line-clamp-3">{node.text}</p>
        ) : node.type === "capture_lead" ? (
          <p className="italic text-slate-500">Salva os dados como lead no CRM</p>
        ) : (
          <p className="italic text-slate-400">Sem texto</p>
        )}

        {node.type === "question" && node.save_as && (
          <p className="text-[10px] text-purple-600 mt-1.5">→ salva como <code className="bg-purple-50 px-1 rounded">{`{${node.save_as}}`}</code></p>
        )}

        {isChoice && (
          <div className="mt-2 space-y-1">
            {(node.options || []).map((opt, i) => (
              <div key={i} className="relative flex items-center gap-1.5 text-[11px] bg-slate-50 rounded px-2 py-1 pr-4">
                <span className="font-bold text-slate-500">{i + 1}.</span>
                <span className="truncate">{opt.label || <em className="text-slate-400">vazio</em>}</span>
                {/* Per-option source handle, anchored to the right edge */}
                <Handle
                  type="source"
                  position={Position.Right}
                  id={`opt-${i}`}
                  style={{ top: "auto", right: -8, transform: "none" }}
                  className="!w-3 !h-3 !bg-indigo-500 !border-2 !border-white"
                />
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Single source handle for non-choice, non-end nodes */}
      {!isChoice && !isEnd && (
        <Handle type="source" position={Position.Bottom} className="!w-3 !h-3 !bg-slate-500 !border-2 !border-white" />
      )}
    </div>
  )
}

const nodeTypes = { chat: ChatNodeCard }

// ============================================================================
// CONVERSION HELPERS
// ============================================================================

type Pos = { x: number; y: number }

function autoLayout(flowNodes: FlowNode[], positions: Record<string, Pos>): Record<string, Pos> {
  // Simple grid layout for nodes without saved positions
  const out: Record<string, Pos> = { ...positions }
  const col = 0
  flowNodes.forEach((n, i) => {
    if (!out[n.id]) {
      out[n.id] = { x: 60 + (col % 1) * 320, y: 60 + i * 180 }
    }
  })
  return out
}

function toRFNodes(flowNodes: FlowNode[], positions: Record<string, Pos>): Node[] {
  return flowNodes.map((n, idx) => ({
    id: n.id,
    type: "chat",
    position: positions[n.id] || { x: 60, y: 60 + idx * 180 },
    data: { node: n, isStart: idx === 0 },
    draggable: true,
  }))
}

function toRFEdges(flowNodes: FlowNode[]): Edge[] {
  const edges: Edge[] = []
  for (const n of flowNodes) {
    if (n.type === "choice") {
      (n.options || []).forEach((opt, i) => {
        if (opt.next && opt.next !== "__end__") {
          edges.push({
            id: `${n.id}-opt${i}-${opt.next}`,
            source: n.id,
            sourceHandle: `opt-${i}`,
            target: opt.next,
            label: `${i + 1}`,
            type: "smoothstep",
            markerEnd: { type: MarkerType.ArrowClosed, color: "#6366f1" },
            style: { stroke: "#6366f1", strokeWidth: 2 },
            labelBgStyle: { fill: "#eef2ff" },
            labelStyle: { fill: "#3730a3", fontWeight: 700, fontSize: 11 },
          })
        }
      })
    } else if (n.next && n.next !== "__end__") {
      edges.push({
        id: `${n.id}-${n.next}`,
        source: n.id,
        target: n.next,
        type: "smoothstep",
        markerEnd: { type: MarkerType.ArrowClosed, color: "#64748b" },
        style: { stroke: "#64748b", strokeWidth: 2 },
      })
    }
  }
  return edges
}

// ============================================================================
// MAIN CANVAS COMPONENT
// ============================================================================

interface Props {
  nodes: FlowNode[]
  onChange: (nodes: FlowNode[]) => void
  positionsRef?: { current: Record<string, Pos> }
}

export default function FlowCanvas(props: Props) {
  // ReactFlowProvider is required so internal hooks (and external imperative
  // calls like fitView) work reliably across re-renders/state updates.
  return (
    <ReactFlowProvider>
      <FlowCanvasInner {...props} />
    </ReactFlowProvider>
  )
}

function FlowCanvasInner({ nodes: flowNodes, onChange, positionsRef }: Props) {
  const rf = useReactFlow()
  const [positions, setPositionsState] = useState<Record<string, Pos>>(() => autoLayout(flowNodes, positionsRef?.current || {}))
  const setPositions = useCallback((updater: Record<string, Pos> | ((prev: Record<string, Pos>) => Record<string, Pos>)) => {
    setPositionsState((prev) => {
      const next = typeof updater === "function" ? (updater as any)(prev) : updater
      if (positionsRef) positionsRef.current = next
      return next
    })
  }, [positionsRef])
  const [selectedId, setSelectedId] = useState<string | null>(null)

  // Re-layout when new nodes appear, then fit the viewport so they're visible.
  useEffect(() => {
    setPositions((prev) => autoLayout(flowNodes, prev))
    if (flowNodes.length > 0) {
      // Defer to next tick so React Flow has time to measure the new nodes.
      const t = setTimeout(() => {
        try { rf.fitView({ padding: 0.2, duration: 300, maxZoom: 1 }) } catch {}
      }, 50)
      return () => clearTimeout(t)
    }
  }, [flowNodes.length, rf, setPositions])

  const rfNodes = useMemo(() => toRFNodes(flowNodes, positions), [flowNodes, positions])
  const rfEdges = useMemo(() => toRFEdges(flowNodes), [flowNodes])

  const selected = selectedId ? flowNodes.find((n) => n.id === selectedId) || null : null

  const onNodesChange = useCallback((changes: NodeChange[]) => {
    // Apply position changes to local state
    setPositions((prev) => {
      const next = { ...prev }
      for (const ch of changes) {
        if (ch.type === "position" && ch.position) {
          next[ch.id] = { x: ch.position.x, y: ch.position.y }
        }
      }
      return next
    })
    // Track selection
    for (const ch of changes) {
      if (ch.type === "select") {
        setSelectedId(ch.selected ? ch.id : (prev) => prev === ch.id ? null : prev as any)
      }
    }
  }, [])

  const onEdgesChange = useCallback((changes: EdgeChange[]) => {
    // Handle edge deletion → mark source as explicitly disconnected.
    // Use "__end__" sentinel so the engine doesn't fall through to next-in-array.
    for (const ch of changes) {
      if (ch.type === "remove") {
        const edge = rfEdges.find((e) => e.id === ch.id)
        if (!edge) continue
        const updated = flowNodes.map((n) => {
          if (n.id !== edge.source) return n
          if (n.type === "choice" && edge.sourceHandle?.startsWith("opt-")) {
            const idx = parseInt(edge.sourceHandle.slice(4), 10)
            const opts = [...(n.options || [])]
            if (opts[idx]) opts[idx] = { ...opts[idx], next: "__end__" }
            return { ...n, options: opts }
          }
          return { ...n, next: "__end__" }
        })
        onChange(updated)
      }
    }
  }, [rfEdges, flowNodes, onChange])

  const onConnect = useCallback((conn: Connection) => {
    if (!conn.source || !conn.target) return
    if (conn.source === conn.target) return
    const updated = flowNodes.map((n) => {
      if (n.id !== conn.source) return n
      if (n.type === "choice" && conn.sourceHandle?.startsWith("opt-")) {
        const idx = parseInt(conn.sourceHandle.slice(4), 10)
        const opts = [...(n.options || [])]
        if (opts[idx]) opts[idx] = { ...opts[idx], next: conn.target! }
        return { ...n, options: opts }
      }
      return { ...n, next: conn.target! }
    })
    onChange(updated)
  }, [flowNodes, onChange])

  function addNode(type: NodeType) {
    const node = defaultNode(type)
    // Place new node to the right of the last placed node
    const last = flowNodes[flowNodes.length - 1]
    const lastPos = last ? positions[last.id] : null
    const newPos: Pos = lastPos
      ? { x: lastPos.x + 280, y: lastPos.y }
      : { x: 60, y: 60 }
    setPositions((prev) => ({ ...prev, [node.id]: newPos }))
    onChange([...flowNodes, node])
    setSelectedId(node.id)
  }

  function updateSelected(patch: Partial<FlowNode>) {
    if (!selected) return
    onChange(flowNodes.map((n) => (n.id === selected.id ? { ...n, ...patch } : n)))
  }

  function deleteSelected() {
    if (!selected) return
    const id = selected.id
    const cleaned = flowNodes
      .filter((n) => n.id !== id)
      .map((n) => ({
        ...n,
        next: n.next === id ? "__end__" : n.next,
        options: n.options?.map((o) => ({ ...o, next: o.next === id ? "__end__" : o.next })),
      }))
    onChange(cleaned)
    setSelectedId(null)
  }

  function autoArrange() {
    // Topological-ish: BFS from node 0 placing depth as Y, breadth as X
    if (flowNodes.length === 0) return
    const depth: Record<string, number> = {}
    const visited = new Set<string>()
    const queue: Array<{ id: string; d: number }> = [{ id: flowNodes[0].id, d: 0 }]
    while (queue.length) {
      const { id, d } = queue.shift()!
      if (visited.has(id)) continue
      visited.add(id)
      depth[id] = Math.max(depth[id] ?? 0, d)
      const n = flowNodes.find((x) => x.id === id)
      if (!n) continue
      if (n.type === "choice") {
        (n.options || []).forEach((o) => o.next && queue.push({ id: o.next, d: d + 1 }))
      } else if (n.next) {
        queue.push({ id: n.next, d: d + 1 })
      }
    }
    // Orphans get appended at the bottom
    const byDepth: Record<number, string[]> = {}
    flowNodes.forEach((n) => {
      const d = depth[n.id] ?? 999
      byDepth[d] ??= []
      byDepth[d].push(n.id)
    })
    const newPos: Record<string, Pos> = {}
    const depths = Object.keys(byDepth).map(Number).sort((a, b) => a - b)
    depths.forEach((d, di) => {
      byDepth[d].forEach((id, i) => {
        newPos[id] = { x: 60 + i * 300, y: 60 + di * 220 }
      })
    })
    setPositions(newPos)
  }

  return (
    <div className="border-2 border-slate-200 rounded-lg overflow-hidden bg-slate-50">
      {/* Toolbar */}
      <div className="flex items-center gap-2 px-3 py-2 bg-white border-b border-slate-200 flex-wrap">
        <span className="text-xs font-semibold text-slate-600 mr-2">Adicionar:</span>
        {(Object.keys(NODE_META) as NodeType[]).map((type) => {
          const m = NODE_META[type]
          const Icon = m.icon
          return (
            <button
              key={type}
              type="button"
              onClick={() => addNode(type)}
              className={`flex items-center gap-1 px-2.5 py-1 rounded-md border ${m.border} ${m.bg} ${m.text} text-xs font-semibold hover:opacity-80 transition`}
            >
              <Icon className="h-3.5 w-3.5" /> {m.label}
              <Plus className="h-3 w-3 opacity-60" />
            </button>
          )
        })}
        <div className="ml-auto">
          <Button type="button" variant="outline" size="sm" onClick={autoArrange}>
            <Wand2 className="h-3.5 w-3.5 mr-1" /> Organizar
          </Button>
        </div>
      </div>

      {/* Canvas + side panel */}
      <div className="flex" style={{ height: 560 }}>
        <div className="flex-1 relative">
          {flowNodes.length === 0 ? (
            <div className="absolute inset-0 flex flex-col items-center justify-center text-slate-400 z-10 pointer-events-none">
              <p className="text-sm font-semibold">Tela vazia</p>
              <p className="text-xs mt-1">Clique nos botões acima pra adicionar blocos.</p>
            </div>
          ) : null}
          <ReactFlow
            nodes={rfNodes}
            edges={rfEdges}
            nodeTypes={nodeTypes}
            onNodesChange={onNodesChange}
            onEdgesChange={onEdgesChange}
            onConnect={onConnect}
            onNodeClick={(_, n) => setSelectedId(n.id)}
            onPaneClick={() => setSelectedId(null)}
            fitView
            fitViewOptions={{ padding: 0.2, maxZoom: 1 }}
            defaultEdgeOptions={{ type: "smoothstep" }}
            proOptions={{ hideAttribution: true }}
          >
            <Background gap={16} color="#cbd5e1" />
            <Controls showInteractive={false} />
            <MiniMap pannable zoomable className="!bg-white" />
          </ReactFlow>
        </div>

        {/* Side panel */}
        {selected && (
          <div className="w-80 border-l border-slate-200 bg-white overflow-y-auto">
            <SidePanel
              key={selected.id}
              node={selected}
              allNodes={flowNodes}
              onUpdate={updateSelected}
              onDelete={deleteSelected}
              onClose={() => setSelectedId(null)}
            />
          </div>
        )}
      </div>

      {/* Help footer */}
      <div className="px-3 py-2 bg-slate-50 border-t border-slate-200 text-xs text-slate-600 flex items-center gap-2">
        <ChevronRight className="h-3 w-3" />
        <span>Arraste pra mover · Conecte os pontos coloridos pra ligar blocos · Clique num bloco pra editar · Delete remove a conexão</span>
      </div>
    </div>
  )
}

// ============================================================================
// SIDE PANEL — edits the currently selected node
// ============================================================================

function SidePanel({
  node, allNodes, onUpdate, onDelete, onClose,
}: {
  node: FlowNode
  allNodes: FlowNode[]
  onUpdate: (patch: Partial<FlowNode>) => void
  onDelete: () => void
  onClose: () => void
}) {
  const meta = NODE_META[node.type]
  const Icon = meta.icon

  return (
    <div className="p-4 space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className={`w-8 h-8 rounded ${meta.bg} ${meta.text} flex items-center justify-center border ${meta.border}`}>
            <Icon className="h-4 w-4" />
          </div>
          <div>
            <p className="font-semibold text-sm text-slate-900">{meta.label}</p>
            <p className="text-[10px] text-slate-500">id: {node.id.slice(0, 8)}</p>
          </div>
        </div>
        <button onClick={onClose} className="p-1 hover:bg-slate-100 rounded">
          <X className="h-4 w-4 text-slate-500" />
        </button>
      </div>

      {(node.type === "message" || node.type === "question" || node.type === "handoff" || node.type === "end") && (
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1.5">Texto enviado</label>
          <textarea
            value={node.text || ""}
            onChange={(e) => onUpdate({ text: e.target.value })}
            rows={5}
            placeholder="Use {nome}, {email} pra inserir o que o cliente respondeu antes."
            className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm resize-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
          />
        </div>
      )}

      {node.type === "question" && (
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1.5">Salvar resposta como</label>
          <select
            value={node.save_as || "name"}
            onChange={(e) => onUpdate({ save_as: e.target.value })}
            className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
          >
            <option value="name">Nome</option>
            <option value="email">E-mail</option>
            <option value="company">Empresa</option>
            <option value="message">Mensagem/observação</option>
            <option value="custom1">Personalizado 1</option>
            <option value="custom2">Personalizado 2</option>
          </select>
          <p className="text-[11px] text-slate-500 mt-1">Use depois com <code className="bg-slate-100 px-1 rounded">{`{${node.save_as || "name"}}`}</code></p>
        </div>
      )}

      {node.type === "choice" && (
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1.5">Texto antes das opções</label>
          <textarea
            value={node.text || ""}
            onChange={(e) => onUpdate({ text: e.target.value })}
            rows={2}
            className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm resize-none mb-3"
          />
          <label className="block text-xs font-semibold text-slate-700 mb-1.5">Opções</label>
          <div className="space-y-2">
            {(node.options || []).map((opt, i) => (
              <div key={i} className="flex gap-2 items-center">
                <span className="text-xs font-bold text-slate-500 w-4">{i + 1}.</span>
                <input
                  type="text"
                  value={opt.label}
                  onChange={(e) => {
                    const newOpts = [...(node.options || [])]
                    newOpts[i] = { ...newOpts[i], label: e.target.value }
                    onUpdate({ options: newOpts })
                  }}
                  placeholder="Texto da opção"
                  className="flex-1 px-2 py-1.5 border border-slate-300 rounded-lg text-sm"
                />
                <button
                  onClick={() => {
                    const newOpts = (node.options || []).filter((_, idx) => idx !== i)
                    onUpdate({ options: newOpts })
                  }}
                  className="p-1 hover:bg-red-100 rounded text-red-600"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => {
              const newOpts = [...(node.options || []), { label: "", next: "" }]
              onUpdate({ options: newOpts })
            }}
            className="mt-2 w-full"
          >
            <Plus className="h-3 w-3 mr-1" /> Adicionar opção
          </Button>
          <p className="text-[11px] text-slate-500 mt-2">Cada opção tem seu próprio ponto roxo na lateral direita do bloco. Conecte ao próximo passo.</p>
        </div>
      )}

      {node.type === "capture_lead" && (
        <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-lg text-xs text-emerald-900">
          Esse bloco salva os dados coletados (nome, email, telefone do WhatsApp) como lead no seu CRM. Não tem nada pra editar — só conecte ao próximo passo.
        </div>
      )}

      <div className="pt-3 border-t border-slate-200">
        <Button type="button" variant="outline" onClick={onDelete} className="w-full text-red-600 hover:bg-red-50 border-red-200">
          <Trash2 className="h-3.5 w-3.5 mr-1.5" /> Apagar bloco
        </Button>
      </div>
    </div>
  )
}
