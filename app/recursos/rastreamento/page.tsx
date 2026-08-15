import type { Metadata } from "next"
import RastreamentoClientPage from "./RastreamentoClientPage"

export const metadata: Metadata = {
  title: "Rastreamento de QR Codes - Analytics e Métricas Avançadas",
  description:
    "Aprenda a rastrear e analisar performance de QR Codes. Métricas importantes, dashboards, relatórios e otimização baseada em dados.",
  keywords:
    "rastreamento QR code, analytics QR, métricas QR code, dashboard QR, relatórios QR, otimização campanhas QR",
  openGraph: {
    title: "Rastreamento de QR Codes - Transforme Dados em Resultados",
    description:
      "Monitore, analise e otimize suas campanhas com QR Codes usando métricas avançadas e insights acionáveis.",
    type: "website",
    url: "https://qrflow.com.br/recursos/rastreamento",
  },
  twitter: {
    card: "summary_large_image",
    title: "Rastreamento de QR Codes | QR Flow",
    description:
      "Monitore, analise e otimize suas campanhas com QR Codes usando métricas avançadas e insights acionáveis.",
  },
  alternates: {
    canonical: "https://qrflow.com.br/recursos/rastreamento",
  },
}

export default function RastreamentoPage() {
  return <RastreamentoClientPage />
}
