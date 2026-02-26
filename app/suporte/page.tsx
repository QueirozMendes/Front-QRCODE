import type { Metadata } from "next"
import SuporteClientPage from "./SuporteClientPage"

export const metadata: Metadata = {
  title: "Suporte - Central de Ajuda | QR Flow",
  description:
    "Central de ajuda e suporte técnico do QR Flow. Encontre respostas para suas dúvidas, tutoriais completos e entre em contato conosco.",
  keywords: [
    "suporte QR Flow",
    "ajuda QR code",
    "FAQ QR codes dinâmicos",
    "contato suporte",
    "tutorial QR Flow",
    "central de ajuda",
    "dúvidas frequentes",
    "suporte técnico",
  ],
  openGraph: {
    title: "Suporte QR Flow - Central de Ajuda",
    description: "Central de ajuda e suporte técnico para todas suas dúvidas sobre QR Codes dinâmicos.",
    type: "website",
    url: "https://qrflow.com.br/suporte",
  },
  alternates: {
    canonical: "https://qrflow.com.br/suporte",
  },
}

export default function SuportePage() {
  return <SuporteClientPage />
}
