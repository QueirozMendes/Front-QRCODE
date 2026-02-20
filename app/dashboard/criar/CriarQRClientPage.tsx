"use client"

import type React from "react"

import { useState, useEffect, useRef } from "react"
import { useRouter } from "next/navigation"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Link2, Palette, Download, Copy, Check, RefreshCw, Save, AlertTriangle } from "lucide-react"
import LoadingScreen from "@/components/LoadingScreen"
import QRCodeStyling from "qr-code-styling"
import { createBrowserClient } from "@/lib/supabase/client"
import { useAuth } from "@/contexts/AuthContext"
import { swalSuccess, swalError, swalWarning } from "@/lib/swal"

export default function CriarQRClientPage() {
  const router = useRouter()
  const { user, accessToken } = useAuth()
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [limitReached, setLimitReached] = useState(false)
  const [trialExpired, setTrialExpired] = useState(false)
  const [qrcodesCreated, setQrcodesCreated] = useState(0)
  const [qrcodeLimit, setQrcodeLimit] = useState(5)
  const [url, setUrl] = useState("")
  const [shortUrl, setShortUrl] = useState("")
  const [campaignName, setCampaignName] = useState("")
  const [qrColor, setQrColor] = useState("#7c3aed")
  const [bgColor, setBgColor] = useState("#ffffff")
  const [cornerStyle, setCornerStyle] = useState<"square" | "dot" | "rounded">("rounded")
  const [dotStyle, setDotStyle] = useState<"square" | "dots" | "rounded">("rounded")
  const [logoFile, setLogoFile] = useState<File | null>(null)
  const [logoPreview, setLogoPreview] = useState<string | null>(null)
  const [copied, setCopied] = useState(false)
  const [qrGenerated, setQrGenerated] = useState(false)
  const qrCodeRef = useRef<HTMLDivElement>(null)
  const qrCode = useRef<QRCodeStyling | null>(null)

  useEffect(() => {
    const checkLimits = async () => {
      const supabase = createBrowserClient()
      const {
        data: { user: authUser },
      } = await supabase.auth.getUser()

      if (authUser) {
        const { data: profile } = await supabase
          .from("profiles")
          .select("trial_qrcodes_created, trial_qrcodes_limit, subscription, trial_ends_at")
          .eq("id", authUser.id)
          .single()

        if (profile) {
          const created = profile.trial_qrcodes_created || 0
          const limit = profile.trial_qrcodes_limit || 5
          setQrcodesCreated(created)
          setQrcodeLimit(limit)

          if (profile.subscription === "trial" && profile.trial_ends_at && new Date(profile.trial_ends_at) < new Date()) {
            setTrialExpired(true)
          }

          if (profile.subscription !== "master_hub" && created >= limit) {
            setLimitReached(true)
          }
        }
      }

      setIsLoading(false)
    }

    checkLimits()
  }, [])

  useEffect(() => {
    if (typeof window !== "undefined" && !qrCode.current) {
      qrCode.current = new QRCodeStyling({
        width: 300,
        height: 300,
        data: "https://qrhub.com",
        margin: 10,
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
      reader.onloadend = () => {
        setLogoPreview(reader.result as string)
      }
      reader.readAsDataURL(file)
    }
  }

  const generateShortUrl = () => {
    const chars = "abcdefghijklmnopqrstuvwxyz0123456789"
    const array = new Uint8Array(7)
    crypto.getRandomValues(array)
    const code = Array.from(array, (b) => chars[b % chars.length]).join("")
    setShortUrl(code)
  }

  const generateQRCode = () => {
    if (!url) {
      swalWarning("Insira uma URL", "Por favor, insira a URL de destino do QR Code.")
      return
    }

    let code = shortUrl
    if (!code) {
      const chars = "abcdefghijklmnopqrstuvwxyz0123456789"
      const array = new Uint8Array(7)
      crypto.getRandomValues(array)
      code = Array.from(array, (b) => chars[b % chars.length]).join("")
      setShortUrl(code)
    }

    const appUrl = process.env.NEXT_PUBLIC_APP_URL || window.location.origin
    const redirectUrl = `${appUrl}/s/${code}`

    if (qrCode.current) {
      qrCode.current.update({
        data: redirectUrl,
        dotsOptions: { type: dotStyle, color: qrColor },
        backgroundOptions: { color: bgColor },
        cornersSquareOptions: { type: cornerStyle, color: qrColor },
        cornersDotOptions: { type: "dot", color: qrColor },
        image: logoPreview || undefined,
      })

      setQrGenerated(true)
    }
  }

  const downloadQRCode = (format: "png" | "svg") => {
    if (qrCode.current) {
      qrCode.current.download({ extension: format, name: campaignName || "qrcode" })
    }
  }

  const copyShortUrl = () => {
    if (shortUrl) {
      const appUrl = process.env.NEXT_PUBLIC_APP_URL || window.location.origin
      navigator.clipboard.writeText(`${appUrl}/s/${shortUrl}`)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    }
  }

  const handleSaveCampaign = async () => {
    if (limitReached) {
      swalError("Limite atingido", "Você atingiu o limite de QR Codes do seu plano. Faça upgrade para continuar.")
      router.push("/dashboard/assinaturas")
      return
    }

    if (trialExpired) {
      swalError("Período expirado", "Seu período de teste grátis expirou. Assine um plano para continuar.")
      router.push("/dashboard/assinaturas")
      return
    }

    if (!campaignName.trim()) {
      swalWarning("Nome obrigatório", "Por favor, insira um nome para a campanha.")
      return
    }

    if (!url.trim()) {
      swalWarning("URL obrigatória", "Por favor, insira uma URL de destino.")
      return
    }

    if (!qrGenerated) {
      swalWarning("QR Code não gerado", "Por favor, gere o QR Code antes de salvar.")
      return
    }

    setIsSaving(true)

    try {
      let finalShortCode = shortUrl || ""

      let token = accessToken
      if (!token) {
        const supabase = createBrowserClient()
        const { data: { session } } = await supabase.auth.getSession()
        token = session?.access_token || null
      }

      if (!token) {
        swalError("Sessão expirada", "Faça login novamente.")
        setIsSaving(false)
        return
      }

      const response = await fetch("/api/campaigns/create", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`,
        },
        body: JSON.stringify({
          campaignName,
          url,
          shortCode: finalShortCode,
          qrColor,
          bgColor,
          dotStyle,
        }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || "Erro ao salvar campanha")
      }

      await swalSuccess("Campanha salva!", "Sua campanha e QR Code foram criados com sucesso.")
      router.push("/dashboard/campanhas")
    } catch (error: any) {
      console.error("Erro ao salvar campanha:", error)
      swalError("Erro ao salvar", error.message || "Erro ao salvar campanha. Tente novamente.")
    } finally {
      setIsSaving(false)
    }
  }

  if (isLoading) {
    return <LoadingScreen text="Carregando Gerador..." variant="purple" />
  }

  const showLimitWarning = limitReached || trialExpired

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">Criar QR Code Dinâmico</h1>
        <p className="text-slate-600 mt-1">Personalize e crie seu QR Code com URL editável</p>
        <div className="mt-2 flex items-center space-x-2">
          <Badge
            variant="outline"
            className={
              qrcodesCreated >= qrcodeLimit ? "border-red-500 text-red-600" : "border-purple-500 text-purple-600"
            }
          >
            {qrcodesCreated} / {qrcodeLimit} QR Codes criados
          </Badge>
        </div>
      </div>

      <Card className="p-5 bg-gradient-to-r from-purple-50 to-violet-50 border-purple-200">
        <div className="flex items-start gap-3">
          <div className="w-8 h-8 rounded-lg bg-purple-100 flex items-center justify-center flex-shrink-0 mt-0.5">
            <Palette className="h-4 w-4 text-purple-600" />
          </div>
          <div className="space-y-2">
            <h3 className="font-semibold text-purple-900 text-sm">Como criar seu QR Code</h3>
            <p className="text-xs text-purple-800 leading-relaxed">
              Siga os passos abaixo para criar um QR Code dinâmico personalizado. Você pode alterar a URL de destino a qualquer momento sem precisar reimprimir o código.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-2 pt-1">
              <div className="bg-white/60 rounded-lg p-2 border border-purple-100 text-center">
                <p className="text-xs font-semibold text-purple-900">1. Nome e URL</p>
                <p className="text-[10px] text-purple-700 mt-0.5">Defina o nome da campanha e a URL de destino</p>
              </div>
              <div className="bg-white/60 rounded-lg p-2 border border-purple-100 text-center">
                <p className="text-xs font-semibold text-purple-900">2. Personalize</p>
                <p className="text-[10px] text-purple-700 mt-0.5">Escolha cores, formato dos pontos e adicione logo</p>
              </div>
              <div className="bg-white/60 rounded-lg p-2 border border-purple-100 text-center">
                <p className="text-xs font-semibold text-purple-900">3. Gere e Visualize</p>
                <p className="text-[10px] text-purple-700 mt-0.5">Clique em &quot;Gerar QR Code&quot; para ver o resultado</p>
              </div>
              <div className="bg-white/60 rounded-lg p-2 border border-purple-100 text-center">
                <p className="text-xs font-semibold text-purple-900">4. Salve</p>
                <p className="text-[10px] text-purple-700 mt-0.5">Salve a campanha e baixe em PNG ou SVG</p>
              </div>
            </div>
          </div>
        </div>
      </Card>

      {showLimitWarning && (
        <Card className="p-4 bg-amber-50 border-amber-200">
          <div className="flex items-start space-x-3">
            <AlertTriangle className="h-5 w-5 text-amber-600 flex-shrink-0 mt-0.5" />
            <div className="flex-1">
              <h3 className="font-semibold text-amber-900">
                {trialExpired ? "Período de teste expirado" : "Limite atingido"}
              </h3>
              <p className="text-sm text-amber-800 mt-1">
                {trialExpired
                  ? "Seu teste grátis de 7 dias expirou. Assine um plano para continuar criando QR Codes."
                  : "Você atingiu o limite de QR Codes do seu plano. Faça upgrade para criar mais."}
              </p>
              <Button
                onClick={() => router.push("/dashboard/assinaturas")}
                className="mt-3 bg-amber-600 hover:bg-amber-700"
                size="sm"
              >
                Ver Planos
              </Button>
            </div>
          </div>
        </Card>
      )}

      <div className="grid lg:grid-cols-2 gap-6">
        <div className="space-y-6">
          <Card className="p-6">
            <div className="flex items-center space-x-2 mb-4">
              <Link2 className="h-5 w-5 text-purple-600" />
              <h2 className="text-lg font-semibold text-slate-900">Configuração do Link</h2>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Nome da Campanha</label>
                <input
                  type="text"
                  value={campaignName}
                  onChange={(e) => setCampaignName(e.target.value)}
                  placeholder="Ex: Campanha Verão 2024"
                  className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">URL de Destino *</label>
                <input
                  type="url"
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                  placeholder="https://seusite.com/pagina"
                  className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                />
                <p className="text-xs text-slate-500 mt-1">Esta URL pode ser editada depois sem reimprimir o QR Code</p>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">URL Curta Personalizada</label>
                <div className="flex space-x-2">
                  <input
                    type="text"
                    value={shortUrl}
                    onChange={(e) => setShortUrl(e.target.value)}
                    placeholder="qrhub.com/seucaminho"
                    className="flex-1 px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                  />
                  <Button onClick={generateShortUrl} variant="outline" size="sm">
                    <RefreshCw className="h-4 w-4" />
                  </Button>
                </div>
                <p className="text-xs text-slate-500 mt-1">Acelera o escaneamento e fortalece sua marca</p>
              </div>

              {shortUrl && (
                <div className="flex items-center justify-between p-3 bg-purple-50 border border-purple-200 rounded-lg">
                  <code className="text-sm text-purple-700">{(process.env.NEXT_PUBLIC_APP_URL || window.location.origin)}/s/{shortUrl}</code>
                  <Button onClick={copyShortUrl} variant="ghost" size="sm" className="text-purple-600">
                    {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                  </Button>
                </div>
              )}
            </div>
          </Card>

          <Card className="p-6">
            <div className="flex items-center space-x-2 mb-4">
              <Palette className="h-5 w-5 text-purple-600" />
              <h2 className="text-lg font-semibold text-slate-900">Personalização</h2>
            </div>

            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">Cor do QR Code</label>
                  <input
                    type="color"
                    value={qrColor}
                    onChange={(e) => setQrColor(e.target.value)}
                    className="w-full h-10 rounded-lg border border-slate-300 cursor-pointer"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">Cor de Fundo</label>
                  <input
                    type="color"
                    value={bgColor}
                    onChange={(e) => setBgColor(e.target.value)}
                    className="w-full h-10 rounded-lg border border-slate-300 cursor-pointer"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Estilo dos Pontos</label>
                <div className="grid grid-cols-3 gap-2">
                  {(["square", "dots", "rounded"] as const).map((style) => (
                    <button
                      key={style}
                      onClick={() => setDotStyle(style)}
                      className={`px-4 py-2 rounded-lg border-2 transition-all ${
                        dotStyle === style
                          ? "border-purple-600 bg-purple-50 text-purple-700"
                          : "border-slate-200 hover:border-slate-300"
                      }`}
                    >
                      {style === "square" ? "Quadrado" : style === "dots" ? "Pontos" : "Arredondado"}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Estilo dos Cantos</label>
                <div className="grid grid-cols-3 gap-2">
                  {(["square", "dot", "rounded"] as const).map((style) => (
                    <button
                      key={style}
                      onClick={() => setCornerStyle(style)}
                      className={`px-4 py-2 rounded-lg border-2 transition-all ${
                        cornerStyle === style
                          ? "border-purple-600 bg-purple-50 text-purple-700"
                          : "border-slate-200 hover:border-slate-300"
                      }`}
                    >
                      {style === "square" ? "Quadrado" : style === "dot" ? "Ponto" : "Arredondado"}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Logo (Opcional)</label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleLogoUpload}
                  className="w-full text-sm text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-purple-50 file:text-purple-700 hover:file:bg-purple-100"
                />
                {logoPreview && (
                  <div className="mt-2 flex items-center space-x-2">
                    <img
                      src={logoPreview || "/placeholder.svg"}
                      alt="Logo preview"
                      className="w-12 h-12 object-contain rounded"
                    />
                    <p className="text-sm text-slate-600">Logo carregado</p>
                  </div>
                )}
              </div>
            </div>
          </Card>

          <Button onClick={generateQRCode} className="w-full bg-purple-600 hover:bg-purple-700" size="lg">
            <RefreshCw className="h-4 w-4 mr-2" />
            Gerar QR Code
          </Button>
        </div>

        <div className="space-y-6">
          <Card className="p-6">
            <h2 className="text-lg font-semibold text-slate-900 mb-4">Preview</h2>
            <div className="flex flex-col items-center justify-center bg-slate-50 rounded-lg p-8 min-h-[400px]">
              {qrGenerated ? (
                <div className="space-y-4">
                  <div ref={qrCodeRef} className="flex items-center justify-center" />
                  <Badge variant="outline" className="text-green-600 border-green-200 bg-green-50">
                    QR Code Dinâmico - Editável
                  </Badge>
                </div>
              ) : (
                <div className="text-center text-slate-400">
                  <div className="w-48 h-48 border-2 border-dashed border-slate-300 rounded-lg flex items-center justify-center mb-4">
                    <span className="text-4xl">?</span>
                  </div>
                  <p>Configure e gere seu QR Code</p>
                </div>
              )}
            </div>
          </Card>

          {qrGenerated && (
            <Card className="p-6">
              <h2 className="text-lg font-semibold text-slate-900 mb-4">Download</h2>
              <div className="space-y-3">
                <Button onClick={() => downloadQRCode("png")} variant="outline" className="w-full justify-start">
                  <Download className="h-4 w-4 mr-2" />
                  Baixar PNG (300x300)
                </Button>
                <Button onClick={() => downloadQRCode("svg")} variant="outline" className="w-full justify-start">
                  <Download className="h-4 w-4 mr-2" />
                  Baixar SVG (Vetorizado)
                </Button>
                <Button
                  onClick={handleSaveCampaign}
                  disabled={isSaving}
                  className="w-full bg-purple-600 hover:bg-purple-700"
                >
                  {isSaving ? (
                    <>
                      <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                      Salvando...
                    </>
                  ) : (
                    <>
                      <Save className="h-4 w-4 mr-2" />
                      Salvar Campanha
                    </>
                  )}
                </Button>
              </div>

              <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                <h3 className="font-medium text-blue-900 mb-2">Vantagens do QR Code Dinâmico:</h3>
                <ul className="text-sm text-blue-800 space-y-1">
                  <li>• Edite a URL de destino a qualquer momento</li>
                  <li>• Rastreie scans e estatísticas em tempo real</li>
                  <li>• Não precisa reimprimir o QR Code</li>
                  <li>• Capture leads automaticamente</li>
                </ul>
              </div>
            </Card>
          )}
        </div>
      </div>
    </div>
  )
}
