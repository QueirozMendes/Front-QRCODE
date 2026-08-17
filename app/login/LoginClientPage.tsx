"use client"

import type React from "react"
import { useState, Suspense } from "react"
import Navigation from "@/components/Navigation"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Card } from "@/components/ui/card"
import { Mail, Lock, LogIn, AlertCircle, Eye, EyeOff, QrCode, CheckCircle } from "lucide-react"
import Link from "next/link"
import { useAuth } from "@/contexts/AuthContext"
import { useRouter, useSearchParams } from "next/navigation"
import { GoogleAuthButton } from "@/components/auth/GoogleAuth"

function LoginForm({ clerkPublishableKey }: { clerkPublishableKey?: string }) {
  const searchParams = useSearchParams()
  const verified = searchParams.get("verified") === "true"
  const authError = searchParams.get("error")
  const [formData, setFormData] = useState({
    email: "",
    password: "",
  })
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState(authError === "verification_failed" ? "Erro ao verificar email. Tente novamente." : "")
  const [isLoading, setIsLoading] = useState(false)
  const { login } = useAuth()
  const router = useRouter()

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
    setError("")
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    // Validação básica
    if (!formData.email || !formData.password) {
      setError("Por favor, preencha todos os campos")
      return
    }

    if (!formData.email.includes("@")) {
      setError("Por favor, insira um email válido")
      return
    }

    setIsLoading(true)
    setError("")

    try {
      const result = await login(formData.email, formData.password)

      if (result.success) {
        router.replace("/dashboard")
      } else {
        setError(result.error || "Erro ao fazer login. Tente novamente.")
        setIsLoading(false)
      }
    } catch (err) {
      setError("Erro ao processar login. Tente novamente.")
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-purple-50/30 relative overflow-hidden pt-16">
      <Navigation />

      {/* Decorative Background Elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-purple-200 rounded-full blur-3xl opacity-20 animate-float-gentle"></div>
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-violet-200 rounded-full blur-3xl opacity-20 animate-float-gentle-delayed"></div>
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-purple-100 rounded-full blur-3xl opacity-10"></div>
      </div>

      {/* Login Section */}
      <section className="relative py-12 sm:py-16 lg:py-20">
        <div className="container mx-auto px-4 sm:px-6">
          <div className="max-w-md mx-auto">
            {/* Header */}
            <div className="text-center mb-8">
              <div className="flex justify-center mb-6">
                <div className="w-16 h-16 bg-gradient-to-br from-purple-600 to-purple-700 rounded-2xl flex items-center justify-center animate-hover-lift shadow-lg">
                  <QrCode className="h-8 w-8 text-white" />
                </div>
              </div>
              <h1 className="text-3xl sm:text-4xl font-bold text-slate-900 mb-3 animate-fade-in-up">
                Bem-vindo de volta
              </h1>
              <p className="text-lg text-slate-600 animate-fade-in-up animation-delay-200">
                Faça login para acessar sua conta QR Flow
              </p>
            </div>

            {/* Login Form Card */}
            <Card className="p-6 sm:p-8 shadow-xl border border-slate-100 animate-fade-in-up animation-delay-400">
              <form onSubmit={handleSubmit} className="space-y-6">
                {verified && (
                  <div className="bg-green-50 border border-green-200 rounded-lg p-4 flex items-start space-x-3">
                    <CheckCircle className="h-5 w-5 text-green-600 flex-shrink-0 mt-0.5" />
                    <div>
                      <p className="text-sm font-semibold text-green-800">Email verificado com sucesso!</p>
                      <p className="text-xs text-green-700 mt-1">Sua conta foi ativada. Faca login para acessar o painel.</p>
                    </div>
                  </div>
                )}

                {error && (
                  <div className="bg-red-50 border border-red-200 rounded-lg p-4 flex items-start space-x-3 animate-shake">
                    <AlertCircle className="h-5 w-5 text-red-600 flex-shrink-0 mt-0.5" />
                    <p className="text-sm text-red-800">{error}</p>
                  </div>
                )}

                {/* Email Field */}
                <div>
                  <label htmlFor="email" className="block text-sm font-semibold text-slate-900 mb-2">
                    Email
                  </label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" />
                    <input
                      type="email"
                      id="email"
                      name="email"
                      value={formData.email}
                      onChange={handleInputChange}
                      disabled={isLoading}
                      className="w-full pl-11 pr-4 py-3 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                      placeholder="seu@email.com"
                    />
                  </div>
                </div>

                {/* Password Field */}
                <div>
                  <label htmlFor="password" className="block text-sm font-semibold text-slate-900 mb-2">
                    Senha
                  </label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" />
                    <input
                      type={showPassword ? "text" : "password"}
                      id="password"
                      name="password"
                      value={formData.password}
                      onChange={handleInputChange}
                      disabled={isLoading}
                      className="w-full pl-11 pr-12 py-3 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                      placeholder="••••••••"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      disabled={isLoading}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors disabled:cursor-not-allowed"
                    >
                      {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                    </button>
                  </div>
                </div>

                {/* Forgot Password Link */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center">
                    <input
                      id="remember"
                      type="checkbox"
                      disabled={isLoading}
                      className="h-4 w-4 text-purple-600 focus:ring-purple-500 border-slate-300 rounded disabled:opacity-50 disabled:cursor-not-allowed"
                    />
                    <label htmlFor="remember" className="ml-2 text-sm text-slate-600">
                      Lembrar-me
                    </label>
                  </div>
                  <Link
                    href="/recuperar-senha"
                    className="text-sm font-medium text-purple-600 hover:text-purple-700 transition-colors"
                  >
                    Esqueci a senha
                  </Link>
                </div>

                {/* Login Button */}
                <Button
                  type="submit"
                  size="lg"
                  disabled={isLoading}
                  className="w-full bg-gradient-to-r from-purple-600 to-violet-600 hover:from-purple-700 hover:to-violet-700 text-white font-medium shadow-lg hover:shadow-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isLoading ? (
                    <>
                      <div className="mr-2 h-5 w-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                      Entrando...
                    </>
                  ) : (
                    <>
                      <LogIn className="mr-2 h-5 w-5" />
                      Entrar
                    </>
                  )}
                </Button>
              </form>

              {/* Divider */}
              <div className="relative my-6">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-slate-200"></div>
                </div>
                <div className="relative flex justify-center text-sm">
                  <span className="px-4 bg-white text-slate-500 border-purple-200 font-medium">ou</span>
                </div>
              </div>

              {/* Google Login */}
              <div className="mb-6">
                <GoogleAuthButton publishableKey={clerkPublishableKey} label="Entrar com Google" />
              </div>

              {/* Sign Up Link */}
              <div className="text-center">
                <p className="text-sm text-slate-600">
                  Não tem uma conta?{" "}
                  <Link
                    href="/cadastro"
                    className="font-medium text-purple-600 hover:text-purple-700 transition-colors"
                  >
                    Cadastre-se gratuitamente
                  </Link>
                </p>
              </div>
            </Card>

            {/* Additional Info */}
            <div className="mt-8 text-center">
              <Badge variant="secondary" className="bg-purple-100 text-purple-800 border-purple-200 font-medium">
                Teste grátis por 7 dias • Sem cartão de crédito
              </Badge>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="relative bg-slate-900 text-white py-8 sm:py-12 mt-16 sm:mt-20">
        <div className="container mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 sm:gap-12">
            <div>
              <div className="flex items-center space-x-3 mb-4">
                <div className="w-8 h-8 bg-gradient-to-br from-purple-600 to-purple-700 rounded-lg flex items-center justify-center">
                  <QrCode className="h-5 w-5 text-white" />
                </div>
                <span className="text-lg font-bold">QR Flow</span>
              </div>
              <p className="text-slate-400 text-sm leading-relaxed">
                A plataforma mais completa de QR Codes dinâmicos do Brasil.
              </p>
            </div>

            <div>
              <h4 className="font-semibold mb-4 text-sm">Produtos</h4>
              <ul className="space-y-2 text-sm">
                <li>
                  <Link href="/produtos/qr-dinamicos" className="text-slate-400 hover:text-purple-300 transition-colors">
                    QR Codes Dinâmicos
                  </Link>
                </li>
                <li>
                  <Link href="/produtos/analytics" className="text-slate-400 hover:text-purple-300 transition-colors">
                    Analytics
                  </Link>
                </li>
                <li>
                  <Link href="/produtos/crm" className="text-slate-400 hover:text-purple-300 transition-colors">
                    CRM Integrado
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h4 className="font-semibold mb-4 text-sm">Recursos</h4>
              <ul className="space-y-2 text-sm">
                <li>
                  <Link href="/recursos/geracao" className="text-slate-400 hover:text-purple-300 transition-colors">
                    Geração de QR Codes
                  </Link>
                </li>
                <li>
                  <Link href="/recursos/rastreamento" className="text-slate-400 hover:text-purple-300 transition-colors">
                    Rastreamento
                  </Link>
                </li>
                <li>
                  <Link href="/recursos/campanhas" className="text-slate-400 hover:text-purple-300 transition-colors">
                    Campanhas
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h4 className="font-semibold mb-4 text-sm">Empresa</h4>
              <ul className="space-y-2 text-sm">
                <li>
                  <Link href="/suporte" className="text-slate-400 hover:text-purple-300 transition-colors">
                    Suporte
                  </Link>
                </li>
                <li>
                  <Link href="/precos" className="text-slate-400 hover:text-purple-300 transition-colors">
                    Preços
                  </Link>
                </li>
                <li>
                  <Link href="/suporte" className="text-slate-400 hover:text-purple-300 transition-colors">
                    Contato
                  </Link>
                </li>
              </ul>
            </div>
          </div>

          <div className="border-t border-slate-800 mt-8 sm:mt-12 pt-6 sm:pt-8 text-center text-sm text-slate-400">
            <p>&copy; 2026 QR Flow. Todos os direitos reservados.</p>
          </div>
        </div>
      </footer>
    </div>
  )
}

export default function LoginClientPage({ clerkPublishableKey }: { clerkPublishableKey?: string }) {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="h-8 w-8 border-2 rounded-full animate-spin" style={{ borderColor: "#a78bfa", borderTopColor: "transparent" }} />
      </div>
    }>
      <LoginForm clerkPublishableKey={clerkPublishableKey} />
    </Suspense>
  )
}
