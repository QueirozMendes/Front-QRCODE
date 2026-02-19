import type { Metadata } from "next"
import ScanRedirectClient from "../../s/[shortCode]/ScanRedirectClient"

export const metadata: Metadata = {
  title: "Redirecionando... | QR Flow",
  description: "Processando seu QR Code...",
}

export default function ScanRedirectPage({
  params,
}: {
  params: { shortCode: string }
}) {
  return <ScanRedirectClient shortCode={params.shortCode} />
}
