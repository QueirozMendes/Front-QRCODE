"use client"

import { useState, useEffect } from "react"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import {
  Plus, Copy, Trash2, FileText, Code, Check, X, HelpCircle,
  Globe, Key, ArrowRight, CheckCircle, ExternalLink, RefreshCw,
  Zap, BookOpen, Terminal, AlertTriangle, Palette, Link2, Unlink, Users
} from "lucide-react"
import LoadingScreen from "@/components/LoadingScreen"
import DashboardHeader from "@/components/dashboard/DashboardHeader"
import { createBrowserClient } from "@/lib/supabase/client"
import { useAuth } from "@/contexts/AuthContext"
import { swalSuccess, swalError, swalToast, swalConfirm } from "@/lib/swal"
import FormStyleEditor, { defaultStyle, generateStyledHtmlCode, type FormStyle } from "@/components/dashboard/FormStyleEditor"

function generateApiKey() {
  const array = new Uint8Array(24)
  crypto.getRandomValues(array)
  const base64 = btoa(String.fromCharCode(...array))
    .replace(/\+/g, "x")
    .replace(/\//g, "y")
    .replace(/=/g, "")
  return "qrf_" + base64
}

export default function FormulariosClientPage() {
  const [isLoading, setIsLoading] = useState(true)
  const [showCreateModal, setShowCreateModal] = useState(false)
  const [formName, setFormName] = useState("")
  const [selectedFields, setSelectedFields] = useState<string[]>(["name", "email"])
  const [customFields, setCustomFields] = useState<{ id: string; label: string; type: "text" | "select"; options: string[] }[]>([])
  const [showApiModal, setShowApiModal] = useState(false)
  const [selectedForm, setSelectedForm] = useState<any>(null)
  const [forms, setForms] = useState<any[]>([])
  const [qrcodes, setQrcodes] = useState<any[]>([])
  const [selectedQrcode, setSelectedQrcode] = useState("")
  const [campaignName, setCampaignName] = useState("")
  const [activeApiTab, setActiveApiTab] = useState<"html" | "curl" | "javascript" | "php" | "editor">("html")
  const [copiedField, setCopiedField] = useState("")
  const { accessToken, isLoading: authLoading, user } = useAuth()
  const [dataLoaded, setDataLoaded] = useState(false)
  const [formStyle, setFormStyle] = useState<FormStyle>(defaultStyle)
  const [savingStyle, setSavingStyle] = useState(false)
  const [campaigns, setCampaigns] = useState<any[]>([])
  const [showLinkCampaignModal, setShowLinkCampaignModal] = useState(false)
  const [linkingForm, setLinkingForm] = useState<any>(null)
  const [selectedCampaignId, setSelectedCampaignId] = useState("")
  const [isMigrating, setIsMigrating] = useState(false)

  const getToken = async () => {
    if (accessToken) return accessToken
    const supabase = createBrowserClient()
    const { data: { session } } = await supabase.auth.getSession()
    return session?.access_token || null
  }

  const loadData = async () => {
    const token = await getToken()
    if (!token) {
      setIsLoading(false)
      return
    }

    try {
      const [formsResponse, qrResponse, campaignsResponse] = await Promise.all([
        fetch("/api/forms/list", { headers: { Authorization: `Bearer ${token}` } }),
        fetch("/api/qrcodes/list", { headers: { Authorization: `Bearer ${token}` } }),
        fetch("/api/campaigns/list", { headers: { Authorization: `Bearer ${token}` } }),
      ])

      const formsRes = await formsResponse.json()
      const qrRes = await qrResponse.json()
      const campaignsRes = await campaignsResponse.json()

      if (formsRes.forms) setForms(formsRes.forms)
      if (qrRes.qrcodes) setQrcodes(qrRes.qrcodes)
      if (campaignsRes.campaigns) setCampaigns(campaignsRes.campaigns)
      setDataLoaded(true)
    } catch (err) {
      console.error("Error loading forms data:", err)
    }

    setIsLoading(false)
  }

  const handleLinkFormToCampaign = async () => {
    if (!linkingForm) return
    const token = await getToken()
    if (!token) return

    try {
      const res = await fetch("/api/forms/update-campaign", {
        method: "PATCH",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ form_id: linkingForm.id, campaign_id: selectedCampaignId || null }),
      })

      if (res.ok) {
        const campaign = campaigns.find((c) => c.id === selectedCampaignId)
        setForms(forms.map((f) =>
          f.id === linkingForm.id
            ? { ...f, campaign_id: selectedCampaignId || null, campaign_name: campaign?.name || null }
            : f
        ))
        setShowLinkCampaignModal(false)
        setLinkingForm(null)
        swalSuccess("Formulário vinculado!", selectedCampaignId ? `Todos os novos leads deste formulário irão para a campanha "${campaign?.name}".` : "Vínculo removido com sucesso.")
      } else {
        const data = await res.json()
        swalError("Erro", data.error)
      }
    } catch {
      swalError("Erro", "Não foi possível vincular o formulário.")
    }
  }

  const handleBulkLinkLeads = async () => {
    const result = await swalConfirm(
      "Vincular leads existentes?",
      "Todos os leads sem campanha associada serão vinculados automaticamente à sua campanha de captação. Esta ação não pode ser desfeita."
    )
    if (!result.isConfirmed) return

    const token = await getToken()
    if (!token) return

    setIsMigrating(true)
    try {
      const res = await fetch("/api/admin/link-leads", {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
      })
      const data = await res.json()

      if (res.ok) {
        swalSuccess(
          "Leads vinculados!",
          `${data.leads_updated} lead(s) foram vinculados à campanha "${data.campaign?.name}".`
        )
      } else {
        swalError("Erro", data.error)
      }
    } catch {
      swalError("Erro", "Não foi possível vincular os leads.")
    } finally {
      setIsMigrating(false)
    }
  }

  useEffect(() => {
    if (authLoading) return
    loadData()
  }, [authLoading, accessToken])

  const handleCreateForm = async () => {
    if (!formName.trim()) return
    if (!selectedQrcode && !campaignName.trim()) {
      swalError("Campanha obrigatória", "Formulários independentes precisam de um nome de campanha para identificar a origem dos leads.")
      return
    }

    const token = await getToken()
    if (!token) return

    const apiKey = generateApiKey()

    const allFields = [
      ...selectedFields,
      ...customFields
        .filter((cf) => cf.label.trim())
        .map((cf) => {
          if (cf.type === "select" && cf.options.filter((o) => o.trim()).length > 0) {
            return `select:${cf.label.trim()}:${cf.options.filter((o) => o.trim()).join("|")}`
          }
          return `custom:${cf.label.trim()}`
        }),
    ]

    try {
      const res = await fetch("/api/forms/create", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          name: formName,
          fields: allFields,
          qrcode_id: selectedQrcode || null,
          api_key: apiKey,
          campaign_name: !selectedQrcode ? campaignName.trim() : null,
        }),
      })

      const data = await res.json()

      if (res.ok && data.form) {
        setForms([data.form, ...forms])
        swalSuccess("Formulário criado!", "Seu formulário e chave de API foram gerados com sucesso.")
      } else {
        swalError("Erro ao criar formulário", data.error)
      }
    } catch (err) {
      swalError("Erro ao criar formulário", "Tente novamente.")
    }

    setShowCreateModal(false)
    setFormName("")
    setSelectedFields(["name"])
    setCustomFields([])
    setSelectedQrcode("")
    setCampaignName("")
  }

  const handleDeleteForm = async (formId: string) => {
    const result = await swalConfirm("Excluir formulário?", "A chave de API será invalidada. Esta ação não pode ser desfeita.")
    if (!result.isConfirmed) return

    const token = await getToken()
    if (!token) return

    try {
      const res = await fetch("/api/forms/delete", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ formId }),
      })

      if (res.ok) {
        setForms(forms.filter((f) => f.id !== formId))
        swalSuccess("Formulário excluído!")
      }
    } catch (err) {
      swalError("Erro", "Não foi possível excluir.")
    }
  }

  const handleRegenerateKey = async (formId: string) => {
    const result = await swalConfirm("Gerar nova chave?", "A chave anterior deixará de funcionar.")
    if (!result.isConfirmed) return

    const token = await getToken()
    if (!token) return

    const newKey = generateApiKey()

    try {
      const res = await fetch("/api/forms/update-key", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ formId, apiKey: newKey }),
      })

      if (res.ok) {
        setForms(forms.map((f) => (f.id === formId ? { ...f, api_key: newKey } : f)))
        if (selectedForm?.id === formId) {
          setSelectedForm({ ...selectedForm, api_key: newKey })
        }
        swalSuccess("Nova chave gerada!", "Atualize a chave no seu site ou sistema.")
      }
    } catch (err) {
      swalError("Erro", "Não foi possível gerar nova chave.")
    }
  }

  const handleSaveStyle = async () => {
    if (!selectedForm) return
    const token = await getToken()
    if (!token) return

    setSavingStyle(true)
    try {
      const res = await fetch("/api/forms/update-style", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ formId: selectedForm.id, style: formStyle }),
      })

      if (res.ok) {
        setForms(forms.map((f) => (f.id === selectedForm.id ? { ...f, _meta_style: formStyle } : f)))
        swalSuccess("Estilo salvo!", "O visual do formulário foi atualizado.")
      } else {
        swalError("Erro", "Não foi possível salvar o estilo.")
      }
    } catch (err) {
      swalError("Erro", "Não foi possível salvar o estilo.")
    }
    setSavingStyle(false)
  }

  const copyToClipboard = (text: string, field: string) => {
    navigator.clipboard.writeText(text)
    setCopiedField(field)
    setTimeout(() => setCopiedField(""), 2000)
    swalToast("Copiado!")
  }

  if (isLoading) {
    return <LoadingScreen text="Carregando Formulários..." variant="purple" />
  }

  const availableFields = [
    { id: "name", label: "Nome Completo", type: "text" },
    { id: "email", label: "E-mail", type: "email" },
    { id: "phone", label: "Telefone / WhatsApp", type: "tel" },
    { id: "company", label: "Empresa", type: "text" },
    { id: "position", label: "Cargo", type: "text" },
    { id: "city", label: "Cidade", type: "text" },
    { id: "state", label: "Estado", type: "text" },
    { id: "interest", label: "Interesse", type: "select" },
    { id: "budget", label: "Orçamento", type: "select" },
    { id: "message", label: "Mensagem", type: "textarea" },
  ]

  const toggleField = (fieldId: string) => {
    if (selectedFields.includes(fieldId)) {
      if (selectedFields.length <= 1) return
      setSelectedFields(selectedFields.filter((id) => id !== fieldId))
    } else {
      setSelectedFields([...selectedFields, fieldId])
    }
  }

  const appUrl = process.env.NEXT_PUBLIC_APP_URL || "https://qrflow.com.br"

  const getFormFieldsHtml = (form: any) => {
    const fields = form.fields || []
    const lines: string[] = []
    const fieldMap: Record<string, string> = {
      name: '  <input type="text" name="name" placeholder="Seu nome" required />',
      email: '  <input type="email" name="email" placeholder="Seu e-mail" required />',
      phone: '  <input type="tel" name="phone" placeholder="Telefone" />',
      company: '  <input type="text" name="company" placeholder="Empresa" />',
      position: '  <input type="text" name="position" placeholder="Cargo" />',
      city: '  <input type="text" name="city" placeholder="Cidade" />',
      state: '  <input type="text" name="state" placeholder="Estado" />',
      interest: '  <input type="text" name="interest" placeholder="Interesse" />',
      budget: '  <input type="text" name="budget" placeholder="Orçamento" />',
      message: '  <textarea name="message" placeholder="Mensagem"></textarea>',
    }
    for (const f of fields) {
      if (f.startsWith("select:")) {
        const parts = f.split(":")
        const label = parts[1] || ""
        const opts = (parts[2] || "").split("|").filter(Boolean)
        const key = label.toLowerCase().replace(/\s+/g, "_").replace(/[^a-z0-9_]/g, "")
        const optLines = opts.map((o) => `    <option value="${o}">${o}</option>`).join("\n")
        lines.push(`  <select name="custom_${key}">\n    <option value="">Selecione ${label}</option>\n${optLines}\n  </select>`)
      } else if (f.startsWith("custom:")) {
        const label = f.replace("custom:", "")
        const key = label.toLowerCase().replace(/\s+/g, "_").replace(/[^a-z0-9_]/g, "")
        lines.push(`  <input type="text" name="custom_${key}" placeholder="${label}" />`)
      } else if (fieldMap[f]) {
        lines.push(fieldMap[f])
      }
    }
    return lines.join("\n")
  }

  const getHtmlCode = (form: any) => {
    return `<!-- Formulário QR Flow - ${form.name} -->
<!-- Cole este código na página do seu site onde deseja capturar leads -->
<form id="qrflow-form-${form.id.slice(0, 8)}" onsubmit="enviarLead(event)">
${getFormFieldsHtml(form)}
  <button type="submit">Enviar</button>
</form>

<script>
async function enviarLead(e) {
  e.preventDefault();
  const form = e.target;
  const data = Object.fromEntries(new FormData(form));
  
  try {
    const res = await fetch('${appUrl}/api/leads/external', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': '${form.api_key || "SUA_CHAVE_API"}'
      },
      body: JSON.stringify(data)
    });
    
    const result = await res.json();
    if (result.success) {
      alert('Enviado com sucesso!');
      form.reset();
    } else {
      alert('Erro: ' + result.error);
    }
  } catch (err) {
    alert('Erro ao enviar. Tente novamente.');
  }
}
</script>`
  }

  const getCurlCode = (form: any) => {
    return `# Enviar lead via terminal/linha de comando
curl -X POST '${appUrl}/api/leads/external' \\
  -H 'Content-Type: application/json' \\
  -H 'x-api-key: ${form.api_key || "SUA_CHAVE_API"}' \\
  -d '{
    "name": "João Silva",
    "email": "joao@empresa.com",
    "phone": "(11) 99999-9999",
    "company": "Empresa ABC",
    "message": "Tenho interesse no produto"
  }'`
  }

  const getJsCode = (form: any) => {
    return `// Integre no seu site ou aplicação JavaScript/Node.js
// Ideal para: React, Vue, Angular, Next.js, Express, etc.

async function enviarLeadParaQRFlow(dadosLead) {
  const response = await fetch('${appUrl}/api/leads/external', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': '${form.api_key || "SUA_CHAVE_API"}'
    },
    body: JSON.stringify(dadosLead)
  });
  
  const resultado = await response.json();
  
  if (resultado.success) {
    console.log('Lead capturado! ID:', resultado.lead_id);
    return resultado;
  } else {
    console.error('Erro:', resultado.error);
    throw new Error(resultado.error);
  }
}

// Exemplo de uso:
enviarLeadParaQRFlow({
  name: 'Maria Santos',
  email: 'maria@empresa.com',
  phone: '(21) 98888-8888',
  company: 'Empresa XYZ'
});`
  }

  const getPhpCode = (form: any) => {
    return `<?php
// Integre no seu site PHP (WordPress, Laravel, etc.)

function enviarLeadQRFlow($dados) {
    $url = '${appUrl}/api/leads/external';
    
    $headers = array(
        'Content-Type: application/json',
        'x-api-key: ${form.api_key || "SUA_CHAVE_API"}'
    );
    
    $ch = curl_init($url);
    curl_setopt($ch, CURLOPT_POST, true);
    curl_setopt($ch, CURLOPT_POSTFIELDS, json_encode($dados));
    curl_setopt($ch, CURLOPT_HTTPHEADER, $headers);
    curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
    
    $response = curl_exec($ch);
    curl_close($ch);
    
    return json_decode($response, true);
}

// Exemplo: capturar dados do formulário do WordPress
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $resultado = enviarLeadQRFlow([
        'name'    => $_POST['nome'],
        'email'   => $_POST['email'],
        'phone'   => $_POST['telefone'],
        'company' => $_POST['empresa'],
        'message' => $_POST['mensagem']
    ]);
    
    if ($resultado['success']) {
        echo 'Lead capturado com sucesso!';
    }
}
?>`
  }

  return (
    <div>
      <DashboardHeader />

      <div className="p-4 sm:p-6 lg:p-8 space-y-6">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Formulários de Captura</h1>
            <p className="text-slate-600 mt-1">Capture leads dos seus QR Codes ou integre com seu site existente</p>
          </div>
          <div className="flex gap-2 flex-wrap">
            {user?.role === "master" && (
              <Button
                variant="outline"
                onClick={handleBulkLinkLeads}
                disabled={isMigrating}
                className="border-amber-300 text-amber-700 hover:bg-amber-50 bg-amber-50"
              >
                <Link2 className="h-4 w-4 mr-2" />
                {isMigrating ? "Vinculando..." : "Vincular Leads à Campanha"}
              </Button>
            )}
            <Button onClick={() => setShowCreateModal(true)} className="bg-purple-600 hover:bg-purple-700">
              <Plus className="h-4 w-4 mr-2" />
              Criar Formulário
            </Button>
          </div>
        </div>

        {user?.role === "master" && (
          <Card className="p-4 bg-gradient-to-r from-amber-50 to-orange-50 border-amber-200">
            <div className="flex items-start gap-3">
              <Users className="h-5 w-5 text-amber-600 mt-0.5 flex-shrink-0" />
              <div>
                <p className="text-sm font-semibold text-amber-900">Centralização de Leads</p>
                <p className="text-xs text-amber-700 mt-0.5">
                  Todos os novos leads de formulários do site são automaticamente vinculados à sua campanha de captação (com "captação" no nome).
                  Use o botão <strong>"Vincular Leads à Campanha"</strong> para reprocessar leads existentes sem campanha.
                  Você também pode vincular cada formulário manualmente a uma campanha específica.
                </p>
              </div>
            </div>
          </Card>
        )}

        <Card className="p-5 bg-gradient-to-r from-purple-50 to-violet-50 border-purple-200">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-lg bg-purple-100 flex items-center justify-center flex-shrink-0">
              <HelpCircle className="h-5 w-5 text-purple-600" />
            </div>
            <div className="space-y-2">
              <h3 className="font-semibold text-purple-900 text-sm">O que são Formulários?</h3>
              <p className="text-xs text-purple-800 leading-relaxed">
                Os formulários permitem capturar dados de contato (leads) dos seus clientes automaticamente. Existem duas formas de usar:
              </p>
              <div className="grid sm:grid-cols-2 gap-3">
                <div className="bg-white/70 rounded-lg p-3 border border-purple-200">
                  <div className="flex items-center gap-2 mb-1">
                    <FileText className="h-4 w-4 text-purple-600" />
                    <span className="font-medium text-xs text-purple-900">Formulário QR Flow</span>
                  </div>
                  <p className="text-[11px] text-purple-700">
                    Crie um formulário aqui e vincule a um QR Code. Quando alguém escanear, verá o formulário e os dados virão direto para cá.
                  </p>
                </div>
                <div className="bg-white/70 rounded-lg p-3 border border-purple-200">
                  <div className="flex items-center gap-2 mb-1">
                    <Globe className="h-4 w-4 text-purple-600" />
                    <span className="font-medium text-xs text-purple-900">Seu Site / Sistema</span>
                  </div>
                  <p className="text-[11px] text-purple-700">
                    Já tem um formulário no seu site? Use nossa API para enviar os leads diretamente para o QR Flow. Basta adicionar um código ao seu site.
                  </p>
                </div>
              </div>
              <p className="text-[11px] text-purple-700 pt-0.5">
                <strong>Dica:</strong> Cada formulário gera uma chave de API exclusiva. Use-a para integrar com ferramentas externas como Zapier, Make ou seu próprio sistema.
              </p>
            </div>
          </div>
        </Card>

        {forms.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {forms.map((form) => (
              <Card key={form.id} className="p-6 hover:shadow-lg transition-shadow">
                <div className="flex items-start justify-between mb-4">
                  <div className="w-12 h-12 rounded-lg bg-purple-100 flex items-center justify-center">
                    <FileText className="h-6 w-6 text-purple-600" />
                  </div>
                  {form.is_active !== false ? (
                    <Badge className="bg-green-100 text-green-700 border-0">Ativo</Badge>
                  ) : (
                    <Badge className="bg-slate-100 text-slate-600 border-0">Inativo</Badge>
                  )}
                </div>

                <h3 className="font-semibold text-slate-900 mb-2">{form.name}</h3>

                <div className="space-y-2 mb-4 text-sm text-slate-600">
                  <div className="flex justify-between">
                    <span>Campos:</span>
                    <span className="font-medium text-slate-900">
                      {form.fields?.length || 0}
                      {form.fields?.some((f: string) => f.startsWith("custom:") || f.startsWith("select:")) && (
                        <span className="text-purple-500 ml-1">
                          ({form.fields.filter((f: string) => f.startsWith("custom:") || f.startsWith("select:")).length} personalizado{form.fields.filter((f: string) => f.startsWith("custom:") || f.startsWith("select:")).length > 1 ? "s" : ""})
                        </span>
                      )}
                    </span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span>Campanha:</span>
                    {form.campaign_name ? (
                      <button
                        onClick={() => {
                          setLinkingForm(form)
                          setSelectedCampaignId(form.campaign_id || "")
                          setShowLinkCampaignModal(true)
                        }}
                        className="font-medium text-slate-900 text-xs bg-amber-50 border border-amber-200 px-2 py-0.5 rounded-full truncate max-w-[130px] hover:bg-amber-100 transition-colors flex items-center gap-1"
                        title="Clique para alterar"
                      >
                        <Link2 className="h-3 w-3 text-amber-600 flex-shrink-0" />
                        {form.campaign_name}
                      </button>
                    ) : (
                      <button
                        onClick={() => {
                          setLinkingForm(form)
                          setSelectedCampaignId("")
                          setShowLinkCampaignModal(true)
                        }}
                        className="text-xs text-purple-600 hover:text-purple-800 flex items-center gap-1 underline underline-offset-2"
                      >
                        <Link2 className="h-3 w-3" />
                        Vincular campanha
                      </button>
                    )}
                  </div>
                  <div className="flex justify-between">
                    <span>Leads recebidos:</span>
                    <span className="font-medium text-slate-900">{form.submissions_count || 0}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Criado em:</span>
                    <span className="font-medium text-slate-900">
                      {new Date(form.created_at).toLocaleDateString("pt-BR")}
                    </span>
                  </div>
                  {form.api_key && (
                    <div className="flex justify-between items-center">
                      <span>Chave API:</span>
                      <span className="font-mono text-xs text-purple-600 bg-purple-50 px-2 py-0.5 rounded">
                        {form.api_key.slice(0, 12)}...
                      </span>
                    </div>
                  )}
                </div>

                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    className="flex-1 bg-transparent"
                    onClick={() => {
                      setSelectedForm(form)
                      setShowApiModal(true)
                      setActiveApiTab("editor")
                      const savedStyle = form._meta_style || (form.fields?._meta?.style) || null
                      setFormStyle(savedStyle ? { ...defaultStyle, ...savedStyle } : defaultStyle)
                    }}
                  >
                    <Code className="h-4 w-4 mr-1" />
                    Integrar
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    className="text-red-600 hover:text-red-700 bg-transparent"
                    onClick={() => handleDeleteForm(form.id)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        ) : (
          <Card className="p-12 text-center">
            <FileText className="h-16 w-16 text-slate-300 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-slate-900 mb-2">Nenhum formulário criado</h3>
            <p className="text-slate-600 mb-2">
              Crie seu primeiro formulário para começar a capturar leads.
            </p>
            <p className="text-sm text-slate-500 mb-6">
              Você pode vincular a um QR Code ou usar a API para integrar com seu site existente.
            </p>
            <Button onClick={() => setShowCreateModal(true)} className="bg-purple-600 hover:bg-purple-700">
              <Plus className="h-4 w-4 mr-2" />
              Criar Primeiro Formulário
            </Button>
          </Card>
        )}

        {showCreateModal && (
          <>
            <div className="fixed inset-0 bg-black/50 z-50" onClick={() => setShowCreateModal(false)} />
            <div className="fixed inset-4 sm:inset-auto sm:left-1/2 sm:top-1/2 sm:-translate-x-1/2 sm:-translate-y-1/2 sm:w-full sm:max-w-2xl bg-white rounded-lg shadow-xl z-50 flex flex-col max-h-[90vh]">
              <div className="p-6 border-b border-slate-200">
                <h2 className="text-xl font-bold text-slate-900">Criar Novo Formulário</h2>
                <p className="text-sm text-slate-600 mt-1">
                  Ao criar um formulário, uma chave de API será gerada automaticamente para integração com seu site.
                </p>
              </div>

              <div className="p-6 overflow-y-auto flex-1">
                <div className="space-y-6">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Nome do Formulário</label>
                    <p className="text-xs text-slate-500 mb-2">Dê um nome para identificar facilmente este formulário (ex: "Contato Site Principal")</p>
                    <input
                      type="text"
                      value={formName}
                      onChange={(e) => setFormName(e.target.value)}
                      placeholder="Ex: Formulário de Contato do Site"
                      className="w-full px-4 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Selecione os Campos</label>
                    <p className="text-xs text-slate-500 mb-3">Escolha quais informações você quer capturar dos seus leads. Pelo menos um campo deve ser selecionado.</p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {availableFields.map((field) => {
                        const isSelected = selectedFields.includes(field.id)
                        const isLast = isSelected && selectedFields.length === 1
                        return (
                          <div
                            key={field.id}
                            onClick={() => toggleField(field.id)}
                            title={isLast ? "Selecione pelo menos um campo" : ""}
                            className={`p-3 border-2 rounded-lg transition-all ${
                              isLast ? "cursor-not-allowed opacity-70" : "cursor-pointer"
                            } ${
                              isSelected
                                ? "border-purple-600 bg-purple-50"
                                : "border-slate-200 hover:border-slate-300"
                            }`}
                          >
                            <div className="flex items-center justify-between">
                              <span className="font-medium text-sm text-slate-900">{field.label}</span>
                              <div
                                className={`w-5 h-5 rounded border-2 flex items-center justify-center flex-shrink-0 ${
                                  isSelected
                                    ? "bg-purple-600 border-purple-600"
                                    : "border-slate-300"
                                }`}
                              >
                                {isSelected && <Check className="h-3 w-3 text-white" />}
                              </div>
                            </div>
                          </div>
                        )
                      })}
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Campos Personalizados</label>
                    <p className="text-xs text-slate-500 mb-3">Adicione campos extras para capturar informações específicas. Use <strong>Texto</strong> para campos livres ou <strong>Múltipla Escolha</strong> para dropdowns (ex: Estimativa de Pessoas).</p>

                    {customFields.length > 0 && (
                      <div className="space-y-3 mb-3">
                        {customFields.map((cf, idx) => (
                          <div key={cf.id} className="border border-purple-200 rounded-lg p-3 bg-purple-50 space-y-2">
                            <div className="flex items-center gap-2">
                              <input
                                type="text"
                                value={cf.label}
                                onChange={(e) => {
                                  const updated = [...customFields]
                                  updated[idx] = { ...cf, label: e.target.value }
                                  setCustomFields(updated)
                                }}
                                placeholder="Ex: Nome da Igreja, Estimativa de Pessoas..."
                                className="flex-1 px-3 py-2 border border-purple-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 text-sm bg-white"
                              />
                              <select
                                value={cf.type}
                                onChange={(e) => {
                                  const updated = [...customFields]
                                  updated[idx] = { ...cf, type: e.target.value as "text" | "select", options: e.target.value === "select" && cf.options.length === 0 ? [""] : cf.options }
                                  setCustomFields(updated)
                                }}
                                className="px-2 py-2 border border-purple-300 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-purple-500"
                              >
                                <option value="text">Texto</option>
                                <option value="select">Múltipla Escolha</option>
                              </select>
                              <button
                                type="button"
                                onClick={() => setCustomFields(customFields.filter((_, i) => i !== idx))}
                                className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                              >
                                <X className="h-4 w-4" />
                              </button>
                            </div>
                            {cf.type === "select" && (
                              <div className="space-y-1 pl-1">
                                <p className="text-xs text-purple-700 font-medium">Opções do dropdown:</p>
                                {cf.options.map((opt, oi) => (
                                  <div key={oi} className="flex items-center gap-2">
                                    <input
                                      type="text"
                                      value={opt}
                                      onChange={(e) => {
                                        const updated = [...customFields]
                                        const newOpts = [...cf.options]
                                        newOpts[oi] = e.target.value
                                        updated[idx] = { ...cf, options: newOpts }
                                        setCustomFields(updated)
                                      }}
                                      placeholder={`Opção ${oi + 1}`}
                                      className="flex-1 px-3 py-1.5 border border-purple-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 text-sm bg-white"
                                    />
                                    {cf.options.length > 1 && (
                                      <button
                                        type="button"
                                        onClick={() => {
                                          const updated = [...customFields]
                                          updated[idx] = { ...cf, options: cf.options.filter((_, i) => i !== oi) }
                                          setCustomFields(updated)
                                        }}
                                        className="p-1 text-red-400 hover:text-red-600"
                                      >
                                        <X className="h-3 w-3" />
                                      </button>
                                    )}
                                  </div>
                                ))}
                                <button
                                  type="button"
                                  onClick={() => {
                                    const updated = [...customFields]
                                    updated[idx] = { ...cf, options: [...cf.options, ""] }
                                    setCustomFields(updated)
                                  }}
                                  className="text-xs text-purple-600 hover:text-purple-800 font-medium flex items-center gap-1 mt-1"
                                >
                                  <Plus className="h-3 w-3" /> Adicionar opção
                                </button>
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    )}

                    <button
                      type="button"
                      onClick={() =>
                        setCustomFields([...customFields, { id: `custom_${Date.now()}`, label: "", type: "text", options: [] }])
                      }
                      className="flex items-center gap-2 px-4 py-2 border-2 border-dashed border-purple-300 rounded-lg text-purple-600 hover:bg-purple-50 hover:border-purple-400 transition-all text-sm font-medium w-full justify-center"
                    >
                      <Plus className="h-4 w-4" />
                      Adicionar Campo Personalizado
                    </button>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">
                      Vincular a um QR Code (opcional)
                    </label>
                    <p className="text-xs text-slate-500 mb-2">Se vincular, os leads capturados aparecerão associados ao QR Code selecionado. Caso contrário, escolha "independente" e defina um nome de campanha abaixo.</p>
                    <select
                      value={selectedQrcode}
                      onChange={(e) => { setSelectedQrcode(e.target.value); if (e.target.value) setCampaignName("") }}
                      className="w-full px-4 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                    >
                      <option value="">Nenhum (captura independente)</option>
                      {qrcodes.map((qr) => (
                        <option key={qr.id} value={qr.id}>
                          {qr.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  {!selectedQrcode && (
                    <div className="border-2 border-amber-200 bg-amber-50 rounded-xl p-4">
                      <label className="block text-sm font-semibold text-amber-900 mb-1">
                        Nome da Campanha <span className="text-red-500">*</span>
                      </label>
                      <p className="text-xs text-amber-700 mb-2">
                        Como este formulário é independente (sem QR Code), informe a qual campanha ou origem esses leads pertencem. Isso ajuda a organizar e identificar os leads no CRM.
                      </p>
                      <input
                        type="text"
                        value={campaignName}
                        onChange={(e) => setCampaignName(e.target.value)}
                        placeholder="Ex: Marcha para Jesus 2026, Site Institucional, Evento Maio..."
                        className="w-full px-4 py-2 border border-amber-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-400 bg-white text-sm"
                      />
                    </div>
                  )}
                </div>
              </div>

              <div className="p-6 border-t border-slate-200 flex gap-3">
                <Button variant="outline" onClick={() => setShowCreateModal(false)} className="flex-1">
                  Cancelar
                </Button>
                <Button
                  onClick={handleCreateForm}
                  className="flex-1 bg-purple-600 hover:bg-purple-700"
                  disabled={!formName.trim() || (!selectedQrcode && !campaignName.trim())}
                >
                  Criar Formulário
                </Button>
              </div>
            </div>
          </>
        )}

        {showApiModal && selectedForm && (
          <>
            <div className="fixed inset-0 bg-black/50 z-50" onClick={() => setShowApiModal(false)} />
            <div className={`fixed inset-2 sm:inset-auto sm:left-1/2 sm:top-1/2 sm:-translate-x-1/2 sm:-translate-y-1/2 sm:w-full bg-white rounded-lg shadow-xl z-50 flex flex-col max-h-[95vh] ${activeApiTab === "editor" ? "sm:max-w-6xl" : "sm:max-w-4xl"}`}>
              <div className="p-6 border-b border-slate-200 flex items-center justify-between">
                <div>
                  <h2 className="text-xl font-bold text-slate-900">Integração: {selectedForm.name}</h2>
                  <p className="text-sm text-slate-600 mt-1">Use os códigos abaixo para enviar leads do seu site para o QR Flow</p>
                </div>
                <button onClick={() => setShowApiModal(false)} className="p-2 hover:bg-slate-100 rounded-lg">
                  <X className="h-5 w-5 text-slate-500" />
                </button>
              </div>

              <div className="overflow-y-auto flex-1 p-6 space-y-6">
                <Card className="p-4 bg-amber-50 border-amber-200">
                  <div className="flex items-start gap-3">
                    <AlertTriangle className="h-5 w-5 text-amber-600 flex-shrink-0 mt-0.5" />
                    <div>
                      <h4 className="font-semibold text-amber-900 text-sm">Importante sobre a Chave de API</h4>
                      <p className="text-xs text-amber-800 mt-1">
                        Sua chave de API identifica seu formulário. Não compartilhe publicamente. Se achar que foi comprometida, gere uma nova chave abaixo.
                      </p>
                    </div>
                  </div>
                </Card>

                <div>
                  <h3 className="font-semibold text-slate-900 mb-3 flex items-center gap-2">
                    <Key className="h-4 w-4 text-purple-600" />
                    Sua Chave de API
                  </h3>
                  <div className="flex items-center gap-2">
                    <div className="flex-1 bg-slate-100 rounded-lg px-4 py-3 font-mono text-sm text-slate-800 break-all">
                      {selectedForm.api_key || "Chave não gerada"}
                    </div>
                    <Button
                      size="sm"
                      variant="outline"
                      className="bg-transparent flex-shrink-0"
                      onClick={() => copyToClipboard(selectedForm.api_key || "", "apikey")}
                    >
                      {copiedField === "apikey" ? <CheckCircle className="h-4 w-4 text-green-600" /> : <Copy className="h-4 w-4" />}
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      className="bg-transparent flex-shrink-0"
                      onClick={() => handleRegenerateKey(selectedForm.id)}
                    >
                      <RefreshCw className="h-4 w-4" />
                    </Button>
                  </div>
                </div>

                <div>
                  <h3 className="font-semibold text-slate-900 mb-3 flex items-center gap-2">
                    <Zap className="h-4 w-4 text-purple-600" />
                    Endpoint da API
                  </h3>
                  <div className="flex items-center gap-2">
                    <div className="flex-1 bg-slate-100 rounded-lg px-4 py-3 font-mono text-sm text-blue-700">
                      POST {appUrl}/api/leads/external
                    </div>
                    <Button
                      size="sm"
                      variant="outline"
                      className="bg-transparent flex-shrink-0"
                      onClick={() => copyToClipboard(`${appUrl}/api/leads/external`, "endpoint")}
                    >
                      {copiedField === "endpoint" ? <CheckCircle className="h-4 w-4 text-green-600" /> : <Copy className="h-4 w-4" />}
                    </Button>
                  </div>
                </div>

                {/* GUIA DE CAMPOS */}
                <div className="border-2 border-purple-200 rounded-xl overflow-hidden">
                  <div className="bg-purple-600 px-4 py-3 flex items-center gap-2">
                    <BookOpen className="h-4 w-4 text-white" />
                    <h3 className="font-semibold text-white text-sm">⚠️ Atenção: Não é só a API — os campos do formulário importam!</h3>
                  </div>
                  <div className="p-4 bg-purple-50 space-y-3">
                    <p className="text-sm text-purple-900">
                      Para que os dados sejam capturados corretamente no CRM, os campos do seu formulário HTML precisam ter os <strong>atributos <code className="bg-purple-100 px-1 rounded">name</code> corretos</strong>. A API lê esses valores pelo nome do campo — não pelo label visual.
                    </p>
                    <div className="bg-white rounded-lg border border-purple-200 overflow-hidden">
                      <div className="grid grid-cols-3 bg-purple-100 px-3 py-2 text-xs font-semibold text-purple-800">
                        <span>Dado capturado</span>
                        <span>Name do campo HTML</span>
                        <span>Exemplo</span>
                      </div>
                      {[
                        { campo: "Nome", name: "name", ex: "João Silva" },
                        { campo: "E-mail", name: "email", ex: "joao@email.com" },
                        { campo: "Telefone / WhatsApp", name: "phone", ex: "(11) 99999-9999" },
                        { campo: "Empresa / Igreja", name: "company", ex: "Igreja Batista" },
                        { campo: "Mensagem / Obs.", name: "message", ex: "Cidade · Estimativa..." },
                        ...(selectedForm?.fields || [])
                          .filter((f: string) => f.startsWith("custom:") || f.startsWith("select:"))
                          .map((f: string) => {
                            const label = f.startsWith("select:") ? f.split(":")[1] : f.replace("custom:", "")
                            const key = `custom_${label.toLowerCase().replace(/\s+/g, "_").replace(/[^a-z0-9_]/g, "")}`
                            return { campo: label, name: key, ex: "valor do campo" }
                          }),
                      ].map(({ campo, name, ex }) => (
                        <div key={name} className="grid grid-cols-3 px-3 py-2 text-xs border-t border-purple-100 items-center">
                          <span className="text-slate-700">{campo}</span>
                          <code className="font-mono text-purple-700 bg-purple-50 px-1.5 py-0.5 rounded text-[11px]">name="{name}"</code>
                          <span className="text-slate-500 truncate">{ex}</span>
                        </div>
                      ))}
                    </div>
                    <div className="bg-amber-50 border border-amber-200 rounded-lg p-3 text-xs text-amber-800">
                      <strong>Exemplo prático:</strong> Se o formulário do seu site tem um campo de WhatsApp, ele deve ter <code className="bg-amber-100 px-1 rounded">name="phone"</code> no HTML. Caso contrário, o dado <strong>não será capturado</strong>.
                    </div>
                  </div>
                </div>

                <div>
                  <h3 className="font-semibold text-slate-900 mb-1 flex items-center gap-2">
                    <BookOpen className="h-4 w-4 text-purple-600" />
                    Como integrar com seu site
                  </h3>
                  <p className="text-sm text-slate-600 mb-4">
                    Escolha abaixo a linguagem do seu site e copie o código. Se você não sabe qual escolher, use a opção <strong>HTML</strong> - funciona em qualquer site.
                  </p>

                  <div className="flex gap-1 mb-3 bg-slate-100 rounded-lg p-1">
                    {([
                      { id: "editor" as const, label: "Editor Visual", icon: "🎨" },
                      { id: "html" as const, label: "HTML", icon: "🌐" },
                      { id: "javascript" as const, label: "JavaScript", icon: "⚡" },
                      { id: "curl" as const, label: "cURL / Terminal", icon: "💻" },
                      { id: "php" as const, label: "PHP / WordPress", icon: "🐘" },
                    ]).map((tab) => (
                      <button
                        key={tab.id}
                        onClick={() => setActiveApiTab(tab.id)}
                        className={`flex-1 px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                          activeApiTab === tab.id
                            ? "bg-white text-purple-700 shadow-sm"
                            : "text-slate-600 hover:text-slate-900"
                        }`}
                      >
                        <span className="mr-1">{tab.icon}</span>
                        <span className="hidden sm:inline">{tab.label}</span>
                      </button>
                    ))}
                  </div>

                  {activeApiTab === "editor" ? (
                    <FormStyleEditor
                      form={selectedForm}
                      style={formStyle}
                      onStyleChange={setFormStyle}
                      onSave={handleSaveStyle}
                      onCopyCode={(code) => copyToClipboard(code, "code")}
                      saving={savingStyle}
                      appUrl={appUrl}
                    />
                  ) : (
                    <div className="relative">
                      <pre className="bg-slate-900 text-slate-100 p-4 rounded-lg overflow-x-auto text-sm max-h-80">
                        <code>
                          {activeApiTab === "html" && generateStyledHtmlCode(selectedForm, formStyle, appUrl)}
                          {activeApiTab === "curl" && getCurlCode(selectedForm)}
                          {activeApiTab === "javascript" && getJsCode(selectedForm)}
                          {activeApiTab === "php" && getPhpCode(selectedForm)}
                        </code>
                      </pre>
                      <Button
                        size="sm"
                        className="absolute top-2 right-2 bg-purple-600 hover:bg-purple-700"
                        onClick={() => {
                          const code =
                            activeApiTab === "html" ? generateStyledHtmlCode(selectedForm, formStyle, appUrl) :
                            activeApiTab === "curl" ? getCurlCode(selectedForm) :
                            activeApiTab === "javascript" ? getJsCode(selectedForm) :
                            getPhpCode(selectedForm)
                          copyToClipboard(code, "code")
                        }}
                      >
                        {copiedField === "code" ? (
                          <><CheckCircle className="h-4 w-4 mr-1" /> Copiado!</>
                        ) : (
                          <><Copy className="h-4 w-4 mr-1" /> Copiar Código</>
                        )}
                      </Button>
                    </div>
                  )}
                </div>

                <Card className="p-4 bg-blue-50 border-blue-200">
                  <h4 className="font-semibold text-blue-900 text-sm mb-2 flex items-center gap-2">
                    <BookOpen className="h-4 w-4" />
                    Passo a passo para integrar
                  </h4>
                  <ol className="text-xs text-blue-800 space-y-2 list-decimal list-inside">
                    <li><strong>Copie a chave de API</strong> acima - ela identifica o seu formulário.</li>
                    <li><strong>Escolha a linguagem</strong> do seu site (HTML, JavaScript, PHP, etc).</li>
                    <li><strong>Copie o código</strong> e cole no seu site, no local onde está o seu formulário de contato.</li>
                    <li><strong>Adapte os campos</strong> do código para corresponder aos campos do seu formulário existente (name, email, phone, etc).</li>
                    <li><strong>Teste!</strong> Preencha o formulário no seu site e verifique se o lead aparece na página <strong>Leads</strong> do QR Flow.</li>
                  </ol>
                </Card>

                <Card className="p-4 bg-slate-50 border-slate-200">
                  <h4 className="font-semibold text-slate-900 text-sm mb-1">Campos aceitos pela API</h4>
                  <p className="text-xs text-slate-500 mb-2">Pelo menos um dos campos de identificação (name, email ou phone) é obrigatório. Campos extras vão em <span className="font-mono">custom_fields</span>.</p>
                  <div className="grid grid-cols-2 gap-1 text-xs">
                    {[
                      { key: "name", note: "identificação" },
                      { key: "email", note: "identificação" },
                      { key: "phone", note: "identificação" },
                      { key: "company", note: "opcional" },
                      { key: "message", note: "opcional" },
                      { key: "custom_fields", note: "objeto JSON" },
                    ].map(({ key, note }) => (
                      <div key={key} className="flex justify-between p-2 bg-white rounded">
                        <span className="font-mono text-purple-700">{key}</span>
                        <Badge className={`border-0 text-xs ${note === "identificação" ? "bg-blue-100 text-blue-700" : note === "objeto JSON" ? "bg-purple-100 text-purple-700" : "bg-slate-100 text-slate-600"}`}>{note}</Badge>
                      </div>
                    ))}
                  </div>
                </Card>
              </div>
            </div>
          </>
        )}
        {showLinkCampaignModal && linkingForm && (
          <>
            <div className="fixed inset-0 bg-black/50 z-50" onClick={() => setShowLinkCampaignModal(false)} />
            <div className="fixed inset-auto left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-md bg-white rounded-xl shadow-xl z-50 p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-bold text-slate-900">Vincular Formulário à Campanha</h2>
                <button onClick={() => setShowLinkCampaignModal(false)} className="text-slate-400 hover:text-slate-600">
                  <X className="h-5 w-5" />
                </button>
              </div>

              <p className="text-sm text-slate-600 mb-4">
                Formulário: <strong>{linkingForm.name}</strong>
                <br />
                Todos os novos leads deste formulário serão associados à campanha selecionada.
              </p>

              <div className="mb-6">
                <label className="block text-sm font-medium text-slate-700 mb-2">Campanha</label>
                <select
                  value={selectedCampaignId}
                  onChange={(e) => setSelectedCampaignId(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 text-sm"
                >
                  <option value="">— Sem campanha —</option>
                  {campaigns.map((c) => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
                {campaigns.length === 0 && (
                  <p className="text-xs text-amber-600 mt-1">Você ainda não tem campanhas criadas.</p>
                )}
              </div>

              <div className="flex gap-3">
                {linkingForm.campaign_id && (
                  <Button
                    variant="outline"
                    className="flex-1 text-red-600 border-red-200 hover:bg-red-50"
                    onClick={() => {
                      setSelectedCampaignId("")
                      handleLinkFormToCampaign()
                    }}
                  >
                    <Unlink className="h-4 w-4 mr-2" />
                    Desvincular
                  </Button>
                )}
                <Button
                  className="flex-1 bg-purple-600 hover:bg-purple-700"
                  onClick={handleLinkFormToCampaign}
                >
                  <Link2 className="h-4 w-4 mr-2" />
                  {selectedCampaignId ? "Vincular" : "Confirmar"}
                </Button>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  )
}
