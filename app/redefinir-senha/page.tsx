import type { Metadata } from "next"
import RedefinirSenhaClientPage from "./RedefinirSenhaClientPage"

export const metadata: Metadata = {
  title: "Redefinir Senha - QR Flow",
  description: "Crie uma nova senha para sua conta QR Flow",
}

export default function RedefinirSenhaPage() {
  return <RedefinirSenhaClientPage />
}
