import type { Metadata } from "next"
import PersonalizacaoClientPage from "./PersonalizacaoClientPage"

export const metadata: Metadata = {
  title: "Personalização Total de QR Codes - Cores, Logos e Design | QR Flow",
  description:
    "Personalize completamente seus QR Codes com cores infinitas, logos, frames e call-to-actions. Mantenha sua identidade visual em todas as campanhas.",
  keywords:
    "personalização QR code, QR code customizado, logo QR code, cores QR code, design QR code, branding QR code, identidade visual QR",
  openGraph: {
    title: "Personalização Total - Sua Marca em Destaque",
    description:
      "Cores infinitamente personalizáveis, logos, frames e elementos visuais que refletem perfeitamente sua identidade de marca.",
    type: "website",
  },
}

export default function PersonalizacaoPage() {
  return <PersonalizacaoClientPage />
}
