import ClientPage from "./ClientPage"
import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "QR Flow - Gerador de QR Code Dinâmico com Analytics, CRM e Integrações | Plataforma #1 do Brasil",
  description:
    "Crie QR Codes dinâmicos personalizados com rastreamento em tempo real, analytics avançados, CRM de leads integrado e integrações com Salesforce, HubSpot, Pipedrive, RD Station. Capture leads automaticamente, gerencie campanhas de marketing e aumente suas vendas. Teste grátis por 7 dias.",
  keywords: [
    "QR code dinâmico",
    "gerador QR code",
    "QR code personalizado",
    "criar QR code",
    "QR code com logo",
    "QR code rastreamento",
    "analytics QR code",
    "QR code marketing",
    "QR code campanha",
    "QR code leads",
    "captura de leads QR code",
    "CRM QR code",
    "QR code Salesforce",
    "QR code HubSpot",
    "QR code RD Station",
    "QR code Pipedrive",
    "QR code restaurante",
    "cardápio digital QR code",
    "QR code imobiliária",
    "QR code varejo",
    "QR code evento",
    "QR code personalizado com cores",
    "gerador QR code online grátis",
    "QR code dinâmico Brasil",
    "plataforma QR code",
    "gerenciador QR code",
    "QR code analytics tempo real",
    "QR code geolocalização",
    "formulário captura leads",
    "integrações CRM",
    "Zapier QR code",
    "API QR code",
    "webhook leads",
    "marketing offline online",
    "conversão campanhas offline",
    "QR code LGPD",
    "QR code seguro",
    "MercadoPago QR code",
  ],
  openGraph: {
    title: "QR Flow - Crie QR Codes Dinâmicos que Capturam Leads e Aumentam Vendas",
    description:
      "Plataforma completa para criar QR Codes dinâmicos com personalização total, analytics em tempo real, CRM integrado e integrações com Salesforce, HubSpot, RD Station e +5.000 ferramentas. Teste grátis!",
    type: "website",
    url: "https://qrflow.com.br",
    siteName: "QR Flow",
    locale: "pt_BR",
    images: [
      {
        url: "/og-home.jpg",
        width: 1200,
        height: 630,
        alt: "QR Flow - Plataforma de QR Codes Dinâmicos com Analytics e CRM",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "QR Flow - QR Codes Dinâmicos com Analytics e CRM Integrado",
    description:
      "Crie, personalize e rastreie QR Codes dinâmicos. Capture leads automaticamente e integre com Salesforce, HubSpot, RD Station. Teste grátis!",
    images: ["/twitter-home.jpg"],
  },
  alternates: {
    canonical: "https://qrflow.com.br",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
}

function JsonLd() {
  const organizationSchema = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: "QR Flow",
    url: "https://qrflow.com.br",
    logo: "https://qrflow.com.br/icon.svg",
    description: "Plataforma brasileira para criação e gerenciamento de QR Codes dinâmicos com analytics, CRM e integrações.",
    foundingDate: "2023",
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
    url: "https://qrflow.com.br",
    description: "Gerador de QR Codes dinâmicos com rastreamento, analytics avançados, CRM de leads e integrações com Salesforce, HubSpot, Pipedrive e RD Station.",
    offers: [
      {
        "@type": "Offer",
        name: "Start",
        price: "70.00",
        priceCurrency: "BRL",
        priceValidUntil: "2027-12-31",
        availability: "https://schema.org/InStock",
      },
      {
        "@type": "Offer",
        name: "Avançado",
        price: "100.00",
        priceCurrency: "BRL",
        priceValidUntil: "2027-12-31",
        availability: "https://schema.org/InStock",
      },
      {
        "@type": "Offer",
        name: "Master Hub",
        price: "180.99",
        priceCurrency: "BRL",
        priceValidUntil: "2027-12-31",
        availability: "https://schema.org/InStock",
      },
      {
        "@type": "Offer",
        name: "Custom Hub",
        price: "299.99",
        priceCurrency: "BRL",
        priceValidUntil: "2027-12-31",
        availability: "https://schema.org/InStock",
      },
    ],
    aggregateRating: {
      "@type": "AggregateRating",
      ratingValue: "4.9",
      reviewCount: "127",
      bestRating: "5",
      worstRating: "1",
    },
  }

  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: [
      {
        "@type": "Question",
        name: "O que é um QR Code dinâmico e qual a diferença para um QR Code estático?",
        acceptedAnswer: {
          "@type": "Answer",
          text: "Um QR Code dinâmico permite que você altere o destino (URL) a qualquer momento sem precisar reimprimir o material. Além disso, ele rastreia cada scan com dados como localização, dispositivo e horário. Já um QR Code estático tem a URL fixa e não oferece nenhum tipo de rastreamento ou analytics.",
        },
      },
      {
        "@type": "Question",
        name: "Quais CRMs e ferramentas posso integrar com o QR Flow?",
        acceptedAnswer: {
          "@type": "Answer",
          text: "Temos integrações nativas com Salesforce, HubSpot, Pipedrive, RD Station, Mailchimp, ActiveCampaign, Zapier, Make, n8n e Google Sheets. Também oferecemos API REST completa para integrações customizadas.",
        },
      },
      {
        "@type": "Question",
        name: "Como funciona o teste grátis de 7 dias?",
        acceptedAnswer: {
          "@type": "Answer",
          text: "Você cria sua conta gratuitamente e tem acesso completo a todas as funcionalidades por 7 dias. Não é necessário cartão de crédito e você pode cancelar a qualquer momento sem custos.",
        },
      },
      {
        "@type": "Question",
        name: "O QR Flow é compatível com a LGPD?",
        acceptedAnswer: {
          "@type": "Answer",
          text: "Sim! O QR Flow é 100% compatível com a LGPD. Todos os dados são criptografados em trânsito e em repouso, armazenados em servidores seguros com backups automáticos.",
        },
      },
      {
        "@type": "Question",
        name: "Posso usar o QR Flow para criar cardápios digitais?",
        acceptedAnswer: {
          "@type": "Answer",
          text: "Sim! Crie um QR Code dinâmico que aponta para seu cardápio online. Quando mudar o cardápio, basta atualizar o destino do QR Code sem reimprimir as mesas.",
        },
      },
    ],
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
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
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
