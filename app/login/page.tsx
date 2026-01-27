import { Suspense } from "react"
import LoginClientPage from "./LoginClientPage"
import LoadingScreen from "@/components/LoadingScreen"

export const metadata = {
  title: "Login - QR Hub",
  description: "Faça login na sua conta QR Hub e gerencie seus QR Codes dinâmicos",
}

export default function LoginPage() {
  return (
    <Suspense fallback={<LoadingScreen />}>
      <LoginClientPage />
    </Suspense>
  )
}
