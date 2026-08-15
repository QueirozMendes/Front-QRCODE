import type { Metadata } from "next"
import AnalyticsClientPage from "./AnalyticsClientPage"

export const metadata: Metadata = {
  title: "Analytics Avançados para QR Codes - Métricas e Insights",
  description:
    "Dashboards inteligentes com métricas de conversão, geolocalização e performance em tempo real. Otimize suas campanhas com dados precisos.",
  keywords:
    "analytics QR code, métricas QR code, dashboard QR code, rastreamento campanhas, geolocalização QR, conversão QR code, ROI marketing",
  openGraph: {
    title: "Analytics Avançados - Transforme Dados em Resultados",
    description:
      "Acompanhe cada scan, analise comportamento e otimize campanhas com dashboards inteligentes e insights acionáveis.",
    type: "website",
    url: "https://qrflow.com.br/produtos/analytics",
  },
  twitter: {
    card: "summary_large_image",
    title: "Analytics Avançados para QR Codes | QR Flow",
    description:
      "Acompanhe cada scan, analise comportamento e otimize campanhas com dashboards inteligentes e insights acionáveis.",
  },
  alternates: {
    canonical: "https://qrflow.com.br/produtos/analytics",
  },
}

export default function AnalyticsPage() {
  return <AnalyticsClientPage />
}
