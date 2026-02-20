import type { Metadata } from "next"
import CRMClientPage from "./CRMClientPage"

export const metadata: Metadata = {
  title: "CRM Integrado para QR Codes - Capture e Qualifique Leads | QR Flow",
  description:
    "Transforme cada scan em oportunidade de negócio. CRM integrado com captura automática de leads, scoring inteligente e automação de follow-up.",
  keywords:
    "CRM QR code, captura leads QR, lead scoring, automação marketing, CRM integrado, qualificação leads, pipeline vendas, nurturing leads",
  openGraph: {
    title: "CRM Integrado - Transforme Scans em Vendas",
    description:
      "Capture leads automaticamente, qualifique com scoring inteligente e acelere seu pipeline de vendas com nosso CRM integrado.",
    type: "website",
  },
}

export default function CRMPage() {
  return <CRMClientPage />
}
