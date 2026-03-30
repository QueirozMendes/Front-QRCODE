import type { Metadata } from "next"
import DisparosClientPage from "./DisparosClientPage"

export const metadata: Metadata = {
  title: "Disparos WhatsApp - QR Flow",
  description: "Envie mensagens em massa para suas listas de contatos",
}

export default function DisparosPage() {
  return <DisparosClientPage />
}
