import type { Metadata } from "next"
import SuporteClientPage from "./SuporteClientPage"

const faqSchema = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: [
    {
      "@type": "Question",
      name: "Como funciona o teste grátis de 7 dias?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Você tem acesso às funcionalidades por 7 dias, sem precisar inserir cartão de crédito. Durante o período de teste, você pode criar até 5 QR Codes e 5 campanhas para experimentar a plataforma. Pode cancelar a qualquer momento sem custos.",
      },
    },
    {
      "@type": "Question",
      name: "Posso integrar com meu CRM atual?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Sim! Temos integrações nativas com os principais CRMs do mercado: Salesforce, HubSpot, Zoho CRM, RD Station, ActiveCampaign, Mailchimp e muitos outros. Também oferecemos API REST completa para integrações customizadas. Nossa equipe técnica pode ajudar na configuração.",
      },
    },
    {
      "@type": "Question",
      name: "Quantos QR Codes posso criar em cada plano?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "No plano Start (R$29/mês) você pode ter até 50 QR Codes ativos. No plano Avançado (R$79/mês) até 500 QR Codes. No plano Master Hub (R$199/mês) QR Codes ilimitados. Todos os QR Codes são dinâmicos, permitindo edição do destino sem reimprimir.",
      },
    },
    {
      "@type": "Question",
      name: "Os dados dos meus leads ficam seguros?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Absolutamente! Somos 100% compatíveis com a LGPD brasileira. Usamos criptografia end-to-end, nossa infraestrutura fica na AWS com certificações de segurança, fazemos backups automáticos diários e temos monitoramento 24/7. Seus dados nunca são compartilhados com terceiros.",
      },
    },
    {
      "@type": "Question",
      name: "Posso personalizar completamente os QR Codes?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Sim! Você pode personalizar cores (infinitas opções), adicionar seu logo, escolher diferentes formatos de módulos, criar bordas personalizadas, adicionar call-to-actions únicos e até mesmo criar templates para sua equipe. Cada QR Code pode ter a identidade visual da sua marca.",
      },
    },
    {
      "@type": "Question",
      name: "Como funciona o suporte técnico?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Oferecemos suporte em português através de múltiplos canais: chat ao vivo (horário comercial), email (resposta em até 4 horas), telefone para planos superiores, e base de conhecimento completa. O plano Master Hub tem suporte prioritário 24/7 com gerente dedicado.",
      },
    },
    {
      "@type": "Question",
      name: "Posso cancelar minha assinatura a qualquer momento?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Sim, você pode cancelar sua assinatura a qualquer momento sem multas ou taxas. O cancelamento é processado imediatamente e você mantém acesso até o final do período já pago. Seus dados ficam salvos por 90 dias caso queira reativar.",
      },
    },
    {
      "@type": "Question",
      name: "Como funciona a cobrança e faturamento?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "A cobrança é mensal ou anual (com desconto). Aceitamos cartão de crédito, PIX e boleto bancário. Para planos empresariais, oferecemos faturamento personalizado. Todas as transações são seguras e processadas através de gateways certificados.",
      },
    },
    {
      "@type": "Question",
      name: "Vocês oferecem treinamento para minha equipe?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Sim! Oferecemos treinamentos personalizados para o plano Master Hub. Incluem sessões ao vivo, materiais didáticos, certificação da equipe e acompanhamento pós-treinamento. Para outros planos, temos webinars gratuitos e documentação completa.",
      },
    },
    {
      "@type": "Question",
      name: "Qual a diferença entre QR Code estático e dinâmico?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "QR Codes estáticos têm o destino fixo - uma vez criados, não podem ser alterados. QR Codes dinâmicos permitem editar o destino sem reimprimir, oferecem analytics completos, capturam dados dos usuários, permitem A/B testing e integram com CRM. São ideais para campanhas profissionais.",
      },
    },
  ],
}

const contactPageSchema = {
  "@context": "https://schema.org",
  "@type": "ContactPage",
  name: "Suporte QR Flow — Central de Ajuda",
  url: "https://qrflow.com.br/suporte",
  description:
    "Central de ajuda e suporte técnico do QR Flow. Encontre respostas para suas dúvidas, tutoriais completos e entre em contato conosco.",
  mainEntity: {
    "@type": "Organization",
    name: "QR Flow",
    url: "https://qrflow.com.br",
    contactPoint: [
      {
        "@type": "ContactPoint",
        contactType: "customer support",
        availableLanguage: "Portuguese",
        hoursAvailable: {
          "@type": "OpeningHoursSpecification",
          dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
          opens: "08:00",
          closes: "18:00",
        },
        description: "Chat ao vivo — resposta em 2 minutos",
      },
      {
        "@type": "ContactPoint",
        contactType: "customer support",
        email: "suporte@qrflow.com.br",
        availableLanguage: "Portuguese",
        description: "Suporte por email — resposta em até 4 horas",
      },
    ],
  },
}

export const metadata: Metadata = {
  title: "Suporte - Central de Ajuda",
  description:
    "Central de ajuda e suporte técnico do QR Flow. Encontre respostas para suas dúvidas, tutoriais completos e entre em contato conosco.",
  keywords: [
    "suporte QR Flow",
    "ajuda QR code",
    "FAQ QR codes dinâmicos",
    "contato suporte",
    "tutorial QR Flow",
    "central de ajuda",
    "dúvidas frequentes",
    "suporte técnico",
  ],
  openGraph: {
    title: "Suporte QR Flow - Central de Ajuda",
    description: "Central de ajuda e suporte técnico para todas suas dúvidas sobre QR Codes dinâmicos.",
    type: "website",
    url: "https://qrflow.com.br/suporte",
  },
  twitter: {
    card: "summary_large_image",
    title: "Suporte QR Flow - Central de Ajuda",
    description: "Central de ajuda e suporte técnico para todas suas dúvidas sobre QR Codes dinâmicos.",
  },
  alternates: {
    canonical: "https://qrflow.com.br/suporte",
  },
}

export default function SuportePage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(contactPageSchema) }}
      />
      <SuporteClientPage />
    </>
  )
}
