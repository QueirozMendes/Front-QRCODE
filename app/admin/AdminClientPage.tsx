"use client"

import { useState, useEffect } from "react"
import { useAuth } from "@/contexts/AuthContext"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import Link from "next/link"
import {
  Building2,
  Plus,
  FileText,
  Search,
  Edit,
  Trash2,
  Users,
  QrCode,
  TrendingUp,
  AlertCircle,
  CheckCircle,
  XCircle,
  Clock,
} from "lucide-react"

interface Organization {
  id: string
  name: string
  slug: string
  email: string
  phone: string
  cnpj: string
  subscription_plan: "start" | "advanced" | "master"
  subscription_status: "trial" | "active" | "suspended" | "cancelled"
  trial_end_date: string | null
  max_users: number
  max_qrcodes: number
  max_campaigns: number
  is_active: boolean
  created_at: string
  stats: {
    users: number
    qrcodes: number
    campaigns: number
    scans: number
  }
}

export default function AdminClientPage() {
  const { user } = useAuth()
  const router = useRouter()
  const [searchTerm, setSearchTerm] = useState("")
  const [filterStatus, setFilterStatus] = useState<string>("all")
  const [showCreateModal, setShowCreateModal] = useState(false)

  const MASTER_EMAIL = process.env.NEXT_PUBLIC_SUPPORT_EMAIL || "gabrielmqueiroz12@gmail.com"

  const isMaster = !!user && user.email === MASTER_EMAIL

  useEffect(() => {
    if (!isMaster) {
      router.push("/dashboard")
    }
  }, [isMaster, router])

  if (!isMaster) {
    return null
  }

  // Dados de exemplo - substituir por dados reais do banco
  const organizations: Organization[] = [
    {
      id: "1",
      name: "Empresa Alpha",
      slug: "empresa-alpha",
      email: "contato@alpha.com",
      phone: "(11) 98765-4321",
      cnpj: "12.345.678/0001-90",
      subscription_plan: "master",
      subscription_status: "active",
      trial_end_date: null,
      max_users: 50,
      max_qrcodes: 1000,
      max_campaigns: 100,
      is_active: true,
      created_at: "2024-01-15",
      stats: {
        users: 25,
        qrcodes: 450,
        campaigns: 35,
        scans: 15420,
      },
    },
    {
      id: "2",
      name: "Empresa Beta",
      slug: "empresa-beta",
      email: "contato@beta.com",
      phone: "(21) 91234-5678",
      cnpj: "98.765.432/0001-10",
      subscription_plan: "advanced",
      subscription_status: "trial",
      trial_end_date: "2024-12-25",
      max_users: 10,
      max_qrcodes: 100,
      max_campaigns: 20,
      is_active: true,
      created_at: "2024-12-18",
      stats: {
        users: 5,
        qrcodes: 23,
        campaigns: 4,
        scans: 892,
      },
    },
  ]

  const getStatusBadge = (status: string) => {
    const styles = {
      active: "bg-green-500/10 text-green-600 border-green-500/20",
      trial: "bg-blue-500/10 text-blue-600 border-blue-500/20",
      suspended: "bg-yellow-500/10 text-yellow-600 border-yellow-500/20",
      cancelled: "bg-red-500/10 text-red-600 border-red-500/20",
    }

    const icons = {
      active: <CheckCircle className="w-3 h-3" />,
      trial: <Clock className="w-3 h-3" />,
      suspended: <AlertCircle className="w-3 h-3" />,
      cancelled: <XCircle className="w-3 h-3" />,
    }

    const labels = {
      active: "Ativa",
      trial: "Trial",
      suspended: "Suspensa",
      cancelled: "Cancelada",
    }

    return (
      <Badge className={`${styles[status as keyof typeof styles]} flex items-center gap-1`}>
        {icons[status as keyof typeof icons]}
        {labels[status as keyof typeof labels]}
      </Badge>
    )
  }

  const getPlanBadge = (plan: string) => {
    const styles = {
      start: "bg-blue-500/10 text-blue-600 border-blue-500/20",
      advanced: "bg-purple-500/10 text-purple-600 border-purple-500/20",
      master: "bg-yellow-500/10 text-yellow-600 border-yellow-500/20",
    }

    const labels = {
      start: "Start",
      advanced: "Avançado",
      master: "Master Hub",
    }

    return <Badge className={styles[plan as keyof typeof styles]}>{labels[plan as keyof typeof labels]}</Badge>
  }

  const filteredOrgs = organizations.filter((org) => {
    const matchesSearch =
      org.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      org.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      org.cnpj.includes(searchTerm)

    const matchesStatus = filterStatus === "all" || org.subscription_status === filterStatus

    return matchesSearch && matchesStatus
  })

  // Estatísticas gerais
  const totalStats = {
    totalOrgs: organizations.length,
    activeOrgs: organizations.filter((o) => o.subscription_status === "active").length,
    trialOrgs: organizations.filter((o) => o.subscription_status === "trial").length,
    totalUsers: organizations.reduce((sum, org) => sum + org.stats.users, 0),
    totalQRCodes: organizations.reduce((sum, org) => sum + org.stats.qrcodes, 0),
    totalScans: organizations.reduce((sum, org) => sum + org.stats.scans, 0),
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-blue-50">
      {/* Header */}
      <div className="bg-white border-b sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Painel Administrativo</h1>
              <p className="text-sm text-gray-600">Gerenciar todas as organizações do QR Flow</p>
            </div>
            <div className="flex items-center gap-2">
              <Link href="/admin/documentos">
                <Button variant="outline" className="border-purple-300 text-purple-700 hover:bg-purple-50 bg-transparent">
                  <FileText className="w-4 h-4 mr-2" />
                  Documentos
                </Button>
              </Link>
              <Button onClick={() => setShowCreateModal(true)} className="bg-purple-600 hover:bg-purple-700 text-white">
                <Plus className="w-4 h-4 mr-2" />
                Nova Organização
              </Button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Estatísticas Gerais */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-4 mb-8">
          <Card className="p-4 bg-white hover:shadow-lg transition-shadow">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-purple-100 rounded-lg">
                <Building2 className="w-5 h-5 text-purple-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600">Total Orgs</p>
                <p className="text-2xl font-bold text-gray-900">{totalStats.totalOrgs}</p>
              </div>
            </div>
          </Card>

          <Card className="p-4 bg-white hover:shadow-lg transition-shadow">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-green-100 rounded-lg">
                <CheckCircle className="w-5 h-5 text-green-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600">Ativas</p>
                <p className="text-2xl font-bold text-gray-900">{totalStats.activeOrgs}</p>
              </div>
            </div>
          </Card>

          <Card className="p-4 bg-white hover:shadow-lg transition-shadow">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-blue-100 rounded-lg">
                <Clock className="w-5 h-5 text-blue-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600">Trial</p>
                <p className="text-2xl font-bold text-gray-900">{totalStats.trialOrgs}</p>
              </div>
            </div>
          </Card>

          <Card className="p-4 bg-white hover:shadow-lg transition-shadow">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-orange-100 rounded-lg">
                <Users className="w-5 h-5 text-orange-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600">Usuários</p>
                <p className="text-2xl font-bold text-gray-900">{totalStats.totalUsers}</p>
              </div>
            </div>
          </Card>

          <Card className="p-4 bg-white hover:shadow-lg transition-shadow">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-indigo-100 rounded-lg">
                <QrCode className="w-5 h-5 text-indigo-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600">QR Codes</p>
                <p className="text-2xl font-bold text-gray-900">{totalStats.totalQRCodes}</p>
              </div>
            </div>
          </Card>

          <Card className="p-4 bg-white hover:shadow-lg transition-shadow">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-pink-100 rounded-lg">
                <TrendingUp className="w-5 h-5 text-pink-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600">Scans</p>
                <p className="text-2xl font-bold text-gray-900">{totalStats.totalScans.toLocaleString()}</p>
              </div>
            </div>
          </Card>
        </div>

        {/* Filtros */}
        <Card className="p-4 mb-6 bg-white">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="text"
                placeholder="Buscar por nome, email ou CNPJ..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
              />
            </div>
            <div className="flex gap-2">
              {["all", "active", "trial", "suspended", "cancelled"].map((status) => (
                <Button
                  key={status}
                  variant={filterStatus === status ? "default" : "outline"}
                  onClick={() => setFilterStatus(status)}
                  className={filterStatus === status ? "bg-purple-600 hover:bg-purple-700" : ""}
                >
                  {status === "all"
                    ? "Todas"
                    : status === "active"
                      ? "Ativas"
                      : status === "trial"
                        ? "Trial"
                        : status === "suspended"
                          ? "Suspensas"
                          : "Canceladas"}
                </Button>
              ))}
            </div>
          </div>
        </Card>

        {/* Lista de Organizações */}
        <div className="space-y-4">
          {filteredOrgs.map((org) => (
            <Card key={org.id} className="p-6 bg-white hover:shadow-lg transition-shadow">
              <div className="flex flex-col lg:flex-row lg:items-center gap-4">
                {/* Info Principal */}
                <div className="flex-1">
                  <div className="flex items-start justify-between mb-2">
                    <div>
                      <h3 className="text-lg font-bold text-gray-900">{org.name}</h3>
                      <p className="text-sm text-gray-600">@{org.slug}</p>
                    </div>
                    <div className="flex gap-2">
                      {getPlanBadge(org.subscription_plan)}
                      {getStatusBadge(org.subscription_status)}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-sm">
                    <div>
                      <span className="text-gray-600">Email:</span>
                      <p className="font-medium text-gray-900">{org.email}</p>
                    </div>
                    <div>
                      <span className="text-gray-600">Telefone:</span>
                      <p className="font-medium text-gray-900">{org.phone}</p>
                    </div>
                    <div>
                      <span className="text-gray-600">CNPJ:</span>
                      <p className="font-medium text-gray-900">{org.cnpj}</p>
                    </div>
                    <div>
                      <span className="text-gray-600">Criado em:</span>
                      <p className="font-medium text-gray-900">
                        {new Date(org.created_at).toLocaleDateString("pt-BR")}
                      </p>
                    </div>
                  </div>

                  {org.trial_end_date && (
                    <div className="mt-2 p-2 bg-blue-50 border border-blue-200 rounded-lg">
                      <p className="text-sm text-blue-700">
                        <Clock className="w-4 h-4 inline mr-1" />
                        Trial termina em: {new Date(org.trial_end_date).toLocaleDateString("pt-BR")}
                      </p>
                    </div>
                  )}
                </div>

                {/* Estatísticas */}
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 lg:min-w-[400px]">
                  <div className="text-center p-3 bg-gray-50 rounded-lg">
                    <p className="text-xs text-gray-600">Usuários</p>
                    <p className="text-lg font-bold text-gray-900">
                      {org.stats.users}/{org.max_users}
                    </p>
                  </div>
                  <div className="text-center p-3 bg-gray-50 rounded-lg">
                    <p className="text-xs text-gray-600">QR Codes</p>
                    <p className="text-lg font-bold text-gray-900">
                      {org.stats.qrcodes}/{org.max_qrcodes}
                    </p>
                  </div>
                  <div className="text-center p-3 bg-gray-50 rounded-lg">
                    <p className="text-xs text-gray-600">Campanhas</p>
                    <p className="text-lg font-bold text-gray-900">
                      {org.stats.campaigns}/{org.max_campaigns}
                    </p>
                  </div>
                  <div className="text-center p-3 bg-gray-50 rounded-lg">
                    <p className="text-xs text-gray-600">Scans</p>
                    <p className="text-lg font-bold text-gray-900">{org.stats.scans.toLocaleString()}</p>
                  </div>
                </div>

                {/* Ações */}
                <div className="flex lg:flex-col gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    className="flex-1 lg:flex-none hover:bg-purple-50 hover:border-purple-300 bg-transparent"
                  >
                    <Edit className="w-4 h-4 mr-2" />
                    Editar
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    className="flex-1 lg:flex-none hover:bg-red-50 hover:border-red-300 text-red-600 bg-transparent"
                  >
                    <Trash2 className="w-4 h-4 mr-2" />
                    Excluir
                  </Button>
                </div>
              </div>
            </Card>
          ))}
        </div>

        {filteredOrgs.length === 0 && (
          <Card className="p-12 text-center bg-white">
            <Building2 className="w-16 h-16 mx-auto text-gray-300 mb-4" />
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Nenhuma organização encontrada</h3>
            <p className="text-gray-600 mb-6">Tente ajustar os filtros ou criar uma nova organização.</p>
            <Button onClick={() => setShowCreateModal(true)} className="bg-purple-600 hover:bg-purple-700">
              <Plus className="w-4 h-4 mr-2" />
              Criar Nova Organização
            </Button>
          </Card>
        )}
      </div>

      {/* Modal de Criar Organização - será implementado em seguida */}
      {showCreateModal && (
        <>
          <div className="fixed inset-0 bg-black/50 z-50" onClick={() => setShowCreateModal(false)} />
          <div className="fixed inset-0 flex items-center justify-center z-50 p-4" onClick={(e) => e.stopPropagation()}>
            <Card className="w-full max-w-2xl max-h-[90vh] overflow-y-auto bg-white p-6">
              <h2 className="text-2xl font-bold mb-4">Em desenvolvimento...</h2>
              <p className="text-gray-600 mb-4">Modal de criação de organização será implementado.</p>
              <Button onClick={() => setShowCreateModal(false)}>Fechar</Button>
            </Card>
          </div>
        </>
      )}
    </div>
  )
}
