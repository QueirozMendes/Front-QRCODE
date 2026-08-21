import type { MetadataRoute } from "next"

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "QR Flow - QR Codes Dinâmicos",
    short_name: "QR Flow",
    description:
      "Crie, personalize e rastreie QR Codes dinâmicos com analytics completos e CRM integrado.",
    start_url: "/",
    id: "/",
    scope: "/",
    display: "standalone",
    background_color: "#0f172a",
    theme_color: "#7c3aed",
    lang: "pt-BR",
    icons: [
      {
        src: "/icon-192.png",
        sizes: "192x192",
        type: "image/png",
        purpose: "maskable",
      },
      {
        src: "/icon-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
      {
        src: "/icon.svg",
        sizes: "any",
        type: "image/svg+xml",
      },
    ],
  }
}
