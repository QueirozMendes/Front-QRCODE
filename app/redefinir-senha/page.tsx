import type { Metadata } from "next"
import RedefinirSenhaClientPage from "./RedefinirSenhaClientPage"

export const metadata: Metadata = {
  title: "Redefinir Senha - QR Flow",
  description: "Crie uma nova senha para sua conta QR Flow",
  robots: {
    index: false,
    follow: false,
  },
}

export default function RedefinirSenhaPage() {
  return <RedefinirSenhaClientPage />
}
