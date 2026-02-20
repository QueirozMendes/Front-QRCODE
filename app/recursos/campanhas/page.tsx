import type { Metadata } from "next"
import CampanhasClientPage from "./CampanhasClientPage"

export const metadata: Metadata = {
  title: "Campanhas de QR Code - Estratégias e Melhores Práticas | QR Flow",
  description:
    "Aprenda a criar campanhas de QR Code eficazes que geram resultados. Guias completos, estratégias comprovadas e cases de sucesso para maximizar suas conversões.",
  keywords:
    "campanhas QR code, marketing com QR code, estratégias QR code, campanhas offline, marketing digital, conversão QR code, ROI campanhas",
}

export default function CampanhasPage() {
  return <CampanhasClientPage />
}
