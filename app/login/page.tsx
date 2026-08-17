import { Suspense } from "react"
import LoginClientPage from "./LoginClientPage"
import LoadingScreen from "@/components/LoadingScreen"

export const metadata = {
  title: "Login - QR Flow",
  description: "Faça login na sua conta QR Flow e gerencie seus QR Codes dinâmicos",
  alternates: {
    canonical: "https://qrflow.com.br/login",
  },
  robots: {
    index: false,
    follow: false,
  },
}

export default function LoginPage() {
  return (
    <Suspense fallback={<LoadingScreen />}>
      <LoginClientPage clerkPublishableKey={process.env.CLERK_PUBLISHABLE_KEY} />
    </Suspense>
  )
}
