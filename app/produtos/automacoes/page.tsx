import type { Metadata } from "next";
import AutomacoesClientPage from "./AutomacoesClientPage";

export const metadata: Metadata = {
  title: "Automações de Marketing — Fluxos Automáticos de Leads",
  description:
    "Configure automações inteligentes no QR Flow. Quando um lead escaneia seu QR Code ou preenche um formulário, dispara automaticamente mensagem WhatsApp, e-mail ou envia ao CRM — tudo sem intervenção manual.",
  keywords: [
    "automação de marketing",
    "automação WhatsApp",
    "fluxo de leads",
    "automação CRM",
    "marketing automation Brasil",
    "automação de e-mail",
    "gatilho automático",
    "nutrição de leads",
  ],
  openGraph: {
    title: "Automações de Marketing Inteligentes | QR Flow",
    description:
      "Crie fluxos automáticos baseados em gatilhos. Scan de QR Code, preenchimento de formulário ou tempo — ações automáticas para nutrir e converter leads.",
    url: "https://qrflow.com.br/produtos/automacoes",
  },
  twitter: {
    card: "summary_large_image",
    title: "Automações de Marketing Inteligentes | QR Flow",
    description:
      "Crie fluxos automáticos baseados em gatilhos. Scan de QR Code, preenchimento de formulário ou tempo — ações automáticas para nutrir e converter leads.",
  },
  alternates: {
    canonical: "https://qrflow.com.br/produtos/automacoes",
  },
};

export default function AutomacoesPage() {
  return <AutomacoesClientPage />;
}
