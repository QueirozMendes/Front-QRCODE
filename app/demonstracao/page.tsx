import DemonstracaoClientPage from "./DemonstracaoClientPage"

export const metadata = {
  title: "Demonstração - Veja o QR Flow em Ação",
  description:
    "Assista à demonstração completa do QR Flow. Veja como criar QR Codes dinâmicos, configurar analytics e capturar leads em minutos.",
  alternates: {
    canonical: "https://qrflow.com.br/demonstracao",
  },
  openGraph: {
    title: "Demonstração - Veja o QR Flow em Ação",
    description: "Descubra como criar QR Codes dinâmicos com analytics e CRM integrado.",
    url: "https://qrflow.com.br/demonstracao",
    type: "website",
  },
}

export default function DemonstracaoPage() {
  return <DemonstracaoClientPage />
}
