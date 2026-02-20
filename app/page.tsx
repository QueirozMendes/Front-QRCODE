import ClientPage from "./ClientPage"
import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "QR Flow - Gerador de QR Code Dinamico com Analytics, CRM e Integracoes | Plataforma #1 do Brasil",
  description:
    "Crie QR Codes dinamicos personalizados com rastreamento em tempo real, analytics avancados, CRM de leads integrado e integracoes com Salesforce, HubSpot, Pipedrive, RD Station. Capture leads automaticamente, gerencie campanhas de marketing e aumente suas vendas. Teste gratis por 7 dias.",
  keywords: [
    "QR code dinamico",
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
    "cardapio digital QR code",
    "QR code imobiliaria",
    "QR code varejo",
    "QR code evento",
    "QR code personalizado com cores",
    "gerador QR code online gratis",
    "QR code dinamico Brasil",
    "plataforma QR code",
    "gerenciador QR code",
    "QR code analytics tempo real",
    "QR code geolocalizacao",
    "formulario captura leads",
    "integracoes CRM",
    "Zapier QR code",
    "API QR code",
    "webhook leads",
    "marketing offline online",
    "conversao campanhas offline",
    "QR code LGPD",
    "QR code seguro",
    "MercadoPago QR code",
  ],
  openGraph: {
    title: "QR Flow - Crie QR Codes Dinamicos que Capturam Leads e Aumentam Vendas",
    description:
      "Plataforma completa para criar QR Codes dinamicos com personalizacao total, analytics em tempo real, CRM integrado e integracoes com Salesforce, HubSpot, RD Station e +5.000 ferramentas. Teste gratis!",
    type: "website",
    url: "https://qrflow.com.br",
    siteName: "QR Flow",
    locale: "pt_BR",
    images: [
      {
        url: "/og-home.jpg",
        width: 1200,
        height: 630,
        alt: "QR Flow - Plataforma de QR Codes Dinamicos com Analytics e CRM",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "QR Flow - QR Codes Dinamicos com Analytics e CRM Integrado",
    description:
      "Crie, personalize e rastreie QR Codes dinamicos. Capture leads automaticamente e integre com Salesforce, HubSpot, RD Station. Teste gratis!",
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
    description: "Plataforma brasileira para criacao e gerenciamento de QR Codes dinamicos com analytics, CRM e integracoes.",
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
    description: "Gerador de QR Codes dinamicos com rastreamento, analytics avancados, CRM de leads e integracoes com Salesforce, HubSpot, Pipedrive e RD Station.",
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
        name: "Avancado",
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
        name: "O que e um QR Code dinamico e qual a diferenca para um QR Code estatico?",
        acceptedAnswer: {
          "@type": "Answer",
          text: "Um QR Code dinamico permite que voce altere o destino (URL) a qualquer momento sem precisar reimprimir o material. Alem disso, ele rastreia cada scan com dados como localizacao, dispositivo e horario. Ja um QR Code estatico tem a URL fixa e nao oferece nenhum tipo de rastreamento ou analytics.",
        },
      },
      {
        "@type": "Question",
        name: "Quais CRMs e ferramentas posso integrar com o QR Flow?",
        acceptedAnswer: {
          "@type": "Answer",
          text: "Temos integracoes nativas com Salesforce, HubSpot, Pipedrive, RD Station, Mailchimp, ActiveCampaign, Zapier, Make, n8n e Google Sheets. Tambem oferecemos API REST completa para integracoes customizadas.",
        },
      },
      {
        "@type": "Question",
        name: "Como funciona o teste gratis de 7 dias?",
        acceptedAnswer: {
          "@type": "Answer",
          text: "Voce cria sua conta gratuitamente e tem acesso completo a todas as funcionalidades por 7 dias. Nao e necessario cartao de credito e voce pode cancelar a qualquer momento sem custos.",
        },
      },
      {
        "@type": "Question",
        name: "O QR Flow e compativel com a LGPD?",
        acceptedAnswer: {
          "@type": "Answer",
          text: "Sim! O QR Flow e 100% compativel com a LGPD. Todos os dados sao criptografados em transito e em repouso, armazenados em servidores seguros com backups automaticos.",
        },
      },
      {
        "@type": "Question",
        name: "Posso usar o QR Flow para criar cardapios digitais?",
        acceptedAnswer: {
          "@type": "Answer",
          text: "Sim! Crie um QR Code dinamico que aponta para seu cardapio online. Quando mudar o cardapio, basta atualizar o destino do QR Code sem reimprimir as mesas.",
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
