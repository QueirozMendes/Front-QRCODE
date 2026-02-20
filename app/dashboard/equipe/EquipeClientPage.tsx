"use client"

import { useState, useEffect } from "react"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Users, Plus, Trash2, X, Loader2, Shield, Eye, Pencil, Mail, Clock, CheckCircle, UserPlus } from "lucide-react"
import DashboardHeader from "@/components/dashboard/DashboardHeader"
import LoadingScreen from "@/components/LoadingScreen"
import { useAuth } from "@/contexts/AuthContext"
import { createBrowserClient } from "@/lib/supabase/client"
import { swalSuccess, swalError } from "@/lib/swal"

interface TeamMember {
  id: string
  email: string
  role: string
  status: string
  permissions: Record<string, boolean>
  invited_at: string
  accepted_at: string | null
}

const ROLES = [
  { value: "admin", label: "Administrador", description: "Acesso total exceto gerenciar equipe", icon: Shield, color: "text-blue-600" },
  { value: "member", label: "Membro", description: "Criar e editar QR Codes e campanhas", icon: Users, color: "text-green-600" },
  { value: "viewer", label: "Visualizador", description: "Apenas visualizar dados e analytics", icon: Eye, color: "text-slate-600" },
]

const PERMISSIONS = [
  { key: "can_create_qr", label: "Criar QR Codes" },
  { key: "can_edit_qr", label: "Editar QR Codes" },
  { key: "can_delete_qr", label: "Excluir QR Codes" },
  { key: "can_view_analytics", label: "Ver Analytics" },
  { key: "can_manage_leads", label: "Gerenciar Leads" },
  { key: "can_manage_team", label: "Gerenciar Equipe" },
]

export default function EquipeClientPage() {
  const [isLoading, setIsLoading] = useState(true)
  const [members, setMembers] = useState<TeamMember[]>([])
  const [showInvite, setShowInvite] = useState(false)
  const [inviteEmail, setInviteEmail] = useState("")
  const [inviteRole, setInviteRole] = useState("member")
  const [invitePermissions, setInvitePermissions] = useState<Record<string, boolean>>({
    can_create_qr: true, can_edit_qr: true, can_delete_qr: false, can_view_analytics: true, can_manage_leads: true, can_manage_team: false,
  })
  const [saving, setSaving] = useState(false)
  const { accessToken } = useAuth()

  const getToken = async () => {
    if (accessToken) return accessToken
    const supabase = createBrowserClient()
    const { data: { session } } = await supabase.auth.getSession()
    return session?.access_token || null
  }

  const fetchMembers = async () => {
    const token = await getToken()
    if (!token) { setIsLoading(false); return }
    try {
      const res = await fetch("/api/teams", { headers: { Authorization: `Bearer ${token}` } })
      if (res.ok) {
        const data = await res.json()
        setMembers(data.members || [])
      }
    } catch (err) { console.error(err) }
    setIsLoading(false)
  }

  useEffect(() => { fetchMembers() }, [])

  const handleInvite = async () => {
    if (!inviteEmail.trim()) return
    setSaving(true)
    const token = await getToken()
    if (!token) { setSaving(false); return }

    try {
      const res = await fetch("/api/teams", {
        method: "POST",
        headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
        body: JSON.stringify({ email: inviteEmail.trim(), role: inviteRole, permissions: invitePermissions }),
      })
      const data = await res.json()
      if (res.ok) {
        await swalSuccess("Convite enviado!", `${inviteEmail} foi convidado para a equipe.`)
        setShowInvite(false)
        setInviteEmail("")
        fetchMembers()
      } else {
        swalError("Erro", data.error || "Erro ao enviar convite")
      }
    } catch (err) {
      swalError("Erro", "Erro ao enviar convite")
    }
    setSaving(false)
  }

  const handleRemove = async (member: TeamMember) => {
    if (!confirm(`Remover ${member.email} da equipe?`)) return
    const token = await getToken()
    if (!token) return
    try {
      const res = await fetch(`/api/teams?id=${member.id}`, { method: "DELETE", headers: { Authorization: `Bearer ${token}` } })
      if (res.ok) {
        swalSuccess("Membro removido!", "")
        fetchMembers()
      }
    } catch (err) {
      swalError("Erro", "Erro ao remover membro")
    }
  }

  const handleUpdateRole = async (member: TeamMember, newRole: string) => {
    const token = await getToken()
    if (!token) return
    try {
      await fetch("/api/teams", {
        method: "PUT",
        headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
        body: JSON.stringify({ id: member.id, role: newRole }),
      })
      fetchMembers()
    } catch (err) { console.error(err) }
  }

  const getStatusBadge = (status: string) => {
    if (status === "active") return <Badge className="bg-green-100 text-green-700 border-green-200"><CheckCircle className="h-3 w-3 mr-1" /> Ativo</Badge>
    if (status === "pending") return <Badge className="bg-amber-100 text-amber-700 border-amber-200"><Clock className="h-3 w-3 mr-1" /> Pendente</Badge>
    return <Badge variant="outline">{status}</Badge>
  }

  if (isLoading) return <LoadingScreen text="Carregando equipe..." variant="purple" />

  return (
    <div>
      <DashboardHeader />
      <div className="p-4 sm:p-6 lg:p-8 space-y-6 max-w-7xl mx-auto">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">Gestão de Equipe</h1>
            <p className="text-slate-600 mt-1">Convide membros e gerencie permissões de acesso</p>
          </div>
          <Button onClick={() => setShowInvite(true)} className="bg-purple-600 hover:bg-purple-700">
            <UserPlus className="h-4 w-4 mr-2" /> Convidar Membro
          </Button>
        </div>

        <Card className="p-5 bg-gradient-to-r from-purple-50 to-violet-50 border-purple-200">
          <div className="flex items-start gap-3">
            <div className="w-8 h-8 rounded-lg bg-purple-100 flex items-center justify-center flex-shrink-0 mt-0.5">
              <Users className="h-4 w-4 text-purple-600" />
            </div>
            <div className="space-y-1">
              <h3 className="font-semibold text-purple-900 text-sm">Multi-usuários</h3>
              <p className="text-xs text-purple-800 leading-relaxed">
                Convide sua equipe para colaborar na gestão de QR Codes. Defina permissões específicas para cada membro: quem pode criar, editar, excluir QR Codes e acessar analytics. Ideal para empresas com vários departamentos ou filiais.
              </p>
            </div>
          </div>
        </Card>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {ROLES.map((role) => {
            const Icon = role.icon
            const count = members.filter((m) => m.role === role.value).length
            return (
              <Card key={role.value} className="p-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-slate-100 flex items-center justify-center">
                    <Icon className={`h-5 w-5 ${role.color}`} />
                  </div>
                  <div>
                    <h3 className="font-semibold text-slate-900">{role.label}</h3>
                    <p className="text-xs text-slate-500">{count} {count === 1 ? "membro" : "membros"}</p>
                  </div>
                </div>
                <p className="text-xs text-slate-600 mt-2">{role.description}</p>
              </Card>
            )
          })}
        </div>

        {members.length === 0 ? (
          <Card className="p-12 text-center">
            <Users className="h-16 w-16 mx-auto text-slate-300 mb-4" />
            <h2 className="text-xl font-semibold text-slate-700 mb-2">Nenhum membro na equipe</h2>
            <p className="text-slate-500 mb-6">Convide pessoas para colaborar na gestão dos QR Codes</p>
            <Button onClick={() => setShowInvite(true)} className="bg-purple-600 hover:bg-purple-700">
              <UserPlus className="h-4 w-4 mr-2" /> Convidar Primeiro Membro
            </Button>
          </Card>
        ) : (
          <Card className="overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-slate-50 border-b border-slate-200">
                  <tr>
                    <th className="text-left py-3 px-4 text-xs font-semibold text-slate-600 uppercase">Membro</th>
                    <th className="text-left py-3 px-4 text-xs font-semibold text-slate-600 uppercase">Função</th>
                    <th className="text-left py-3 px-4 text-xs font-semibold text-slate-600 uppercase">Status</th>
                    <th className="text-left py-3 px-4 text-xs font-semibold text-slate-600 uppercase">Convidado em</th>
                    <th className="text-right py-3 px-4 text-xs font-semibold text-slate-600 uppercase">Ações</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {members.map((member) => (
                    <tr key={member.id} className="hover:bg-slate-50">
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full bg-purple-100 flex items-center justify-center">
                            <Mail className="h-4 w-4 text-purple-600" />
                          </div>
                          <span className="text-sm font-medium text-slate-900">{member.email}</span>
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <select value={member.role} onChange={(e) => handleUpdateRole(member, e.target.value)} className="text-sm border border-slate-200 rounded-lg px-2 py-1 focus:ring-2 focus:ring-purple-500">
                          {ROLES.map((r) => <option key={r.value} value={r.value}>{r.label}</option>)}
                        </select>
                      </td>
                      <td className="py-3 px-4">{getStatusBadge(member.status)}</td>
                      <td className="py-3 px-4 text-sm text-slate-600">{new Date(member.invited_at).toLocaleDateString("pt-BR")}</td>
                      <td className="py-3 px-4 text-right">
                        <button onClick={() => handleRemove(member)} className="p-1.5 hover:bg-red-50 rounded-lg" title="Remover membro">
                          <Trash2 className="h-4 w-4 text-red-500" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        )}
      </div>

      {showInvite && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <Card className="w-full max-w-lg p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-lg font-semibold">Convidar Membro</h2>
              <button onClick={() => setShowInvite(false)} className="p-1 hover:bg-slate-100 rounded"><X className="h-5 w-5" /></button>
            </div>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">Email *</label>
                <input type="email" value={inviteEmail} onChange={(e) => setInviteEmail(e.target.value)} placeholder="colaborador@empresa.com" className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent" />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">Função</label>
                <div className="space-y-2">
                  {ROLES.map((role) => {
                    const Icon = role.icon
                    return (
                      <button key={role.value} onClick={() => setInviteRole(role.value)} className={`w-full flex items-center gap-3 p-3 rounded-lg border-2 transition-all text-left ${inviteRole === role.value ? "border-purple-600 bg-purple-50" : "border-slate-200 hover:border-slate-300"}`}>
                        <Icon className={`h-5 w-5 ${role.color}`} />
                        <div>
                          <p className="text-sm font-medium text-slate-900">{role.label}</p>
                          <p className="text-xs text-slate-500">{role.description}</p>
                        </div>
                      </button>
                    )
                  })}
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">Permissões</label>
                <div className="grid grid-cols-2 gap-2">
                  {PERMISSIONS.map((perm) => (
                    <label key={perm.key} className="flex items-center gap-2 p-2 rounded-lg hover:bg-slate-50 cursor-pointer">
                      <input type="checkbox" checked={invitePermissions[perm.key] || false} onChange={(e) => setInvitePermissions({ ...invitePermissions, [perm.key]: e.target.checked })} className="rounded text-purple-600 focus:ring-purple-500" />
                      <span className="text-xs text-slate-700">{perm.label}</span>
                    </label>
                  ))}
                </div>
              </div>
              <div className="flex gap-3 pt-2">
                <Button variant="outline" onClick={() => setShowInvite(false)} className="flex-1">Cancelar</Button>
                <Button onClick={handleInvite} disabled={saving || !inviteEmail.trim()} className="flex-1 bg-purple-600 hover:bg-purple-700">
                  {saving ? <><Loader2 className="h-4 w-4 mr-2 animate-spin" /> Enviando...</> : <><UserPlus className="h-4 w-4 mr-2" /> Enviar Convite</>}
                </Button>
              </div>
            </div>
          </Card>
        </div>
      )}
    </div>
  )
}
