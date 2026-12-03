"use client"

import { useState, useEffect, useCallback } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { useAuth } from "@/contexts/AuthContext"
import { swalSuccess, swalError, swalConfirm } from "@/lib/swal"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import EmailCanvasEditor, { type Block, blocksToHtml } from "@/components/email-marketing/EmailCanvasEditor"
import {
  Mail,
  ArrowLeft,
  Send,
  Save,
  Users,
  Upload,
  ChevronRight,
  CheckCircle,
  RefreshCw,
  Eye,
} from "lucide-react"

type Template = { id: string; name: string; description: string; thumbnail: string; blocks: Block[] }
type Campaign = { id: string; leads_campaign_id: string; name: string }

type Step = "template" | "editor" | "destinatarios" | "revisao"

const STEPS: { key: Step; label: string }[] = [
  { key: "template", label: "Template" },
  { key: "editor", label: "Editor" },
  { key: "destinatarios", label: "Destinatários" },
  { key: "revisao", label: "Revisão e Envio" },
]

export default function NovaCampanhaEmailClientPage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const editId = searchParams.get("edit")
  const { accessToken } = useAuth()
  const authHeader = (): Record<string, string> => (accessToken ? { Authorization: `Bearer ${accessToken}` } : {})

  const [step, setStep] = useState<Step>("template")
  const [templates, setTemplates] = useState<Template[]>([])
  const [campaigns, setCampaigns] = useState<Campaign[]>([])
  const [blocks, setBlocks] = useState<Block[]>([])
  const [showHtmlPreview, setShowHtmlPreview] = useState(false)
  const [sending, setSending] = useState(false)
  const [saving, setSaving] = useState(false)
  const [savedId, setSavedId] = useState<string | null>(editId)
  const [csvText, setCsvText] = useState("")
  const [csvContacts, setCsvContacts] = useState<{ email: string; name?: string }[]>([])
  const [csvParsing, setCsvParsing] = useState(false)

  const [form, setForm] = useState({
    name: "",
    subject: "",
    from_name: "QR Flow",
    reply_to: "",
    recipient_source: "leads" as "leads" | "custom",
    recipient_campaign_id: "",
  })

  const setField = (k: keyof typeof form, v: string) => setForm((p) => ({ ...p, [k]: v }))

  useEffect(() => {
    fetch("/api/email-marketing/templates")
      .then((r) => r.json())
      .then((d) => setTemplates(d.templates || []))
  }, [])

  useEffect(() => {
    if (!accessToken) return
    fetch("/api/campaigns/list", { headers: authHeader() })
      .then((r) => r.json())
      .then((d) => setCampaigns(d.campaigns || []))
      .catch(() => {})
  }, [accessToken])

  useEffect(() => {
    if (!editId || !accessToken) return
    fetch(`/api/email-marketing/campaigns/${editId}`, { headers: authHeader() })
      .then((r) => r.json())
      .then((d) => {
        if (d.campaign) {
          const c = d.campaign
          setForm({
            name: c.name || "",
            subject: c.subject || "",
            from_name: c.from_name || "QR Flow",
            reply_to: c.reply_to || "",
            recipient_source: c.recipient_source || "leads",
            recipient_campaign_id: c.recipient_campaign_id || "",
          })
          const bl = Array.isArray(c.body_blocks) ? c.body_blocks : []
          setBlocks(bl.length > 0 ? bl : [])
          setStep("editor")
        }
      })
  }, [editId, accessToken])

  const chooseTemplate = (t: Template) => {
    setBlocks(JSON.parse(JSON.stringify(t.blocks)))
    setStep("editor")
  }

  const [csvError, setCsvError] = useState<string | null>(null)

  const parseCsv = async (silent = false): Promise<{ email: string; name?: string }[]> => {
    if (!csvText.trim()) return []
    setCsvParsing(true)
    setCsvError(null)
    try {
      const res = await fetch("/api/email-marketing/import-csv", {
        method: "POST",
        headers: { "Content-Type": "application/json", ...authHeader() },
        body: JSON.stringify({ csv_text: csvText }),
      })
      const d = await res.json()
      if (d.contacts && d.contacts.length > 0) {
        setCsvContacts(d.contacts)
        return d.contacts
      } else if (d.error) {
        if (!silent) setCsvError(d.error)
      }
      return []
    } finally {
      setCsvParsing(false)
    }
  }

  const saveDraft = async (): Promise<string | null> => {
    if (!form.name || !form.subject) {
      swalError("Campos obrigatórios", "Preencha o nome e o assunto da campanha antes de continuar.")
      return null
    }
    setSaving(true)
    try {
      const bodyHtml = blocksToHtml(blocks)
      const payload = {
        ...form,
        body_html: bodyHtml,
        body_blocks: blocks,
        recipient_emails: form.recipient_source === "custom" ? csvContacts : [],
      }
      const url = savedId
        ? `/api/email-marketing/campaigns/${savedId}`
        : "/api/email-marketing/campaigns"
      const method = savedId ? "PUT" : "POST"
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json", ...authHeader() },
        body: JSON.stringify(payload),
      })
      const d = await res.json()
      if (d.campaign) {
        setSavedId(d.campaign.id)
        return d.campaign.id
      }
      return null
    } finally {
      setSaving(false)
    }
  }

  const sendCampaign = async () => {
    const id = await saveDraft()
    if (!id) return
    const confirm = await swalConfirm(`Enviar campanha "${form.name}"?`, "Esta ação não pode ser desfeita. Os e-mails serão enviados imediatamente.")
    if (!confirm.isConfirmed) return
    setSending(true)
    try {
      const res = await fetch("/api/email-marketing/send", {
        method: "POST",
        headers: { "Content-Type": "application/json", ...authHeader() },
        body: JSON.stringify({ campaign_id: id }),
      })
      const d = await res.json()
      if (res.ok) {
        await swalSuccess("Campanha enviada!", `${d.sent} e-mail(s) enviado(s)${d.errors > 0 ? ` · ${d.errors} com erro` : ""}.`)
        router.push("/dashboard/email-marketing")
      } else {
        swalError("Erro ao enviar", d.error || "Não foi possível enviar a campanha.")
      }
    } finally {
      setSending(false)
    }
  }

  const stepIdx = STEPS.findIndex((s) => s.key === step)

  return (
    <div className="space-y-6 max-w-5xl">
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="sm" onClick={() => router.push("/dashboard/email-marketing")} className="gap-1 text-slate-500 hover:text-slate-700">
          <ArrowLeft className="w-4 h-4" /> Voltar
        </Button>
        <div>
          <h1 className="text-xl font-bold text-slate-800">{editId ? "Editar Campanha" : "Nova Campanha de E-mail"}</h1>
          <p className="text-slate-500 text-xs mt-0.5">Crie sua campanha em 4 passos simples</p>
        </div>
      </div>

      <div className="flex items-center gap-2">
        {STEPS.map((s, i) => (
          <div key={s.key} className="flex items-center gap-2">
            <button
              onClick={() => { if (i < stepIdx || savedId) setStep(s.key) }}
              className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                step === s.key
                  ? "bg-violet-600 text-white"
                  : i < stepIdx || savedId
                  ? "bg-violet-100 text-violet-700 hover:bg-violet-200"
                  : "bg-slate-100 text-slate-400 cursor-default"
              }`}
            >
              <span className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold ${
                step === s.key ? "bg-white text-violet-600" : i < stepIdx ? "bg-violet-600 text-white" : "bg-slate-300 text-slate-500"
              }`}>{i + 1}</span>
              {s.label}
            </button>
            {i < STEPS.length - 1 && <ChevronRight className="w-3 h-3 text-slate-300" />}
          </div>
        ))}
      </div>

      {step === "template" && (
        <div className="space-y-4">
          <div>
            <h2 className="text-base font-semibold text-slate-800 mb-1">Escolha um template</h2>
            <p className="text-sm text-slate-500">Selecione um ponto de partida ou comece do zero.</p>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3">
            {templates.map((t) => (
              <button
                key={t.id}
                onClick={() => chooseTemplate(t)}
                className="flex flex-col items-center gap-3 p-4 rounded-xl border-2 border-slate-200 bg-white hover:border-violet-400 hover:bg-violet-50 transition-all group text-center"
              >
                <div className="text-4xl">{t.thumbnail}</div>
                <div>
                  <div className="text-sm font-semibold text-slate-700 group-hover:text-violet-700">{t.name}</div>
                  <div className="text-xs text-slate-400 mt-0.5">{t.description}</div>
                </div>
              </button>
            ))}
          </div>
        </div>
      )}

      {step === "editor" && (
        <div className="space-y-4">
          <div className="bg-white rounded-xl border border-slate-200 p-4 space-y-3">
            <h2 className="text-base font-semibold text-slate-800">Informações da campanha</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label className="text-xs">Nome interno da campanha *</Label>
                <Input value={form.name} onChange={(e) => setField("name", e.target.value)} placeholder="Ex: Promoção de Inverno 2026" className="h-9 text-sm" />
              </div>
              <div className="space-y-1">
                <Label className="text-xs">Assunto do e-mail *</Label>
                <Input value={form.subject} onChange={(e) => setField("subject", e.target.value)} placeholder='Ex: "{{nome}}, temos uma oferta especial para você!"' className="h-9 text-sm" />
              </div>
              <div className="space-y-1">
                <Label className="text-xs">Nome do remetente</Label>
                <Input value={form.from_name} onChange={(e) => setField("from_name", e.target.value)} placeholder="QR Flow" className="h-9 text-sm" />
              </div>
              <div className="space-y-1">
                <Label className="text-xs">E-mail de resposta (reply-to)</Label>
                <Input value={form.reply_to} onChange={(e) => setField("reply_to", e.target.value)} placeholder="contato@suaempresa.com" className="h-9 text-sm" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl border border-slate-200 p-4">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-base font-semibold text-slate-800">Editor Visual de E-mail</h2>
              <div className="flex gap-2">
                <Button variant="outline" size="sm" className="gap-1.5 text-xs" onClick={() => setShowHtmlPreview(!showHtmlPreview)}>
                  <Eye className="w-3.5 h-3.5" /> {showHtmlPreview ? "Fechar Preview" : "Preview HTML"}
                </Button>
              </div>
            </div>
            {showHtmlPreview ? (
              <div className="rounded-lg overflow-hidden border border-slate-200" style={{ height: 500 }}>
                <iframe
                  srcDoc={blocksToHtml(blocks)}
                  title="Preview do E-mail"
                  style={{ width: "100%", height: "100%", border: "none" }}
                />
              </div>
            ) : (
              <EmailCanvasEditor blocks={blocks} onChange={setBlocks} />
            )}
          </div>

          <div className="flex justify-between">
            <Button variant="outline" size="sm" onClick={async () => { const id = await saveDraft(); if (id) swalSuccess("Rascunho salvo!", "Você pode continuar editando quando quiser.") }} disabled={saving} className="gap-1.5">
              <Save className="w-4 h-4" /> {saving ? "Salvando..." : "Salvar Rascunho"}
            </Button>
            <Button
              size="sm"
              className="bg-violet-600 hover:bg-violet-700 text-white gap-1.5"
              onClick={() => setStep("destinatarios")}
            >
              Próximo: Destinatários <ChevronRight className="w-4 h-4" />
            </Button>
          </div>
        </div>
      )}

      {step === "destinatarios" && (
        <div className="space-y-4">
          <div className="bg-white rounded-xl border border-slate-200 p-5 space-y-4">
            <h2 className="text-base font-semibold text-slate-800 flex items-center gap-2">
              <Users className="w-4 h-4 text-violet-500" /> Quem vai receber esta campanha?
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {[
                { value: "leads", label: "Leads do sistema", desc: "Enviar para leads capturados pelas suas campanhas de QR Code", icon: "👥" },
                { value: "custom", label: "Lista personalizada (CSV)", desc: "Importar uma lista de contatos de uma planilha", icon: "📋" },
              ].map((opt) => (
                <button
                  key={opt.value}
                  onClick={() => setField("recipient_source", opt.value)}
                  className={`flex items-start gap-3 p-4 rounded-xl border-2 text-left transition-all ${
                    form.recipient_source === opt.value
                      ? "border-violet-500 bg-violet-50"
                      : "border-slate-200 bg-white hover:border-slate-300"
                  }`}
                >
                  <div className="text-2xl">{opt.icon}</div>
                  <div>
                    <div className={`text-sm font-semibold ${form.recipient_source === opt.value ? "text-violet-700" : "text-slate-700"}`}>
                      {opt.label}
                    </div>
                    <div className="text-xs text-slate-500 mt-0.5">{opt.desc}</div>
                  </div>
                  {form.recipient_source === opt.value && (
                    <CheckCircle className="w-4 h-4 text-violet-500 ml-auto shrink-0" />
                  )}
                </button>
              ))}
            </div>

            {form.recipient_source === "leads" && campaigns.length > 0 && (
              <div className="space-y-1">
                <Label className="text-xs">Filtrar por campanha (opcional)</Label>
                <select
                  value={form.recipient_campaign_id}
                  onChange={(e) => setField("recipient_campaign_id", e.target.value)}
                  className="w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-sm"
                >
                  <option value="">Todos os leads (sem filtro)</option>
                  {campaigns.map((c) => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
                <p className="text-xs text-slate-400">Se selecionar uma campanha, apenas os leads dessa campanha receberão o e-mail.</p>
              </div>
            )}

            {form.recipient_source === "custom" && (
              <div className="space-y-3">
                <div className="space-y-1">
                  <Label className="text-xs">Cole os e-mails aqui</Label>
                  <p className="text-xs text-slate-400">
                    Aceita: <strong>um e-mail por linha</strong>, ou CSV com colunas <strong>email, nome</strong>
                  </p>
                  <textarea
                    value={csvText}
                    onChange={(e) => { setCsvText(e.target.value); setCsvError(null); setCsvContacts([]) }}
                    rows={6}
                    className={`w-full rounded-md border px-3 py-2 text-sm font-mono resize-none focus:outline-none focus:ring-2 focus:ring-violet-300 ${csvError ? "border-red-300 bg-red-50" : "border-slate-200"}`}
                    placeholder={"joao@exemplo.com\nmaria@empresa.com\n\nOu em formato CSV:\nemail,nome\njoao@exemplo.com,João Silva"}
                  />
                </div>
                {csvError && (
                  <p className="text-xs text-red-600 font-medium flex items-center gap-1">
                    ❌ {csvError}
                  </p>
                )}
                <div className="flex gap-2 items-center">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => parseCsv()}
                    disabled={!csvText.trim() || csvParsing}
                    className="gap-1.5"
                  >
                    <Upload className="w-3.5 h-3.5" /> {csvParsing ? "Processando..." : "Processar"}
                  </Button>
                  {csvContacts.length > 0 && (
                    <span className="text-sm text-green-600 font-medium flex items-center gap-1">
                      <CheckCircle className="w-3.5 h-3.5" /> {csvContacts.length} contato{csvContacts.length !== 1 ? "s" : ""} importado{csvContacts.length !== 1 ? "s" : ""}
                    </span>
                  )}
                </div>
              </div>
            )}
          </div>

          <div className="flex justify-between">
            <Button variant="outline" size="sm" onClick={() => setStep("editor")} className="gap-1.5">
              <ArrowLeft className="w-4 h-4" /> Voltar
            </Button>
            <Button
              size="sm"
              className="bg-violet-600 hover:bg-violet-700 text-white gap-1.5"
              onClick={async () => {
                if (form.recipient_source === "custom") {
                  let contacts = csvContacts
                  if (contacts.length === 0 && csvText.trim()) {
                    contacts = await parseCsv()
                  }
                  if (contacts.length === 0) {
                    setCsvError("Adicione pelo menos um e-mail válido antes de continuar.")
                    return
                  }
                }
                setStep("revisao")
              }}
            >
              Próximo: Revisão <ChevronRight className="w-4 h-4" />
            </Button>
          </div>
        </div>
      )}

      {step === "revisao" && (
        <div className="space-y-4">
          <div className="bg-white rounded-xl border border-slate-200 p-5 space-y-4">
            <h2 className="text-base font-semibold text-slate-800 flex items-center gap-2">
              <Mail className="w-4 h-4 text-violet-500" /> Revisão da Campanha
            </h2>
            <div className="space-y-2 text-sm">
              {[
                { label: "Nome da campanha", value: form.name },
                { label: "Assunto", value: form.subject },
                { label: "Remetente", value: form.from_name },
                { label: "Reply-to", value: form.reply_to || "—" },
                { label: "Destinatários", value: form.recipient_source === "leads" ? `Leads do sistema${form.recipient_campaign_id ? " (filtrado)" : " (todos)"}` : `${csvContacts.length} contatos da lista CSV` },
                { label: "Blocos no template", value: `${blocks.length} bloco(s)` },
              ].map((row) => (
                <div key={row.label} className="flex gap-3 py-2 border-b border-slate-50">
                  <div className="w-40 text-slate-500 shrink-0">{row.label}</div>
                  <div className="font-medium text-slate-800">{row.value}</div>
                </div>
              ))}
            </div>

            <div className="rounded-lg overflow-hidden border border-slate-200" style={{ height: 300 }}>
              <iframe
                srcDoc={blocksToHtml(blocks)}
                title="Preview final do E-mail"
                style={{ width: "100%", height: "100%", border: "none" }}
              />
            </div>
          </div>

          <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 text-sm text-amber-800">
            <strong>⚠️ Atenção:</strong> Após o envio, a campanha não poderá ser editada. Revise cuidadosamente antes de confirmar.
          </div>

          <div className="flex justify-between">
            <div className="flex gap-2">
              <Button variant="outline" size="sm" onClick={() => setStep("destinatarios")} className="gap-1.5">
                <ArrowLeft className="w-4 h-4" /> Voltar
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={async () => { const id = await saveDraft(); if (id) swalSuccess("Rascunho salvo!", "Você pode continuar editando quando quiser.") }}
                disabled={saving}
                className="gap-1.5"
              >
                <Save className="w-4 h-4" /> {saving ? "Salvando..." : "Salvar Rascunho"}
              </Button>
            </div>
            <Button
              size="sm"
              className="bg-green-600 hover:bg-green-700 text-white gap-2"
              onClick={sendCampaign}
              disabled={sending}
            >
              {sending ? (
                <><RefreshCw className="w-4 h-4 animate-spin" /> Enviando...</>
              ) : (
                <><Send className="w-4 h-4" /> Enviar Campanha Agora</>
              )}
            </Button>
          </div>
        </div>
      )}
    </div>
  )
}
