import type { Metadata } from "next"
import RecursosPageClient from "./RecursosPageClient"

export const metadata: Metadata = {
  title: "Recursos QR Flow — Guias, Tutoriais e Melhores Práticas para QR Codes e WhatsApp",
  description:
    "Aprenda a usar QR Codes dinâmicos e disparos de WhatsApp em massa de forma estratégica. Guias completos, tutoriais práticos, casos de uso reais e melhores práticas para maximizar seus resultados de marketing.",
  keywords: [
    "guia QR code",
    "tutorial QR code dinâmico",
    "como fazer disparo WhatsApp",
    "mensagens em massa WhatsApp",
    "melhores práticas QR code",
    "analytics QR code tutorial",
    "captura de leads QR",
    "estratégias marketing digital",
    "casos de sucesso QR code",
    "integração WhatsApp marketing",
    "recursos educativos marketing",
    "otimização campanha QR",
  ],
  openGraph: {
    title: "Recursos QR Flow — Guias, Tutoriais e Melhores Práticas",
    description:
      "Guias completos, tutoriais práticos e estratégias comprovadas para dominar QR Codes dinâmicos e disparos de WhatsApp em massa.",
    type: "website",
    url: "https://qrflow.com.br/recursos",
    images: [
      {
        url: "/og-recursos.jpg",
        width: 1200,
        height: 630,
        alt: "QR Flow — Centro de Recursos",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Recursos QR Flow — Guias e Tutoriais",
    description:
      "Aprenda a criar QR Codes dinâmicos, analisar scans e fazer disparos em massa pelo WhatsApp com nossos guias práticos.",
    images: ["/og-recursos.jpg"],
  },
  alternates: {
    canonical: "https://qrflow.com.br/recursos",
  },
}

export default function RecursosPage() {
  return <RecursosPageClient />
}
