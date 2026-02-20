import type { Metadata } from "next"
import RecursosPageClient from "./RecursosPageClient"

export const metadata: Metadata = {
  title: "Recursos QR Flow - Guias, Tutoriais e Melhores Práticas | QR Flow",
  description:
    "Aprenda a usar QR Codes de forma estratégica. Guias completos, tutoriais práticos, casos de uso e melhores práticas para maximizar seus resultados.",
  keywords:
    "guia QR code, tutorial QR code, melhores práticas QR, como usar QR code, estratégias QR code, marketing QR code, recursos educativos",
  openGraph: {
    title: "Recursos Educativos - Domine o Marketing com QR Codes",
    description:
      "Guias completos, tutoriais práticos e estratégias comprovadas para maximizar seus resultados com QR Codes.",
    type: "website",
  },
}

export default function RecursosPage() {
  return <RecursosPageClient />
}
