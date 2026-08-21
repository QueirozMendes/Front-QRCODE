"use client"

import type React from "react"
import { useState, useEffect, useRef } from "react"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { User, Mail, Phone, Camera, Save, Key, Bell, Shield, CreditCard, Crown, Zap, Rocket, CheckCircle } from "lucide-react"
import LoadingScreen from "@/components/LoadingScreen"
import DashboardHeader from "@/components/dashboard/DashboardHeader"
import { useAuth } from "@/contexts/AuthContext"
import { swalSuccess, swalError } from "@/lib/swal"
import PushNotificationSettings from "@/components/dashboard/PushNotificationSettings"

export default function PerfilClientPage() {
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [profileImage, setProfileImage] = useState<string | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const { user, accessToken, refreshProfile } = useAuth()

  const [nome, setNome] = useState("")
  const [email, setEmail] = useState("")
  const [telefone, setTelefone] = useState("")
  const [empresa, setEmpresa] = useState("")
  const [cargo, setCargo] = useState("")
  const [profileStats, setProfileStats] = useState({ qrcodes: 0, scans: 0, leads: 0, memberSince: "" })

  useEffect(() => {
    const loadProfile = async () => {
      if (!accessToken) {
        setIsLoading(false)
        return
      }
      try {
        const response = await fetch("/api/profile", {
          headers: { Authorization: `Bearer ${accessToken}` },
        })
        if (response.ok) {
          const data = await response.json()
          if (data.profile) {
            setNome(data.profile.full_name || "")
            setEmail(data.profile.email || "")
            setProfileImage(data.profile.avatar_url || null)
          }
          if (data.stats) {
            setProfileStats({
              qrcodes: data.stats.qrcodes || 0,
              scans: data.stats.scans || 0,
              leads: data.stats.leads || 0,
              memberSince: data.stats.memberSince
                ? new Date(data.stats.memberSince).toLocaleDateString("pt-BR", { month: "long", year: "numeric" })
                : "",
            })
          }
        } else {
          if (user) {
            setEmail(user.email || "")
            setNome(user.name || "")
          }
        }
      } catch (err) {
        console.error("Error loading profile:", err)
        if (user) {
          setEmail(user.email || "")
          setNome(user.name || "")
        }
      }
      setIsLoading(false)
    }

    loadProfile()
  }, [accessToken, user])

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      const reader = new FileReader()
      reader.onloadend = () => {
        const img = new Image()
        img.onload = () => {
          const canvas = document.createElement("canvas")
          canvas.width = 150
          canvas.height = 150
          const ctx = canvas.getContext("2d")

          if (ctx) {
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

  const [saveSuccess, setSaveSuccess] = useState(false)

  const handleSave = async () => {
    setIsSaving(true)
    setSaveSuccess(false)
    try {
      const response = await fetch("/api/profile", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${accessToken}`,
        },
        body: JSON.stringify({
          full_name: nome,
          avatar_url: profileImage,
        }),
      })

      const result = await response.json()

      if (!response.ok) {
        throw new Error(result.error || "Erro ao salvar")
      }

      setSaveSuccess(true)
      await refreshProfile()
      swalSuccess("Perfil atualizado!", "Suas informações foram salvas com sucesso.")

      setTimeout(() => setSaveSuccess(false), 3000)
    } catch (error: any) {
      console.error("Error saving profile:", error)
      swalError("Erro ao salvar", error.message || "Não foi possível atualizar o perfil. Tente novamente.")
    } finally {
      setIsSaving(false)
    }
  }

  const [newPassword, setNewPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")
  const [isChangingPassword, setIsChangingPassword] = useState(false)

  const handleChangePassword = async () => {
    const pwd = newPassword.trim()
    const confirmPwd = confirmPassword.trim()

    if (!pwd || !confirmPwd) {
      swalError("Preencha todos os campos", "Digite a nova senha e confirme para continuar.")
      return
    }
    if (pwd !== confirmPwd) {
      swalError("As senhas não coincidem", `A nova senha e a confirmação precisam ser iguais. Verifique se não há espaços extras.`)
      return
    }
    if (pwd.length < 6) {
      swalError("Senha muito curta", "A senha deve ter pelo menos 6 caracteres.")
      return
    }

    setIsChangingPassword(true)
    try {
      const token = accessToken
      if (!token) {
        swalError("Sessão expirada", "Faça login novamente para alterar a senha.")
        return
      }
      const response = await fetch("/api/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ password: pwd }),
      })
      const result = await response.json()
      if (!response.ok) {
        swalError("Erro ao alterar senha", result.error || "Tente novamente.")
      } else {
        swalSuccess("Senha alterada!", "Sua senha foi alterada com sucesso.")
        setNewPassword("")
        setConfirmPassword("")
      }
    } catch (err: any) {
      swalError("Erro ao alterar senha", err.message || "Tente novamente.")
    } finally {
      setIsChangingPassword(false)
    }
  }

  const getSubscriptionBadge = () => {
    const subscription = user?.subscription || "trial"

    const badges: Record<string, { label: string; icon: any; className: string }> = {
      trial: { label: "Trial", icon: Zap, className: "bg-slate-500 text-white border-0" },
      start: { label: "Start", icon: Zap, className: "bg-blue-500 text-white border-0" },
      avancado: { label: "Avançado", icon: Rocket, className: "bg-purple-600 text-white border-0" },
      master_hub: { label: "Master Hub", icon: Crown, className: "bg-gradient-to-r from-amber-500 to-amber-600 text-white border-0" },
    }

    const badge = badges[subscription] || badges.trial
    const Icon = badge.icon

    return (
      <Badge className={`${badge.className} px-3 py-1 text-sm font-semibold`}>
        <Icon className="h-3 w-3 mr-1" />
        {badge.label}
      </Badge>
    )
  }

  const getUserInitials = () => {
    if (!nome) return "U"
    return nome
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
        <Card className="p-5 bg-gradient-to-r from-purple-50 to-violet-50 border-purple-200">
          <div className="flex items-start gap-3">
            <div className="w-8 h-8 rounded-lg bg-purple-100 flex items-center justify-center flex-shrink-0 mt-0.5">
              <User className="h-4 w-4 text-purple-600" />
            </div>
            <div className="space-y-2">
              <h3 className="font-semibold text-purple-900 text-sm">Seu Perfil</h3>
              <p className="text-xs text-purple-800 leading-relaxed">
                Aqui você pode gerenciar suas informações pessoais e de segurança da sua conta QR Flow.
              </p>
              <div className="flex flex-wrap gap-3 pt-1 text-[11px] text-purple-700">
                <span className="flex items-center gap-1"><Camera className="h-3 w-3" /> <strong>Foto:</strong> Clique na câmera para trocar sua foto</span>
                <span className="flex items-center gap-1"><User className="h-3 w-3" /> <strong>Nome:</strong> Edite seu nome e clique em Salvar</span>
                <span className="flex items-center gap-1"><Key className="h-3 w-3" /> <strong>Senha:</strong> Altere sua senha na seção Segurança</span>
              </div>
              <p className="text-[11px] text-purple-700 pt-0.5">
                <strong>Importante:</strong> Após editar seus dados, clique em &quot;Salvar Alterações&quot; para que as mudanças sejam salvas. O email da conta não pode ser alterado.
              </p>
            </div>
          </div>
        </Card>

        <div className="grid lg:grid-cols-3 gap-6">
          <div className="lg:col-span-1 space-y-6">
            <Card className="p-6">
              <div className="flex flex-col items-center">
                <div className="relative">
                  <div className="w-32 h-32 sm:w-36 sm:h-36 rounded-full bg-gradient-to-br from-purple-600 to-purple-700 flex items-center justify-center text-white text-4xl font-bold overflow-hidden border-4 border-white shadow-lg">
                    {profileImage ? (
                      <img
                        src={profileImage}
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
                <h2 className="text-xl font-bold text-slate-900 mt-4">{nome || "Usuário"}</h2>
                <p className="text-slate-600 text-sm">{email}</p>
                <div className="mt-3">{getSubscriptionBadge()}</div>
              </div>

              <div className="mt-6 pt-6 border-t border-slate-200 space-y-3">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-slate-600">Membro desde</span>
                  <span className="font-medium text-slate-900">{profileStats.memberSince}</span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-slate-600">QR Codes criados</span>
                  <span className="font-medium text-slate-900">{profileStats.qrcodes}</span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-slate-600">Total de scans</span>
                  <span className="font-medium text-slate-900">{profileStats.scans.toLocaleString()}</span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-slate-600">Leads capturados</span>
                  <span className="font-medium text-slate-900">{profileStats.leads}</span>
                </div>
              </div>
            </Card>
          </div>

          <div className="lg:col-span-2 space-y-6">
            <Card className="p-6">
              <div className="flex items-center space-x-2 mb-6">
                <User className="h-5 w-5 text-purple-600" />
                <h2 className="text-lg font-semibold text-slate-900">Informações Pessoais</h2>
              </div>

              <div className="space-y-4">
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
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    <Mail className="h-4 w-4 inline mr-1" />
                    Email
                  </label>
                  <input
                    type="email"
                    value={email}
                    disabled
                    className="w-full px-4 py-2 border border-slate-300 rounded-lg bg-slate-50 text-slate-500 cursor-not-allowed"
                  />
                  <p className="text-xs text-slate-500 mt-1">O email não pode ser alterado</p>
                </div>
              </div>
            </Card>

            <Card className="p-6">
              <div className="flex items-center space-x-2 mb-6">
                <Key className="h-5 w-5 text-purple-600" />
                <h2 className="text-lg font-semibold text-slate-900">Segurança</h2>
              </div>

              <div className="space-y-4">
                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">Nova Senha</label>
                    <input
                      type="password"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      placeholder="Mínimo 6 caracteres"
                      autoComplete="new-password"
                      className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">Confirmar Nova Senha</label>
                    <input
                      type="password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="Repita a nova senha"
                      autoComplete="new-password"
                      className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent ${
                        confirmPassword && newPassword
                          ? confirmPassword.trim() === newPassword.trim()
                            ? "border-green-400 bg-green-50"
                            : "border-red-400 bg-red-50"
                          : "border-slate-300"
                      }`}
                    />
                    {confirmPassword && newPassword && confirmPassword.trim() !== newPassword.trim() && (
                      <p className="text-xs text-red-500 mt-1">As senhas não coincidem</p>
                    )}
                    {confirmPassword && newPassword && confirmPassword.trim() === newPassword.trim() && (
                      <p className="text-xs text-green-600 mt-1">Senhas coincidem</p>
                    )}
                  </div>
                </div>
                <Button
                  variant="outline"
                  className="w-full sm:w-auto bg-transparent"
                  onClick={handleChangePassword}
                  disabled={isChangingPassword}
                >
                  {isChangingPassword ? (
                    <>
                      <div className="h-4 w-4 mr-2 border-2 border-purple-600 border-t-transparent rounded-full animate-spin" />
                      Alterando...
                    </>
                  ) : (
                    "Alterar Senha"
                  )}
                </Button>
              </div>
            </Card>

            <PushNotificationSettings />

            <div className="flex justify-end">
              <Button
                onClick={handleSave}
                disabled={isSaving}
                className={`w-full sm:w-auto ${saveSuccess ? "bg-green-600 hover:bg-green-700" : "bg-purple-600 hover:bg-purple-700"}`}
                size="lg"
              >
                {isSaving ? (
                  <>
                    <div className="h-4 w-4 mr-2 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    Salvando...
                  </>
                ) : saveSuccess ? (
                  <>
                    <CheckCircle className="h-4 w-4 mr-2" />
                    Salvo com sucesso!
                  </>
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
