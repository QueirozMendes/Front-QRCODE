import PrecosClientPage from "./PrecosClientPage"
import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "Preços - QR Hub",
  description:
    "Escolha o plano ideal para suas campanhas de QR Codes dinâmicos. Planos flexíveis com analytics completos, CRM integrado e suporte especializado.",
  keywords: [
    "preços QR codes",
    "planos QR Hub",
    "assinatura QR codes",
    "preços marketing digital",
    "planos analytics QR code",
  ],
  openGraph: {
    title: "Preços - QR Hub",
    description:
      "Escolha o plano ideal para suas campanhas de QR Codes dinâmicos. Planos flexíveis com analytics completos e CRM integrado.",
    type: "website",
    url: "https://qrhub.com/precos",
  },
}

export default function PrecosPage() {
  return <PrecosClientPage />
}
