import type { Metadata } from "next"
import ProdutosClientPage from "./ProdutosClientPage"

export const metadata: Metadata = {
  title: "Produtos QR Flow — QR Codes Dinâmicos, Analytics, CRM e Disparos WhatsApp",
  description:
    "Conheça todos os produtos do QR Flow: QR Codes dinâmicos editáveis, analytics avançados em tempo real, CRM com captura automática de leads, personalização white-label e disparos de mensagens em massa pelo WhatsApp. Plataforma completa para marketing digital no Brasil.",
  keywords: [
    "QR code dinâmico",
    "gerador de QR code",
    "disparo WhatsApp em massa",
    "mensagens em massa WhatsApp",
    "CRM captura de leads",
    "analytics QR code",
    "rastreamento de campanha",
    "QR code personalizável",
    "plataforma QR code Brasil",
    "automação de marketing",
    "lead scoring",
    "relatório QR code",
  ],
  openGraph: {
    title: "Produtos QR Flow — QR Codes Dinâmicos, Analytics, CRM e Disparos WhatsApp",
    description:
      "Plataforma completa: crie QR Codes dinâmicos, rastreie scans com analytics avançados, capture leads via CRM e envie mensagens em massa pelo WhatsApp.",
    type: "website",
    url: "https://qrflow.com.br/produtos",
    images: [
      {
        url: "/og-produtos.jpg",
        width: 1200,
        height: 630,
        alt: "QR Flow — Produtos para Marketing Digital",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Produtos QR Flow — QR Codes Dinâmicos, Analytics, CRM e Disparos WhatsApp",
    description:
      "Crie QR Codes dinâmicos, analise scans em tempo real, capture leads e faça disparos de WhatsApp em massa. Tudo em uma plataforma.",
    images: ["/twitter-produtos.jpg"],
  },
  alternates: {
    canonical: "https://qrflow.com.br/produtos",
  },
}

export default function ProdutosPage() {
  return <ProdutosClientPage />
}
