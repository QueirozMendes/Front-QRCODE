"use client"

import { useState } from "react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { QrCode, ArrowLeft, LinkIcon, Palette, ImageIcon, Download, Eye, Sparkles } from "lucide-react"

export default function DemonstracaoClientPage() {
  const [url, setUrl] = useState("https://exemplo.com")
  const [color, setColor] = useState("#8B5CF6")
  const [showPreview, setShowPreview] = useState(false)

  const handleGenerate = () => {
    setShowPreview(true)
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-violet-50">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-40">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <Link href="/" className="flex items-center">
            <div className="w-10 h-10 bg-purple-600 rounded-xl flex items-center justify-center">
              <QrCode className="h-6 w-6 text-white" />
            </div>
            <span className="ml-3 text-xl font-bold text-slate-900">QR Flow</span>
          </Link>
          <Link href="/cadastro">
            <Button className="bg-purple-600 hover:bg-purple-700">Criar conta grátis</Button>
          </Link>
        </div>
      </header>

      {/* Main Content */}
      <div className="container mx-auto px-4 py-12">
        <div className="max-w-6xl mx-auto">
          {/* Header Section */}
          <div className="text-center mb-12">
            <Badge className="bg-purple-100 text-purple-700 border-purple-200 mb-4">
              <Sparkles className="h-3 w-3 mr-1" />
              Demonstração Interativa
            </Badge>
            <h1 className="text-4xl md:text-5xl font-bold text-slate-900 mb-4">Veja como criar QR Codes dinâmicos</h1>
            <p className="text-lg text-slate-600 max-w-2xl mx-auto">
              Esta é uma demonstração de como funciona o processo de criação. Para ter acesso completo às
              funcionalidades, crie sua conta grátis.
            </p>
          </div>

          <div className="grid lg:grid-cols-2 gap-8">
            {/* Form Section */}
            <Card>
              <CardHeader>
                <CardTitle>Configure seu QR Code</CardTitle>
                <CardDescription>Personalize as opções básicas (demonstração)</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-2">
                  <Label htmlFor="url">URL de destino</Label>
                  <div className="relative">
                    <LinkIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-slate-400" />
                    <Input
                      id="url"
                      type="url"
                      placeholder="https://exemplo.com"
                      value={url}
                      onChange={(e) => setUrl(e.target.value)}
                      className="pl-10"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="color">Cor do QR Code</Label>
                  <div className="flex gap-2">
                    <div className="relative flex-1">
                      <Palette className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-slate-400" />
                      <Input
                        id="color"
                        type="text"
                        value={color}
                        onChange={(e) => setColor(e.target.value)}
                        className="pl-10"
                      />
                    </div>
                    <input
                      type="color"
                      value={color}
                      onChange={(e) => setColor(e.target.value)}
                      className="w-14 h-10 rounded-lg border border-slate-300 cursor-pointer"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="logo">Logo (opcional)</Label>
                  <div className="relative">
                    <ImageIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-slate-400" />
                    <Input id="logo" type="file" accept="image/*" className="pl-10" disabled />
                  </div>
                  <p className="text-xs text-slate-500">Disponível apenas na versão completa</p>
                </div>

                <div className="bg-amber-50 border border-amber-200 rounded-lg p-4">
                  <p className="text-sm text-amber-900">
                    <strong>Modo demonstração:</strong> Esta é uma prévia de como funciona. O QR Code gerado não é
                    funcional. Crie sua conta para ter acesso completo.
                  </p>
                </div>

                <Button onClick={handleGenerate} className="w-full bg-purple-600 hover:bg-purple-700">
                  <Eye className="mr-2 h-4 w-4" />
                  Gerar prévia do QR Code
                </Button>
              </CardContent>
            </Card>

            {/* Preview Section */}
            <div className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Prévia do QR Code</CardTitle>
                  <CardDescription>Visualize como ficaria seu QR Code</CardDescription>
                </CardHeader>
                <CardContent>
                  {showPreview ? (
                    <div className="space-y-4">
                      <div className="bg-white border-2 border-slate-200 rounded-xl p-8 flex items-center justify-center">
                        <div className="relative">
                          <img
                            src={`/placeholder.svg?height=300&width=300&query=QR+Code+purple+demo`}
                            alt="QR Code Demo"
                            className="w-64 h-64 rounded-lg"
                            style={{ filter: `hue-rotate(${color === "#8B5CF6" ? "0deg" : "180deg"})` }}
                          />
                          <div className="absolute inset-0 flex items-center justify-center">
                            <Badge className="bg-white/90 backdrop-blur-sm text-slate-700 border-slate-300">DEMO</Badge>
                          </div>
                        </div>
                      </div>

                      <div className="space-y-2">
                        <p className="text-sm text-slate-600">
                          <strong>URL:</strong> {url}
                        </p>
                        <p className="text-sm text-slate-600">
                          <strong>Cor:</strong> {color}
                        </p>
                      </div>

                      <div className="grid grid-cols-2 gap-3">
                        <Button variant="outline" disabled>
                          <Download className="mr-2 h-4 w-4" />
                          Baixar PNG
                        </Button>
                        <Button variant="outline" disabled>
                          <Download className="mr-2 h-4 w-4" />
                          Baixar SVG
                        </Button>
                      </div>

                      <p className="text-xs text-center text-slate-500">Downloads disponíveis na versão completa</p>
                    </div>
                  ) : (
                    <div className="h-96 flex items-center justify-center border-2 border-dashed border-slate-300 rounded-xl">
                      <div className="text-center">
                        <QrCode className="h-16 w-16 text-slate-300 mx-auto mb-4" />
                        <p className="text-slate-500">Clique em "Gerar prévia" para visualizar</p>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>

              <Card className="bg-gradient-to-br from-purple-600 to-violet-600 text-white border-0">
                <CardContent className="pt-6">
                  <h3 className="text-xl font-bold mb-2">Pronto para começar?</h3>
                  <p className="mb-4 text-purple-100">
                    Crie sua conta grátis e tenha acesso a todas as funcionalidades por 3 dias.
                  </p>
                  <Link href="/cadastro">
                    <Button className="w-full bg-white text-purple-600 hover:bg-purple-50">Criar conta grátis</Button>
                  </Link>
                </CardContent>
              </Card>
            </div>
          </div>

          {/* Back Link */}
          <div className="mt-8 text-center">
            <Link href="/" className="inline-flex items-center text-slate-600 hover:text-slate-900">
              <ArrowLeft className="h-4 w-4 mr-1" />
              Voltar para home
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
