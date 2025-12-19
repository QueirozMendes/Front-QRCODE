import { Suspense } from "react"
import AdminClientPage from "./AdminClientPage"

export const metadata = {
  title: "Admin - Gerenciar Organizações | QR Hub",
  description: "Painel administrativo para gerenciar todas as organizações do QR Hub",
}

export default function AdminPage() {
  return (
    <Suspense fallback={<div>Carregando...</div>}>
      <AdminClientPage />
    </Suspense>
  )
}
