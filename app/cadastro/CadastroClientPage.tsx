"use client"

import type React from "react"
import { useState, useEffect, Suspense } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Checkbox } from "@/components/ui/checkbox"
import {
  QrCode, Mail, Lock, User, CheckCircle, AlertCircle,
  Eye, EyeOff, Shield, Sparkles, BarChart3, Zap, ArrowRight, Users, Ticket,
  Phone, Crown, CreditCard
} from "lucide-react"
import { useAuth } from "@/contexts/AuthContext"
import { GoogleAuthButton } from "@/components/auth/GoogleAuth"

const PLAN_LABELS: Record<string, string> = {
  start: "Start",
  avancado: "Avançado",
  master_hub: "Master Hub",
}

const PLAN_PRICES_DISPLAY: Record<string, { monthly: number; yearly: number }> = {
  start: { monthly: 29, yearly: 290 },
  avancado: { monthly: 79, yearly: 790 },
  master_hub: { monthly: 199, yearly: 1990 },
}

function CadastroForm({ clerkPublishableKey }: { clerkPublishableKey?: string }) {
  const router = useRouter()
  const searchParams = useSearchParams()
  const { login } = useAuth()
  const inviteFromUrl = searchParams.get("invite") || ""
  const planFromUrl = searchParams.get("plan") || ""
  const cycleFromUrl = (searchParams.get("cycle") || "monthly") as "monthly" | "yearly"
  const modeFromUrl = searchParams.get("mode") || ""
  const isCheckoutMode = modeFromUrl === "checkout" && PLAN_LABELS[planFromUrl]
  const isTrialModeWithPlan = modeFromUrl === "trial" && PLAN_LABELS[planFromUrl]
  const planLabel = PLAN_LABELS[planFromUrl] || ""
  const planPrice = PLAN_PRICES_DISPLAY[planFromUrl]?.[cycleFromUrl] || 0
  const cycleLabel = cycleFromUrl === "monthly" ? "/mês" : "/ano"
  const [redirectingToCheckout, setRedirectingToCheckout] = useState(false)
  const [payMethod, setPayMethod] = useState<"pix" | "cartao" | "boleto" | "mercadopago">("pix")
  const [cpf, setCpf] = useState("")
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
    confirmPassword: "",
    inviteCode: inviteFromUrl,
  })
  const [acceptTerms, setAcceptTerms] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [success, setSuccess] = useState(false)
  const [needsConfirmation, setNeedsConfirmation] = useState(false)
  const [inviteInfo, setInviteInfo] = useState<{ email: string; role: string; owner_name: string } | null>(null)
  const [inviteValidating, setInviteValidating] = useState(false)

  useEffect(() => {
    if (inviteFromUrl) {
      validateInviteCode(inviteFromUrl)
    }
  }, [inviteFromUrl])

  const validateInviteCode = async (code: string) => {
    if (!code.trim()) {
      setInviteInfo(null)
      return
    }
    setInviteValidating(true)
    try {
      const res = await fetch(`/api/teams/accept?code=${code.trim()}`)
      const data = await res.json()
      if (data.valid) {
        setInviteInfo(data.invite)
        if (data.invite.email && !formData.email) {
          setFormData(prev => ({ ...prev, email: data.invite.email }))
        }
      } else {
        setInviteInfo(null)
      }
    } catch {
      setInviteInfo(null)
    } finally {
      setInviteValidating(false)
    }
  }

  const maskPhone = (value: string) => {
    const digits = value.replace(/\D/g, "").slice(0, 11)
    if (digits.length <= 2) return digits
    if (digits.length <= 6) return `(${digits.slice(0, 2)}) ${digits.slice(2)}`
    if (digits.length <= 10) return `(${digits.slice(0, 2)}) ${digits.slice(2, 6)}-${digits.slice(6)}`
    return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target
    let maskedValue = value
    if (name === "phone") maskedValue = maskPhone(value)
    setFormData((prev) => ({ ...prev, [name]: maskedValue }))
    setError("")
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")

    if (!formData.name.trim() || !formData.email.trim() || !formData.phone.trim() || !formData.password || !formData.confirmPassword) {
      setError("Por favor, preencha todos os campos obrigatórios")
      return
    }

    if (formData.name.trim().length < 2) {
      setError("Digite seu nome completo")
      return
    }

    if (formData.phone.replace(/\D/g, "").length < 10) {
      setError("Digite um telefone válido com DDD. Ex: (11) 99999-9999")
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

    const cpfDigits = cpf.replace(/\D/g, "")
    if (isCheckoutMode && payMethod !== "mercadopago" && cpfDigits.length !== 11 && cpfDigits.length !== 14) {
      setError("Informe um CPF (11 dígitos) ou CNPJ (14 dígitos) válido para pagar com Pix, cartão ou boleto")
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
          phone: formData.phone.trim(),
          password: formData.password,
          inviteCode: formData.inviteCode.trim() || undefined,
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
        if (formData.inviteCode.trim()) {
          try {
            const token = typeof window !== "undefined" ? sessionStorage.getItem("qrflow_token") : null

            await fetch("/api/teams/accept", {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
                ...(token ? { "Authorization": `Bearer ${token}` } : {}),
              },
              body: JSON.stringify({
                invite_code: formData.inviteCode.trim(),
                user_id: result.user?.id,
                user_email: formData.email.trim().toLowerCase(),
              }),
            })
          } catch (inviteErr) {
            console.error("Invite accept error:", inviteErr)
          }
        }

        if (isCheckoutMode) {
          setRedirectingToCheckout(true)
          try {
            const token = typeof window !== "undefined" ? sessionStorage.getItem("qrflow_token") : null
            const isAsaas = payMethod !== "mercadopago"
            const checkoutRes = await fetch(
              isAsaas ? "/api/asaas/create-payment" : "/api/mercadopago/create-preference",
              {
                method: "POST",
                headers: {
                  "Content-Type": "application/json",
                  ...(token ? { Authorization: `Bearer ${token}` } : {}),
                },
                body: JSON.stringify({
                  planType: planFromUrl,
                  billingCycle: cycleFromUrl,
                  ...(isAsaas ? { method: payMethod, cpf: cpf.trim() } : {}),
                }),
              }
            )
            const checkoutData = await checkoutRes.json()
            const redirectUrl = isAsaas ? checkoutData.invoiceUrl : checkoutData.initPoint
            if (checkoutRes.ok && redirectUrl) {
              window.location.href = redirectUrl
              return
            }
            console.error("Checkout error:", checkoutData)
            // Surface the failure to the user instead of silently bouncing.
            setSuccess(false)
            setRedirectingToCheckout(false)
            setIsLoading(false)
            setError(
              (checkoutData?.error
                ? `Sua conta foi criada, mas houve um problema ao abrir o pagamento: ${checkoutData.error}. Você já pode acessar o painel — abriremos o checkout em "Assinaturas" em alguns segundos.`
                : "Sua conta foi criada, mas não foi possível abrir o pagamento. Você será redirecionado para o painel de assinaturas em alguns segundos.")
            )
            setTimeout(() => router.push("/dashboard/assinaturas"), 4000)
            return
          } catch (checkoutErr) {
            console.error("Checkout redirect error:", checkoutErr)
            setSuccess(false)
            setRedirectingToCheckout(false)
            setIsLoading(false)
            setError(
              "Sua conta foi criada com sucesso, mas houve falha de conexão ao abrir o checkout. Vamos te levar para a área de assinaturas para finalizar."
            )
            setTimeout(() => router.push("/dashboard/assinaturas"), 3000)
            return
          }
        }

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
      <div className="min-h-screen flex items-center justify-center p-4" style={{ background: "linear-gradient(135deg, #0f172a 0%, #3b0764 50%, #0f172a 100%)" }}>
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-1/4 left-1/4 w-96 h-96 rounded-full blur-3xl" style={{ background: "rgba(168,85,247,0.1)" }}></div>
          <div className="absolute bottom-1/4 right-1/4 w-96 h-96 rounded-full blur-3xl" style={{ background: "rgba(139,92,246,0.1)" }}></div>
        </div>
        <div className="relative w-full max-w-md text-center">
          <div className="rounded-3xl p-10 shadow-2xl" style={{ background: "rgba(255,255,255,0.05)", backdropFilter: "blur(20px)", border: "1px solid rgba(255,255,255,0.1)" }}>
            <div className="w-20 h-20 rounded-2xl flex items-center justify-center mx-auto mb-6" style={{ background: needsConfirmation ? "linear-gradient(135deg, #7c3aed, #a855f7)" : "linear-gradient(135deg, #10b981, #34d399)" }}>
              {needsConfirmation ? (
                <Mail className="h-10 w-10 text-white" />
              ) : (
                <CheckCircle className="h-10 w-10 text-white" />
              )}
            </div>
            <h2 className="text-2xl font-bold text-white mb-3">
              {needsConfirmation
                ? "Verifique seu email"
                : redirectingToCheckout
                  ? "Conta criada! Abrindo pagamento..."
                  : "Conta criada com sucesso!"}
            </h2>
            <p className="text-slate-300 mb-6 leading-relaxed">
              {needsConfirmation
                ? <>Enviamos um link de confirmação para <span style={{ color: "#c4b5fd", fontWeight: 500 }}>{formData.email}</span>. Clique no link para ativar sua conta.</>
                : redirectingToCheckout
                  ? <>Estamos te levando para o pagamento para finalizar a assinatura do plano <strong style={{ color: "#c4b5fd" }}>{planLabel}</strong>.</>
                  : "Seu período de teste grátis de 7 dias foi ativado."
              }
            </p>
            <div className="rounded-xl p-4 mb-6" style={{ background: "rgba(168,85,247,0.1)", border: "1px solid rgba(168,85,247,0.2)" }}>
              <p className="text-sm leading-relaxed" style={{ color: "#e9d5ff" }}>
                {needsConfirmation
                  ? "Após confirmar seu email, faça login para acessar seu painel com 5 QR Codes, 5 campanhas, analytics completo e integrações."
                  : redirectingToCheckout
                    ? <>📄 Após o pagamento, enviaremos automaticamente o <strong>contrato de assinatura</strong> para o seu e-mail.</>
                    : <><strong>Incluído no seu teste:</strong> 5 QR Codes, 5 campanhas, analytics completo, formulários e integrações.</>
                }
              </p>
            </div>
            {needsConfirmation ? (
              <Link href="/login">
                <Button size="lg" className="w-full text-white font-semibold rounded-xl h-12" style={{ background: "linear-gradient(to right, #7c3aed, #8b5cf6)", boxShadow: "0 10px 25px rgba(124,58,237,0.25)" }}>
                  Ir para o login
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </Link>
            ) : (
              <div className="flex items-center justify-center gap-2" style={{ color: "#94a3b8" }}>
                <div className="h-4 w-4 border-2 rounded-full animate-spin" style={{ borderColor: "#a78bfa", borderTopColor: "transparent" }} />
                <p className="text-sm">
                  {redirectingToCheckout ? "Redirecionando para o pagamento..." : "Redirecionando para o painel..."}
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen flex flex-col lg:flex-row">
      <aside className="cadastro-sidebar" style={{ position: 'relative', overflow: 'hidden', flexShrink: 0, width: 520 }}>
        <div style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, background: 'linear-gradient(135deg, #6d28d9 0%, #5b21b6 40%, #581c87 100%)', zIndex: 0 }} aria-hidden="true" />
        <div style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, pointerEvents: 'none', zIndex: 1 }} aria-hidden="true">
          <div style={{ position: 'absolute', top: 0, right: 0, width: 320, height: 320, background: 'rgba(255,255,255,0.05)', borderRadius: '50%', filter: 'blur(48px)', transform: 'translate(30%, -50%)' }} />
          <div style={{ position: 'absolute', bottom: 0, left: 0, width: 384, height: 384, background: 'rgba(192,132,252,0.1)', borderRadius: '50%', filter: 'blur(48px)', transform: 'translate(-25%, 30%)' }} />
        </div>

        <div style={{ position: 'relative', zIndex: 2, padding: '2.5rem 3rem', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', height: '100%' }}>
          <div>
            <Link href="/" className="inline-flex items-center gap-3 mb-16 group">
              <div className="w-11 h-11 rounded-xl flex items-center justify-center" style={{ background: "rgba(255,255,255,0.15)", border: "1px solid rgba(255,255,255,0.2)" }}>
                <QrCode className="h-6 w-6 text-white" />
              </div>
              <span className="text-xl font-bold text-white">QR Flow</span>
            </Link>

            <div className="space-y-6">
              <div>
                <div className="inline-flex items-center gap-2 rounded-full px-4 py-1.5 mb-6" style={{ background: "rgba(255,255,255,0.1)", border: "1px solid rgba(255,255,255,0.1)" }}>
                  <Sparkles className="h-3.5 w-3.5" style={{ color: "#e9d5ff" }} />
                  <span className="text-xs font-medium tracking-wide uppercase" style={{ color: "#ede9fe" }}>Teste grátis por 7 dias</span>
                </div>
                <h2 className="text-3xl xl:text-4xl font-bold text-white leading-tight mb-4">
                  Crie QR Codes que{" "}
                  <span style={{ background: "linear-gradient(to right, #e9d5ff, #fbcfe8)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>
                    vendem mais
                  </span>
                </h2>
                <p className="text-base leading-relaxed" style={{ color: "rgba(237,233,254,0.8)" }}>
                  A plataforma mais completa de QR Codes dinâmicos do Brasil. Analytics em tempo real, integrações e muito mais.
                </p>
              </div>

              <div className="space-y-4 pt-4">
                {[
                  { icon: QrCode, title: "8 tipos de QR Code", desc: "URL, vCard, WiFi, WhatsApp, Pix e mais" },
                  { icon: BarChart3, title: "Analytics completo", desc: "Scans, localização, dispositivos em tempo real" },
                  { icon: Zap, title: "Automações inteligentes", desc: "Notificações, CRM e integrações automáticas" },
                ].map((item, i) => (
                  <div key={i} className="flex items-start gap-4">
                    <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0" style={{ background: "rgba(255,255,255,0.1)", border: "1px solid rgba(255,255,255,0.1)" }}>
                      <item.icon className="h-5 w-5" style={{ color: "#e9d5ff" }} />
                    </div>
                    <div>
                      <p className="text-white font-semibold text-sm">{item.title}</p>
                      <p className="text-sm" style={{ color: "rgba(221,214,254,0.7)" }}>{item.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="space-y-6 pt-8">
            <div className="rounded-2xl p-5" style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)" }}>
              <div className="flex items-center gap-3 mb-3">
                <div className="flex -space-x-2">
                  {["#c084fc", "#f472b6", "#a78bfa"].map((color, i) => (
                    <div key={i} className="w-8 h-8 rounded-full flex items-center justify-center" style={{ background: color, border: "2px solid #581c87" }}>
                      <User className="h-3.5 w-3.5 text-white" />
                    </div>
                  ))}
                </div>
                <div className="flex gap-0.5">
                  {[...Array(5)].map((_, i) => (
                    <svg key={i} className="w-3.5 h-3.5" style={{ color: "#facc15", fill: "currentColor" }} viewBox="0 0 20 20"><path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" /></svg>
                  ))}
                </div>
              </div>
              <p className="text-sm leading-relaxed italic" style={{ color: "rgba(237,233,254,0.9)" }}>
                &ldquo;Aumentamos 340% os leads com os QR Codes dinâmicos do QR Flow. A melhor ferramenta do mercado.&rdquo;
              </p>
              <p className="text-xs mt-2 font-medium" style={{ color: "rgba(221,214,254,0.6)" }}>Maria Silva, Diretora de Marketing</p>
            </div>

            <div className="flex items-center gap-2 text-xs" style={{ color: "rgba(221,214,254,0.6)" }}>
              <Shield className="h-3.5 w-3.5" />
              <span>Dados protegidos com criptografia. Conformidade LGPD.</span>
            </div>
          </div>
        </div>
      </aside>

      <div className="flex-1 flex items-center justify-center relative" style={{ background: "#f8fafc" }}>
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute -top-40 -right-40 w-80 h-80 rounded-full blur-3xl" style={{ background: "rgba(243,232,255,0.5)" }}></div>
          <div className="absolute -bottom-40 -left-40 w-80 h-80 rounded-full blur-3xl" style={{ background: "rgba(237,233,254,0.5)" }}></div>
        </div>

        <div className="relative w-full max-w-[460px] mx-auto px-6 py-10 sm:px-8">
          <div className="lg:hidden text-center mb-8">
            <Link href="/" className="inline-flex items-center gap-2.5 mb-4">
              <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: "linear-gradient(135deg, #7c3aed, #8b5cf6)", boxShadow: "0 4px 14px rgba(192,132,252,0.3)" }}>
                <QrCode className="h-5 w-5 text-white" />
              </div>
              <span className="text-xl font-bold" style={{ color: "#0f172a" }}>QR Flow</span>
            </Link>
          </div>

          <div className="mb-6">
            <h1 className="text-2xl sm:text-3xl font-bold mb-2" style={{ color: "#0f172a" }}>
              {inviteInfo
                ? "Aceite o convite"
                : isCheckoutMode
                  ? "Crie sua conta para assinar"
                  : isTrialModeWithPlan
                    ? "Crie sua conta para começar"
                    : "Crie sua conta grátis"}
            </h1>
            <p style={{ color: "#64748b" }}>
              {inviteInfo
                ? "Crie sua conta para entrar na equipe."
                : isCheckoutMode
                  ? `Após criar a conta, você será direcionado para finalizar o pagamento do plano ${planLabel}.`
                  : isTrialModeWithPlan
                    ? `7 dias grátis no plano ${planLabel}. Sem cartão de crédito agora.`
                    : "Comece com 7 dias de acesso completo. Sem cartão de crédito."}
            </p>
          </div>

          {(isCheckoutMode || isTrialModeWithPlan) && (
            <div
              className="mb-6 rounded-2xl p-4 border-2"
              style={{
                background: isCheckoutMode
                  ? "linear-gradient(135deg, #faf5ff, #ede9fe)"
                  : "linear-gradient(135deg, #f0fdf4, #ecfccb)",
                borderColor: isCheckoutMode ? "#c084fc" : "#86efac",
              }}
            >
              <div className="flex items-start gap-3">
                <div
                  className="w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0"
                  style={{
                    background: isCheckoutMode
                      ? "linear-gradient(135deg, #7c3aed, #a855f7)"
                      : "linear-gradient(135deg, #10b981, #34d399)",
                  }}
                >
                  {isCheckoutMode ? (
                    <CreditCard className="h-5 w-5 text-white" />
                  ) : (
                    <Sparkles className="h-5 w-5 text-white" />
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1 flex-wrap">
                    <span className="text-xs font-bold uppercase tracking-wider" style={{ color: isCheckoutMode ? "#6d28d9" : "#15803d" }}>
                      {isCheckoutMode ? "Assinatura imediata" : "Teste grátis"}
                    </span>
                    <span
                      className="text-[10px] font-bold px-2 py-0.5 rounded-full"
                      style={{
                        background: isCheckoutMode ? "#7c3aed" : "#10b981",
                        color: "white",
                      }}
                    >
                      Plano {planLabel}
                    </span>
                  </div>
                  <p className="text-sm font-semibold" style={{ color: "#0f172a" }}>
                    {isCheckoutMode ? (
                      <>R$ {planPrice.toLocaleString("pt-BR")}<span className="font-normal text-slate-500">{cycleLabel}</span> · Pix, cartão ou boleto</>
                    ) : (
                      <>7 dias grátis · Depois R$ {planPrice.toLocaleString("pt-BR")}<span className="font-normal text-slate-500">{cycleLabel}</span></>
                    )}
                  </p>
                  <p className="text-xs mt-1" style={{ color: "#64748b" }}>
                    {isCheckoutMode
                      ? "📄 Você receberá o contrato de assinatura por e-mail logo após o pagamento."
                      : "Cancele quando quiser, sem multa."}
                  </p>
                </div>
              </div>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            {inviteInfo && (
              <div className="flex items-start gap-3 rounded-xl p-4" style={{ background: "#f0fdf4", border: "1px solid #bbf7d0" }}>
                <Users className="h-5 w-5 flex-shrink-0 mt-0.5" style={{ color: "#16a34a" }} />
                <div>
                  <p className="text-sm font-semibold" style={{ color: "#15803d" }}>Convite de equipe</p>
                  <p className="text-xs mt-1" style={{ color: "#166534" }}>
                    <strong>{inviteInfo.owner_name}</strong> convidou voce como <strong>{inviteInfo.role === "admin" ? "Administrador" : inviteInfo.role === "viewer" ? "Visualizador" : "Membro"}</strong>
                  </p>
                </div>
              </div>
            )}

            {error && (
              <div className="flex items-start gap-2.5 rounded-xl p-3.5" style={{ background: "#fef2f2", border: "1px solid #fecaca" }}>
                <AlertCircle className="h-5 w-5 flex-shrink-0 mt-0.5" style={{ color: "#ef4444" }} />
                <p className="text-sm" style={{ color: "#b91c1c" }}>{error}</p>
              </div>
            )}

            <div className="space-y-1.5">
              <Label htmlFor="name" className="text-sm font-medium" style={{ color: "#334155" }}>Nome completo</Label>
              <div className="relative">
                <User className="absolute left-3.5 top-1/2 -translate-y-1/2 h-[18px] w-[18px]" style={{ color: "#94a3b8" }} />
                <Input
                  id="name"
                  name="name"
                  type="text"
                  autoComplete="name"
                  placeholder="Seu nome completo"
                  value={formData.name}
                  onChange={handleChange}
                  disabled={isLoading}
                  style={{ paddingLeft: "2.75rem", height: "3rem", borderRadius: "0.75rem", border: "1px solid #e2e8f0", background: "#fff", fontSize: "1rem" }}
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="email" className="text-sm font-medium" style={{ color: "#334155" }}>Email profissional</Label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 h-[18px] w-[18px]" style={{ color: "#94a3b8" }} />
                <Input
                  id="email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  placeholder="seu@empresa.com.br"
                  value={formData.email}
                  onChange={handleChange}
                  disabled={isLoading}
                  style={{ paddingLeft: "2.75rem", height: "3rem", borderRadius: "0.75rem", border: "1px solid #e2e8f0", background: "#fff", fontSize: "1rem" }}
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="phone" className="text-sm font-medium" style={{ color: "#334155" }}>
                Telefone / WhatsApp <span style={{ color: "#ef4444" }}>*</span>
              </Label>
              <div className="relative">
                <Phone className="absolute left-3.5 top-1/2 -translate-y-1/2 h-[18px] w-[18px]" style={{ color: "#94a3b8" }} />
                <Input
                  id="phone"
                  name="phone"
                  type="tel"
                  autoComplete="tel"
                  placeholder="(11) 99999-9999"
                  value={formData.phone}
                  onChange={handleChange}
                  disabled={isLoading}
                  style={{ paddingLeft: "2.75rem", height: "3rem", borderRadius: "0.75rem", border: "1px solid #e2e8f0", background: "#fff", fontSize: "1rem" }}
                />
              </div>
            </div>

            <div className="flex items-start gap-2.5 rounded-xl px-4 py-3" style={{ background: "#f0fdf4", border: "1px solid #bbf7d0" }}>
              <Shield className="h-4 w-4 flex-shrink-0 mt-0.5" style={{ color: "#16a34a" }} />
              <p className="text-xs leading-relaxed" style={{ color: "#15803d" }}>
                <strong>Seus dados estão seguros e sem compromisso.</strong> As informações são utilizadas apenas para identificação e nunca serão compartilhadas com terceiros.
              </p>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="inviteCode" className="text-sm font-medium" style={{ color: "#334155" }}>
                Codigo de convite <span className="font-normal" style={{ color: "#94a3b8" }}>(opcional)</span>
              </Label>
              <div className="relative">
                <Ticket className="absolute left-3.5 top-1/2 -translate-y-1/2 h-[18px] w-[18px]" style={{ color: "#94a3b8" }} />
                <Input
                  id="inviteCode"
                  name="inviteCode"
                  type="text"
                  placeholder="Ex: A1B2C3D4"
                  value={formData.inviteCode}
                  onChange={(e) => {
                    const val = e.target.value.toUpperCase()
                    setFormData(prev => ({ ...prev, inviteCode: val }))
                    setError("")
                    if (val.length >= 8) validateInviteCode(val)
                    else setInviteInfo(null)
                  }}
                  disabled={isLoading}
                  maxLength={8}
                  style={{ paddingLeft: "2.75rem", height: "3rem", borderRadius: "0.75rem", border: inviteInfo ? "2px solid #22c55e" : "1px solid #e2e8f0", background: inviteInfo ? "#f0fdf4" : "#fff", fontSize: "1rem", letterSpacing: "2px", fontFamily: "monospace", textTransform: "uppercase" }}
                />
                {inviteValidating && (
                  <div className="absolute right-3.5 top-1/2 -translate-y-1/2">
                    <div className="h-4 w-4 border-2 rounded-full animate-spin" style={{ borderColor: "#a78bfa", borderTopColor: "transparent" }} />
                  </div>
                )}
                {inviteInfo && !inviteValidating && (
                  <CheckCircle className="absolute right-3.5 top-1/2 -translate-y-1/2 h-5 w-5" style={{ color: "#22c55e" }} />
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label htmlFor="password" className="text-sm font-medium" style={{ color: "#334155" }}>Senha</Label>
                <div className="relative">
                  <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 h-[18px] w-[18px]" style={{ color: "#94a3b8" }} />
                  <Input
                    id="password"
                    name="password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="new-password"
                    placeholder="Min. 6 caracteres"
                    value={formData.password}
                    onChange={handleChange}
                    disabled={isLoading}
                    style={{ paddingLeft: "2.75rem", paddingRight: "2.5rem", height: "3rem", borderRadius: "0.75rem", border: "1px solid #e2e8f0", background: "#fff", fontSize: "1rem" }}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2"
                    style={{ color: "#94a3b8" }}
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="confirmPassword" className="text-sm font-medium" style={{ color: "#334155" }}>Confirmar senha</Label>
                <div className="relative">
                  <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 h-[18px] w-[18px]" style={{ color: "#94a3b8" }} />
                  <Input
                    id="confirmPassword"
                    name="confirmPassword"
                    type="password"
                    autoComplete="new-password"
                    placeholder="Repita a senha"
                    value={formData.confirmPassword}
                    onChange={handleChange}
                    disabled={isLoading}
                    style={{ paddingLeft: "2.75rem", height: "3rem", borderRadius: "0.75rem", border: "1px solid #e2e8f0", background: "#fff", fontSize: "1rem" }}
                  />
                </div>
              </div>
            </div>

            {isCheckoutMode && (
              <div>
                <Label className="text-sm font-medium" style={{ color: "#0f172a" }}>Forma de pagamento</Label>
                <div className="grid grid-cols-2 gap-2 mt-2">
                  {([
                    { key: "pix", label: "⚡ Pix", hint: "na hora" },
                    { key: "cartao", label: "💳 Cartão", hint: "recorrente" },
                    { key: "boleto", label: "🧾 Boleto", hint: "até 3 dias" },
                    { key: "mercadopago", label: "Mercado Pago", hint: "conta MP" },
                  ] as const).map((opt) => (
                    <button
                      key={opt.key}
                      type="button"
                      disabled={isLoading}
                      onClick={() => setPayMethod(opt.key)}
                      className="text-left rounded-xl px-3 py-2.5 text-sm font-medium transition-all"
                      style={{
                        border: payMethod === opt.key ? "2px solid #7c3aed" : "1px solid #e2e8f0",
                        background: payMethod === opt.key ? "#faf5ff" : "#fff",
                        color: "#0f172a",
                      }}
                    >
                      {opt.label}
                      <span className="block text-xs font-normal" style={{ color: "#64748b" }}>{opt.hint}</span>
                    </button>
                  ))}
                </div>
                {payMethod !== "mercadopago" && (
                  <div className="mt-3">
                    <Label htmlFor="cpf" className="text-sm font-medium" style={{ color: "#0f172a" }}>
                      CPF ou CNPJ <span style={{ color: "#dc2626" }}>*</span>
                    </Label>
                    <Input
                      id="cpf"
                      name="cpf"
                      type="text"
                      inputMode="numeric"
                      placeholder="000.000.000-00"
                      value={cpf}
                      onChange={(e) => setCpf(e.target.value)}
                      disabled={isLoading}
                      className="mt-1"
                      style={{ height: "3rem", borderRadius: "0.75rem", border: "1px solid #e2e8f0", background: "#fff", fontSize: "1rem" }}
                    />
                    <p className="text-xs mt-1" style={{ color: "#64748b" }}>Obrigatório para pagamentos via Pix, cartão ou boleto.</p>
                  </div>
                )}
              </div>
            )}

            <div className="flex items-start gap-2.5 pt-1">
              <Checkbox
                id="terms"
                checked={acceptTerms}
                onCheckedChange={(checked) => setAcceptTerms(!!checked)}
                disabled={isLoading}
                className="mt-0.5"
              />
              <label htmlFor="terms" className="text-sm leading-snug" style={{ color: "#64748b" }}>
                Aceito os{" "}
                <Link href="/termos" className="underline underline-offset-2" style={{ color: "#7c3aed" }}>termos de uso</Link>{" "}
                e{" "}
                <Link href="/privacidade" className="underline underline-offset-2" style={{ color: "#7c3aed" }}>política de privacidade</Link>
              </label>
            </div>

            <Button
              type="submit"
              size="lg"
              className="w-full text-white font-semibold text-base"
              style={{ height: "3rem", borderRadius: "0.75rem", background: "linear-gradient(to right, #7c3aed, #8b5cf6)", boxShadow: "0 10px 25px rgba(124,58,237,0.25)" }}
              disabled={isLoading}
            >
              {isLoading ? (
                <>
                  <div className="mr-2 h-5 w-5 border-2 border-white rounded-full animate-spin" style={{ borderTopColor: "transparent" }} />
                  {isCheckoutMode ? "Preparando pagamento..." : "Criando sua conta..."}
                </>
              ) : isCheckoutMode ? (
                <>
                  <CreditCard className="mr-2 h-4 w-4" />
                  Continuar para pagamento
                  <ArrowRight className="ml-2 h-4 w-4" />
                </>
              ) : isTrialModeWithPlan ? (
                <>
                  Começar teste grátis
                  <ArrowRight className="ml-2 h-4 w-4" />
                </>
              ) : inviteInfo ? (
                <>
                  Aceitar convite e entrar
                  <ArrowRight className="ml-2 h-4 w-4" />
                </>
              ) : (
                <>
                  Criar conta grátis
                  <ArrowRight className="ml-2 h-4 w-4" />
                </>
              )}
            </Button>
            {isCheckoutMode && (
              <p className="text-center text-xs mt-3" style={{ color: "#64748b" }}>
                🔒 Pagamento processado com segurança pelo {payMethod === "mercadopago" ? "Mercado Pago" : "Asaas"}.
              </p>
            )}
          </form>

          {!isCheckoutMode && !inviteInfo && (
            <>
              <div className="relative my-6">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full" style={{ borderTop: "1px solid #e2e8f0" }}></div>
                </div>
                <div className="relative flex justify-center text-sm">
                  <span className="px-4 bg-white font-medium" style={{ color: "#64748b" }}>ou</span>
                </div>
              </div>
              <GoogleAuthButton publishableKey={clerkPublishableKey} label="Cadastrar com Google" />
            </>
          )}

          <div className="mt-6 text-center">
            <p className="text-sm" style={{ color: "#64748b" }}>
              Já tem uma conta?{" "}
              <Link href="/login" className="font-semibold" style={{ color: "#7c3aed" }}>
                Fazer login
              </Link>
            </p>
          </div>

          <div className="mt-8 pt-6" style={{ borderTop: "1px solid #e2e8f0" }}>
            <div className="flex items-center justify-center gap-6 text-xs" style={{ color: "#94a3b8" }}>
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

export default function CadastroClientPage({ clerkPublishableKey }: { clerkPublishableKey?: string }) {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center" style={{ background: "#f8fafc" }}>
        <div className="h-8 w-8 border-2 rounded-full animate-spin" style={{ borderColor: "#a78bfa", borderTopColor: "transparent" }} />
      </div>
    }>
      <CadastroForm clerkPublishableKey={clerkPublishableKey} />
    </Suspense>
  )
}
