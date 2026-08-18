import { Suspense } from "react"
import DocumentosClientPage from "./DocumentosClientPage"

export const metadata = {
  title: "Documentos — Painel Administrativo | QR Flow",
}

export default function AdminDocumentosPage() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center">Carregando...</div>}>
      <DocumentosClientPage />
    </Suspense>
  )
}
