import ClientPage from "./ClientPage"
import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "QR Flow - QR Codes Dinâmicos para Suas Campanhas de Marketing",
  description:
    "Crie, personalize e rastreie QR Codes dinâmicos com analytics completos. Conecte seu marketing físico ao digital, capture leads automaticamente e impulsione seus resultados com a plataforma mais completa do mercado.",
  keywords: [
    "QR codes dinâmicos",
    "gerador QR code",
    "analytics QR code",
    "marketing digital",
    "campanhas offline",
    "rastreamento QR code",
    "CRM integrado",
    "personalização QR code",
    "leads QR code",
    "conversão marketing",
  ],
  openGraph: {
    title: "QR Flow - QR Codes Dinâmicos para Marketing Digital",
    description:
      "Plataforma completa para criar, personalizar e rastrear QR Codes dinâmicos. Analytics avançados, CRM integrado e personalização total para suas campanhas.",
    type: "website",
    url: "https://qrflow.com.br",
    images: [
      {
        url: "/og-home.jpg",
        width: 1200,
        height: 630,
        alt: "QR Flow - Dashboard de QR Codes Dinâmicos",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "QR Flow - QR Codes Dinâmicos para Marketing Digital",
    description:
      "Crie, personalize e rastreie QR Codes dinâmicos com analytics completos. Conecte marketing físico ao digital.",
    images: ["/twitter-home.jpg"],
  },
  alternates: {
    canonical: "https://qrflow.com.br",
  },
}

export default function HomePage() {
  return <ClientPage />
}
