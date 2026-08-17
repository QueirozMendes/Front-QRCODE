import type { Metadata } from "next"
import CadastroClientPage from "./CadastroClientPage"

export const metadata: Metadata = {
  title: "Cadastro - Teste Grátis por 7 Dias",
  description:
    "Crie sua conta gratuitamente e teste o QR Flow por 7 dias sem compromisso. Sem cartão de crédito. Configure em minutos.",
  keywords: ["cadastro QR Flow", "criar conta QR code", "teste grátis QR code", "trial QR Flow"],
  alternates: {
    canonical: "https://qrflow.com.br/cadastro",
  },
  openGraph: {
    title: "Cadastro - Teste Grátis por 7 Dias | QR Flow",
    description: "Crie sua conta e teste o QR Flow gratuitamente por 7 dias. Sem cartão de crédito.",
    url: "https://qrflow.com.br/cadastro",
    type: "website",
  },
  robots: {
    index: true,
    follow: true,
  },
}

export default function CadastroPage() {
  return <CadastroClientPage clerkPublishableKey={process.env.CLERK_PUBLISHABLE_KEY} />
}
