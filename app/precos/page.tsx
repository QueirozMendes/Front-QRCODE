import PrecosClientPage from "./PrecosClientPage"
import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "Preços QR Flow — Planos para QR Codes Dinâmicos e Disparos WhatsApp",
  description:
    "Compare os planos do QR Flow: Start (R$29), Avançado (R$79) e Master Hub (R$199). Inclui QR Codes dinâmicos ilimitados, analytics avançados, CRM com captura de leads, disparos de WhatsApp em massa e domínios personalizados. Teste grátis por 7 dias.",
  keywords: [
    "preços QR Flow",
    "planos QR code",
    "quanto custa QR code dinâmico",
    "plano disparo WhatsApp",
    "assinatura plataforma marketing",
    "QR code mensal",
    "plano Start QR Flow",
    "plano Avançado QR Flow",
    "Master Hub QR Flow",
    "teste grátis QR code",
  ],
  openGraph: {
    title: "Preços QR Flow — Planos Start, Avançado e Master Hub",
    description:
      "Escolha o plano ideal: QR Codes dinâmicos, analytics, CRM e disparos de WhatsApp em massa. Teste grátis por 7 dias.",
    type: "website",
    url: "https://qrflow.com.br/precos",
    images: [
      {
        url: "/og-precos.jpg",
        width: 1200,
        height: 630,
        alt: "QR Flow — Planos e Preços",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Preços QR Flow — A partir de R$29/mês",
    description:
      "Planos completos com QR Codes dinâmicos, analytics, CRM e disparos WhatsApp. 7 dias grátis, sem cartão.",
    images: ["/og-precos.jpg"],
  },
  alternates: {
    canonical: "https://qrflow.com.br/precos",
  },
}

export default function PrecosPage() {
  return <PrecosClientPage />
}
