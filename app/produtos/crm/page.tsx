import type { Metadata } from "next"
import CRMClientPage from "./CRMClientPage"

export const metadata: Metadata = {
  title: "CRM Visual de Vendas com Kanban e Funis Customizáveis | QR Flow",
  description:
    "CRM completo com kanban drag-and-drop, funis ilimitados, etapas customizáveis, valor por negócio, ganhos e perdidos, captura automática de leads via QR Code e formulários. Teste grátis por 7 dias.",
  keywords:
    "CRM kanban, CRM brasileiro, funil de vendas, pipeline de vendas, CRM com kanban, gestão de leads, captura de leads QR Code, CRM grátis, CRM SaaS, etapas customizáveis, ganhos e perdidos, CRM visual, CRM drag and drop, CRM para vendas, gestão de negócios, CRM integrado QR Code",
  openGraph: {
    title: "CRM Visual de Vendas — Kanban com Funis Customizáveis",
    description:
      "Organize seus leads em funis com etapas customizáveis. Arraste cards entre estágios, registre o valor de cada negócio e acompanhe ganhos e perdidos. Tudo integrado ao QR Code.",
    type: "website",
    url: "https://qrflow.com.br/produtos/crm",
    siteName: "QR Flow",
  },
  twitter: {
    card: "summary_large_image",
    title: "CRM Visual de Vendas com Kanban — QR Flow",
    description:
      "Funis ilimitados, kanban drag-and-drop, valor por negócio, ganhos e perdidos. CRM brasileiro completo integrado ao QR Code.",
  },
  alternates: {
    canonical: "https://qrflow.com.br/produtos/crm",
  },
}

export default function CRMPage() {
  return <CRMClientPage />
}
