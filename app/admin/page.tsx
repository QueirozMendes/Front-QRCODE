import { Suspense } from "react"
import AdminClientPage from "./AdminClientPage"

export const metadata = {
  title: "Admin - Gerenciar Organizações | QR Flow",
  description: "Painel administrativo para gerenciar todas as organizações do QR Flow",
}

export default function AdminPage() {
  return (
    <Suspense fallback={<div>Carregando...</div>}>
      <AdminClientPage />
    </Suspense>
  )
}
