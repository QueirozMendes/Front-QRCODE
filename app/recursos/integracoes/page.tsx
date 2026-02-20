import type { Metadata } from "next"
import IntegracoesClientPage from "./IntegracoesClientPage"

export const metadata: Metadata = {
  title: "Integrações QR Code - Conecte com suas Ferramentas | QR Flow",
  description:
    "Integre QR Codes dinâmicos com CRM, marketing automation, analytics e mais. API completa, webhooks e conectores nativos para maximizar seus resultados.",
  keywords:
    "integração QR code, API QR code, webhook QR code, CRM integração, marketing automation, Zapier, integração sistemas",
}

export default function IntegracoesPage() {
  return <IntegracoesClientPage />
}
