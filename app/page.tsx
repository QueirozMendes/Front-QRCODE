import ClientPage from "./ClientPage"
import type { Metadata } from "next"

export const metadata: Metadata = {
  title: {
    absolute:
      "QR Flow - Plataforma Completa de Marketing Digital: QR Codes, WhatsApp, E-mail Marketing e Automações",
  },
  description:
    "Plataforma brasileira de marketing digital com QR Codes dinâmicos, disparos WhatsApp em massa (94% de abertura), e-mail marketing com editor visual, automações inteligentes e CRM de leads integrado. Conecte o offline ao digital e venda mais. Teste grátis por 7 dias.",
  keywords: [
    "qrcode",
    "qr code",
    "qrcode dinamico",
    "QR code dinâmico",
    "gerador de qrcode",
    "criar qrcode",
    "qrcode grátis",
    "qr code grátis",
    "qrcode com logo",
    "qrcode pix",
    "qrcode whatsapp",
    "gerador QR code",
    "disparo WhatsApp em massa",
    "WhatsApp marketing",
    "e-mail marketing",
    "email marketing Brasil",
    "automação de marketing",
    "CRM de leads",
    "plataforma marketing digital",
    "QR code personalizado",
    "criar QR code",
    "QR code rastreamento",
    "analytics QR code",
    "QR code marketing",
    "captura de leads",
    "QR code Salesforce",
    "QR code HubSpot",
    "QR code RD Station",
    "WhatsApp bulk",
    "envio em massa WhatsApp",
    "editor de email visual",
    "newsletter",
    "mala direta",
    "automação WhatsApp",
    "fluxo de leads",
    "QR code restaurante",
    "cardápio digital QR code",
    "QR code imobiliária",
    "gerador QR code online grátis",
    "QR code dinâmico Brasil",
    "marketing offline online",
    "MercadoPago",
  ],
  openGraph: {
    title: "QR Flow - QR Codes, WhatsApp, E-mail Marketing e Automações em Uma Só Plataforma",
    description:
      "Plataforma completa de marketing digital para escalar o seu negócio. QR Codes dinâmicos, disparos WhatsApp com 94% de abertura, e-mail marketing e automações inteligentes. Teste grátis!",
    type: "website",
    url: "https://qrflow.com.br",
    siteName: "QR Flow",
    locale: "pt_BR",
  },
  twitter: {
    card: "summary_large_image",
    title: "QR Flow - QR Codes Dinâmicos com Analytics e CRM Integrado",
    description:
      "Crie, personalize e rastreie QR Codes dinâmicos. Capture leads automaticamente e integre com Salesforce, HubSpot, RD Station. Teste grátis!",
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
    description: "Gerador de QR Codes dinâmicos com rastreamento, analytics avançados, CRM de leads e integrações com Salesforce, HubSpot, RD Station e Zoho CRM.",
    offers: [
      {
        "@type": "Offer",
        name: "Start",
        price: "29.00",
        priceCurrency: "BRL",
        priceValidUntil: "2027-12-31",
        availability: "https://schema.org/InStock",
      },
      {
        "@type": "Offer",
        name: "Avançado",
        price: "79.00",
        priceCurrency: "BRL",
        priceValidUntil: "2027-12-31",
        availability: "https://schema.org/InStock",
      },
      {
        "@type": "Offer",
        name: "Master Hub",
        price: "199.00",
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
          text: "Temos integrações nativas com Salesforce, HubSpot, RD Station, Zoho CRM, Mailchimp, ActiveCampaign, Zapier, Make, n8n e Google Sheets. Também oferecemos API REST completa para integrações customizadas.",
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
