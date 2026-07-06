import type { Metadata } from "next"
import RecuperarSenhaClientPage from "./RecuperarSenhaClientPage"

export const metadata: Metadata = {
  title: "Recuperar Senha - QR Flow",
  description: "Recupere o acesso à sua conta QR Flow",
  robots: {
    index: false,
    follow: false,
  },
}

export default function RecuperarSenhaPage() {
  return <RecuperarSenhaClientPage />
}
