import { Suspense } from "react"
import LoadingScreen from "@/components/LoadingScreen"
import GoogleAnalyticsConfigPage from "./GoogleAnalyticsConfigPage"

export default function Page() {
  return (
    <Suspense fallback={<LoadingScreen />}>
      <GoogleAnalyticsConfigPage />
    </Suspense>
  )
}
