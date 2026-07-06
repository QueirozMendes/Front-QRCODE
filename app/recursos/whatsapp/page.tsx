import type { Metadata } from "next"
import WhatsappClientPage from "./WhatsappClientPage"

export const metadata: Metadata = {
  title: "Disparos WhatsApp - Mensagens em Massa com Personalização | QR Flow",
  description:
    "Aprenda a criar listas de contatos, importar via CSV e disparar mensagens personalizadas em massa pelo WhatsApp, com imagens e variáveis por contato.",
  keywords:
    "disparo whatsapp, whatsapp em massa, mensagens whatsapp, importar contatos CSV, variáveis whatsapp, anti-bloqueio whatsapp",
  openGraph: {
    title: "Disparos WhatsApp - Mensagens em Massa com Personalização",
    description:
      "Envie mensagens personalizadas em massa pelo WhatsApp com imagens e variáveis por contato, sem risco de bloqueio.",
    type: "website",
  },
}

export default function WhatsappPage() {
  return <WhatsappClientPage />
}
