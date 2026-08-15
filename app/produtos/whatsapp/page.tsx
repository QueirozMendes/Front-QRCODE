import type { Metadata } from "next";
import WhatsAppClientPage from "./WhatsAppClientPage";

export const metadata: Metadata = {
  title: "Disparos WhatsApp em Massa — 94% de Taxa de Abertura",
  description:
    "Envie mensagens personalizadas em massa via WhatsApp com o QR Flow. Importe listas CSV, use templates com variáveis, suporte a imagens e vídeos, e acompanhe o progresso em tempo real. Taxa de abertura de 94%.",
  keywords: [
    "disparo WhatsApp em massa",
    "WhatsApp marketing",
    "mensagens em massa WhatsApp",
    "WhatsApp bulk",
    "automação WhatsApp",
    "disparo automático WhatsApp",
    "envio em massa WhatsApp Brasil",
    "marketing WhatsApp",
  ],
  openGraph: {
    title: "Disparos WhatsApp em Massa — 94% de Taxa de Abertura | QR Flow",
    description:
      "Envie mensagens personalizadas para milhares de contatos via WhatsApp. Importe listas CSV, personalize mensagens e acompanhe resultados em tempo real.",
    url: "https://qrflow.com.br/produtos/whatsapp",
  },
  twitter: {
    card: "summary_large_image",
    title: "Disparos WhatsApp em Massa — 94% de Taxa de Abertura | QR Flow",
    description:
      "Envie mensagens personalizadas para milhares de contatos via WhatsApp. Importe listas CSV, personalize mensagens e acompanhe resultados em tempo real.",
  },
  alternates: {
    canonical: "https://qrflow.com.br/produtos/whatsapp",
  },
};

export default function WhatsAppPage() {
  return <WhatsAppClientPage />;
}
