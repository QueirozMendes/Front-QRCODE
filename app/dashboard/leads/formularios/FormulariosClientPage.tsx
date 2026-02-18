"use client"

import { useState, useEffect } from "react"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Plus, Copy, Eye, Edit, Trash2, FileText, Code, Check, X } from "lucide-react"
import LoadingScreen from "@/components/LoadingScreen"
import DashboardHeader from "@/components/dashboard/DashboardHeader"
import { createBrowserClient } from "@/lib/supabase/client"

export default function FormulariosClientPage() {
  const [isLoading, setIsLoading] = useState(true)
  const [showCreateModal, setShowCreateModal] = useState(false)
  const [formName, setFormName] = useState("")
  const [selectedFields, setSelectedFields] = useState<string[]>(["name", "email"])
  const [showApiModal, setShowApiModal] = useState(false)
  const [selectedForm, setSelectedForm] = useState<any>(null)
  const [forms, setForms] = useState<any[]>([])
  const [qrcodes, setQrcodes] = useState<any[]>([])
  const [selectedQrcode, setSelectedQrcode] = useState("")

  useEffect(() => {
    const loadForms = async () => {
      const supabase = createBrowserClient()
      const {
        data: { user },
      } = await supabase.auth.getUser()

      if (!user) {
        setIsLoading(false)
        return
      }

      const [formsRes, qrRes] = await Promise.all([
        supabase.from("forms").select("*").eq("user_id", user.id).order("created_at", { ascending: false }),
        supabase.from("qrcodes").select("id, name, short_code").eq("user_id", user.id),
      ])

      if (formsRes.data) setForms(formsRes.data)
      if (qrRes.data) setQrcodes(qrRes.data)

      setIsLoading(false)
    }

    loadForms()
  }, [])

  const handleCreateForm = async () => {
    if (!formName.trim()) return

    const supabase = createBrowserClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) return

    const { data, error } = await supabase
      .from("forms")
      .insert({
        user_id: user.id,
        name: formName,
        fields: selectedFields,
        qrcode_id: selectedQrcode || null,
        is_active: true,
      })
      .select()
      .single()

    if (!error && data) {
      setForms([data, ...forms])
    }

    setShowCreateModal(false)
    setFormName("")
    setSelectedFields(["name", "email"])
    setSelectedQrcode("")
  }

  const handleDeleteForm = async (formId: string) => {
    if (!confirm("Tem certeza que deseja excluir este formulário?")) return
    const supabase = createBrowserClient()
    const { error } = await supabase.from("forms").delete().eq("id", formId)
    if (!error) {
      setForms(forms.filter((f) => f.id !== formId))
    }
  }

  if (isLoading) {
    return <LoadingScreen text="Carregando Formulários..." variant="purple" />
  }

  const availableFields = [
    { id: "name", label: "Nome Completo", type: "text", required: true },
    { id: "email", label: "E-mail", type: "email", required: true },
    { id: "phone", label: "Telefone", type: "tel", required: false },
    { id: "company", label: "Empresa", type: "text", required: false },
    { id: "position", label: "Cargo", type: "text", required: false },
    { id: "city", label: "Cidade", type: "text", required: false },
    { id: "state", label: "Estado", type: "text", required: false },
    { id: "interest", label: "Interesse", type: "select", required: false },
    { id: "budget", label: "Orçamento", type: "select", required: false },
    { id: "message", label: "Mensagem", type: "textarea", required: false },
  ]

  const toggleField = (fieldId: string) => {
    if (selectedFields.includes(fieldId)) {
      const field = availableFields.find((f) => f.id === fieldId)
      if (field?.required) return
      setSelectedFields(selectedFields.filter((id) => id !== fieldId))
    } else {
      setSelectedFields([...selectedFields, fieldId])
    }
  }

  const appUrl = typeof window !== "undefined" ? window.location.origin : ""

  const generateApiCode = (form: any) => {
    return `<!-- Cole este código na sua página HTML -->
<form id="qrhub-form-${form.id}" method="POST">
  <input type="text" name="name" placeholder="Nome" required />
  <input type="email" name="email" placeholder="E-mail" required />
  <input type="tel" name="phone" placeholder="Telefone" />
  <input type="text" name="company" placeholder="Empresa" />
  <button type="submit">Enviar</button>
</form>

<script>
document.getElementById('qrhub-form-${form.id}').addEventListener('submit', async (e) => {
  e.preventDefault();
  const formData = new FormData(e.target);
  const data = Object.fromEntries(formData);
  const response = await fetch('${appUrl}/api/capture-lead', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  });
  if (response.ok) {
    alert('Enviado com sucesso!');
    e.target.reset();
  }
});
</script>`
  }

  return (
    <div>
      <DashboardHeader />

      <div className="p-4 sm:p-6 lg:p-8 space-y-6">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Formulários de Captura</h1>
            <p className="text-slate-600 mt-1">Crie formulários personalizados e vincule aos seus QR Codes</p>
          </div>
          <Button onClick={() => setShowCreateModal(true)} className="bg-purple-600 hover:bg-purple-700">
            <Plus className="h-4 w-4 mr-2" />
            Criar Formulário
          </Button>
        </div>

        {forms.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {forms.map((form) => (
              <Card key={form.id} className="p-6 hover:shadow-lg transition-shadow">
                <div className="flex items-start justify-between mb-4">
                  <div className="w-12 h-12 rounded-lg bg-purple-100 flex items-center justify-center">
                    <FileText className="h-6 w-6 text-purple-600" />
                  </div>
                  {form.is_active ? (
                    <Badge className="bg-green-100 text-green-700 border-0">Ativo</Badge>
                  ) : (
                    <Badge className="bg-slate-100 text-slate-600 border-0">Inativo</Badge>
                  )}
                </div>

                <h3 className="font-semibold text-slate-900 mb-2">{form.name}</h3>

                <div className="space-y-2 mb-4 text-sm text-slate-600">
                  <div className="flex justify-between">
                    <span>Campos:</span>
                    <span className="font-medium text-slate-900">{form.fields?.length || 0}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Criado em:</span>
                    <span className="font-medium text-slate-900">
                      {new Date(form.created_at).toLocaleDateString("pt-BR")}
                    </span>
                  </div>
                </div>

                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    className="flex-1 bg-transparent"
                    onClick={() => {
                      setSelectedForm(form)
                      setShowApiModal(true)
                    }}
                  >
                    <Code className="h-4 w-4 mr-1" />
                    API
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
            <p className="text-slate-600 mb-4">
              Crie formulários de captura de leads e vincule aos seus QR Codes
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
              </div>

              <div className="p-6 overflow-y-auto flex-1">
                <div className="space-y-6">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">Nome do Formulário</label>
                    <input
                      type="text"
                      value={formName}
                      onChange={(e) => setFormName(e.target.value)}
                      placeholder="Ex: Formulário de Contato Verão 2024"
                      className="w-full px-4 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-3">Selecione os Campos</label>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {availableFields.map((field) => (
                        <div
                          key={field.id}
                          onClick={() => toggleField(field.id)}
                          className={`p-4 border-2 rounded-lg cursor-pointer transition-all ${
                            selectedFields.includes(field.id)
                              ? "border-purple-600 bg-purple-50"
                              : "border-slate-200 hover:border-slate-300"
                          }`}
                        >
                          <div className="flex items-center justify-between">
                            <div className="flex-1">
                              <div className="flex items-center gap-2">
                                <span className="font-medium text-slate-900">{field.label}</span>
                                {field.required && (
                                  <Badge className="bg-red-100 text-red-700 border-0 text-xs">Obrigatório</Badge>
                                )}
                              </div>
                              <span className="text-xs text-slate-600 capitalize">{field.type}</span>
                            </div>
                            <div
                              className={`w-5 h-5 rounded border-2 flex items-center justify-center ${
                                selectedFields.includes(field.id)
                                  ? "bg-purple-600 border-purple-600"
                                  : "border-slate-300"
                              }`}
                            >
                              {selectedFields.includes(field.id) && <Check className="h-3 w-3 text-white" />}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">
                      Vincular a um QR Code (opcional)
                    </label>
                    <select
                      value={selectedQrcode}
                      onChange={(e) => setSelectedQrcode(e.target.value)}
                      className="w-full px-4 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                    >
                      <option value="">Selecione um QR Code</option>
                      {qrcodes.map((qr) => (
                        <option key={qr.id} value={qr.id}>
                          {qr.name}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              <div className="p-6 border-t border-slate-200 flex gap-3">
                <Button variant="outline" onClick={() => setShowCreateModal(false)} className="flex-1">
                  Cancelar
                </Button>
                <Button
                  onClick={handleCreateForm}
                  className="flex-1 bg-purple-600 hover:bg-purple-700"
                  disabled={!formName.trim()}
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
            <div className="fixed inset-4 sm:inset-auto sm:left-1/2 sm:top-1/2 sm:-translate-x-1/2 sm:-translate-y-1/2 sm:w-full sm:max-w-3xl bg-white rounded-lg shadow-xl z-50 flex flex-col max-h-[90vh]">
              <div className="p-6 border-b border-slate-200 flex items-center justify-between">
                <h2 className="text-xl font-bold text-slate-900">Código de Integração</h2>
                <button onClick={() => setShowApiModal(false)}>
                  <X className="h-5 w-5 text-slate-500" />
                </button>
              </div>

              <div className="p-6 overflow-y-auto flex-1">
                <p className="text-slate-600 mb-4">Cole este código na sua página HTML para integrar o formulário:</p>
                <div className="relative">
                  <pre className="bg-slate-900 text-slate-100 p-4 rounded-lg overflow-x-auto text-sm">
                    <code>{generateApiCode(selectedForm)}</code>
                  </pre>
                  <Button
                    size="sm"
                    className="absolute top-2 right-2 bg-purple-600 hover:bg-purple-700"
                    onClick={() => {
                      navigator.clipboard.writeText(generateApiCode(selectedForm))
                    }}
                  >
                    <Copy className="h-4 w-4 mr-1" />
                    Copiar
                  </Button>
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  )
}
