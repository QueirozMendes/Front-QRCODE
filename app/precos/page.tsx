import PrecosClientPage from "./PrecosClientPage"
import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "Preços - QR Flow",
  description:
    "Escolha o plano ideal para suas campanhas de QR Codes dinâmicos. Planos flexíveis com analytics completos, CRM integrado e suporte especializado.",
  keywords: [
    "preços QR codes",
    "planos QR Flow",
    "assinatura QR codes",
    "preços marketing digital",
    "planos analytics QR code",
  ],
  openGraph: {
    title: "Preços - QR Flow",
    description:
      "Escolha o plano ideal para suas campanhas de QR Codes dinâmicos. Planos flexíveis com analytics completos e CRM integrado.",
    type: "website",
    url: "https://qrflow.com.br/precos",
  },
}

export default function PrecosPage() {
  return <PrecosClientPage />
}
