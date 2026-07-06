import type { MetadataRoute } from "next"

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: [
          "/dashboard/",
          "/api/",
          "/admin/",
          "/setup/",
          "/qr-bloqueado/",
          "/recuperar-senha",
          "/recuperar-senha/",
          "/redefinir-senha",
          "/redefinir-senha/",
        ],
      },
    ],
    sitemap: "https://qrflow.com.br/sitemap.xml",
    host: "https://qrflow.com.br",
  }
}
