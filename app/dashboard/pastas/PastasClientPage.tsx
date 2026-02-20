"use client"

import { useState, useEffect } from "react"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { FolderOpen, Plus, Pencil, Trash2, QrCode, X, Loader2, FolderKanban } from "lucide-react"
import DashboardHeader from "@/components/dashboard/DashboardHeader"
import LoadingScreen from "@/components/LoadingScreen"
import { useAuth } from "@/contexts/AuthContext"
import { createBrowserClient } from "@/lib/supabase/client"
import { swalSuccess, swalError } from "@/lib/swal"

interface Folder {
  id: string
  name: string
  color: string
  icon: string
  description: string | null
  qr_count: number
  created_at: string
}

const FOLDER_COLORS = [
  { value: "#7c3aed", label: "Roxo" },
  { value: "#2563eb", label: "Azul" },
  { value: "#16a34a", label: "Verde" },
  { value: "#ea580c", label: "Laranja" },
  { value: "#dc2626", label: "Vermelho" },
  { value: "#ca8a04", label: "Amarelo" },
  { value: "#0891b2", label: "Ciano" },
  { value: "#be185d", label: "Rosa" },
]

export default function PastasClientPage() {
  const [isLoading, setIsLoading] = useState(true)
  const [folders, setFolders] = useState<Folder[]>([])
  const [showModal, setShowModal] = useState(false)
  const [editingFolder, setEditingFolder] = useState<Folder | null>(null)
  const [name, setName] = useState("")
  const [color, setColor] = useState("#7c3aed")
  const [description, setDescription] = useState("")
  const [saving, setSaving] = useState(false)
  const { accessToken } = useAuth()

  const getToken = async () => {
    if (accessToken) return accessToken
    const supabase = createBrowserClient()
    const { data: { session } } = await supabase.auth.getSession()
    return session?.access_token || null
  }

  const fetchFolders = async () => {
    const token = await getToken()
    if (!token) { setIsLoading(false); return }
    try {
      const res = await fetch("/api/folders", { headers: { Authorization: `Bearer ${token}` } })
      if (res.ok) {
        const data = await res.json()
        setFolders(data.folders || [])
      }
    } catch (err) {
      console.error(err)
    }
    setIsLoading(false)
  }

  useEffect(() => { fetchFolders() }, [])

  const handleSave = async () => {
    if (!name.trim()) return
    setSaving(true)
    const token = await getToken()
    if (!token) { setSaving(false); return }

    try {
      const method = editingFolder ? "PUT" : "POST"
      const body = editingFolder
        ? { id: editingFolder.id, name: name.trim(), color, description }
        : { name: name.trim(), color, description }

      const res = await fetch("/api/folders", {
        method,
        headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
        body: JSON.stringify(body),
      })

      if (res.ok) {
        await swalSuccess(editingFolder ? "Pasta atualizada!" : "Pasta criada!", "")
        setShowModal(false)
        resetForm()
        fetchFolders()
      } else {
        const data = await res.json()
        swalError("Erro", data.error || "Erro ao salvar pasta")
      }
    } catch (err) {
      swalError("Erro", "Erro ao salvar pasta")
    }
    setSaving(false)
  }

  const handleDelete = async (folder: Folder) => {
    if (!confirm(`Tem certeza que deseja excluir a pasta "${folder.name}"? Os QR Codes não serão excluídos.`)) return
    const token = await getToken()
    if (!token) return
    try {
      const res = await fetch(`/api/folders?id=${folder.id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      })
      if (res.ok) {
        swalSuccess("Pasta excluída!", "")
        fetchFolders()
      }
    } catch (err) {
      swalError("Erro", "Erro ao excluir pasta")
    }
  }

  const openEdit = (folder: Folder) => {
    setEditingFolder(folder)
    setName(folder.name)
    setColor(folder.color)
    setDescription(folder.description || "")
    setShowModal(true)
  }

  const resetForm = () => {
    setEditingFolder(null)
    setName("")
    setColor("#7c3aed")
    setDescription("")
  }

  if (isLoading) return <LoadingScreen text="Carregando pastas..." variant="purple" />

  return (
    <div>
      <DashboardHeader />
      <div className="p-4 sm:p-6 lg:p-8 space-y-6 max-w-7xl mx-auto">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">Pastas e Categorias</h1>
            <p className="text-slate-600 mt-1">Organize seus QR Codes em pastas para facilitar a gestão</p>
          </div>
          <Button onClick={() => { resetForm(); setShowModal(true) }} className="bg-purple-600 hover:bg-purple-700">
            <Plus className="h-4 w-4 mr-2" /> Nova Pasta
          </Button>
        </div>

        <Card className="p-5 bg-gradient-to-r from-purple-50 to-violet-50 border-purple-200">
          <div className="flex items-start gap-3">
            <div className="w-8 h-8 rounded-lg bg-purple-100 flex items-center justify-center flex-shrink-0 mt-0.5">
              <FolderKanban className="h-4 w-4 text-purple-600" />
            </div>
            <div className="space-y-1">
              <h3 className="font-semibold text-purple-900 text-sm">Como usar as pastas?</h3>
              <p className="text-xs text-purple-800 leading-relaxed">
                Crie pastas para organizar seus QR Codes por projeto, evento, filial ou categoria. Ao criar um QR Code, você pode atribuí-lo a uma pasta. Isso facilita encontrar e gerenciar centenas de QR Codes.
              </p>
            </div>
          </div>
        </Card>

        {folders.length === 0 ? (
          <Card className="p-12 text-center">
            <FolderOpen className="h-16 w-16 mx-auto text-slate-300 mb-4" />
            <h2 className="text-xl font-semibold text-slate-700 mb-2">Nenhuma pasta criada</h2>
            <p className="text-slate-500 mb-6">Crie sua primeira pasta para organizar seus QR Codes</p>
            <Button onClick={() => { resetForm(); setShowModal(true) }} className="bg-purple-600 hover:bg-purple-700">
              <Plus className="h-4 w-4 mr-2" /> Criar Primeira Pasta
            </Button>
          </Card>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {folders.map((folder) => (
              <Card key={folder.id} className="p-5 hover:shadow-lg transition-all group">
                <div className="flex items-start justify-between mb-3">
                  <div className="w-12 h-12 rounded-xl flex items-center justify-center" style={{ backgroundColor: folder.color + "20" }}>
                    <FolderOpen className="h-6 w-6" style={{ color: folder.color }} />
                  </div>
                  <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button onClick={() => openEdit(folder)} className="p-1.5 hover:bg-slate-100 rounded-lg">
                      <Pencil className="h-3.5 w-3.5 text-slate-500" />
                    </button>
                    <button onClick={() => handleDelete(folder)} className="p-1.5 hover:bg-red-50 rounded-lg">
                      <Trash2 className="h-3.5 w-3.5 text-red-500" />
                    </button>
                  </div>
                </div>
                <h3 className="font-semibold text-slate-900 mb-1">{folder.name}</h3>
                {folder.description && <p className="text-xs text-slate-500 mb-3 line-clamp-2">{folder.description}</p>}
                <div className="flex items-center gap-2 mt-auto">
                  <Badge variant="outline" className="text-xs">
                    <QrCode className="h-3 w-3 mr-1" /> {folder.qr_count} QR Codes
                  </Badge>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <Card className="w-full max-w-md p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-lg font-semibold">{editingFolder ? "Editar Pasta" : "Nova Pasta"}</h2>
              <button onClick={() => setShowModal(false)} className="p-1 hover:bg-slate-100 rounded"><X className="h-5 w-5" /></button>
            </div>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">Nome da Pasta *</label>
                <input type="text" value={name} onChange={(e) => setName(e.target.value)} placeholder="Ex: Evento Corporativo 2024" className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent" />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">Cor</label>
                <div className="flex flex-wrap gap-2">
                  {FOLDER_COLORS.map((c) => (
                    <button key={c.value} onClick={() => setColor(c.value)} className={`w-8 h-8 rounded-full border-2 transition-all ${color === c.value ? "border-slate-900 scale-110" : "border-transparent"}`} style={{ backgroundColor: c.value }} title={c.label} />
                  ))}
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">Descrição (opcional)</label>
                <textarea value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Descreva o propósito desta pasta..." rows={2} className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent resize-none" />
              </div>
              <div className="flex gap-3 pt-2">
                <Button variant="outline" onClick={() => setShowModal(false)} className="flex-1">Cancelar</Button>
                <Button onClick={handleSave} disabled={saving || !name.trim()} className="flex-1 bg-purple-600 hover:bg-purple-700">
                  {saving ? <><Loader2 className="h-4 w-4 mr-2 animate-spin" /> Salvando...</> : editingFolder ? "Atualizar" : "Criar Pasta"}
                </Button>
              </div>
            </div>
          </Card>
        </div>
      )}
    </div>
  )
}
