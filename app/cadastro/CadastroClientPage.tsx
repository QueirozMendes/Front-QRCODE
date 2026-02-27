"use client"

import type React from "react"
import { useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { Checkbox } from "@/components/ui/checkbox"
import { Badge } from "@/components/ui/badge"
import {
  QrCode, Mail, Lock, User, ArrowLeft, CheckCircle, AlertCircle,
  Eye, EyeOff, Zap, Rocket, Crown, BarChart3, Link2, Users, FileText, Globe
} from "lucide-react"
import { useAuth } from "@/contexts/AuthContext"

export default function CadastroClientPage() {
  const router = useRouter()
  const { login } = useAuth()
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
  })
  const [acceptTerms, setAcceptTerms] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [success, setSuccess] = useState(false)
  const [needsConfirmation, setNeedsConfirmation] = useState(false)

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }))
    setError("")
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")

    if (!formData.name.trim() || !formData.email.trim() || !formData.password || !formData.confirmPassword) {
      setError("Por favor, preencha todos os campos")
      return
    }

    if (formData.name.trim().length < 2) {
      setError("Digite seu nome completo")
      return
    }

    if (formData.password.length < 6) {
      setError("A senha deve ter pelo menos 6 caracteres")
      return
    }

    if (formData.password !== formData.confirmPassword) {
      setError("As senhas não coincidem")
      return
    }

    if (!acceptTerms) {
      setError("Você precisa aceitar os termos de uso para continuar")
      return
    }

    setIsLoading(true)

    try {
      const response = await fetch("/api/auth/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: formData.name.trim(),
          email: formData.email.trim().toLowerCase(),
          password: formData.password,
        }),
      })

      const result = await response.json()

      if (!response.ok) {
        setError(result.error || "Erro ao criar conta. Tente novamente.")
        setIsLoading(false)
        return
      }

      if (result.needsConfirmation) {
        setSuccess(true)
        setNeedsConfirmation(true)
        setIsLoading(false)
        return
      }

      setSuccess(true)

      const loginResult = await login(formData.email.trim().toLowerCase(), formData.password)
      if (loginResult.success) {
        setTimeout(() => router.push("/dashboard"), 1500)
      } else {
        setTimeout(() => router.push("/login"), 2000)
      }
    } catch (err) {
      console.error("Signup error:", err)
      setError("Erro ao criar conta. Verifique sua conexão e tente novamente.")
      setIsLoading(false)
    }
  }

  if (success) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-purple-50 via-white to-violet-50 p-4">
        <Card className="w-full max-w-md text-center p-8">
          <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
            {needsConfirmation ? (
              <Mail className="h-10 w-10 text-purple-600" />
            ) : (
              <CheckCircle className="h-10 w-10 text-green-600" />
            )}
          </div>
          <h2 className="text-2xl font-bold text-slate-900 mb-3">
            {needsConfirmation ? "Verifique seu email" : "Conta criada com sucesso!"}
          </h2>
          <p className="text-slate-600 mb-4">
            {needsConfirmation 
              ? `Enviamos um link de confirmação para ${formData.email}. Clique no link para ativar sua conta.`
              : "Seu período de teste grátis de 3 dias foi ativado."
            }
          </p>
          <div className="bg-purple-50 border border-purple-200 rounded-lg p-4 mb-4">
            <p className="text-sm text-purple-800">
              {needsConfirmation 
                ? "Após confirmar seu email, faça login para acessar seu painel com 5 QR Codes, 5 campanhas, analytics completo, formulários e integrações."
                : <><strong>Incluído no seu teste:</strong> 5 QR Codes, 5 campanhas, analytics completo, formulários e integrações.</>
              }
            </p>
          </div>
          {needsConfirmation ? (
            <Link href="/login">
              <Button className="w-full bg-gradient-to-r from-purple-600 to-violet-600 hover:from-purple-700 hover:to-violet-700 text-white">
                Ir para o login
              </Button>
            </Link>
          ) : (
            <p className="text-sm text-slate-500">Redirecionando para o painel...</p>
          )}
        </Card>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-purple-50/30 relative overflow-hidden">
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-purple-200 rounded-full blur-3xl opacity-20"></div>
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-violet-200 rounded-full blur-3xl opacity-20"></div>
      </div>

      <div className="relative py-8 sm:py-12">
        <div className="container mx-auto px-4 sm:px-6">
          <div className="max-w-5xl mx-auto">
            <div className="text-center mb-8">
              <Link href="/" className="inline-flex items-center justify-center mb-6">
                <div className="w-12 h-12 bg-gradient-to-br from-purple-600 to-purple-700 rounded-xl flex items-center justify-center shadow-lg">
                  <QrCode className="h-7 w-7 text-white" />
                </div>
                <span className="ml-3 text-2xl font-bold text-slate-900">QR Flow</span>
              </Link>
              <h1 className="text-3xl sm:text-4xl font-bold text-slate-900 mb-2">Crie sua conta grátis</h1>
              <p className="text-lg text-slate-600">Comece agora com 3 dias de acesso completo. Sem cartão de crédito.</p>
            </div>

            <div className="grid lg:grid-cols-5 gap-8 items-start">
              <div className="lg:col-span-3 order-2 lg:order-1">
                <Card className="shadow-xl border border-slate-100">
                  <CardContent className="p-6 sm:p-8">
                    <form onSubmit={handleSubmit} className="space-y-5">
                      {error && (
                        <div className="bg-red-50 border border-red-200 rounded-lg p-3 flex items-start gap-2">
                          <AlertCircle className="h-5 w-5 text-red-600 flex-shrink-0 mt-0.5" />
                          <p className="text-sm text-red-600">{error}</p>
                        </div>
                      )}

                      <div className="space-y-2">
                        <Label htmlFor="name" className="text-sm font-semibold text-slate-900">Nome completo</Label>
                        <div className="relative">
                          <User className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" />
                          <Input
                            id="name"
                            name="name"
                            type="text"
                            placeholder="Seu nome completo"
                            value={formData.name}
                            onChange={handleChange}
                            className="pl-10 py-3"
                            disabled={isLoading}
                          />
                        </div>
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="email" className="text-sm font-semibold text-slate-900">Email</Label>
                        <div className="relative">
                          <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" />
                          <Input
                            id="email"
                            name="email"
                            type="email"
                            placeholder="seu@email.com"
                            value={formData.email}
                            onChange={handleChange}
                            className="pl-10 py-3"
                            disabled={isLoading}
                          />
                        </div>
                      </div>

                      <div className="grid sm:grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label htmlFor="password" className="text-sm font-semibold text-slate-900">Senha</Label>
                          <div className="relative">
                            <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" />
                            <Input
                              id="password"
                              name="password"
                              type={showPassword ? "text" : "password"}
                              placeholder="Mínimo 6 caracteres"
                              value={formData.password}
                              onChange={handleChange}
                              className="pl-10 pr-10 py-3"
                              disabled={isLoading}
                            />
                            <button
                              type="button"
                              onClick={() => setShowPassword(!showPassword)}
                              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                            >
                              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                            </button>
                          </div>
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="confirmPassword" className="text-sm font-semibold text-slate-900">Confirmar senha</Label>
                          <div className="relative">
                            <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" />
                            <Input
                              id="confirmPassword"
                              name="confirmPassword"
                              type="password"
                              placeholder="Repita a senha"
                              value={formData.confirmPassword}
                              onChange={handleChange}
                              className="pl-10 py-3"
                              disabled={isLoading}
                            />
                          </div>
                        </div>
                      </div>

                      <div className="flex items-start space-x-2">
                        <Checkbox
                          id="terms"
                          checked={acceptTerms}
                          onCheckedChange={(checked) => setAcceptTerms(!!checked)}
                          disabled={isLoading}
                        />
                        <label htmlFor="terms" className="text-sm text-slate-600 leading-tight">
                          Aceito os{" "}
                          <Link href="/termos" className="text-purple-600 hover:underline">termos de uso</Link>{" "}
                          e{" "}
                          <Link href="/privacidade" className="text-purple-600 hover:underline">política de privacidade</Link>
                        </label>
                      </div>

                      <Button
                        type="submit"
                        size="lg"
                        className="w-full bg-gradient-to-r from-purple-600 to-violet-600 hover:from-purple-700 hover:to-violet-700 text-white font-medium shadow-lg"
                        disabled={isLoading}
                      >
                        {isLoading ? (
                          <>
                            <div className="mr-2 h-5 w-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                            Criando sua conta...
                          </>
                        ) : (
                          "Criar conta grátis"
                        )}
                      </Button>

                      <p className="text-center text-sm text-slate-600">
                        Já tem uma conta?{" "}
                        <Link href="/login" className="text-purple-600 hover:underline font-medium">Fazer login</Link>
                      </p>
                    </form>
                  </CardContent>
                </Card>

                <div className="mt-4 text-center">
                  <Link href="/" className="inline-flex items-center text-sm text-slate-600 hover:text-slate-900">
                    <ArrowLeft className="h-4 w-4 mr-1" />
                    Voltar para o site
                  </Link>
                </div>
              </div>

              <div className="lg:col-span-2 order-1 lg:order-2 space-y-4">
                <Card className="p-5 bg-gradient-to-br from-purple-600 to-violet-700 text-white border-0 shadow-xl">
                  <div className="flex items-center gap-2 mb-3">
                    <Zap className="h-5 w-5" />
                    <h3 className="font-bold text-lg">Teste Grátis - 3 Dias</h3>
                  </div>
                  <p className="text-purple-100 text-sm mb-4">
                    Acesso completo a todas as funcionalidades sem compromisso. Sem cartão de crédito.
                  </p>
                  <div className="space-y-2.5">
                    {[
                      { icon: QrCode, text: "5 QR Codes dinâmicos" },
                      { icon: BarChart3, text: "5 campanhas com analytics" },
                      { icon: Link2, text: "Links dinâmicos editáveis" },
                      { icon: Users, text: "CRM de leads integrado" },
                      { icon: FileText, text: "Formulários de captura" },
                      { icon: Globe, text: "11 integrações disponíveis" },
                    ].map((item, i) => (
                      <div key={i} className="flex items-center gap-2.5">
                        <div className="w-6 h-6 rounded-full bg-white/20 flex items-center justify-center flex-shrink-0">
                          <item.icon className="h-3.5 w-3.5" />
                        </div>
                        <span className="text-sm">{item.text}</span>
                      </div>
                    ))}
                  </div>
                </Card>

                <Card className="p-5 border-slate-200">
                  <h3 className="font-semibold text-slate-900 text-sm mb-3">Após o teste, escolha seu plano:</h3>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between p-2.5 rounded-lg bg-blue-50 border border-blue-100">
                      <div className="flex items-center gap-2">
                        <Zap className="h-4 w-4 text-blue-600" />
                        <span className="text-sm font-medium text-blue-900">Start</span>
                      </div>
                      <span className="text-sm font-bold text-blue-600">R$ 49,90/mês</span>
                    </div>
                    <div className="flex items-center justify-between p-2.5 rounded-lg bg-purple-50 border border-purple-200">
                      <div className="flex items-center gap-2">
                        <Rocket className="h-4 w-4 text-purple-600" />
                        <span className="text-sm font-medium text-purple-900">Avançado</span>
                        <Badge className="bg-purple-600 text-white text-[10px] px-1.5 py-0 border-0">Popular</Badge>
                      </div>
                      <span className="text-sm font-bold text-purple-600">R$ 99,90/mês</span>
                    </div>
                    <div className="flex items-center justify-between p-2.5 rounded-lg bg-amber-50 border border-amber-200">
                      <div className="flex items-center gap-2">
                        <Crown className="h-4 w-4 text-amber-600" />
                        <span className="text-sm font-medium text-amber-900">Master Hub</span>
                      </div>
                      <span className="text-sm font-bold text-amber-600">R$ 199,90/mês</span>
                    </div>
                  </div>
                  <p className="text-[11px] text-slate-500 mt-3 text-center">
                    Cancele a qualquer momento. Sem multas ou taxas extras.
                  </p>
                </Card>

                <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                  <div className="flex items-start gap-2">
                    <CheckCircle className="h-5 w-5 text-green-600 flex-shrink-0 mt-0.5" />
                    <div>
                      <p className="text-sm font-medium text-green-900">Seus dados estão seguros</p>
                      <p className="text-xs text-green-700 mt-0.5">
                        Criptografia de ponta a ponta. Conformidade com LGPD.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
