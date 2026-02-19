"use client"

import { useEffect, useState } from "react"
import LoadingScreen from "@/components/LoadingScreen"

export default function ScanRedirectClient({ shortCode }: { shortCode: string }) {
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    async function processQRScan() {
      try {
        const response = await fetch(`/api/redirect/${shortCode}`)
        const data = await response.json()

        if (!response.ok || !data.destination_url) {
          setError("QR Code não encontrado")
          return
        }

        let destUrl = data.destination_url
        if (destUrl && !destUrl.startsWith("http://") && !destUrl.startsWith("https://")) {
          destUrl = "https://" + destUrl
        }
        window.location.href = destUrl
      } catch (err) {
        console.error("Error processing scan:", err)
        setError("Erro ao processar QR Code")
      }
    }

    processQRScan()
  }, [shortCode])

  if (error) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-white p-4">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-slate-900 mb-2">Ops!</h1>
          <p className="text-slate-600">{error}</p>
        </div>
      </div>
    )
  }

  return <LoadingScreen text="Processando QR Code..." variant="purple" />
}
