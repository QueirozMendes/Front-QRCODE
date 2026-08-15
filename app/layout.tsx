import type React from "react"
import type { Metadata } from "next"
import { Inter } from "next/font/google"
import { Suspense } from "react"
import Script from "next/script"
import "./globals.css"
import { AuthProvider } from "@/contexts/AuthContext"
import CookieConsent from "@/components/CookieConsent"
import { Toaster } from "@/components/ui/toaster"
import { ThemeProvider } from "@/components/theme-provider"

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
    "qrcode",
    "qr code",
    "qrcode dinamico",
    "qr code dinâmico",
    "QR codes dinâmicos",
    "gerador de qrcode",
    "criar qrcode",
    "qrcode grátis",
    "qr code grátis",
    "gerador QR code",
    "analytics QR code",
    "marketing digital",
    "campanhas QR code",
    "rastreamento QR code",
    "QR code Brasil",
    "QR code personalizado",
    "CRM leads",
    "automação marketing",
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
  openGraph: {
    type: "website",
    locale: "pt_BR",
    url: "https://qrflow.com.br",
    siteName: "QR Flow",
    title: "QR Flow - QR Codes Dinâmicos para Suas Campanhas",
    description:
      "Crie, personalize e rastreie QR Codes dinâmicos com analytics completos. Conecte seu marketing físico ao digital e impulsione seus resultados.",
  },
  twitter: {
    card: "summary_large_image",
    title: "QR Flow - QR Codes Dinâmicos para Suas Campanhas",
    description:
      "Crie, personalize e rastreie QR Codes dinâmicos com analytics completos. Conecte seu marketing físico ao digital e impulsione seus resultados.",
    creator: "@qrflowbr",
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
  generator: "Next.js",
  verification: {
    google: "7i7vHIRVCgUkRPtBOU-xHxhhpYz7ofTWxvRLLPdvob4",
  },
}

const organizationSchema = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: "QR Flow",
  url: "https://qrflow.com.br",
  logo: "https://qrflow.com.br/icon.svg",
  description:
    "Plataforma completa para criar, personalizar e rastrear QR Codes dinâmicos com analytics em tempo real, CRM de leads e automações inteligentes.",
  contactPoint: {
    "@type": "ContactPoint",
    contactType: "customer service",
    availableLanguage: "Portuguese",
    url: "https://qrflow.com.br/suporte",
    email: "suporte@qrflow.com.br",
    hoursAvailable: {
      "@type": "OpeningHoursSpecification",
      dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
      opens: "08:00",
      closes: "18:00",
    },
  },
  sameAs: [],
}

const websiteSchema = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  name: "QR Flow",
  url: "https://qrflow.com.br",
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="pt-BR" suppressHydrationWarning>
      <head>
        <script
          type="application/ld+json"
          suppressHydrationWarning
          dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationSchema) }}
        />
        <script
          type="application/ld+json"
          suppressHydrationWarning
          dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteSchema) }}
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
        <ThemeProvider attribute="class" defaultTheme="light" enableSystem={false} disableTransitionOnChange={false}>
          <AuthProvider>
            <Suspense fallback={null}>{children}</Suspense>
            <CookieConsent />
            <Toaster />
          </AuthProvider>
        </ThemeProvider>
      </body>
    </html>
  )
}
