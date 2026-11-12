"use client"

import { useEffect, useMemo, useState } from "react"
import Link from "next/link"
import FiscalJobs from "./FiscalJobs"
import { useAuth } from "@/contexts/AuthContext"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card } from "@/components/ui/card"
import { FileText, Receipt, Mail, Download, Search, ArrowLeft, Loader2, CheckCircle, AlertCircle, Pencil, X } from "lucide-react"

interface AdminUser {
  id: string
  email: string
  full_name: string | null
  cpf: string | null
  role: string
  subscription: string
  created_at: string
}

const PLAN_LABELS: Record<string, string> = {
  trial: "Trial",
  start: "Start",
  avancado: "Avançado",
  master_hub: "Master Hub",
}

function getToken(): string | null {
  return typeof window !== "undefined" ? sessionStorage.getItem("qrflow_token") : null
}

export default function DocumentosClientPage() {
  const { user, isLoading } = useAuth()
  const [users, setUsers] = useState<AdminUser[]>([])
  const [loadingUsers, setLoadingUsers] = useState(true)
  const [search, setSearch] = useState("")
  const [cycles, setCycles] = useState<Record<string, "monthly" | "yearly">>({})
  const [busy, setBusy] = useState<string>("") // `${userId}:${type}:${action}`
  const [feedback, setFeedback] = useState<{ ok: boolean; msg: string } | null>(null)
  const [editing, setEditing] = useState<string | null>(null)
  const [editName, setEditName] = useState("")
  const [editCpf, setEditCpf] = useState("")
  const [saving, setSaving] = useState(false)

  const MASTER_EMAIL = process.env.NEXT_PUBLIC_SUPPORT_EMAIL || "gabrielmqueiroz12@gmail.com"
  const isMaster = user?.email === MASTER_EMAIL || user?.role === "master"

  useEffect(() => {
    if (!user) return
    const load = async () => {
      try {
        const token = getToken()
        const res = await fetch("/api/admin/users", {
          headers: token ? { Authorization: `Bearer ${token}` } : undefined,
        })
        const data = await res.json()
        if (res.ok && Array.isArray(data.users)) setUsers(data.users)
      } finally {
        setLoadingUsers(false)
      }
    }
    load()
  }, [user])

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    if (!q) return users
    return users.filter(
      (u) => u.email.toLowerCase().includes(q) || (u.full_name || "").toLowerCase().includes(q)
    )
  }, [users, search])

  const generate = async (u: AdminUser, type: "recibo" | "contrato", action: "download" | "email") => {
    const key = `${u.id}:${type}:${action}`
    setBusy(key)
    setFeedback(null)
    try {
      const token = getToken()
      const res = await fetch("/api/admin/documents", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({ userId: u.id, type, action, billingCycle: cycles[u.id] || "monthly" }),
      })
      if (!res.ok) {
        const err = await res.json().catch(() => ({}))
        throw new Error(err.error || "Erro ao gerar documento")
      }
      if (action === "download") {
        const blob = await res.blob()
        const cd = res.headers.get("Content-Disposition") || ""
        const match = cd.match(/filename="([^"]+)"/)
        const a = document.createElement("a")
        a.href = URL.createObjectURL(blob)
        a.download = match?.[1] || `${type}.pdf`
        a.click()
        URL.revokeObjectURL(a.href)
        setFeedback({ ok: true, msg: `${type === "recibo" ? "Fatura/recibo" : "Contrato"} baixado.` })
      } else {
        const data = await res.json()
        setFeedback({ ok: true, msg: `Documento enviado por email para ${data.emailedTo}.` })
      }
    } catch (e: any) {
      setFeedback({ ok: false, msg: e.message || "Erro ao gerar documento" })
    } finally {
      setBusy("")
    }
  }

  const startEdit = (u: AdminUser) => {
    setEditing(u.id)
    setEditName(u.full_name || "")
    setEditCpf(u.cpf || "")
    setFeedback(null)
  }

  const saveEdit = async (u: AdminUser) => {
    if (saving) return
    if (!editName.trim()) {
      setFeedback({ ok: false, msg: "O nome não pode ficar vazio." })
      return
    }
    setSaving(true)
    try {
      const token = getToken()
      const res = await fetch("/api/admin/documents", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({ userId: u.id, fullName: editName, cpf: editCpf }),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(data.error || "Erro ao salvar")
      setUsers((prev) =>
        prev.map((x) => (x.id === u.id ? { ...x, full_name: data.user.full_name, cpf: data.user.cpf } : x))
      )
      setEditing(null)
      setFeedback({ ok: true, msg: "Dados do cliente atualizados. Os próximos documentos já saem com os novos dados." })
    } catch (e: any) {
      setFeedback({ ok: false, msg: e.message || "Erro ao salvar" })
    } finally {
      setSaving(false)
    }
  }

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-purple-600" />
      </div>
    )
  }

  if (!user || !isMaster) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="text-center">
          <p className="text-slate-700 font-semibold mb-2">Acesso restrito</p>
          <Link href="/login" className="text-purple-600 underline">Fazer login</Link>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-blue-50">
      <div className="bg-white border-b sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link href="/admin" className="text-slate-500 hover:text-slate-800">
              <ArrowLeft className="w-5 h-5" />
            </Link>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Documentos</h1>
              <p className="text-sm text-gray-600">Gere fatura/recibo e contrato em PDF para enviar aos clientes</p>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <FiscalJobs />
        {feedback && (
          <div
            className={`mb-4 flex items-center gap-2 rounded-lg px-4 py-3 text-sm ${
              feedback.ok ? "bg-green-50 text-green-800 border border-green-200" : "bg-red-50 text-red-800 border border-red-200"
            }`}
          >
            {feedback.ok ? <CheckCircle className="w-4 h-4" /> : <AlertCircle className="w-4 h-4" />}
            {feedback.msg}
          </div>
        )}

        <div className="relative mb-6 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar por nome ou email..."
            className="pl-9 bg-white"
          />
        </div>

        {loadingUsers ? (
          <div className="flex justify-center py-16">
            <Loader2 className="h-8 w-8 animate-spin text-purple-600" />
          </div>
        ) : (
          <div className="space-y-3">
            {filtered.map((u) => (
              <Card key={u.id} className="p-4 bg-white">
                <div className="flex flex-col lg:flex-row lg:items-center gap-4">
                  <div className="flex-1 min-w-0">
                    {editing === u.id ? (
                      <div className="space-y-2 max-w-md">
                        <Input
                          value={editName}
                          onChange={(e) => setEditName(e.target.value)}
                          placeholder="Nome / Razão social"
                          maxLength={120}
                          className="h-9"
                        />
                        <Input
                          value={editCpf}
                          onChange={(e) => setEditCpf(e.target.value)}
                          placeholder="CPF ou CNPJ (opcional)"
                          maxLength={25}
                          className="h-9"
                        />
                        <div className="flex gap-2">
                          <Button size="sm" disabled={saving} onClick={() => saveEdit(u)} className="bg-purple-600 hover:bg-purple-700 text-white">
                            {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle className="w-4 h-4" />}
                            <span className="ml-1.5">Salvar</span>
                          </Button>
                          <Button size="sm" variant="outline" disabled={saving} onClick={() => setEditing(null)}>
                            <X className="w-4 h-4" />
                            <span className="ml-1.5">Cancelar</span>
                          </Button>
                        </div>
                      </div>
                    ) : (
                      <>
                        <div className="flex items-center gap-2">
                          <p className="font-semibold text-slate-900 truncate">{u.full_name || u.email}</p>
                          <button
                            onClick={() => startEdit(u)}
                            title="Editar nome e CPF/CNPJ"
                            className="text-slate-400 hover:text-purple-600 flex-shrink-0"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </button>
                        </div>
                        <p className="text-sm text-slate-500 truncate">{u.email}</p>
                        <p className="text-xs text-slate-400">{u.cpf ? `CPF/CNPJ: ${u.cpf}` : "CPF/CNPJ não informado"}</p>
                        <span className="inline-block mt-1 text-xs font-semibold px-2 py-0.5 rounded-full bg-purple-100 text-purple-700">
                          {PLAN_LABELS[u.subscription] || u.subscription}
                        </span>
                      </>
                    )}
                  </div>
                  {!["start", "avancado", "master_hub"].includes(u.subscription) ? (
                    <p className="text-xs text-slate-400 italic">
                      Conta em trial — documentos disponíveis apenas para assinaturas pagas
                    </p>
                  ) : (
                  <div className="flex flex-wrap items-center gap-2">
                    <select
                      value={cycles[u.id] || "monthly"}
                      onChange={(e) => setCycles((p) => ({ ...p, [u.id]: e.target.value as "monthly" | "yearly" }))}
                      className="h-9 rounded-md border border-slate-300 px-2 text-sm bg-white"
                    >
                      <option value="monthly">Mensal</option>
                      <option value="yearly">Anual</option>
                    </select>

                    <Button
                      size="sm"
                      variant="outline"
                      disabled={!!busy}
                      onClick={() => generate(u, "recibo", "download")}
                      className="border-purple-300 text-purple-700"
                    >
                      {busy === `${u.id}:recibo:download` ? <Loader2 className="w-4 h-4 animate-spin" /> : <Receipt className="w-4 h-4" />}
                      <span className="ml-1.5">Fatura/Recibo</span>
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      disabled={!!busy}
                      onClick={() => generate(u, "contrato", "download")}
                      className="border-purple-300 text-purple-700"
                    >
                      {busy === `${u.id}:contrato:download` ? <Loader2 className="w-4 h-4 animate-spin" /> : <FileText className="w-4 h-4" />}
                      <span className="ml-1.5">Contrato</span>
                    </Button>
                    <Button
                      size="sm"
                      disabled={!!busy}
                      onClick={() => generate(u, "recibo", "email")}
                      className="bg-purple-600 hover:bg-purple-700 text-white"
                    >
                      {busy === `${u.id}:recibo:email` ? <Loader2 className="w-4 h-4 animate-spin" /> : <Mail className="w-4 h-4" />}
                      <span className="ml-1.5">Email recibo</span>
                    </Button>
                    <Button
                      size="sm"
                      disabled={!!busy}
                      onClick={() => generate(u, "contrato", "email")}
                      className="bg-purple-600 hover:bg-purple-700 text-white"
                    >
                      {busy === `${u.id}:contrato:email` ? <Loader2 className="w-4 h-4 animate-spin" /> : <Mail className="w-4 h-4" />}
                      <span className="ml-1.5">Email contrato</span>
                    </Button>
                  </div>
                  )}
                </div>
              </Card>
            ))}
            {filtered.length === 0 && (
              <div className="text-center py-16 text-slate-500">Nenhum cliente encontrado.</div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
