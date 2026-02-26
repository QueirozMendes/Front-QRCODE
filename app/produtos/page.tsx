import type { Metadata } from "next"
import ProdutosClientPage from "./ProdutosClientPage"

export const metadata: Metadata = {
  title: "Produtos QR Flow - QR Codes Dinâmicos, Analytics e CRM Integrado",
  description:
    "Descubra todos os produtos do QR Flow: QR Codes dinâmicos personalizáveis, analytics avançados, CRM integrado e ferramentas de personalização para suas campanhas de marketing.",
  keywords: [
    "QR codes dinâmicos",
    "analytics marketing",
    "CRM integrado",
    "personalização QR codes",
    "rastreamento campanhas",
    "gerador QR code",
    "dashboard QR code",
    "leads automáticos",
    "conversão marketing",
  ],
  openGraph: {
    title: "Produtos QR Flow - Soluções Completas para Marketing Digital",
    description:
      "QR Codes dinâmicos, analytics avançados e CRM integrado para impulsionar suas campanhas de marketing.",
    type: "website",
    url: "https://qrflow.com.br/produtos",
    images: [
      {
        url: "/og-produtos.jpg",
        width: 1200,
        height: 630,
        alt: "QR Flow - Produtos para Marketing Digital",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Produtos QR Flow - Soluções Completas para Marketing Digital",
    description: "QR Codes dinâmicos, analytics avançados e CRM integrado para suas campanhas.",
    images: ["/twitter-produtos.jpg"],
  },
  alternates: {
    canonical: "https://qrflow.com.br/produtos",
  },
}

export default function ProdutosPage() {
  return <ProdutosClientPage />
}
