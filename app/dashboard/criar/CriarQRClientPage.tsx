"use client"

import type React from "react"
import { useState, useEffect, useRef } from "react"
import { useRouter } from "next/navigation"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Link2, Palette, Download, Copy, Check, RefreshCw, Save, AlertTriangle, Wifi, MessageCircle, Mail, MessageSquare, QrCode as QrCodeIcon, MapPin, ContactRound, Sparkles, ChevronRight } from "lucide-react"
import LoadingScreen from "@/components/LoadingScreen"
import QRCodeStyling from "qr-code-styling"
import { createBrowserClient } from "@/lib/supabase/client"
import { useAuth } from "@/contexts/AuthContext"
import { swalSuccess, swalError, swalWarning } from "@/lib/swal"
import { QR_TYPES, QR_CATEGORIES, isDynamicType } from "@/lib/qr-types"
import { QR_TEMPLATES, QR_TEMPLATE_CATEGORIES, type QRTemplate } from "@/lib/qr-templates"

const TYPE_ICONS: Record<string, any> = {
  Link2, ContactRound, Wifi, MessageCircle, Mail, MessageSquare, QrCode: QrCodeIcon, MapPin,
}

export default function CriarQRClientPage() {
  const router = useRouter()
  const { user, accessToken } = useAuth()
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [limitReached, setLimitReached] = useState(false)
  const [trialExpired, setTrialExpired] = useState(false)
  const [qrcodesCreated, setQrcodesCreated] = useState(0)
  const [qrcodeLimit, setQrcodeLimit] = useState(5)

  const [activeTab, setActiveTab] = useState<"type" | "design" | "template">("type")
  const [selectedType, setSelectedType] = useState("url")
  const [typeData, setTypeData] = useState<Record<string, string>>({})
  const [campaignName, setCampaignName] = useState("")
  const [shortUrl, setShortUrl] = useState("")

  const [qrColor, setQrColor] = useState("#7c3aed")
  const [bgColor, setBgColor] = useState("#ffffff")
  const [cornerStyle, setCornerStyle] = useState<"square" | "dot" | "extra-rounded">("extra-rounded")
  const [dotStyle, setDotStyle] = useState<"square" | "dots" | "rounded" | "classy" | "classy-rounded" | "extra-rounded">("rounded")
  const [logoFile, setLogoFile] = useState<File | null>(null)
  const [logoPreview, setLogoPreview] = useState<string | null>(null)
  const [copied, setCopied] = useState(false)
  const [qrGenerated, setQrGenerated] = useState(false)
  const [selectedTemplate, setSelectedTemplate] = useState<string | null>(null)
  const [templateCategory, setTemplateCategory] = useState("all")

  const qrCodeRef = useRef<HTMLDivElement>(null)
  const qrCode = useRef<QRCodeStyling | null>(null)

  useEffect(() => {
    const checkLimits = async () => {
      if (!accessToken) { setIsLoading(false); return }
      try {
        const res = await fetch("/api/profile", { headers: { Authorization: `Bearer ${accessToken}` } })
        if (res.ok) {
          const data = await res.json()
          const profile = data.profile
          if (profile) {
            const created = profile.trial_qrcodes_created || 0
            const limit = profile.trial_qrcodes_limit || 5
            setQrcodesCreated(created)
            setQrcodeLimit(limit)
            if (profile.subscription === "trial" && profile.trial_ends_at && new Date(profile.trial_ends_at) < new Date()) setTrialExpired(true)
            if (profile.subscription !== "master_hub" && profile.subscription !== "avancado" && created >= limit) setLimitReached(true)
          }
        }
      } catch {}
      setIsLoading(false)
    }
    checkLimits()
  }, [accessToken])

  useEffect(() => {
    if (typeof window !== "undefined" && !qrCode.current) {
      qrCode.current = new QRCodeStyling({
        width: 300, height: 300, data: "https://qrflow.com.br", margin: 10,
        qrOptions: { typeNumber: 0, mode: "Byte", errorCorrectionLevel: "Q" },
        imageOptions: { hideBackgroundDots: true, imageSize: 0.4, margin: 0 },
        dotsOptions: { type: "rounded", color: "#7c3aed" },
        backgroundOptions: { color: "#ffffff" },
        cornersSquareOptions: { type: "extra-rounded", color: "#7c3aed" },
        cornersDotOptions: { type: "dot", color: "#7c3aed" },
      })
    }
  }, [])

  useEffect(() => {
    if (qrCode.current && qrCodeRef.current && qrGenerated) {
      qrCodeRef.current.innerHTML = ""
      qrCode.current.append(qrCodeRef.current)
    }
  }, [qrGenerated])

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      setLogoFile(file)
      const reader = new FileReader()
      reader.onloadend = () => setLogoPreview(reader.result as string)
      reader.readAsDataURL(file)
    }
  }

  const applyTemplate = (template: QRTemplate) => {
    setSelectedTemplate(template.id)
    setQrColor(template.dotColor)
    setBgColor(template.bgColor)
    setDotStyle(template.dotStyle as any)
    setCornerStyle(template.cornerStyle as any)
  }

  const currentType = QR_TYPES.find((t) => t.id === selectedType)

  const generateQRCode = () => {
    if (!currentType) return

    const requiredFields = currentType.fields.filter((f) => f.required)
    const missingField = requiredFields.find((f) => !typeData[f.name]?.trim())
    if (missingField) {
      swalWarning("Campo obrigatório", `Preencha o campo "${missingField.label}".`)
      return
    }

    let qrData: string

    if (isDynamicType(selectedType)) {
      let code = shortUrl
      if (!code) {
        const chars = "abcdefghijklmnopqrstuvwxyz0123456789"
        const array = new Uint8Array(7)
        crypto.getRandomValues(array)
        code = Array.from(array, (b) => chars[b % chars.length]).join("")
        setShortUrl(code)
      }
      const appUrl = process.env.NEXT_PUBLIC_APP_URL || "https://qrflow.com.br"
      qrData = `${appUrl}/s/${code}`
    } else {
      qrData = currentType.encode(typeData)
    }

    const template = QR_TEMPLATES.find((t) => t.id === selectedTemplate)

    const dotsOptions: any = { type: dotStyle, color: qrColor }
    if (template?.gradient) {
      dotsOptions.gradient = template.gradient
    }

    let cornersDotOptions: any = { type: "dot", color: qrColor }
    if (template?.cornerDotStyle) {
      cornersDotOptions = { type: template.cornerDotStyle as any, color: template.dotColor }
    }

    const freshQR = new QRCodeStyling({
      width: 300, height: 300, data: qrData, margin: 10,
      qrOptions: { typeNumber: 0, mode: "Byte", errorCorrectionLevel: "Q" },
      imageOptions: { hideBackgroundDots: true, imageSize: 0.4, margin: 0 },
      dotsOptions,
      backgroundOptions: { color: bgColor },
      cornersSquareOptions: { type: cornerStyle, color: qrColor },
      cornersDotOptions,
      image: logoPreview || undefined,
    })

    qrCode.current = freshQR

    if (qrCodeRef.current) {
      qrCodeRef.current.innerHTML = ""
      freshQR.append(qrCodeRef.current)
    }

    setQrGenerated(true)
  }

  const downloadQRCode = (format: "png" | "svg") => {
    if (qrCode.current) qrCode.current.download({ extension: format, name: campaignName || "qrcode" })
  }

  const copyShortUrl = () => {
    if (shortUrl) {
      const appUrl = process.env.NEXT_PUBLIC_APP_URL || "https://qrflow.com.br"
      navigator.clipboard.writeText(`${appUrl}/s/${shortUrl}`)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    }
  }

  const handleSaveCampaign = async () => {
    if (limitReached || trialExpired) {
      swalError("Limite atingido", trialExpired ? "Seu período de teste expirou." : "Limite de QR Codes atingido.")
      router.push("/dashboard/assinaturas")
      return
    }
    if (!campaignName.trim()) { swalWarning("Nome obrigatório", "Insira um nome para a campanha."); return }
    if (!qrGenerated) { swalWarning("QR Code não gerado", "Gere o QR Code antes de salvar."); return }

    if (isDynamicType(selectedType) && !typeData.url?.trim()) {
      swalWarning("URL obrigatória", "Insira a URL de destino para o QR Code dinâmico."); return
    }

    if (!isDynamicType(selectedType) && currentType) {
      const requiredFields = currentType.fields.filter((f) => f.required)
      const missingField = requiredFields.find((f) => !typeData[f.name]?.trim())
      if (missingField) {
        swalWarning("Campo obrigatório", `Preencha o campo "${missingField.label}".`); return
      }
    }

    setIsSaving(true)
    try {
      const token = accessToken
      if (!token) { swalError("Sessão expirada", "Faça login novamente."); setIsSaving(false); return }

      const destinationUrl = isDynamicType(selectedType)
        ? (typeData.url?.trim() || "")
        : (currentType?.encode(typeData) || "")

      const response = await fetch("/api/campaigns/create", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({
          campaignName, url: destinationUrl, shortCode: shortUrl, qrColor, bgColor, dotStyle,
          qrType: selectedType, qrTypeData: typeData, templateId: selectedTemplate,
        }),
      })

      const data = await response.json()
      if (!response.ok) throw new Error(data.error || "Erro ao salvar campanha")

      await swalSuccess("Campanha salva!", "Sua campanha e QR Code foram criados com sucesso.")
      router.push("/dashboard/campanhas")
    } catch (error: any) {
      swalError("Erro ao salvar", error.message || "Erro ao salvar campanha.")
    } finally {
      setIsSaving(false)
    }
  }

  if (isLoading) return <LoadingScreen text="Carregando Gerador..." variant="purple" />

  const showLimitWarning = limitReached || trialExpired
  const filteredTemplates = templateCategory === "all" ? QR_TEMPLATES : QR_TEMPLATES.filter((t) => t.category === templateCategory)

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">Criar QR Code</h1>
        <p className="text-slate-600 mt-1">Escolha o tipo, personalize o design e gere seu QR Code</p>
        <div className="mt-2 flex items-center space-x-2">
          <Badge variant="outline" className={qrcodesCreated >= qrcodeLimit ? "border-red-500 text-red-600" : "border-purple-500 text-purple-600"}>
            {qrcodesCreated} / {qrcodeLimit} QR Codes criados
          </Badge>
        </div>
      </div>

      {showLimitWarning && (
        <Card className="p-4 bg-amber-50 border-amber-200">
          <div className="flex items-start space-x-3">
            <AlertTriangle className="h-5 w-5 text-amber-600 flex-shrink-0 mt-0.5" />
            <div className="flex-1">
              <h3 className="font-semibold text-amber-900">{trialExpired ? "Período de teste expirado" : "Limite atingido"}</h3>
              <p className="text-sm text-amber-800 mt-1">{trialExpired ? "Assine um plano para continuar." : "Faça upgrade para criar mais QR Codes."}</p>
              <Button onClick={() => router.push("/dashboard/assinaturas")} className="mt-3 bg-amber-600 hover:bg-amber-700" size="sm">Ver Planos</Button>
            </div>
          </div>
        </Card>
      )}

      <div className="flex gap-1 bg-slate-100 rounded-lg p-1">
        {[
          { id: "type" as const, label: "Tipo de QR", icon: QrCodeIcon },
          { id: "template" as const, label: "Templates", icon: Sparkles },
          { id: "design" as const, label: "Personalizar", icon: Palette },
        ].map((tab) => {
          const Icon = tab.icon
          return (
            <button key={tab.id} onClick={() => setActiveTab(tab.id)} className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-md text-sm font-medium transition-all ${activeTab === tab.id ? "bg-white text-purple-700 shadow-sm" : "text-slate-600 hover:text-slate-900"}`}>
              <Icon className="h-4 w-4" /> {tab.label}
            </button>
          )
        })}
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <div className="space-y-6">
          <Card className="p-6">
            <div className="flex items-center space-x-2 mb-4">
              <Link2 className="h-5 w-5 text-purple-600" />
              <h2 className="text-lg font-semibold text-slate-900">Nome da Campanha</h2>
            </div>
            <input type="text" value={campaignName} onChange={(e) => setCampaignName(e.target.value)} placeholder="Ex: Evento Corporativo 2024" className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent" />
          </Card>

          {activeTab === "type" && (
            <Card className="p-6">
              <h2 className="text-lg font-semibold text-slate-900 mb-4">Tipo de QR Code</h2>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mb-6">
                {QR_TYPES.map((type) => {
                  const Icon = TYPE_ICONS[type.icon] || QrCodeIcon
                  return (
                    <button key={type.id} onClick={() => { setSelectedType(type.id); setTypeData({}) }} className={`flex flex-col items-center gap-1.5 p-3 rounded-lg border-2 transition-all text-center ${selectedType === type.id ? "border-purple-600 bg-purple-50" : "border-slate-200 hover:border-slate-300"}`}>
                      <Icon className={`h-5 w-5 ${selectedType === type.id ? "text-purple-600" : "text-slate-500"}`} />
                      <span className="text-xs font-medium">{type.name}</span>
                    </button>
                  )
                })}
              </div>

              {currentType && (
                <div className="space-y-4">
                  <div className="p-3 bg-slate-50 rounded-lg">
                    <p className="text-sm text-slate-700">{currentType.description}</p>
                    {isDynamicType(selectedType) && (
                      <Badge className="mt-2 bg-green-100 text-green-700 border-green-200 text-xs">Dinâmico - URL editável após criação</Badge>
                    )}
                    {!isDynamicType(selectedType) && (
                      <Badge className="mt-2 bg-blue-100 text-blue-700 border-blue-200 text-xs">Estático - Dados codificados diretamente no QR</Badge>
                    )}
                  </div>

                  {currentType.fields.map((field) => (
                    <div key={field.name}>
                      <label className="block text-sm font-medium text-slate-700 mb-1.5">
                        {field.label} {field.required && <span className="text-red-500">*</span>}
                      </label>
                      {field.type === "select" ? (
                        <select value={typeData[field.name] || (field.options?.[0]?.value || "")} onChange={(e) => setTypeData({ ...typeData, [field.name]: e.target.value })} className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent">
                          {field.options?.map((opt) => <option key={opt.value} value={opt.value}>{opt.label}</option>)}
                        </select>
                      ) : field.type === "textarea" ? (
                        <textarea value={typeData[field.name] || ""} onChange={(e) => setTypeData({ ...typeData, [field.name]: e.target.value })} placeholder={field.placeholder} rows={3} className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent resize-none" />
                      ) : (
                        <input type={field.type} value={typeData[field.name] || ""} onChange={(e) => setTypeData({ ...typeData, [field.name]: e.target.value })} placeholder={field.placeholder} className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent" />
                      )}
                    </div>
                  ))}

                  {isDynamicType(selectedType) && shortUrl && (
                    <div className="flex items-center justify-between p-3 bg-purple-50 border border-purple-200 rounded-lg">
                      <code className="text-sm text-purple-700">{(process.env.NEXT_PUBLIC_APP_URL || "https://qrflow.com.br")}/s/{shortUrl}</code>
                      <Button onClick={copyShortUrl} variant="ghost" size="sm" className="text-purple-600">
                        {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                      </Button>
                    </div>
                  )}
                </div>
              )}
            </Card>
          )}

          {activeTab === "template" && (
            <Card className="p-6">
              <h2 className="text-lg font-semibold text-slate-900 mb-4">Templates de Design</h2>
              <div className="flex flex-wrap gap-2 mb-4">
                <button onClick={() => setTemplateCategory("all")} className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all ${templateCategory === "all" ? "bg-purple-600 text-white" : "bg-slate-100 text-slate-600 hover:bg-slate-200"}`}>
                  Todos
                </button>
                {QR_TEMPLATE_CATEGORIES.map((cat) => (
                  <button key={cat.id} onClick={() => setTemplateCategory(cat.id)} className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all ${templateCategory === cat.id ? "bg-purple-600 text-white" : "bg-slate-100 text-slate-600 hover:bg-slate-200"}`}>
                    {cat.name}
                  </button>
                ))}
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {filteredTemplates.map((template) => (
                  <button key={template.id} onClick={() => applyTemplate(template)} className={`p-3 rounded-lg border-2 transition-all text-left ${selectedTemplate === template.id ? "border-purple-600 bg-purple-50" : "border-slate-200 hover:border-slate-300"}`}>
                    <div className="w-full aspect-square rounded-lg mb-2 flex items-center justify-center text-3xl" style={{ backgroundColor: template.bgColor, border: `2px solid ${template.dotColor}20` }}>
                      <div className="w-8 h-8 rounded" style={{ backgroundColor: template.dotColor }} />
                    </div>
                    <p className="text-xs font-medium text-slate-900 truncate">{template.name}</p>
                    <p className="text-[10px] text-slate-500 truncate">{template.description}</p>
                  </button>
                ))}
              </div>
            </Card>
          )}

          {activeTab === "design" && (
            <Card className="p-6">
              <div className="flex items-center space-x-2 mb-4">
                <Palette className="h-5 w-5 text-purple-600" />
                <h2 className="text-lg font-semibold text-slate-900">Personalização</h2>
              </div>
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">Cor do QR Code</label>
                    <input type="color" value={qrColor} onChange={(e) => { setQrColor(e.target.value); setSelectedTemplate(null) }} className="w-full h-10 rounded-lg border border-slate-300 cursor-pointer" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">Cor de Fundo</label>
                    <input type="color" value={bgColor} onChange={(e) => { setBgColor(e.target.value); setSelectedTemplate(null) }} className="w-full h-10 rounded-lg border border-slate-300 cursor-pointer" />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">Estilo dos Pontos</label>
                  <div className="grid grid-cols-3 gap-2">
                    {(["square", "dots", "rounded", "classy", "classy-rounded", "extra-rounded"] as const).map((style) => {
                      const labels: Record<string, string> = { square: "Quadrado", dots: "Pontos", rounded: "Arredondado", classy: "Clássico", "classy-rounded": "Clássico Arred.", "extra-rounded": "Extra Arred." }
                      return (
                        <button key={style} onClick={() => setDotStyle(style)} className={`px-3 py-2 rounded-lg border-2 transition-all text-xs ${dotStyle === style ? "border-purple-600 bg-purple-50 text-purple-700" : "border-slate-200 hover:border-slate-300"}`}>
                          {labels[style]}
                        </button>
                      )
                    })}
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">Estilo dos Cantos</label>
                  <div className="grid grid-cols-3 gap-2">
                    {(["square", "dot", "extra-rounded"] as const).map((style) => {
                      const labels: Record<string, string> = { square: "Quadrado", dot: "Ponto", "extra-rounded": "Arredondado" }
                      return (
                        <button key={style} onClick={() => setCornerStyle(style)} className={`px-3 py-2 rounded-lg border-2 transition-all text-xs ${cornerStyle === style ? "border-purple-600 bg-purple-50 text-purple-700" : "border-slate-200 hover:border-slate-300"}`}>
                          {labels[style]}
                        </button>
                      )
                    })}
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">Logo (Opcional)</label>
                  <input type="file" accept="image/*" onChange={handleLogoUpload} className="w-full text-sm text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-purple-50 file:text-purple-700 hover:file:bg-purple-100" />
                  {logoPreview && (
                    <div className="mt-2 flex items-center space-x-2">
                      <img src={logoPreview} alt="Logo preview" className="w-12 h-12 object-contain rounded" />
                      <p className="text-sm text-slate-600">Logo carregado</p>
                    </div>
                  )}
                </div>
              </div>
            </Card>
          )}

          <Button onClick={generateQRCode} className="w-full bg-purple-600 hover:bg-purple-700" size="lg">
            <RefreshCw className="h-4 w-4 mr-2" /> Gerar QR Code
          </Button>
        </div>

        <div className="space-y-6">
          <Card className="p-6">
            <h2 className="text-lg font-semibold text-slate-900 mb-4">Preview</h2>
            <div className="flex flex-col items-center justify-center bg-slate-50 rounded-lg p-8 min-h-[400px]">
              {qrGenerated ? (
                <div className="space-y-4">
                  <div ref={qrCodeRef} className="flex items-center justify-center" />
                  <div className="flex items-center gap-2 justify-center">
                    <Badge variant="outline" className="text-green-600 border-green-200 bg-green-50">
                      {currentType?.name || "QR Code"}
                    </Badge>
                    {isDynamicType(selectedType) && (
                      <Badge variant="outline" className="text-purple-600 border-purple-200 bg-purple-50">Dinâmico</Badge>
                    )}
                  </div>
                </div>
              ) : (
                <div className="text-center text-slate-400">
                  <div className="w-48 h-48 border-2 border-dashed border-slate-300 rounded-lg flex items-center justify-center mb-4">
                    <QrCodeIcon className="h-16 w-16 text-slate-300" />
                  </div>
                  <p>Configure e gere seu QR Code</p>
                </div>
              )}
            </div>
          </Card>

          {qrGenerated && (
            <Card className="p-6">
              <h2 className="text-lg font-semibold text-slate-900 mb-4">Download e Salvar</h2>
              <div className="space-y-3">
                <Button onClick={() => downloadQRCode("png")} variant="outline" className="w-full justify-start">
                  <Download className="h-4 w-4 mr-2" /> Baixar PNG (300x300)
                </Button>
                <Button onClick={() => downloadQRCode("svg")} variant="outline" className="w-full justify-start">
                  <Download className="h-4 w-4 mr-2" /> Baixar SVG (Vetorizado)
                </Button>
                <Button onClick={handleSaveCampaign} disabled={isSaving} className="w-full bg-purple-600 hover:bg-purple-700">
                  {isSaving ? <><RefreshCw className="h-4 w-4 mr-2 animate-spin" /> Salvando...</> : <><Save className="h-4 w-4 mr-2" /> Salvar Campanha</>}
                </Button>
              </div>
            </Card>
          )}
        </div>
      </div>
    </div>
  )
}
