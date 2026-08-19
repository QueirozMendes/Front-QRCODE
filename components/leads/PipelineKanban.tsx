"use client"

import { useEffect, useMemo, useRef, useState } from "react"
import { DragDropContext, Droppable, Draggable, type DropResult } from "@hello-pangea/dnd"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { useToast } from "@/hooks/use-toast"
import {
  Plus,
  Trophy,
  XCircle,
  Mail,
  Phone,
  Building2,
  Calendar,
  MoreVertical,
  Settings,
  ChevronDown,
  Loader2,
  Pencil,
  Trash2,
  CheckCircle2,
  TrendingUp,
  TrendingDown,
} from "lucide-react"

interface Stage {
  id: string
  name: string
  color: string
  position: number
  is_won?: boolean
  is_lost?: boolean
  count?: number
  total_value?: number
  leads?: Lead[]
}

interface Lead {
  id: string
  name: string | null
  email: string | null
  phone: string | null
  company: string | null
  value: string | number | null
  expected_close_date: string | null
  stage_id: string | null
  position: number
  source: string | null
  tags: any
  campaign_name: string | null
  created_at: string
  updated_at: string
}

interface Pipeline {
  id: string
  name: string
  is_default: boolean
  stages: Stage[]
}

interface Props {
  authHeader: () => Record<string, string>
  onOpenLead?: (leadId: string) => void
  onCreateLead?: (defaults: { stage_id: string; pipeline_id: string }) => void
  refreshKey?: number
}

const COLOR_PRESETS = ["#94a3b8", "#3b82f6", "#8b5cf6", "#ec4899", "#f59e0b", "#10b981", "#ef4444", "#06b6d4"]

function formatBRL(value: number) {
  return value.toLocaleString("pt-BR", { style: "currency", currency: "BRL", minimumFractionDigits: 0, maximumFractionDigits: 2 })
}

function daysAgo(iso: string | null): number {
  if (!iso) return 0
  const ms = Date.now() - new Date(iso).getTime()
  return Math.max(0, Math.floor(ms / 86400000))
}

export default function PipelineKanban({ authHeader, onOpenLead, onCreateLead, refreshKey = 0 }: Props) {
  const { toast } = useToast()
  const [pipelines, setPipelines] = useState<Pipeline[]>([])
  const [activePipelineId, setActivePipelineId] = useState<string>("")
  const [stages, setStages] = useState<Stage[]>([])
  const [summary, setSummary] = useState<{ won: { count: number; total: number }; lost: { count: number; total: number } }>({ won: { count: 0, total: 0 }, lost: { count: 0, total: 0 } })
  const [loading, setLoading] = useState(true)
  const [pipelineMenuOpen, setPipelineMenuOpen] = useState(false)
  const [showSettings, setShowSettings] = useState(false)
  const [showNewPipeline, setShowNewPipeline] = useState(false)
  const [newPipelineName, setNewPipelineName] = useState("")
  const [savingPipeline, setSavingPipeline] = useState(false)

  // Lost reason modal
  const [lostModal, setLostModal] = useState<{ leadId: string; name: string } | null>(null)
  const [lostReason, setLostReason] = useState("")

  // Closed leads modal (ganhos / perdidos / lixeira)
  const [closedTab, setClosedTab] = useState<"won" | "lost" | "trash" | null>(null)
  const [closedLeads, setClosedLeads] = useState<any[]>([])
  const [closedLoading, setClosedLoading] = useState(false)
  const [actioningId, setActioningId] = useState<string | null>(null)

  // Quick add modal
  const [quickAddStage, setQuickAddStage] = useState<string | null>(null)
  const [quickAddName, setQuickAddName] = useState("")
  const [quickAddValue, setQuickAddValue] = useState("")
  const [quickAddSaving, setQuickAddSaving] = useState(false)

  // Click-drag horizontal scroll
  const scrollRef = useRef<HTMLDivElement>(null)
  const dragState = useRef({ active: false, startX: 0, scrollLeft: 0 })

  function handleScrollMouseDown(e: React.MouseEvent) {
    if (!scrollRef.current) return
    const target = e.target as HTMLElement
    // Skip drag if clicking on cards, buttons, inputs, links — preserves DnD + click-to-open
    if (
      target.closest("[data-kanban-card]") ||
      target.closest("button") ||
      target.closest("a") ||
      target.closest("input") ||
      target.closest("textarea")
    ) {
      return
    }
    dragState.current.active = true
    dragState.current.startX = e.pageX - scrollRef.current.offsetLeft
    dragState.current.scrollLeft = scrollRef.current.scrollLeft
  }

  function handleScrollMouseMove(e: React.MouseEvent) {
    if (!dragState.current.active || !scrollRef.current) return
    e.preventDefault()
    const x = e.pageX - scrollRef.current.offsetLeft
    const walk = (x - dragState.current.startX) * 1.5
    scrollRef.current.scrollLeft = dragState.current.scrollLeft - walk
  }

  function handleScrollMouseUp() {
    if (!scrollRef.current) return
    dragState.current.active = false
  }

  async function init() {
    try {
      // ensure tables exist
      await fetch("/api/leads/init-crm", { method: "POST", headers: authHeader() })

      const res = await fetch("/api/leads/pipelines", { headers: authHeader() })
      const data = await res.json()
      const list: Pipeline[] = data.pipelines || []
      setPipelines(list)
      const defaultP = list.find((p) => p.is_default) || list[0]
      if (defaultP) setActivePipelineId(defaultP.id)
    } catch (err) {
      console.error("init kanban error", err)
      toast({ title: "Erro", description: "Não foi possível carregar os funis", variant: "destructive" })
    }
  }

  const boardReqRef = useRef(0)
  async function loadBoard(pipelineId: string, silent = false) {
    if (!pipelineId) return
    const reqId = ++boardReqRef.current
    if (!silent) setLoading(true)
    try {
      const res = await fetch(`/api/leads/board?pipeline_id=${pipelineId}`, { headers: authHeader() })
      const data = await res.json()
      if (reqId !== boardReqRef.current) return // resposta antiga, ignora
      setStages(data.stages || [])
      setSummary(data.summary || { won: { count: 0, total: 0 }, lost: { count: 0, total: 0 } })
    } catch (err) {
      if (reqId !== boardReqRef.current) return
      console.error("load board error", err)
      toast({ title: "Erro", description: "Não foi possível carregar o quadro", variant: "destructive" })
    } finally {
      if (reqId === boardReqRef.current) setLoading(false)
    }
  }

  useEffect(() => {
    init()
  }, [])

  const hasLoadedRef = useRef(false)
  useEffect(() => {
    if (activePipelineId) {
      loadBoard(activePipelineId, hasLoadedRef.current)
      hasLoadedRef.current = true
    }
  }, [activePipelineId, refreshKey])

  const totalsByStage = useMemo(() => {
    return stages.map((s) => ({
      id: s.id,
      total: (s.leads || []).reduce((acc, l) => acc + Number(l.value || 0), 0),
      count: (s.leads || []).length,
    }))
  }, [stages])

  const totalPipelineValue = useMemo(() => totalsByStage.reduce((a, s) => a + s.total, 0), [totalsByStage])

  async function handleDragEnd(result: DropResult) {
    const { source, destination, draggableId } = result
    if (!destination) return
    if (source.droppableId === destination.droppableId && source.index === destination.index) return

    // Optimistic update
    const next = stages.map((s) => ({ ...s, leads: [...(s.leads || [])] }))
    const sourceStage = next.find((s) => s.id === source.droppableId)
    const destStage = next.find((s) => s.id === destination.droppableId)
    if (!sourceStage || !destStage) return

    const [moved] = sourceStage.leads!.splice(source.index, 1)
    destStage.leads!.splice(destination.index, 0, moved)
    setStages(next)

    try {
      const res = await fetch(`/api/leads/${draggableId}/move`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json", ...authHeader() },
        body: JSON.stringify({ stage_id: destination.droppableId, position: destination.index }),
      })
      if (!res.ok) throw new Error()
    } catch {
      toast({ title: "Erro ao mover", description: "Recarregando quadro...", variant: "destructive" })
      loadBoard(activePipelineId, true)
    }
  }

  async function handleOutcome(leadId: string, outcome: "won" | "lost", reason?: string) {
    try {
      const res = await fetch(`/api/leads/${leadId}/outcome`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json", ...authHeader() },
        body: JSON.stringify({ outcome, lost_reason: reason }),
      })
      if (!res.ok) throw new Error()
      toast({
        title: outcome === "won" ? "🎉 Negócio ganho!" : "Negócio marcado como perdido",
        description: outcome === "won" ? "Parabéns pela conversão!" : "O lead foi arquivado.",
      })
      loadBoard(activePipelineId, true)
    } catch {
      toast({ title: "Erro", description: "Não foi possível atualizar o status", variant: "destructive" })
    }
  }

  const closedReqRef = useRef(0)
  async function loadClosed(tab: "won" | "lost" | "trash") {
    const reqId = ++closedReqRef.current
    setClosedTab(tab)
    setClosedLoading(true)
    try {
      const qs = tab === "trash" ? `type=trash` : `type=${tab}&pipeline_id=${activePipelineId}`
      const res = await fetch(`/api/leads/closed?${qs}`, { headers: authHeader() })
      const data = await res.json()
      if (reqId !== closedReqRef.current) return // resposta antiga, ignora
      if (!res.ok) throw new Error(data.error)
      setClosedLeads(data.leads || [])
    } catch {
      if (reqId !== closedReqRef.current) return
      toast({ title: "Erro", description: "Não foi possível carregar a lista", variant: "destructive" })
      setClosedLeads([])
    } finally {
      if (reqId === closedReqRef.current) setClosedLoading(false)
    }
  }

  async function handleReopen(leadId: string) {
    setActioningId(leadId)
    try {
      const res = await fetch(`/api/leads/${leadId}/outcome`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json", ...authHeader() },
        body: JSON.stringify({ outcome: "reopen" }),
      })
      if (!res.ok) throw new Error()
      setClosedLeads((prev) => prev.filter((l) => l.id !== leadId))
      toast({ title: "Lead reaberto", description: "Ele voltou para o funil." })
      loadBoard(activePipelineId, true)
    } catch {
      toast({ title: "Erro", description: "Não foi possível reabrir o lead", variant: "destructive" })
    } finally {
      setActioningId(null)
    }
  }

  async function handleRestore(leadId: string) {
    setActioningId(leadId)
    try {
      const res = await fetch(`/api/leads/restore`, {
        method: "POST",
        headers: { "Content-Type": "application/json", ...authHeader() },
        body: JSON.stringify({ leadId }),
      })
      if (!res.ok) throw new Error()
      setClosedLeads((prev) => prev.filter((l) => l.id !== leadId))
      toast({ title: "Lead restaurado", description: "Ele voltou da lixeira." })
      loadBoard(activePipelineId, true)
    } catch {
      toast({ title: "Erro", description: "Não foi possível restaurar o lead", variant: "destructive" })
    } finally {
      setActioningId(null)
    }
  }

  async function handlePermanentDelete(leadId: string) {
    if (!window.confirm("Excluir de vez? Esta ação não pode ser desfeita.")) return
    setActioningId(leadId)
    try {
      const res = await fetch(`/api/leads/delete`, {
        method: "POST",
        headers: { "Content-Type": "application/json", ...authHeader() },
        body: JSON.stringify({ leadId, permanent: true }),
      })
      if (!res.ok) throw new Error()
      setClosedLeads((prev) => prev.filter((l) => l.id !== leadId))
      toast({ title: "Lead excluído definitivamente" })
    } catch {
      toast({ title: "Erro", description: "Não foi possível excluir o lead", variant: "destructive" })
    } finally {
      setActioningId(null)
    }
  }

  async function handleCreatePipeline() {
    const name = newPipelineName.trim()
    if (!name) return
    setSavingPipeline(true)
    try {
      const res = await fetch("/api/leads/pipelines", {
        method: "POST",
        headers: { "Content-Type": "application/json", ...authHeader() },
        body: JSON.stringify({ name }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error)
      toast({ title: "Funil criado!", description: `"${name}" pronto para uso.` })
      setNewPipelineName("")
      setShowNewPipeline(false)
      const newList = [...pipelines, data.pipeline]
      setPipelines(newList)
      setActivePipelineId(data.pipeline.id)
    } catch (err: any) {
      toast({ title: "Erro", description: err.message || "Falha ao criar funil", variant: "destructive" })
    } finally {
      setSavingPipeline(false)
    }
  }

  async function handleQuickAdd() {
    if (!quickAddStage || !quickAddName.trim()) return
    setQuickAddSaving(true)
    try {
      // Create lead, then move it to the chosen stage
      const createRes = await fetch("/api/leads/create", {
        method: "POST",
        headers: { "Content-Type": "application/json", ...authHeader() },
        body: JSON.stringify({ name: quickAddName.trim() }),
      })
      const createData = await createRes.json()
      if (!createRes.ok) throw new Error(createData.error)
      const newLeadId = createData.lead.id

      const valueNum = Number(String(quickAddValue).replace(/[^\d,.-]/g, "").replace(",", ".")) || 0
      await fetch("/api/leads/update", {
        method: "PUT",
        headers: { "Content-Type": "application/json", ...authHeader() },
        body: JSON.stringify({ id: newLeadId, stage_id: quickAddStage, pipeline_id: activePipelineId, value: valueNum }),
      })

      toast({ title: "Lead adicionado!", description: quickAddName })
      setQuickAddName("")
      setQuickAddValue("")
      setQuickAddStage(null)
      loadBoard(activePipelineId)
    } catch (err: any) {
      toast({ title: "Erro", description: err.message || "Falha ao criar lead", variant: "destructive" })
    } finally {
      setQuickAddSaving(false)
    }
  }

  const activePipeline = pipelines.find((p) => p.id === activePipelineId)

  return (
    <div className="space-y-4">
      {/* Top bar: pipeline selector + actions */}
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <div className="flex items-center gap-3">
          <div className="relative">
            <button
              onClick={() => setPipelineMenuOpen(!pipelineMenuOpen)}
              className="flex items-center gap-2 px-4 py-2.5 bg-white dark:bg-slate-900 border-2 border-purple-200 dark:border-purple-900 rounded-xl hover:border-purple-400 transition-all shadow-sm"
            >
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-purple-600 to-purple-500 flex items-center justify-center">
                <TrendingUp className="h-4 w-4 text-white" />
              </div>
              <div className="text-left">
                <p className="text-[10px] uppercase tracking-wider text-slate-500 dark:text-slate-400 font-medium">Funil</p>
                <p className="text-sm font-bold text-slate-900 dark:text-slate-100">{activePipeline?.name || "Carregando..."}</p>
              </div>
              <ChevronDown className="h-4 w-4 text-slate-500" />
            </button>

            {pipelineMenuOpen && (
              <>
                <div className="fixed inset-0 z-40" onClick={() => setPipelineMenuOpen(false)} />
                <div className="absolute top-full left-0 mt-2 w-64 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-2xl z-50 overflow-hidden">
                  <div className="p-2 max-h-72 overflow-auto">
                    {pipelines.map((p) => (
                      <button
                        key={p.id}
                        onClick={() => { setActivePipelineId(p.id); setPipelineMenuOpen(false) }}
                        className={`w-full text-left px-3 py-2 rounded-lg transition-all flex items-center justify-between ${
                          p.id === activePipelineId
                            ? "bg-purple-50 dark:bg-purple-950/40 text-purple-700 dark:text-purple-200"
                            : "hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200"
                        }`}
                      >
                        <span className="text-sm font-medium">{p.name}</span>
                        {p.is_default && <Badge className="bg-purple-100 text-purple-700 border-0 text-[10px]">padrão</Badge>}
                      </button>
                    ))}
                  </div>
                  <div className="border-t border-slate-200 dark:border-slate-800 p-2">
                    <button
                      onClick={() => { setShowNewPipeline(true); setPipelineMenuOpen(false) }}
                      className="w-full text-left px-3 py-2 rounded-lg hover:bg-purple-50 dark:hover:bg-purple-950/40 text-purple-600 dark:text-purple-300 flex items-center gap-2 text-sm font-medium"
                    >
                      <Plus className="h-4 w-4" />
                      Novo funil
                    </button>
                    <button
                      onClick={() => { setShowSettings(true); setPipelineMenuOpen(false) }}
                      className="w-full text-left px-3 py-2 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 flex items-center gap-2 text-sm"
                    >
                      <Settings className="h-4 w-4" />
                      Configurar etapas
                    </button>
                  </div>
                </div>
              </>
            )}
          </div>

          <div className="hidden md:flex items-center gap-4 text-sm">
            <div>
              <p className="text-[10px] uppercase tracking-wider text-slate-500 dark:text-slate-400 font-medium">Valor total</p>
              <p className="font-bold text-slate-900 dark:text-slate-100">{formatBRL(totalPipelineValue)}</p>
            </div>
            <div className="h-8 w-px bg-slate-200 dark:bg-slate-800" />
            <button
              onClick={() => loadClosed("won")}
              title="Ver leads ganhos"
              className="flex items-center gap-1.5 px-2 py-1 -mx-2 -my-1 rounded-lg hover:bg-emerald-50 dark:hover:bg-emerald-950/40 transition-all"
            >
              <div className="w-7 h-7 rounded-full bg-emerald-100 dark:bg-emerald-950 flex items-center justify-center">
                <Trophy className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
              </div>
              <div className="text-left">
                <p className="text-[10px] uppercase tracking-wider text-slate-500 dark:text-slate-400 font-medium">Ganhos</p>
                <p className="font-bold text-emerald-600 dark:text-emerald-400">{summary.won.count} · {formatBRL(summary.won.total)}</p>
              </div>
            </button>
            <button
              onClick={() => loadClosed("lost")}
              title="Ver leads perdidos"
              className="flex items-center gap-1.5 px-2 py-1 -mx-2 -my-1 rounded-lg hover:bg-red-50 dark:hover:bg-red-950/40 transition-all"
            >
              <div className="w-7 h-7 rounded-full bg-red-100 dark:bg-red-950 flex items-center justify-center">
                <TrendingDown className="h-3.5 w-3.5 text-red-600 dark:text-red-400" />
              </div>
              <div className="text-left">
                <p className="text-[10px] uppercase tracking-wider text-slate-500 dark:text-slate-400 font-medium">Perdidos</p>
                <p className="font-bold text-red-600 dark:text-red-400">{summary.lost.count}</p>
              </div>
            </button>
            <button
              onClick={() => loadClosed("trash")}
              title="Ver lixeira"
              className="flex items-center gap-1.5 px-2 py-1 -mx-2 -my-1 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-all"
            >
              <div className="w-7 h-7 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center">
                <Trash2 className="h-3.5 w-3.5 text-slate-500 dark:text-slate-400" />
              </div>
              <div className="text-left">
                <p className="text-[10px] uppercase tracking-wider text-slate-500 dark:text-slate-400 font-medium">Lixeira</p>
                <p className="font-bold text-slate-600 dark:text-slate-300 text-sm">ver</p>
              </div>
            </button>
          </div>
        </div>

        {/* Mobile: ganhos/perdidos/lixeira compact buttons */}
        <div className="flex md:hidden items-center gap-2">
          <button onClick={() => loadClosed("won")} className="p-2 rounded-lg bg-emerald-50 dark:bg-emerald-950 text-emerald-600" title="Ganhos">
            <Trophy className="h-4 w-4" />
          </button>
          <button onClick={() => loadClosed("lost")} className="p-2 rounded-lg bg-red-50 dark:bg-red-950 text-red-600" title="Perdidos">
            <TrendingDown className="h-4 w-4" />
          </button>
          <button onClick={() => loadClosed("trash")} className="p-2 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-500" title="Lixeira">
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Kanban board */}
      {loading ? (
        <div className="flex items-center justify-center py-24">
          <Loader2 className="h-8 w-8 animate-spin text-purple-600" />
        </div>
      ) : (
        <DragDropContext onDragEnd={handleDragEnd}>
          <div
            ref={scrollRef}
            className="overflow-x-auto overflow-y-hidden pb-4 select-none"
            style={{ scrollbarColor: "#a78bfa #e9d5ff", scrollbarWidth: "thin" }}
            onMouseDown={handleScrollMouseDown}
            onMouseMove={handleScrollMouseMove}
            onMouseUp={handleScrollMouseUp}
            onMouseLeave={handleScrollMouseUp}
          >
            <div className="flex gap-3 w-max">
            {stages.map((stage) => {
              const stats = totalsByStage.find((t) => t.id === stage.id)
              return (
                <div key={stage.id} className="flex-shrink-0 w-80 flex flex-col bg-slate-50 dark:bg-slate-900/60 rounded-2xl border border-slate-200 dark:border-slate-800">
                  {/* Stage header */}
                  <div className="p-3 border-b border-slate-200 dark:border-slate-800">
                    <div className="flex items-center justify-between mb-1">
                      <div className="flex items-center gap-2 min-w-0">
                        <div className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ background: stage.color }} />
                        <h3 className="font-bold text-slate-900 dark:text-slate-100 truncate">{stage.name}</h3>
                      </div>
                      <button
                        onClick={() => setQuickAddStage(stage.id)}
                        className="p-1 rounded-lg hover:bg-white dark:hover:bg-slate-800 text-slate-500 hover:text-purple-600 transition-all"
                        title="Adicionar lead"
                      >
                        <Plus className="h-4 w-4" />
                      </button>
                    </div>
                    <div className="flex items-center gap-2 text-xs">
                      <span className="text-slate-600 dark:text-slate-400">{stats?.count || 0} {stats?.count === 1 ? "negócio" : "negócios"}</span>
                      <span className="text-slate-300 dark:text-slate-600">·</span>
                      <span className="font-semibold text-slate-700 dark:text-slate-300">{formatBRL(stats?.total || 0)}</span>
                    </div>
                  </div>

                  {/* Droppable */}
                  <Droppable droppableId={stage.id}>
                    {(provided, snapshot) => (
                      <div
                        ref={provided.innerRef}
                        {...provided.droppableProps}
                        className={`flex-1 p-2 space-y-2 transition-colors min-h-[200px] max-h-[640px] overflow-y-auto kanban-column-scroll ${
                          snapshot.isDraggingOver ? "bg-purple-50 dark:bg-purple-950/30" : ""
                        }`}
                      >
                        {(stage.leads || []).map((lead, idx) => (
                          <Draggable key={lead.id} draggableId={lead.id} index={idx}>
                            {(prov, snap) => (
                              <div
                                ref={prov.innerRef}
                                {...prov.draggableProps}
                                {...prov.dragHandleProps}
                                data-kanban-card
                                onClick={() => onOpenLead?.(lead.id)}
                                style={{
                                  ...(prov.draggableProps.style || {}),
                                  ...((prov.dragHandleProps as any)?.style || {}),
                                  cursor: "default",
                                }}
                                className={`group bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 p-3 hover:shadow-md transition-all hover:border-purple-300 ${
                                  snap.isDragging ? "shadow-2xl ring-2 ring-purple-400 rotate-1" : ""
                                }`}
                              >
                                <div className="flex items-start justify-between gap-2 mb-1.5">
                                  <h4 className="font-semibold text-sm text-slate-900 dark:text-slate-100 truncate flex-1">
                                    {lead.name || lead.email || "Sem nome"}
                                  </h4>
                                  {Number(lead.value) > 0 && (
                                    <span className="text-sm font-bold text-emerald-600 dark:text-emerald-400 flex-shrink-0">
                                      {formatBRL(Number(lead.value))}
                                    </span>
                                  )}
                                </div>

                                {lead.company && (
                                  <div className="flex items-center gap-1 text-xs text-slate-600 dark:text-slate-400 mb-1.5">
                                    <Building2 className="h-3 w-3 flex-shrink-0" />
                                    <span className="truncate">{lead.company}</span>
                                  </div>
                                )}

                                <div className="flex items-center gap-2 text-[11px] text-slate-500 dark:text-slate-500">
                                  {lead.email && (
                                    <span title={lead.email} className="flex items-center gap-0.5">
                                      <Mail className="h-3 w-3" />
                                    </span>
                                  )}
                                  {lead.phone && (
                                    <span title={lead.phone} className="flex items-center gap-0.5">
                                      <Phone className="h-3 w-3" />
                                    </span>
                                  )}
                                  {lead.expected_close_date && (
                                    <span className="flex items-center gap-0.5 ml-auto">
                                      <Calendar className="h-3 w-3" />
                                      {new Date(lead.expected_close_date).toLocaleDateString("pt-BR", { day: "2-digit", month: "short" })}
                                    </span>
                                  )}
                                </div>

                                {lead.campaign_name && (
                                  <Badge variant="outline" className="mt-2 text-[10px] py-0 h-4 border-purple-200 text-purple-700 dark:border-purple-800 dark:text-purple-300">
                                    {lead.campaign_name}
                                  </Badge>
                                )}

                                {/* Hover actions */}
                                <div className="opacity-0 group-hover:opacity-100 transition-opacity mt-2 pt-2 border-t border-slate-100 dark:border-slate-700 flex gap-1.5">
                                  <button
                                    onClick={(e) => { e.stopPropagation(); handleOutcome(lead.id, "won") }}
                                    className="flex-1 text-[11px] py-1 px-2 rounded-md bg-emerald-50 hover:bg-emerald-100 dark:bg-emerald-950 dark:hover:bg-emerald-900 text-emerald-700 dark:text-emerald-300 font-semibold flex items-center justify-center gap-1"
                                  >
                                    <Trophy className="h-3 w-3" />
                                    Ganho
                                  </button>
                                  <button
                                    onClick={(e) => { e.stopPropagation(); setLostModal({ leadId: lead.id, name: lead.name || lead.email || "" }) }}
                                    className="flex-1 text-[11px] py-1 px-2 rounded-md bg-red-50 hover:bg-red-100 dark:bg-red-950 dark:hover:bg-red-900 text-red-700 dark:text-red-300 font-semibold flex items-center justify-center gap-1"
                                  >
                                    <XCircle className="h-3 w-3" />
                                    Perdido
                                  </button>
                                </div>

                                {daysAgo(lead.updated_at) > 14 && (
                                  <div className="mt-2 flex items-center gap-1 text-[10px] text-orange-600 dark:text-orange-400">
                                    <span className="w-1.5 h-1.5 rounded-full bg-orange-500" />
                                    Parado há {daysAgo(lead.updated_at)} dias
                                  </div>
                                )}
                              </div>
                            )}
                          </Draggable>
                        ))}
                        {provided.placeholder}

                        {(stage.leads || []).length === 0 && (
                          <div className="text-center py-8 text-xs text-slate-400 dark:text-slate-600">
                            Arraste leads ou clique em + para adicionar
                          </div>
                        )}
                      </div>
                    )}
                  </Droppable>
                </div>
              )
            })}

            {/* Add stage button */}
            <button
              onClick={() => setShowSettings(true)}
              className="flex-shrink-0 w-72 rounded-2xl border-2 border-dashed border-slate-300 dark:border-slate-700 hover:border-purple-400 dark:hover:border-purple-600 hover:bg-purple-50/50 dark:hover:bg-purple-950/20 transition-all flex flex-col items-center justify-center gap-2 text-slate-500 hover:text-purple-600 dark:text-slate-500 dark:hover:text-purple-400"
              style={{ minHeight: "200px" }}
            >
              <Plus className="h-6 w-6" />
              <span className="text-sm font-medium">Adicionar etapa</span>
            </button>
            </div>
          </div>
        </DragDropContext>
      )}

      {/* New pipeline modal */}
      {showNewPipeline && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4" onClick={() => setShowNewPipeline(false)}>
          <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-2xl max-w-md w-full p-6" onClick={(e) => e.stopPropagation()}>
            <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100 mb-4">Criar novo funil</h3>
            <Label htmlFor="np-name">Nome do funil</Label>
            <Input
              id="np-name"
              value={newPipelineName}
              onChange={(e) => setNewPipelineName(e.target.value)}
              placeholder="Ex: Vendas B2B, Atendimento, Pós-venda..."
              className="mt-2"
              onKeyDown={(e) => e.key === "Enter" && handleCreatePipeline()}
            />
            <p className="text-xs text-slate-500 mt-2">Criaremos automaticamente 5 etapas padrão. Você pode personalizá-las depois.</p>
            <div className="flex justify-end gap-2 mt-6">
              <Button variant="outline" onClick={() => setShowNewPipeline(false)}>Cancelar</Button>
              <Button onClick={handleCreatePipeline} disabled={savingPipeline || !newPipelineName.trim()} className="bg-purple-600 hover:bg-purple-700">
                {savingPipeline ? <Loader2 className="h-4 w-4 animate-spin" /> : "Criar funil"}
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Quick add lead modal */}
      {quickAddStage && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4" onClick={() => setQuickAddStage(null)}>
          <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-2xl max-w-md w-full p-6" onClick={(e) => e.stopPropagation()}>
            <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100 mb-4">Adicionar lead à etapa</h3>
            <div className="space-y-3">
              <div>
                <Label htmlFor="qa-name">Nome do lead/empresa *</Label>
                <Input id="qa-name" value={quickAddName} onChange={(e) => setQuickAddName(e.target.value)} placeholder="Ex: João Silva" autoFocus />
              </div>
              <div>
                <Label htmlFor="qa-value">Valor estimado (R$)</Label>
                <Input id="qa-value" value={quickAddValue} onChange={(e) => setQuickAddValue(e.target.value)} placeholder="0,00" />
              </div>
            </div>
            <div className="flex justify-end gap-2 mt-6">
              <Button variant="outline" onClick={() => setQuickAddStage(null)}>Cancelar</Button>
              <Button onClick={handleQuickAdd} disabled={quickAddSaving || !quickAddName.trim()} className="bg-purple-600 hover:bg-purple-700">
                {quickAddSaving ? <Loader2 className="h-4 w-4 animate-spin" /> : "Adicionar"}
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Lost reason modal */}
      {lostModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4" onClick={() => setLostModal(null)}>
          <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-2xl max-w-md w-full p-6" onClick={(e) => e.stopPropagation()}>
            <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100 mb-1">Marcar como perdido</h3>
            <p className="text-sm text-slate-500 mb-4">"{lostModal.name}"</p>
            <Label htmlFor="lost-reason">Motivo (opcional)</Label>
            <textarea
              id="lost-reason"
              value={lostReason}
              onChange={(e) => setLostReason(e.target.value)}
              placeholder="Ex: Sem orçamento, escolheu concorrente, sem retorno..."
              rows={3}
              className="mt-2 w-full px-3 py-2 border border-slate-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 text-sm focus:ring-2 focus:ring-purple-500 focus:border-transparent"
            />
            <div className="flex justify-end gap-2 mt-6">
              <Button variant="outline" onClick={() => { setLostModal(null); setLostReason("") }}>Cancelar</Button>
              <Button
                onClick={() => {
                  handleOutcome(lostModal.leadId, "lost", lostReason)
                  setLostModal(null); setLostReason("")
                }}
                className="bg-red-600 hover:bg-red-700"
              >
                Confirmar perda
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Closed leads / trash modal */}
      {closedTab && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4" onClick={() => setClosedTab(null)}>
          <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-2xl max-w-2xl w-full p-6 max-h-[85vh] flex flex-col" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100">Leads fechados</h3>
              <button onClick={() => setClosedTab(null)} className="p-1 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500">
                <XCircle className="h-5 w-5" />
              </button>
            </div>
            <div className="flex gap-2 mb-4">
              {([
                { key: "won", label: `Ganhos`, cls: "data-active:bg-emerald-600" },
                { key: "lost", label: `Perdidos`, cls: "" },
                { key: "trash", label: "Lixeira", cls: "" },
              ] as const).map((t) => (
                <button
                  key={t.key}
                  onClick={() => loadClosed(t.key)}
                  className={`px-4 py-2 rounded-lg text-sm font-semibold transition-all ${
                    closedTab === t.key
                      ? t.key === "won"
                        ? "bg-emerald-600 text-white"
                        : t.key === "lost"
                          ? "bg-red-600 text-white"
                          : "bg-slate-700 text-white"
                      : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700"
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            <div className="flex-1 overflow-y-auto space-y-2 min-h-[200px]">
              {closedLoading ? (
                <div className="flex items-center justify-center py-16">
                  <Loader2 className="h-6 w-6 animate-spin text-purple-600" />
                </div>
              ) : closedLeads.length === 0 ? (
                <div className="text-center py-16 text-sm text-slate-400">
                  {closedTab === "won" ? "Nenhum lead ganho ainda." : closedTab === "lost" ? "Nenhum lead perdido." : "A lixeira está vazia."}
                </div>
              ) : (
                closedLeads.map((l) => (
                  <div key={l.id} className="flex items-center gap-3 p-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60">
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-sm text-slate-900 dark:text-slate-100 truncate">{l.name || l.email || "Sem nome"}</p>
                      <div className="flex items-center gap-2 text-xs text-slate-500 flex-wrap">
                        {l.email && <span className="truncate">{l.email}</span>}
                        {Number(l.value) > 0 && <span className="font-semibold text-emerald-600">{formatBRL(Number(l.value))}</span>}
                        {closedTab === "lost" && l.lost_reason && <span className="italic truncate">Motivo: {l.lost_reason}</span>}
                        <span>
                          {closedTab === "won" && l.won_at && `em ${new Date(l.won_at).toLocaleDateString("pt-BR")}`}
                          {closedTab === "lost" && l.lost_at && `em ${new Date(l.lost_at).toLocaleDateString("pt-BR")}`}
                          {closedTab === "trash" && l.deleted_at && `apagado em ${new Date(l.deleted_at).toLocaleDateString("pt-BR")}`}
                        </span>
                      </div>
                    </div>
                    {closedTab === "trash" ? (
                      <div className="flex gap-1.5 flex-shrink-0">
                        <Button size="sm" variant="outline" disabled={actioningId === l.id} onClick={() => handleRestore(l.id)}>
                          {actioningId === l.id ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : "Restaurar"}
                        </Button>
                        <Button size="sm" variant="outline" className="text-red-600 border-red-200 hover:bg-red-50" disabled={actioningId === l.id} onClick={() => handlePermanentDelete(l.id)}>
                          Excluir de vez
                        </Button>
                      </div>
                    ) : (
                      <Button size="sm" variant="outline" className="flex-shrink-0" disabled={actioningId === l.id} onClick={() => handleReopen(l.id)}>
                        {actioningId === l.id ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : "Reabrir no funil"}
                      </Button>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* Stage settings modal */}
      {showSettings && activePipeline && (
        <StageSettings
          pipeline={activePipeline}
          stages={stages}
          authHeader={authHeader}
          onClose={() => setShowSettings(false)}
          onUpdate={async () => {
            await init()
            await loadBoard(activePipelineId)
          }}
        />
      )}
    </div>
  )
}

function StageSettings({
  pipeline,
  stages,
  authHeader,
  onClose,
  onUpdate,
}: {
  pipeline: Pipeline
  stages: Stage[]
  authHeader: () => Record<string, string>
  onClose: () => void
  onUpdate: () => void | Promise<void>
}) {
  const { toast } = useToast()
  const [localStages, setLocalStages] = useState<Stage[]>(stages)
  const [savingId, setSavingId] = useState<string | null>(null)
  const [newName, setNewName] = useState("")
  const [newColor, setNewColor] = useState(COLOR_PRESETS[0])
  const [creating, setCreating] = useState(false)

  useEffect(() => { setLocalStages(stages) }, [stages])

  async function patchStage(id: string, patch: Partial<Stage>) {
    setSavingId(id)
    try {
      await fetch(`/api/leads/stages/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json", ...authHeader() },
        body: JSON.stringify(patch),
      })
      await onUpdate()
    } finally {
      setSavingId(null)
    }
  }

  async function deleteStage(id: string) {
    if (!confirm("Excluir esta etapa? Os leads serão movidos para outra etapa do funil.")) return
    try {
      const res = await fetch(`/api/leads/stages/${id}`, { method: "DELETE", headers: authHeader() })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error)
      await onUpdate()
      toast({ title: "Etapa excluída" })
    } catch (err: any) {
      toast({ title: "Erro", description: err.message, variant: "destructive" })
    }
  }

  async function addStage() {
    if (!newName.trim()) return
    setCreating(true)
    try {
      const res = await fetch("/api/leads/stages", {
        method: "POST",
        headers: { "Content-Type": "application/json", ...authHeader() },
        body: JSON.stringify({ pipeline_id: pipeline.id, name: newName.trim(), color: newColor }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error)
      setNewName("")
      await onUpdate()
      toast({ title: "Etapa adicionada!" })
    } catch (err: any) {
      toast({ title: "Erro", description: err.message, variant: "destructive" })
    } finally {
      setCreating(false)
    }
  }

  async function deletePipeline() {
    if (!confirm(`Excluir o funil "${pipeline.name}"? Todos os leads serão movidos para outro funil.`)) return
    try {
      const res = await fetch(`/api/leads/pipelines/${pipeline.id}`, { method: "DELETE", headers: authHeader() })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error)
      await onUpdate()
      toast({ title: "Funil excluído" })
      onClose()
    } catch (err: any) {
      toast({ title: "Erro", description: err.message, variant: "destructive" })
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4" onClick={onClose}>
      <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-2xl max-w-2xl w-full max-h-[85vh] flex flex-col" onClick={(e) => e.stopPropagation()}>
        <div className="p-6 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
          <div>
            <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100">Etapas do funil</h3>
            <p className="text-sm text-slate-500">{pipeline.name}</p>
          </div>
          <button onClick={onClose} className="p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500">
            <XCircle className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 overflow-auto p-6 space-y-3">
          {localStages.map((s, idx) => (
            <div key={s.id} className="flex items-center gap-2 p-3 bg-slate-50 dark:bg-slate-800/50 rounded-xl border border-slate-200 dark:border-slate-700">
              <span className="text-xs text-slate-400 w-6 font-mono">{idx + 1}.</span>
              <input
                type="color"
                value={s.color}
                onChange={(e) => {
                  const v = e.target.value
                  setLocalStages((arr) => arr.map((x) => x.id === s.id ? { ...x, color: v } : x))
                }}
                onBlur={(e) => patchStage(s.id, { color: e.target.value })}
                className="w-9 h-9 rounded-lg cursor-pointer border border-slate-300"
              />
              <input
                type="text"
                value={s.name}
                onChange={(e) => {
                  const v = e.target.value
                  setLocalStages((arr) => arr.map((x) => x.id === s.id ? { ...x, name: v } : x))
                }}
                onBlur={(e) => { if (e.target.value.trim() && e.target.value.trim() !== stages.find(o => o.id === s.id)?.name) patchStage(s.id, { name: e.target.value.trim() }) }}
                className="flex-1 px-3 py-2 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg text-sm font-medium"
              />
              {savingId === s.id && <Loader2 className="h-4 w-4 animate-spin text-purple-600" />}
              <button onClick={() => deleteStage(s.id)} className="p-2 rounded-lg hover:bg-red-50 dark:hover:bg-red-950 text-red-500" title="Excluir etapa">
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}

          {/* Add new */}
          <div className="flex items-center gap-2 p-3 bg-purple-50 dark:bg-purple-950/30 rounded-xl border-2 border-dashed border-purple-300 dark:border-purple-800">
            <input
              type="color"
              value={newColor}
              onChange={(e) => setNewColor(e.target.value)}
              className="w-9 h-9 rounded-lg cursor-pointer border border-slate-300"
            />
            <input
              type="text"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="Nome da nova etapa..."
              className="flex-1 px-3 py-2 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg text-sm"
              onKeyDown={(e) => e.key === "Enter" && addStage()}
            />
            <Button onClick={addStage} disabled={creating || !newName.trim()} className="bg-purple-600 hover:bg-purple-700">
              {creating ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
            </Button>
          </div>
        </div>

        <div className="p-4 border-t border-slate-200 dark:border-slate-800 flex justify-between items-center">
          <Button variant="outline" onClick={deletePipeline} className="text-red-600 hover:text-red-700 hover:bg-red-50 border-red-200">
            <Trash2 className="h-4 w-4 mr-2" />
            Excluir funil
          </Button>
          <Button onClick={onClose} className="bg-purple-600 hover:bg-purple-700">
            <CheckCircle2 className="h-4 w-4 mr-2" />
            Concluir
          </Button>
        </div>
      </div>
    </div>
  )
}
