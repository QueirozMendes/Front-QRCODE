import type { Metadata } from "next"
import GeracaoClientPage from "./GeracaoClientPage"

export const metadata: Metadata = {
  title: "Geração de QR Codes - Guia Completo e Melhores Práticas",
  description:
    "Aprenda a gerar QR Codes otimizados para diferentes objetivos. Guia completo com tipos, configurações, bulk generation e APIs.",
  keywords:
    "geração QR code, criar QR code, tipos QR code, bulk generation, API QR code, configurações QR, otimização QR code",
  openGraph: {
    title: "Geração de QR Codes - Do Básico ao Avançado",
    description: "Domine todas as técnicas de geração de QR Codes, desde configurações básicas até automação em massa.",
    type: "website",
    url: "https://qrflow.com.br/recursos/geracao",
  },
  twitter: {
    card: "summary_large_image",
    title: "Geração de QR Codes - Guia Completo | QR Flow",
    description: "Domine todas as técnicas de geração de QR Codes, desde configurações básicas até automação em massa.",
  },
  alternates: {
    canonical: "https://qrflow.com.br/recursos/geracao",
  },
}

export default function GeracaoPage() {
  return <GeracaoClientPage />
}
