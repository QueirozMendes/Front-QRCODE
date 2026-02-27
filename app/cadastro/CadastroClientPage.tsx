"use client"

import type React from "react"
import { useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Checkbox } from "@/components/ui/checkbox"
import {
  QrCode, Mail, Lock, User, CheckCircle, AlertCircle,
  Eye, EyeOff, Shield, Sparkles, BarChart3, Zap, ArrowRight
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
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-950 via-purple-950 to-slate-950 p-4">
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl"></div>
          <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-violet-500/10 rounded-full blur-3xl"></div>
        </div>
        <div className="relative w-full max-w-md text-center">
          <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-3xl p-10 shadow-2xl">
            <div className="w-20 h-20 rounded-2xl flex items-center justify-center mx-auto mb-6" style={{background: needsConfirmation ? 'linear-gradient(135deg, #7c3aed, #a855f7)' : 'linear-gradient(135deg, #10b981, #34d399)'}}>
              {needsConfirmation ? (
                <Mail className="h-10 w-10 text-white" />
              ) : (
                <CheckCircle className="h-10 w-10 text-white" />
              )}
            </div>
            <h2 className="text-2xl font-bold text-white mb-3">
              {needsConfirmation ? "Verifique seu email" : "Conta criada com sucesso!"}
            </h2>
            <p className="text-slate-300 mb-6 leading-relaxed">
              {needsConfirmation
                ? <>Enviamos um link de confirmação para <span className="text-purple-300 font-medium">{formData.email}</span>. Clique no link para ativar sua conta.</>
                : "Seu período de teste grátis de 7 dias foi ativado."
              }
            </p>
            <div className="bg-purple-500/10 border border-purple-500/20 rounded-xl p-4 mb-6">
              <p className="text-sm text-purple-200 leading-relaxed">
                {needsConfirmation
                  ? "Após confirmar seu email, faça login para acessar seu painel com 5 QR Codes, 5 campanhas, analytics completo e integrações."
                  : <><strong>Incluído no seu teste:</strong> 5 QR Codes, 5 campanhas, analytics completo, formulários e integrações.</>
                }
              </p>
            </div>
            {needsConfirmation ? (
              <Link href="/login">
                <Button size="lg" className="w-full bg-gradient-to-r from-purple-600 to-violet-600 hover:from-purple-500 hover:to-violet-500 text-white font-semibold rounded-xl h-12 shadow-lg shadow-purple-500/25">
                  Ir para o login
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </Link>
            ) : (
              <div className="flex items-center justify-center gap-2 text-slate-400">
                <div className="h-4 w-4 border-2 border-purple-400 border-t-transparent rounded-full animate-spin" />
                <p className="text-sm">Redirecionando para o painel...</p>
              </div>
            )}
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen flex">
      <div className="hidden lg:flex lg:w-[480px] xl:w-[520px] flex-col justify-between relative overflow-hidden bg-gradient-to-br from-purple-700 via-violet-700 to-purple-900">
        <div className="absolute inset-0">
          <div className="absolute top-0 right-0 w-80 h-80 bg-white/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/3"></div>
          <div className="absolute bottom-0 left-0 w-96 h-96 bg-purple-400/10 rounded-full blur-3xl translate-y-1/3 -translate-x-1/4"></div>
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 bg-violet-400/10 rounded-full blur-2xl"></div>
        </div>

        <div className="relative z-10 flex flex-col justify-between h-full p-10 xl:p-12">
          <div>
            <Link href="/" className="inline-flex items-center gap-3 mb-16 group">
              <div className="w-11 h-11 bg-white/15 backdrop-blur-sm rounded-xl flex items-center justify-center border border-white/20 group-hover:bg-white/20 transition-colors">
                <QrCode className="h-6 w-6 text-white" />
              </div>
              <span className="text-xl font-bold text-white">QR Flow</span>
            </Link>

            <div className="space-y-6">
              <div>
                <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-sm rounded-full px-4 py-1.5 border border-white/10 mb-6">
                  <Sparkles className="h-3.5 w-3.5 text-purple-200" />
                  <span className="text-xs font-medium text-purple-100 tracking-wide uppercase">Teste grátis por 7 dias</span>
                </div>
                <h2 className="text-3xl xl:text-4xl font-bold text-white leading-tight mb-4">
                  Crie QR Codes que <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-200 to-pink-200">vendem mais</span>
                </h2>
                <p className="text-purple-100/80 text-base leading-relaxed">
                  A plataforma mais completa de QR Codes dinâmicos do Brasil. Analytics em tempo real, integrações e muito mais.
                </p>
              </div>

              <div className="space-y-4 pt-4">
                {[
                  { icon: QrCode, title: "8 tipos de QR Code", desc: "URL, vCard, WiFi, WhatsApp, Pix e mais" },
                  { icon: BarChart3, title: "Analytics completo", desc: "Scans, localização, dispositivos em tempo real" },
                  { icon: Zap, title: "Automações inteligentes", desc: "Notificações, CRM e integrações automáticas" },
                ].map((item, i) => (
                  <div key={i} className="flex items-start gap-4 group">
                    <div className="w-10 h-10 rounded-xl bg-white/10 backdrop-blur-sm border border-white/10 flex items-center justify-center flex-shrink-0 group-hover:bg-white/15 transition-colors">
                      <item.icon className="h-5 w-5 text-purple-200" />
                    </div>
                    <div>
                      <p className="text-white font-semibold text-sm">{item.title}</p>
                      <p className="text-purple-200/70 text-sm">{item.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="space-y-6 pt-8">
            <div className="bg-white/5 backdrop-blur-sm rounded-2xl p-5 border border-white/10">
              <div className="flex items-center gap-3 mb-3">
                <div className="flex -space-x-2">
                  {["bg-purple-400", "bg-pink-400", "bg-violet-400"].map((color, i) => (
                    <div key={i} className={`w-8 h-8 rounded-full ${color} border-2 border-purple-800 flex items-center justify-center`}>
                      <User className="h-3.5 w-3.5 text-white" />
                    </div>
                  ))}
                </div>
                <div className="flex gap-0.5">
                  {[...Array(5)].map((_, i) => (
                    <svg key={i} className="w-3.5 h-3.5 text-yellow-400 fill-current" viewBox="0 0 20 20"><path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" /></svg>
                  ))}
                </div>
              </div>
              <p className="text-purple-100/90 text-sm leading-relaxed italic">
                &ldquo;Aumentamos 340% os leads com os QR Codes dinâmicos do QR Flow. A melhor ferramenta do mercado.&rdquo;
              </p>
              <p className="text-purple-200/60 text-xs mt-2 font-medium">Maria Silva, Diretora de Marketing</p>
            </div>

            <div className="flex items-center gap-2 text-purple-200/60 text-xs">
              <Shield className="h-3.5 w-3.5" />
              <span>Dados protegidos com criptografia. Conformidade LGPD.</span>
            </div>
          </div>
        </div>
      </div>

      <div className="flex-1 flex items-center justify-center bg-slate-50 relative">
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute -top-40 -right-40 w-80 h-80 bg-purple-100 rounded-full blur-3xl opacity-50"></div>
          <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-violet-100 rounded-full blur-3xl opacity-50"></div>
        </div>

        <div className="relative w-full max-w-[460px] mx-auto px-6 py-10 sm:px-8">
          <div className="lg:hidden text-center mb-8">
            <Link href="/" className="inline-flex items-center gap-2.5 mb-4">
              <div className="w-10 h-10 bg-gradient-to-br from-purple-600 to-violet-600 rounded-xl flex items-center justify-center shadow-lg shadow-purple-200">
                <QrCode className="h-5 w-5 text-white" />
              </div>
              <span className="text-xl font-bold text-slate-900">QR Flow</span>
            </Link>
          </div>

          <div className="mb-8">
            <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 mb-2">Crie sua conta grátis</h1>
            <p className="text-slate-500">Comece com 7 dias de acesso completo. Sem cartão de crédito.</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            {error && (
              <div className="bg-red-50 border border-red-200 rounded-xl p-3.5 flex items-start gap-2.5">
                <AlertCircle className="h-5 w-5 text-red-500 flex-shrink-0 mt-0.5" />
                <p className="text-sm text-red-700">{error}</p>
              </div>
            )}

            <div className="space-y-1.5">
              <Label htmlFor="name" className="text-sm font-medium text-slate-700">Nome completo</Label>
              <div className="relative">
                <User className="absolute left-3.5 top-1/2 -translate-y-1/2 h-[18px] w-[18px] text-slate-400" />
                <Input
                  id="name"
                  name="name"
                  type="text"
                  placeholder="Seu nome completo"
                  value={formData.name}
                  onChange={handleChange}
                  className="pl-11 h-12 rounded-xl border-slate-200 bg-white text-base focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500 transition-all"
                  disabled={isLoading}
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="email" className="text-sm font-medium text-slate-700">Email profissional</Label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 h-[18px] w-[18px] text-slate-400" />
                <Input
                  id="email"
                  name="email"
                  type="email"
                  placeholder="seu@empresa.com.br"
                  value={formData.email}
                  onChange={handleChange}
                  className="pl-11 h-12 rounded-xl border-slate-200 bg-white text-base focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500 transition-all"
                  disabled={isLoading}
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label htmlFor="password" className="text-sm font-medium text-slate-700">Senha</Label>
                <div className="relative">
                  <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 h-[18px] w-[18px] text-slate-400" />
                  <Input
                    id="password"
                    name="password"
                    type={showPassword ? "text" : "password"}
                    placeholder="Min. 6 caracteres"
                    value={formData.password}
                    onChange={handleChange}
                    className="pl-11 pr-10 h-12 rounded-xl border-slate-200 bg-white text-base focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500 transition-all"
                    disabled={isLoading}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="confirmPassword" className="text-sm font-medium text-slate-700">Confirmar</Label>
                <div className="relative">
                  <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 h-[18px] w-[18px] text-slate-400" />
                  <Input
                    id="confirmPassword"
                    name="confirmPassword"
                    type="password"
                    placeholder="Repita a senha"
                    value={formData.confirmPassword}
                    onChange={handleChange}
                    className="pl-11 h-12 rounded-xl border-slate-200 bg-white text-base focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500 transition-all"
                    disabled={isLoading}
                  />
                </div>
              </div>
            </div>

            <div className="flex items-start gap-2.5 pt-1">
              <Checkbox
                id="terms"
                checked={acceptTerms}
                onCheckedChange={(checked) => setAcceptTerms(!!checked)}
                disabled={isLoading}
                className="mt-0.5 border-slate-300 data-[state=checked]:bg-purple-600 data-[state=checked]:border-purple-600"
              />
              <label htmlFor="terms" className="text-sm text-slate-500 leading-snug">
                Aceito os{" "}
                <Link href="/termos" className="text-purple-600 hover:text-purple-700 underline underline-offset-2">termos de uso</Link>{" "}
                e{" "}
                <Link href="/privacidade" className="text-purple-600 hover:text-purple-700 underline underline-offset-2">política de privacidade</Link>
              </label>
            </div>

            <Button
              type="submit"
              size="lg"
              className="w-full h-12 bg-gradient-to-r from-purple-600 to-violet-600 hover:from-purple-500 hover:to-violet-500 text-white font-semibold rounded-xl shadow-lg shadow-purple-500/25 hover:shadow-purple-500/40 transition-all text-base"
              disabled={isLoading}
            >
              {isLoading ? (
                <>
                  <div className="mr-2 h-5 w-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  Criando sua conta...
                </>
              ) : (
                <>
                  Criar conta grátis
                  <ArrowRight className="ml-2 h-4 w-4" />
                </>
              )}
            </Button>
          </form>

          <div className="mt-6 text-center">
            <p className="text-sm text-slate-500">
              Já tem uma conta?{" "}
              <Link href="/login" className="text-purple-600 hover:text-purple-700 font-semibold transition-colors">
                Fazer login
              </Link>
            </p>
          </div>

          <div className="mt-8 pt-6 border-t border-slate-200">
            <div className="flex items-center justify-center gap-6 text-xs text-slate-400">
              <div className="flex items-center gap-1.5">
                <Shield className="h-3.5 w-3.5" />
                <span>Dados seguros</span>
              </div>
              <div className="flex items-center gap-1.5">
                <CheckCircle className="h-3.5 w-3.5" />
                <span>LGPD compliant</span>
              </div>
              <div className="flex items-center gap-1.5">
                <Sparkles className="h-3.5 w-3.5" />
                <span>7 dias grátis</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
