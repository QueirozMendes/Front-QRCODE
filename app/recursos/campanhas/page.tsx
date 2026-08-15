import type { Metadata } from "next"
import CampanhasClientPage from "./CampanhasClientPage"

export const metadata: Metadata = {
  title: "Campanhas de QR Code - Estratégias e Melhores Práticas",
  description:
    "Aprenda a criar campanhas de QR Code eficazes que geram resultados. Guias completos, estratégias comprovadas e cases de sucesso para maximizar suas conversões.",
  keywords:
    "campanhas QR code, marketing com QR code, estratégias QR code, campanhas offline, marketing digital, conversão QR code, ROI campanhas",
  openGraph: {
    title: "Campanhas de QR Code - Estratégias e Melhores Práticas",
    description:
      "Aprenda a criar campanhas de QR Code eficazes que geram resultados. Guias completos, estratégias comprovadas e cases de sucesso.",
    type: "website",
    url: "https://qrflow.com.br/recursos/campanhas",
    siteName: "QR Flow",
    locale: "pt_BR",
  },
  twitter: {
    card: "summary_large_image",
    title: "Campanhas de QR Code - Estratégias e Melhores Práticas | QR Flow",
    description:
      "Aprenda a criar campanhas de QR Code eficazes que geram resultados. Guias completos e estratégias comprovadas.",
  },
  alternates: {
    canonical: "https://qrflow.com.br/recursos/campanhas",
  },
}

export default function CampanhasPage() {
  return <CampanhasClientPage />
}
