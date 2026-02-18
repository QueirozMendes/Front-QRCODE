"use client"

import { useEffect, useState } from "react"
import { createBrowserClient } from "@/lib/supabase/client"
import LoadingScreen from "@/components/LoadingScreen"

export default function ScanRedirectClient({ shortCode }: { shortCode: string }) {
  const [error, setError] = useState<string | null>(null)
  const supabase = createBrowserClient()

  useEffect(() => {
    async function processQRScan() {
      try {
        const { data: link, error: linkError } = await supabase
          .from("links")
          .select("*, qrcodes(id, campaign_id, user_id)")
          .eq("short_code", shortCode)
          .single()

        if (linkError || !link) {
          setError("QR Code não encontrado")
          return
        }

        if (link.qrcodes) {
          fetch("/api/track-scan", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              qrcodeId: link.qrcodes.id,
              campaignId: link.qrcodes.campaign_id,
            }),
          }).catch(() => {})
        }

        window.location.href = link.destination_url
      } catch (err) {
        console.error("Error processing scan:", err)
        setError("Erro ao processar QR Code")
      }
    }

    processQRScan()
  }, [shortCode, supabase])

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
