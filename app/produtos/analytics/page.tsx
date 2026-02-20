import type { Metadata } from "next"
import AnalyticsClientPage from "./AnalyticsClientPage"

export const metadata: Metadata = {
  title: "Analytics Avançados para QR Codes - Métricas e Insights | QR Flow",
  description:
    "Dashboards inteligentes com métricas de conversão, geolocalização e performance em tempo real. Otimize suas campanhas com dados precisos.",
  keywords:
    "analytics QR code, métricas QR code, dashboard QR code, rastreamento campanhas, geolocalização QR, conversão QR code, ROI marketing",
  openGraph: {
    title: "Analytics Avançados - Transforme Dados em Resultados",
    description:
      "Acompanhe cada scan, analise comportamento e otimize campanhas com dashboards inteligentes e insights acionáveis.",
    type: "website",
  },
}

export default function AnalyticsPage() {
  return <AnalyticsClientPage />
}
