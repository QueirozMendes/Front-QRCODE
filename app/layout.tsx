import type React from "react"
import type { Metadata } from "next"
import { Inter } from "next/font/google"
import { Suspense } from "react"
import "./globals.css"
import { AuthProvider } from "@/contexts/AuthContext"

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
})

export const metadata: Metadata = {
  title: {
    default: "QR Hub - QR Codes Dinâmicos para Suas Campanhas",
    template: "%s | QR Hub",
  },
  description:
    "Crie, personalize e rastreie QR Codes dinâmicos com analytics completos. Conecte seu marketing físico ao digital e impulsione seus resultados.",
  keywords: [
    "QR codes dinâmicos",
    "gerador QR code",
    "analytics QR code",
    "marketing digital",
    "campanhas QR code",
    "rastreamento QR code",
    "CRM integrado",
    "personalização QR code",
  ],
  authors: [{ name: "QR Hub" }],
  creator: "QR Hub",
  publisher: "QR Hub",
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
  metadataBase: new URL("https://qrhub.com"),
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    locale: "pt_BR",
    url: "https://qrhub.com",
    siteName: "QR Hub",
    title: "QR Hub - QR Codes Dinâmicos para Suas Campanhas",
    description:
      "Crie, personalize e rastreie QR Codes dinâmicos com analytics completos. Conecte seu marketing físico ao digital e impulsione seus resultados.",
    images: [
      {
        url: "/og-image.jpg",
        width: 1200,
        height: 630,
        alt: "QR Hub - Plataforma de QR Codes Dinâmicos",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "QR Hub - QR Codes Dinâmicos para Suas Campanhas",
    description:
      "Crie, personalize e rastreie QR Codes dinâmicos com analytics completos. Conecte seu marketing físico ao digital e impulsione seus resultados.",
    images: ["/twitter-image.jpg"],
    creator: "@qrhub",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  verification: {
    google: "google-site-verification-code",
    yandex: "yandex-verification-code",
    yahoo: "yahoo-site-verification-code",
  },
  generator: "Next.js",
}

const structuredData = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: "QR Hub",
  url: "https://qrhub.com",
  logo: "https://qrhub.com/logo.png",
  description: "Plataforma completa para criar, personalizar e rastrear QR Codes dinâmicos",
  contactPoint: {
    "@type": "ContactPoint",
    telephone: "+55-11-99999-9999",
    contactType: "customer service",
    availableLanguage: "Portuguese",
  },
  sameAs: ["https://facebook.com/qrhub", "https://twitter.com/qrhub", "https://linkedin.com/company/qrhub"],
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="pt-BR">
      <head>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }} />
      </head>
      <body className={`font-sans ${inter.variable}`}>
        <AuthProvider>
          <Suspense fallback={null}>{children}</Suspense>
        </AuthProvider>
      </body>
    </html>
  )
}
