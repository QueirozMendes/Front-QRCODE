"use client"

import type React from "react"
import { useState, useEffect, useRef } from "react"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { User, Mail, Phone, Camera, Save, Key, Bell, Shield, CreditCard, Crown, Zap, Rocket } from "lucide-react"
import LoadingScreen from "@/components/LoadingScreen"
import DashboardHeader from "@/components/dashboard/DashboardHeader"
import { useAuth } from "@/contexts/AuthContext"

export default function PerfilClientPage() {
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [profileImage, setProfileImage] = useState<string | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const { user } = useAuth()

  const [nome, setNome] = useState(user?.name || "")
  const [email, setEmail] = useState(user?.email || "")
  const [telefone, setTelefone] = useState("+55 (11) 98765-4321")
  const [empresa, setEmpresa] = useState("QR Hub Solutions")
  const [cargo, setCargo] = useState("Gerente de Marketing")

  useEffect(() => {
    const timer = setTimeout(() => setIsLoading(false), 1500)
    return () => clearTimeout(timer)
  }, [])

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      // Validar tamanho da imagem
      const reader = new FileReader()
      reader.onloadend = () => {
        const img = new Image()
        img.onload = () => {
          // Criar canvas para redimensionar para 150x150
          const canvas = document.createElement("canvas")
          canvas.width = 150
          canvas.height = 150
          const ctx = canvas.getContext("2d")

          if (ctx) {
            // Calcular crop para manter aspecto quadrado
            const size = Math.min(img.width, img.height)
            const x = (img.width - size) / 2
            const y = (img.height - size) / 2

            ctx.drawImage(img, x, y, size, size, 0, 0, 150, 150)
            setProfileImage(canvas.toDataURL("image/jpeg", 0.9))
          }
        }
        img.src = reader.result as string
      }
      reader.readAsDataURL(file)
    }
  }

  const handleSave = () => {
    setIsSaving(true)
    setTimeout(() => {
      setIsSaving(false)
      alert("Perfil atualizado com sucesso!")
    }, 1500)
  }

  const getSubscriptionBadge = () => {
    const subscription = user?.subscription || "start"

    const badges = {
      start: {
        label: "Start",
        icon: Zap,
        className: "bg-blue-500 text-white border-0",
      },
      advanced: {
        label: "Avançado",
        icon: Rocket,
        className: "bg-purple-600 text-white border-0",
      },
      master: {
        label: "Master Hub",
        icon: Crown,
        className: "bg-gradient-to-r from-amber-500 to-amber-600 text-white border-0",
      },
    }

    const badge = badges[subscription as keyof typeof badges] || badges.start
    const Icon = badge.icon

    return (
      <Badge className={`${badge.className} px-3 py-1 text-sm font-semibold`}>
        <Icon className="h-3 w-3 mr-1" />
        {badge.label}
      </Badge>
    )
  }

  const getUserInitials = () => {
    if (!user?.name) return "U"
    return user.name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .substring(0, 2)
  }

  if (isLoading) {
    return <LoadingScreen text="Carregando Perfil..." variant="purple" />
  }

  return (
    <div>
      <DashboardHeader />

      <div className="p-4 sm:p-6 lg:p-8 space-y-6">
        <div className="grid lg:grid-cols-3 gap-6">
          {/* Left Column - Profile Card */}
          <div className="lg:col-span-1 space-y-6">
            <Card className="p-6">
              <div className="flex flex-col items-center">
                <div className="relative">
                  <div className="w-32 h-32 sm:w-36 sm:h-36 rounded-full bg-gradient-to-br from-purple-600 to-purple-700 flex items-center justify-center text-white text-4xl font-bold overflow-hidden border-4 border-white shadow-lg">
                    {profileImage ? (
                      <img
                        src={profileImage || "/placeholder.svg"}
                        alt="Profile"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      getUserInitials()
                    )}
                  </div>
                  <button
                    onClick={() => fileInputRef.current?.click()}
                    className="absolute bottom-0 right-0 w-10 h-10 bg-purple-600 rounded-full flex items-center justify-center text-white hover:bg-purple-700 transition-colors shadow-lg border-2 border-white"
                    title="Fazer upload de foto 150x150px"
                  >
                    <Camera className="h-5 w-5" />
                  </button>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleImageUpload}
                    className="hidden"
                  />
                </div>
                <h2 className="text-xl font-bold text-slate-900 mt-4">{nome}</h2>
                <p className="text-slate-600 text-sm">{cargo}</p>
                <div className="mt-3">{getSubscriptionBadge()}</div>
                <p className="text-xs text-slate-500 mt-2">Foto de perfil: 150x150px</p>
              </div>

              <div className="mt-6 pt-6 border-t border-slate-200 space-y-3">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-slate-600">Membro desde</span>
                  <span className="font-medium text-slate-900">Janeiro 2024</span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-slate-600">QR Codes criados</span>
                  <span className="font-medium text-slate-900">12</span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-slate-600">Total de scans</span>
                  <span className="font-medium text-slate-900">3.847</span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-slate-600">Leads capturados</span>
                  <span className="font-medium text-slate-900">156</span>
                </div>
              </div>
            </Card>

            <Card className="p-6">
              <h3 className="font-semibold text-slate-900 mb-4">Links Rápidos</h3>
              <div className="space-y-2">
                <Button
                  variant="ghost"
                  className="w-full justify-start text-slate-700 hover:text-purple-600 hover:bg-purple-50"
                >
                  <Key className="h-4 w-4 mr-2" />
                  Alterar Senha
                </Button>
                <Button
                  variant="ghost"
                  className="w-full justify-start text-slate-700 hover:text-purple-600 hover:bg-purple-50"
                >
                  <Bell className="h-4 w-4 mr-2" />
                  Notificações
                </Button>
                <Button
                  variant="ghost"
                  className="w-full justify-start text-slate-700 hover:text-purple-600 hover:bg-purple-50"
                >
                  <Shield className="h-4 w-4 mr-2" />
                  Privacidade
                </Button>
                <Button
                  variant="ghost"
                  className="w-full justify-start text-slate-700 hover:text-purple-600 hover:bg-purple-50"
                >
                  <CreditCard className="h-4 w-4 mr-2" />
                  Gerenciar Assinatura
                </Button>
              </div>
            </Card>
          </div>

          {/* Right Column - Forms */}
          <div className="lg:col-span-2 space-y-6">
            {/* Personal Information */}
            <Card className="p-6">
              <div className="flex items-center space-x-2 mb-6">
                <User className="h-5 w-5 text-purple-600" />
                <h2 className="text-lg font-semibold text-slate-900">Informações Pessoais</h2>
              </div>

              <div className="space-y-4">
                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">Nome Completo</label>
                    <input
                      type="text"
                      value={nome}
                      onChange={(e) => setNome(e.target.value)}
                      className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">Cargo</label>
                    <input
                      type="text"
                      value={cargo}
                      onChange={(e) => setCargo(e.target.value)}
                      className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">Empresa</label>
                  <input
                    type="text"
                    value={empresa}
                    onChange={(e) => setEmpresa(e.target.value)}
                    className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                  />
                </div>

                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">
                      <Mail className="h-4 w-4 inline mr-1" />
                      Email
                    </label>
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">
                      <Phone className="h-4 w-4 inline mr-1" />
                      Telefone
                    </label>
                    <input
                      type="tel"
                      value={telefone}
                      onChange={(e) => setTelefone(e.target.value)}
                      className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                    />
                  </div>
                </div>
              </div>
            </Card>

            {/* Password Change */}
            <Card className="p-6">
              <div className="flex items-center space-x-2 mb-6">
                <Key className="h-5 w-5 text-purple-600" />
                <h2 className="text-lg font-semibold text-slate-900">Segurança</h2>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">Senha Atual</label>
                  <input
                    type="password"
                    placeholder="Digite sua senha atual"
                    className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                  />
                </div>
                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">Nova Senha</label>
                    <input
                      type="password"
                      placeholder="Digite nova senha"
                      className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">Confirmar Nova Senha</label>
                    <input
                      type="password"
                      placeholder="Confirme a nova senha"
                      className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                    />
                  </div>
                </div>
                <Button variant="outline" className="w-full sm:w-auto bg-transparent">
                  Alterar Senha
                </Button>
              </div>
            </Card>

            {/* Notifications */}
            <Card className="p-6">
              <div className="flex items-center space-x-2 mb-6">
                <Bell className="h-5 w-5 text-purple-600" />
                <h2 className="text-lg font-semibold text-slate-900">Preferências de Notificação</h2>
              </div>

              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium text-slate-900">Notificações por Email</p>
                    <p className="text-sm text-slate-600">Receba atualizações sobre suas campanhas</p>
                  </div>
                  <input type="checkbox" defaultChecked className="w-5 h-5 text-purple-600 rounded" />
                </div>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium text-slate-900">Relatórios Semanais</p>
                    <p className="text-sm text-slate-600">Resumo de desempenho toda segunda-feira</p>
                  </div>
                  <input type="checkbox" defaultChecked className="w-5 h-5 text-purple-600 rounded" />
                </div>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium text-slate-900">Alertas de Campanhas</p>
                    <p className="text-sm text-slate-600">Quando uma campanha atinge uma meta</p>
                  </div>
                  <input type="checkbox" className="w-5 h-5 text-purple-600 rounded" />
                </div>
              </div>
            </Card>

            {/* Save Button */}
            <div className="flex justify-end">
              <Button
                onClick={handleSave}
                disabled={isSaving}
                className="bg-purple-600 hover:bg-purple-700 w-full sm:w-auto"
                size="lg"
              >
                {isSaving ? (
                  <>Salvando...</>
                ) : (
                  <>
                    <Save className="h-4 w-4 mr-2" />
                    Salvar Alterações
                  </>
                )}
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
