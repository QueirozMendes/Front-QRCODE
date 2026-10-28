import ClientPage from "./ClientPage"
import type { Metadata } from "next"

export const metadata: Metadata = {
  title: { absolute: "QR Flow | QR Codes dinâmicos, rastreamento e gestão de leads" },
  description:
    "Crie e gerencie QR Codes dinâmicos, acompanhe leituras e organize leads em um só lugar com a QR Flow. Conheça as ferramentas para suas campanhas.",
  keywords: [
    "QR Code dinâmico",
    "gerador de QR Code",
    "QR Code personalizado",
    "rastreamento de QR Code",
    "analytics de QR Code",
    "captura de leads",
    "CRM de leads",
  ],
  alternates: { canonical: "https://qrflow.com.br/" },
  openGraph: {
    title: "QR Flow | QR Codes dinâmicos e gestão de leads",
    description: "Crie QR Codes dinâmicos, acompanhe leituras e organize os leads das suas campanhas.",
    type: "website",
    url: "https://qrflow.com.br/",
    siteName: "QR Flow",
    locale: "pt_BR",
  },
  twitter: {
    card: "summary_large_image",
    title: "QR Flow | QR Codes dinâmicos e gestão de leads",
    description: "QR Codes dinâmicos, rastreamento de leituras e organização de leads.",
  },
  robots: { index: true, follow: true },
}

function JsonLd() {
  const organizationSchema = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: "QR Flow",
    url: "https://qrflow.com.br",
    logo: "https://qrflow.com.br/icon.svg",
    description: "Plataforma para criação e gerenciamento de QR Codes dinâmicos, acompanhamento de leituras e gestão de leads.",
    contactPoint: {
      "@type": "ContactPoint",
      contactType: "customer service",
      availableLanguage: "Portuguese",
    },
    sameAs: [],
  }

  const softwareSchema = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: "QR Flow",
    applicationCategory: "BusinessApplication",
    operatingSystem: "Web",
    url: "https://qrflow.com.br/",
    description: "Plataforma web para criar QR Codes dinâmicos, acompanhar leituras e gerenciar leads.",
  }

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(softwareSchema) }}
      />
    </>
  )
}

export default function HomePage() {
  return (
    <>
      <JsonLd />
      <ClientPage />
    </>
  )
}
