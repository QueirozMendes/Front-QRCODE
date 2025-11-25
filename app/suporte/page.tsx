import type { Metadata } from "next"
import SuporteClientPage from "./SuporteClientPage"

export const metadata: Metadata = {
  title: "Suporte - Central de Ajuda | QR Hub",
  description:
    "Central de ajuda e suporte técnico do QR Hub. Encontre respostas para suas dúvidas, tutoriais completos e entre em contato conosco.",
  keywords: [
    "suporte QR Hub",
    "ajuda QR code",
    "FAQ QR codes dinâmicos",
    "contato suporte",
    "tutorial QR Hub",
    "central de ajuda",
    "dúvidas frequentes",
    "suporte técnico",
  ],
  openGraph: {
    title: "Suporte QR Hub - Central de Ajuda",
    description: "Central de ajuda e suporte técnico para todas suas dúvidas sobre QR Codes dinâmicos.",
    type: "website",
    url: "https://qrhub.com/suporte",
  },
  alternates: {
    canonical: "https://qrhub.com/suporte",
  },
}

export default function SuportePage() {
  return <SuporteClientPage />
}
