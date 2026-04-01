"use client"

import { useState, useCallback } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import {
  Type,
  Image,
  Square,
  Minus,
  ChevronUp,
  ChevronDown,
  Trash2,
  Plus,
  Eye,
  Layout,
  MousePointerClick,
} from "lucide-react"

export type BlockType = "header" | "hero" | "text" | "image" | "button" | "divider" | "footer" | "spacer"

export interface Block {
  id: string
  type: BlockType
  data: Record<string, any>
}

function uid() {
  return Math.random().toString(36).slice(2, 10)
}

function BlockPreview({ block }: { block: Block }) {
  const d = block.data
  switch (block.type) {
    case "header":
      return (
        <div
          style={{ background: d.bgColor || "#7c3aed", padding: "20px 24px", textAlign: "center" }}
        >
          <span style={{ color: d.textColor || "#fff", fontWeight: 800, fontSize: 20, fontFamily: "sans-serif" }}>
            {d.title || "Logo / Nome da Empresa"}
          </span>
        </div>
      )
    case "hero":
      return (
        <div style={{ background: d.bgColor || "#faf5ff", padding: "32px 24px", textAlign: "center" }}>
          <div style={{ color: d.titleColor || "#4c1d95", fontWeight: 800, fontSize: 22, marginBottom: 8, fontFamily: "sans-serif" }}>
            {d.title || "Título Principal"}
          </div>
          <div style={{ color: d.subtitleColor || "#6d28d9", fontSize: 15, fontFamily: "sans-serif" }}>
            {d.subtitle || "Subtítulo da seção hero"}
          </div>
        </div>
      )
    case "text":
      return (
        <div style={{ padding: "16px 24px", textAlign: (d.align as any) || "left" }}>
          <p style={{
            color: d.color || "#334155",
            fontSize: d.fontSize || "15px",
            fontWeight: d.fontWeight || "normal",
            lineHeight: 1.7,
            margin: 0,
            fontFamily: "sans-serif",
            whiteSpace: "pre-wrap",
          }}>
            {d.content || "Seu texto aqui..."}
          </p>
        </div>
      )
    case "image":
      return (
        <div style={{ padding: "12px 24px", textAlign: "center" }}>
          {d.url ? (
            <img src={d.url} alt={d.alt || ""} style={{ maxWidth: "100%", borderRadius: 8, display: "inline-block" }} />
          ) : (
            <div style={{
              background: "#f1f5f9",
              border: "2px dashed #cbd5e1",
              borderRadius: 8,
              padding: "40px 24px",
              color: "#94a3b8",
              fontSize: 14,
              fontFamily: "sans-serif",
            }}>
              📷 Adicione a URL da imagem ao editar este bloco
            </div>
          )}
        </div>
      )
    case "button":
      return (
        <div style={{ padding: "12px 24px", textAlign: (d.align as any) || "center" }}>
          <a
            href={d.url || "#"}
            style={{
              display: "inline-block",
              background: d.bgColor || "#7c3aed",
              color: d.textColor || "#ffffff",
              padding: "12px 28px",
              borderRadius: 10,
              fontWeight: 700,
              fontSize: 15,
              textDecoration: "none",
              fontFamily: "sans-serif",
            }}
          >
            {d.text || "Clique Aqui"}
          </a>
        </div>
      )
    case "divider":
      return (
        <div style={{ padding: "8px 24px" }}>
          <hr style={{ border: "none", borderTop: `1px solid ${d.color || "#e2e8f0"}` }} />
        </div>
      )
    case "footer":
      return (
        <div style={{ background: d.bgColor || "#f8fafc", padding: "16px 24px", textAlign: "center", borderTop: "1px solid #e2e8f0" }}>
          <p style={{ color: d.color || "#94a3b8", fontSize: 12, margin: 0, fontFamily: "sans-serif" }}>
            {d.text || "© 2026 Sua Empresa"}
          </p>
        </div>
      )
    case "spacer":
      return <div style={{ height: d.height || 20 }} />
    default:
      return null
  }
}

function BlockEditor({ block, onChange }: { block: Block; onChange: (data: Record<string, any>) => void }) {
  const d = block.data

  const field = (label: string, key: string, type: "text" | "color" | "textarea" | "select" = "text", options?: string[]) => (
    <div className="space-y-1">
      <Label className="text-xs text-slate-600">{label}</Label>
      {type === "textarea" ? (
        <Textarea
          value={d[key] || ""}
          onChange={(e) => onChange({ ...d, [key]: e.target.value })}
          rows={3}
          className="text-sm resize-none"
        />
      ) : type === "color" ? (
        <div className="flex items-center gap-2">
          <input
            type="color"
            value={d[key] || "#7c3aed"}
            onChange={(e) => onChange({ ...d, [key]: e.target.value })}
            className="w-8 h-8 rounded cursor-pointer border border-slate-200"
          />
          <Input
            value={d[key] || ""}
            onChange={(e) => onChange({ ...d, [key]: e.target.value })}
            className="text-sm h-8 font-mono"
            placeholder="#7c3aed"
          />
        </div>
      ) : type === "select" && options ? (
        <select
          value={d[key] || ""}
          onChange={(e) => onChange({ ...d, [key]: e.target.value })}
          className="w-full rounded-md border border-slate-200 bg-white px-3 py-1.5 text-sm"
        >
          {options.map((o) => <option key={o} value={o}>{o}</option>)}
        </select>
      ) : (
        <Input
          value={d[key] || ""}
          onChange={(e) => onChange({ ...d, [key]: e.target.value })}
          className="text-sm h-8"
        />
      )}
    </div>
  )

  switch (block.type) {
    case "header":
      return (
        <div className="space-y-3">
          {field("Nome / Título", "title")}
          {field("Cor de Fundo", "bgColor", "color")}
          {field("Cor do Texto", "textColor", "color")}
        </div>
      )
    case "hero":
      return (
        <div className="space-y-3">
          {field("Título", "title")}
          {field("Subtítulo", "subtitle")}
          {field("Cor de Fundo", "bgColor", "color")}
          {field("Cor do Título", "titleColor", "color")}
          {field("Cor do Subtítulo", "subtitleColor", "color")}
        </div>
      )
    case "text":
      return (
        <div className="space-y-3">
          {field("Conteúdo", "content", "textarea")}
          {field("Cor do Texto", "color", "color")}
          {field("Alinhamento", "align", "select", ["left", "center", "right"])}
          {field("Tamanho da Fonte", "fontSize")}
        </div>
      )
    case "image":
      return (
        <div className="space-y-3">
          {field("URL da Imagem", "url")}
          {field("Texto Alternativo", "alt")}
        </div>
      )
    case "button":
      return (
        <div className="space-y-3">
          {field("Texto do Botão", "text")}
          {field("URL de Destino", "url")}
          {field("Cor de Fundo", "bgColor", "color")}
          {field("Cor do Texto", "textColor", "color")}
          {field("Alinhamento", "align", "select", ["left", "center", "right"])}
        </div>
      )
    case "divider":
      return (
        <div className="space-y-3">
          {field("Cor da Linha", "color", "color")}
        </div>
      )
    case "footer":
      return (
        <div className="space-y-3">
          {field("Texto do Rodapé", "text")}
          {field("Cor do Texto", "color", "color")}
          {field("Cor de Fundo", "bgColor", "color")}
        </div>
      )
    case "spacer":
      return (
        <div className="space-y-3">
          {field("Altura (px)", "height")}
        </div>
      )
    default:
      return null
  }
}

const BLOCK_TYPES: { type: BlockType; label: string; icon: React.ElementType; defaultData: Record<string, any> }[] = [
  { type: "header", label: "Cabeçalho", icon: Layout, defaultData: { title: "QR Flow", bgColor: "#7c3aed", textColor: "#ffffff" } },
  { type: "hero", label: "Destaque", icon: Square, defaultData: { title: "Título Principal", subtitle: "Subtítulo da seção", bgColor: "#faf5ff", titleColor: "#4c1d95", subtitleColor: "#6d28d9" } },
  { type: "text", label: "Texto", icon: Type, defaultData: { content: "Seu texto aqui...", color: "#334155", align: "left", fontSize: "15px" } },
  { type: "image", label: "Imagem", icon: Image, defaultData: { url: "", alt: "" } },
  { type: "button", label: "Botão CTA", icon: MousePointerClick, defaultData: { text: "Clique Aqui", url: "https://qrflow.com.br", bgColor: "#7c3aed", textColor: "#ffffff", align: "center" } },
  { type: "divider", label: "Divisor", icon: Minus, defaultData: { color: "#e2e8f0" } },
  { type: "footer", label: "Rodapé", icon: Layout, defaultData: { text: "© 2026 QR Flow · qrflow.com.br", color: "#94a3b8", bgColor: "#f8fafc" } },
  { type: "spacer", label: "Espaço", icon: Square, defaultData: { height: 20 } },
]

interface Props {
  blocks: Block[]
  onChange: (blocks: Block[]) => void
  previewMode?: boolean
}

export default function EmailCanvasEditor({ blocks, onChange, previewMode = false }: Props) {
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [showPreview, setShowPreview] = useState(false)

  const selectedBlock = blocks.find((b) => b.id === selectedId)

  const addBlock = useCallback((type: BlockType, defaultData: Record<string, any>) => {
    const newBlock: Block = { id: uid(), type, data: { ...defaultData } }
    onChange([...blocks, newBlock])
    setSelectedId(newBlock.id)
  }, [blocks, onChange])

  const updateBlock = useCallback((id: string, data: Record<string, any>) => {
    onChange(blocks.map((b) => (b.id === id ? { ...b, data } : b)))
  }, [blocks, onChange])

  const removeBlock = useCallback((id: string) => {
    onChange(blocks.filter((b) => b.id !== id))
    if (selectedId === id) setSelectedId(null)
  }, [blocks, onChange, selectedId])

  const moveBlock = useCallback((id: string, dir: -1 | 1) => {
    const idx = blocks.findIndex((b) => b.id === id)
    if (idx < 0) return
    const newIdx = idx + dir
    if (newIdx < 0 || newIdx >= blocks.length) return
    const newBlocks = [...blocks]
    ;[newBlocks[idx], newBlocks[newIdx]] = [newBlocks[newIdx], newBlocks[idx]]
    onChange(newBlocks)
  }, [blocks, onChange])

  if (showPreview || previewMode) {
    return (
      <div>
        {!previewMode && (
          <div className="flex justify-end mb-3">
            <Button variant="outline" size="sm" onClick={() => setShowPreview(false)}>
              ← Voltar ao Editor
            </Button>
          </div>
        )}
        <div className="border border-slate-200 rounded-xl overflow-hidden shadow-sm bg-white max-w-[600px] mx-auto">
          {blocks.map((block) => (
            <BlockPreview key={block.id} block={block} />
          ))}
        </div>
      </div>
    )
  }

  return (
    <div className="flex gap-4 min-h-[600px]">
      <div className="w-56 shrink-0 space-y-2">
        <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Blocos</div>
        {BLOCK_TYPES.map(({ type, label, icon: Icon, defaultData }) => (
          <button
            key={type}
            onClick={() => addBlock(type, defaultData)}
            className="w-full flex items-center gap-2 px-3 py-2 rounded-lg border border-slate-200 bg-white hover:bg-violet-50 hover:border-violet-300 text-sm text-slate-700 transition-colors text-left"
          >
            <Icon className="w-4 h-4 text-violet-500 shrink-0" />
            <span>{label}</span>
            <Plus className="w-3 h-3 ml-auto text-slate-400" />
          </button>
        ))}
        <div className="pt-2 border-t border-slate-100">
          <Button
            variant="outline"
            size="sm"
            className="w-full text-xs gap-1"
            onClick={() => setShowPreview(true)}
          >
            <Eye className="w-3 h-3" /> Pré-visualizar
          </Button>
        </div>
      </div>

      <div className="flex-1 flex gap-4 min-w-0">
        <div className="flex-1 border border-slate-200 rounded-xl overflow-hidden shadow-sm bg-slate-50 min-h-[500px]">
          {blocks.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full py-16 text-slate-400">
              <Layout className="w-12 h-12 mb-3 opacity-30" />
              <p className="text-sm font-medium">Nenhum bloco adicionado</p>
              <p className="text-xs mt-1">Clique nos blocos à esquerda para adicionar</p>
            </div>
          ) : (
            <div className="bg-white">
              {blocks.map((block, idx) => (
                <div
                  key={block.id}
                  onClick={() => setSelectedId(block.id)}
                  className={`relative group cursor-pointer transition-all ${
                    selectedId === block.id
                      ? "ring-2 ring-violet-500 ring-inset"
                      : "hover:ring-1 hover:ring-slate-300 hover:ring-inset"
                  }`}
                >
                  <BlockPreview block={block} />
                  <div className="absolute top-1 right-1 hidden group-hover:flex items-center gap-1 z-10">
                    <button
                      onClick={(e) => { e.stopPropagation(); moveBlock(block.id, -1) }}
                      disabled={idx === 0}
                      className="p-1 rounded bg-white border border-slate-200 hover:bg-slate-50 disabled:opacity-30 shadow-sm"
                    >
                      <ChevronUp className="w-3 h-3 text-slate-600" />
                    </button>
                    <button
                      onClick={(e) => { e.stopPropagation(); moveBlock(block.id, 1) }}
                      disabled={idx === blocks.length - 1}
                      className="p-1 rounded bg-white border border-slate-200 hover:bg-slate-50 disabled:opacity-30 shadow-sm"
                    >
                      <ChevronDown className="w-3 h-3 text-slate-600" />
                    </button>
                    <button
                      onClick={(e) => { e.stopPropagation(); removeBlock(block.id) }}
                      className="p-1 rounded bg-white border border-red-200 hover:bg-red-50 shadow-sm"
                    >
                      <Trash2 className="w-3 h-3 text-red-500" />
                    </button>
                  </div>
                  {selectedId === block.id && (
                    <div className="absolute top-0 left-0 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider bg-violet-500 text-white rounded-br-md">
                      {BLOCK_TYPES.find((b) => b.type === block.type)?.label}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {selectedBlock && (
          <div className="w-64 shrink-0 border border-slate-200 rounded-xl bg-white p-4 shadow-sm h-fit sticky top-0">
            <div className="flex items-center justify-between mb-4">
              <div className="text-sm font-semibold text-slate-800">
                Editar: {BLOCK_TYPES.find((b) => b.type === selectedBlock.type)?.label}
              </div>
              <button
                onClick={() => setSelectedId(null)}
                className="text-slate-400 hover:text-slate-600 text-xs"
              >
                ✕
              </button>
            </div>
            <BlockEditor
              block={selectedBlock}
              onChange={(data) => updateBlock(selectedBlock.id, data)}
            />
            <div className="mt-4 pt-3 border-t border-slate-100">
              <button
                onClick={() => removeBlock(selectedBlock.id)}
                className="text-xs text-red-500 hover:text-red-700 flex items-center gap-1"
              >
                <Trash2 className="w-3 h-3" /> Remover bloco
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export function blocksToHtml(blocks: Block[]): string {
  const rows = blocks.map((block) => {
    const d = block.data
    switch (block.type) {
      case "header":
        return `<tr><td style="background:${d.bgColor||"#7c3aed"};padding:20px 24px;text-align:center;">
          <span style="color:${d.textColor||"#fff"};font-weight:800;font-size:20px;font-family:'Segoe UI',Arial,sans-serif;">${d.title||"QR Flow"}</span>
        </td></tr>`
      case "hero":
        return `<tr><td style="background:${d.bgColor||"#faf5ff"};padding:32px 24px;text-align:center;">
          <div style="color:${d.titleColor||"#4c1d95"};font-weight:800;font-size:22px;margin-bottom:8px;font-family:'Segoe UI',Arial,sans-serif;">${d.title||"Título Principal"}</div>
          <div style="color:${d.subtitleColor||"#6d28d9"};font-size:15px;font-family:'Segoe UI',Arial,sans-serif;">${d.subtitle||""}</div>
        </td></tr>`
      case "text":
        return `<tr><td style="padding:16px 24px;text-align:${d.align||"left"};">
          <p style="color:${d.color||"#334155"};font-size:${d.fontSize||"15px"};font-weight:${d.fontWeight||"normal"};line-height:1.7;margin:0;font-family:'Segoe UI',Arial,sans-serif;">${(d.content||"").replace(/\n/g,"<br/>")}</p>
        </td></tr>`
      case "image":
        return d.url ? `<tr><td style="padding:12px 24px;text-align:center;">
          <img src="${d.url}" alt="${d.alt||""}" style="max-width:100%;border-radius:8px;display:inline-block;" />
        </td></tr>` : ""
      case "button":
        return `<tr><td style="padding:12px 24px;text-align:${d.align||"center"};">
          <a href="${d.url||"#"}" style="display:inline-block;background:${d.bgColor||"#7c3aed"};color:${d.textColor||"#fff"};padding:12px 28px;border-radius:10px;font-weight:700;font-size:15px;text-decoration:none;font-family:'Segoe UI',Arial,sans-serif;">${d.text||"Clique Aqui"}</a>
        </td></tr>`
      case "divider":
        return `<tr><td style="padding:8px 24px;"><hr style="border:none;border-top:1px solid ${d.color||"#e2e8f0"};" /></td></tr>`
      case "footer":
        return `<tr><td style="background:${d.bgColor||"#f8fafc"};padding:16px 24px;text-align:center;border-top:1px solid #e2e8f0;">
          <p style="color:${d.color||"#94a3b8"};font-size:12px;margin:0;font-family:'Segoe UI',Arial,sans-serif;">${d.text||"© 2026 QR Flow"}</p>
        </td></tr>`
      case "spacer":
        return `<tr><td style="height:${d.height||20}px;"></td></tr>`
      default:
        return ""
    }
  }).filter(Boolean).join("\n")

  return `<!DOCTYPE html>
<html><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1.0"></head>
<body style="margin:0;padding:0;background:#f1f5f9;">
<table width="100%" cellpadding="0" cellspacing="0" border="0" style="background:#f1f5f9;padding:20px 0;">
<tr><td align="center">
<table width="600" cellpadding="0" cellspacing="0" border="0" style="max-width:600px;background:#ffffff;border-radius:12px;overflow:hidden;box-shadow:0 4px 20px rgba(0,0,0,0.08);">
${rows}
</table>
</td></tr>
</table>
</body></html>`
}
