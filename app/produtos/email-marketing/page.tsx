import type { Metadata } from "next";
import EmailMarketingClientPage from "./EmailMarketingClientPage";

export const metadata: Metadata = {
  title: "E-mail Marketing Profissional — Editor Visual Estilo Canva",
  description:
    "Crie campanhas de e-mail profissionais com o editor visual do QR Flow. 8 tipos de blocos, 5 templates prontos, mala direta personalizada, rastreamento de abertura e cliques. Tudo integrado com seu CRM de leads.",
  keywords: [
    "e-mail marketing",
    "email marketing Brasil",
    "envio de e-mail em massa",
    "newsletter",
    "campanha de e-mail",
    "editor de e-mail visual",
    "mala direta",
    "marketing digital",
  ],
  openGraph: {
    title: "E-mail Marketing Profissional com Editor Visual | QR Flow",
    description:
      "Editor de e-mail estilo Canva com drag-and-drop. 5 templates prontos, personalização com variáveis, métricas de abertura e cliques.",
    url: "https://qrflow.com.br/produtos/email-marketing",
  },
  twitter: {
    card: "summary_large_image",
    title: "E-mail Marketing Profissional com Editor Visual | QR Flow",
    description:
      "Editor de e-mail estilo Canva com drag-and-drop. 5 templates prontos, personalização com variáveis, métricas de abertura e cliques.",
  },
  alternates: {
    canonical: "https://qrflow.com.br/produtos/email-marketing",
  },
};

export default function EmailMarketingPage() {
  return <EmailMarketingClientPage />;
}
