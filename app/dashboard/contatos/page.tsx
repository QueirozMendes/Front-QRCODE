import type { Metadata } from "next"
import ContactsClientPage from "./ContactsClientPage"

export const metadata: Metadata = {
  title: "Contatos - QR Flow",
  description: "Gerencie suas listas de contatos para disparos de WhatsApp",
}

export default function ContactsPage() {
  return <ContactsClientPage />
}
