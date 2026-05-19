"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { QrCode, CheckCircle, Loader2, RefreshCw, Smartphone, AlertCircle, Power, Clock, Info } from "lucide-react"
import { swalConfirm } from "@/lib/swal"

interface Props {
  authHeader: () => Record<string, string>
}

export default function ConnectionTab({ authHeader }: Props) {
  const [loading, setLoading] = useState(true)
  const [connected, setConnected] = useState(false)
  const [phone, setPhone] = useState<string | null>(null)
  const [qrCode, setQrCode] = useState<string | null>(null)
  const [qrLoading, setQrLoading] = useState(false)
  const [showQr, setShowQr] = useState(false)
  const pollRef = useRef<NodeJS.Timeout | null>(null)

  const fetchStatus = useCallback(async () => {
    try {
      const res = await fetch("/api/wa-status", { headers: authHeader() })
      if (res.ok) {
        const d = await res.json()
        setConnected(!!d.connected)
        setPhone(d.phone || null)
      }
    } catch {}
    setLoading(false)
  }, [authHeader])

  const fetchQR = useCallback(async (reset = false): Promise<boolean> => {
    setQrLoading(true)
    let nowConnected = false
    try {
      const url = reset ? "/api/wa-qr?reset=true" : "/api/wa-qr"
      const res = await fetch(url, { headers: authHeader() })
      if (res.ok) {
        const d = await res.json()
        if (d.connected) {
          nowConnected = true
          setConnected(true)
          setPhone(d.phone || null)
          setQrCode(null)
          setShowQr(false)
          if (pollRef.current) { clearInterval(pollRef.current); pollRef.current = null }
        } else if (d.qr) {
          setQrCode(d.qr)
          setConnected(false)
        }
      }
    } catch {}
    setQrLoading(false)
    return nowConnected
  }, [authHeader])

  useEffect(() => {
    fetchStatus()
    return () => { if (pollRef.current) clearInterval(pollRef.current) }
  }, [fetchStatus])

  const startScan = async () => {
    setShowQr(true)
    const alreadyConnected = await fetchQR()
    if (alreadyConnected) return
    if (pollRef.current) clearInterval(pollRef.current)
    pollRef.current = setInterval(() => { fetchQR() }, 5000)
  }

  const stopScan = () => {
    setShowQr(false)
    setQrCode(null)
    if (pollRef.current) { clearInterval(pollRef.current); pollRef.current = null }
  }

  const handleDisconnect = async () => {
    const ok = await swalConfirm("Desconectar WhatsApp?", "Seus bots vão parar de responder até você conectar de novo.")
    if (!ok.isConfirmed) return
    await fetch("/api/wa-status", { method: "DELETE", headers: authHeader() })
    setConnected(false)
    setPhone(null)
  }

  if (loading) {
    return (
      <Card className="p-8 flex items-center justify-center text-slate-500">
        <Loader2 className="h-5 w-5 animate-spin mr-2" /> Carregando status...
      </Card>
    )
  }

  return (
    <div className="space-y-5">
      {/* Help banner */}
      <Card className="p-4 bg-gradient-to-r from-green-50 to-emerald-50 border-green-200">
        <div className="flex items-start gap-3">
          <Info className="h-5 w-5 text-green-600 flex-shrink-0 mt-0.5" />
          <div className="text-sm text-green-900 space-y-1">
            <p className="font-semibold">Conecte seu WhatsApp pro bot funcionar</p>
            <p className="text-xs">
              O bot responde automaticamente as mensagens recebidas no SEU WhatsApp.
              É como conectar o WhatsApp Web — só que ao invés do navegador,
              quem fica conectado é o robô.
            </p>
          </div>
        </div>
      </Card>

      {/* Status card */}
      <Card className="p-6">
        {connected ? (
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
            <div className="w-14 h-14 rounded-full bg-green-100 flex items-center justify-center flex-shrink-0">
              <CheckCircle className="h-7 w-7 text-green-600" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-bold text-green-700 text-lg">WhatsApp conectado</p>
              {phone && (
                <p className="text-sm text-slate-600 flex items-center gap-1.5 mt-0.5">
                  <Smartphone className="h-3.5 w-3.5" /> {phone}
                </p>
              )}
              <p className="text-xs text-slate-500 mt-1">
                Seu bot está pronto pra receber e responder mensagens.
              </p>
            </div>
            <Button variant="outline" onClick={handleDisconnect} className="text-red-600 border-red-200 hover:bg-red-50 w-full sm:w-auto">
              <Power className="h-4 w-4 mr-2" /> Desconectar
            </Button>
          </div>
        ) : !showQr ? (
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
            <div className="w-14 h-14 rounded-full bg-slate-100 flex items-center justify-center flex-shrink-0">
              <QrCode className="h-7 w-7 text-slate-500" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-bold text-slate-900 text-lg">WhatsApp desconectado</p>
              <p className="text-sm text-slate-500 mt-0.5">
                Clique abaixo pra gerar um QR Code e conectar seu WhatsApp.
              </p>
            </div>
            <Button onClick={startScan} className="bg-green-600 hover:bg-green-700 w-full sm:w-auto">
              <QrCode className="h-4 w-4 mr-2" /> Conectar WhatsApp
            </Button>
          </div>
        ) : (
          <div className="text-center">
            <h3 className="font-bold text-slate-900 text-lg mb-1">Escaneie o QR Code</h3>
            <p className="text-sm text-slate-500 mb-4">
              Abra o WhatsApp no celular → <strong>Aparelhos conectados</strong> → <strong>Conectar aparelho</strong>
            </p>
            {qrLoading && !qrCode ? (
              <div className="py-12">
                <Loader2 className="h-12 w-12 animate-spin text-green-500 mx-auto mb-3" />
                <p className="text-sm text-slate-500 font-medium">Gerando QR Code...</p>
                <p className="text-xs text-slate-400 mt-1">Aguarde um momento</p>
              </div>
            ) : qrCode ? (
              <div className="flex flex-col items-center">
                <div className="bg-slate-50 rounded-2xl p-4 inline-block mb-3 border-2 border-green-200">
                  <img src={qrCode} alt="QR Code WhatsApp" className="w-64 h-64 rounded-xl" />
                </div>
                <p className="text-xs text-amber-600 font-medium flex items-center justify-center gap-1 mb-4">
                  <Clock className="h-3 w-3" /> O QR atualiza automaticamente a cada 5 segundos
                </p>
                <div className="flex gap-2">
                  <Button variant="outline" size="sm" onClick={() => fetchQR(true)}>
                    <RefreshCw className="h-3.5 w-3.5 mr-1.5" /> Gerar novo QR
                  </Button>
                  <Button variant="outline" size="sm" onClick={stopScan}>
                    Cancelar
                  </Button>
                </div>
              </div>
            ) : (
              <div className="py-10">
                <AlertCircle className="h-10 w-10 text-slate-300 mx-auto mb-3" />
                <p className="text-sm text-slate-500">Aguardando QR Code...</p>
                <Button onClick={() => fetchQR(true)} size="sm" variant="outline" className="mt-3">
                  <RefreshCw className="h-3.5 w-3.5 mr-1.5" /> Tentar novamente
                </Button>
              </div>
            )}
          </div>
        )}
      </Card>

      {/* How-to */}
      <Card className="p-5">
        <h4 className="font-semibold text-slate-900 mb-3 flex items-center gap-2">
          <Info className="h-4 w-4 text-purple-600" /> Como funciona?
        </h4>
        <ol className="space-y-2 text-sm text-slate-700 list-decimal list-inside">
          <li>Clique em <strong>Conectar WhatsApp</strong> aqui em cima.</li>
          <li>No seu celular, abra o WhatsApp e vá em <strong>Aparelhos conectados</strong>.</li>
          <li>Toque em <strong>Conectar um aparelho</strong> e aponte a câmera pro QR Code que aparecer aqui.</li>
          <li>Pronto! Volta na aba <strong>Chatbot</strong> e ative seus bots.</li>
        </ol>
        <p className="text-xs text-slate-500 mt-3">
          Dica: mantenha seu celular conectado à internet. Se o WhatsApp do celular sair do ar por muito tempo, a conexão aqui pode cair.
        </p>
      </Card>
    </div>
  )
}
