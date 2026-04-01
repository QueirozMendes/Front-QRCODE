import type React from "react"
import type { Metadata } from "next"
import { Inter } from "next/font/google"
import { Suspense } from "react"
import Script from "next/script"
import "./globals.css"
import { AuthProvider } from "@/contexts/AuthContext"
import CookieConsent from "@/components/CookieConsent"
import { Toaster } from "@/components/ui/toaster"

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
})

export const viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  viewportFit: "cover",
}

export const metadata: Metadata = {
  icons: {
    icon: [
      { url: "/icon.svg", type: "image/svg+xml" },
      { url: "/icon-dark-32x32.png", sizes: "32x32", type: "image/png" },
    ],
    apple: "/apple-icon.png",
  },
  title: {
    default: "QR Flow - QR Codes Dinâmicos para Suas Campanhas",
    template: "%s | QR Flow",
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
  authors: [{ name: "QR Flow" }],
  creator: "QR Flow",
  publisher: "QR Flow",
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
  metadataBase: new URL("https://qrflow.com.br"),
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    locale: "pt_BR",
    url: "https://qrflow.com.br",
    siteName: "QR Flow",
    title: "QR Flow - QR Codes Dinâmicos para Suas Campanhas",
    description:
      "Crie, personalize e rastreie QR Codes dinâmicos com analytics completos. Conecte seu marketing físico ao digital e impulsione seus resultados.",
    images: [
      {
        url: "/og-image.jpg",
        width: 1200,
        height: 630,
        alt: "QR Flow - Plataforma de QR Codes Dinâmicos",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "QR Flow - QR Codes Dinâmicos para Suas Campanhas",
    description:
      "Crie, personalize e rastreie QR Codes dinâmicos com analytics completos. Conecte seu marketing físico ao digital e impulsione seus resultados.",
    images: ["/twitter-image.jpg"],
    creator: "@qrflow",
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
  name: "QR Flow",
  url: "https://qrflow.com.br",
  logo: "https://qrflow.com.br/logo.png",
  description: "Plataforma completa para criar, personalizar e rastrear QR Codes dinâmicos",
  contactPoint: {
    "@type": "ContactPoint",
    telephone: "+55-11-99999-9999",
    contactType: "customer service",
    availableLanguage: "Portuguese",
  },
  sameAs: ["https://facebook.com/qrflow", "https://twitter.com/qrflow", "https://linkedin.com/company/qrflow"],
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="pt-BR">
      <head>
        <script
          type="application/ld+json"
          suppressHydrationWarning
          dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
        />
      </head>
      <body className={`font-sans ${inter.variable}`}>
        <Script
          src="https://www.googletagmanager.com/gtag/js?id=G-EDWME8QXMY"
          strategy="afterInteractive"
        />
        <Script id="google-analytics" strategy="afterInteractive">
          {`
            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            gtag('js', new Date());
            gtag('config', 'G-EDWME8QXMY');
          `}
        </Script>
        <AuthProvider>
          <Suspense fallback={null}>{children}</Suspense>
          <CookieConsent />
          <Toaster />
        </AuthProvider>
      </body>
    </html>
  )
}
