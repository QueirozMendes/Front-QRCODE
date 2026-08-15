import PrecosClientPage from "./PrecosClientPage"
import type { Metadata } from "next"

const structuredData = {
  "@context": "https://schema.org",
  "@type": "SoftwareApplication",
  name: "QR Flow",
  applicationCategory: "BusinessApplication",
  operatingSystem: "Web",
  url: "https://qrflow.com.br",
  description:
    "Plataforma completa para criar, personalizar e rastrear QR Codes dinâmicos com analytics em tempo real, CRM de leads e automações inteligentes.",
  offers: [
    {
      "@type": "Offer",
      name: "Start — Mensal",
      price: "29.00",
      priceCurrency: "BRL",
      priceValidUntil: "2027-12-31",
      availability: "https://schema.org/InStock",
      url: "https://qrflow.com.br/precos",
      description: "5 QR Codes ativos, 8 tipos, 20 templates, analytics básico. Suporte por email.",
    },
    {
      "@type": "Offer",
      name: "Start — Anual",
      price: "290.00",
      priceCurrency: "BRL",
      priceValidUntil: "2027-12-31",
      availability: "https://schema.org/InStock",
      url: "https://qrflow.com.br/precos",
      description: "Plano Start cobrado anualmente com 17% de desconto.",
    },
    {
      "@type": "Offer",
      name: "Avançado — Mensal",
      price: "79.00",
      priceCurrency: "BRL",
      priceValidUntil: "2027-12-31",
      availability: "https://schema.org/InStock",
      url: "https://qrflow.com.br/precos",
      description: "QR Codes ilimitados, analytics avançado, multi-usuários, automações de marketing, integração WhatsApp. Suporte prioritário.",
    },
    {
      "@type": "Offer",
      name: "Avançado — Anual",
      price: "790.00",
      priceCurrency: "BRL",
      priceValidUntil: "2027-12-31",
      availability: "https://schema.org/InStock",
      url: "https://qrflow.com.br/precos",
      description: "Plano Avançado cobrado anualmente com 17% de desconto.",
    },
    {
      "@type": "Offer",
      name: "Master Hub — Mensal",
      price: "199.00",
      priceCurrency: "BRL",
      priceValidUntil: "2027-12-31",
      availability: "https://schema.org/InStock",
      url: "https://qrflow.com.br/precos",
      description: "Tudo do Avançado mais domínio personalizado white-label, CRM completo, leads ilimitados, formulários, API, relatórios PDF. Suporte VIP 24/7.",
    },
    {
      "@type": "Offer",
      name: "Master Hub — Anual",
      price: "1990.00",
      priceCurrency: "BRL",
      priceValidUntil: "2027-12-31",
      availability: "https://schema.org/InStock",
      url: "https://qrflow.com.br/precos",
      description: "Plano Master Hub cobrado anualmente com 17% de desconto.",
    },
  ],
}

export const metadata: Metadata = {
  title: {
    absolute: "Preços QR Flow — Planos para QR Codes Dinâmicos e Disparos WhatsApp",
  },
  description:
    "Compare os planos do QR Flow: Start (R$29), Avançado (R$79) e Master Hub (R$199). Inclui QR Codes dinâmicos ilimitados, analytics avançados, CRM com captura de leads, disparos de WhatsApp em massa e domínios personalizados. Teste grátis por 7 dias.",
  keywords: [
    "preços QR Flow",
    "planos QR code",
    "quanto custa QR code dinâmico",
    "plano disparo WhatsApp",
    "assinatura plataforma marketing",
    "QR code mensal",
    "plano Start QR Flow",
    "plano Avançado QR Flow",
    "Master Hub QR Flow",
    "teste grátis QR code",
  ],
  openGraph: {
    title: "Preços QR Flow — Planos Start, Avançado e Master Hub",
    description:
      "Escolha o plano ideal: QR Codes dinâmicos, analytics, CRM e disparos de WhatsApp em massa. Teste grátis por 7 dias.",
    type: "website",
    url: "https://qrflow.com.br/precos",
  },
  twitter: {
    card: "summary_large_image",
    title: "Preços QR Flow — A partir de R$29/mês",
    description:
      "Planos completos com QR Codes dinâmicos, analytics, CRM e disparos WhatsApp. 7 dias grátis, sem cartão.",
  },
  alternates: {
    canonical: "https://qrflow.com.br/precos",
  },
}

export default function PrecosPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />
      <PrecosClientPage />
    </>
  )
}
