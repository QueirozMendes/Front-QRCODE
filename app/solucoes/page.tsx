import type { Metadata } from "next"
import Link from "next/link"
import { ArrowRight, QrCode } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import Navigation from "@/components/Navigation"
import Footer from "@/components/Footer"
import { solucoes } from "@/lib/solucoes-data"

export const metadata: Metadata = {
  title: "Soluções com QR Code para Cada Necessidade",
  description:
    "QR Code Pix, cardápio digital, WhatsApp, Wi-Fi, cartão de visita e mais. Encontre a solução ideal pro seu negócio e comece grátis.",
  alternates: { canonical: "https://qrflow.com.br/solucoes" },
  openGraph: {
    title: "Soluções com QR Code para Cada Necessidade | QR Flow",
    description:
      "QR Code Pix, cardápio digital, WhatsApp, Wi-Fi, cartão de visita e mais. Encontre a solução ideal pro seu negócio.",
    url: "https://qrflow.com.br/solucoes",
    type: "website",
    locale: "pt_BR",
    siteName: "QR Flow",
  },
  twitter: {
    card: "summary_large_image",
    title: "Soluções com QR Code para Cada Necessidade",
    description:
      "QR Code Pix, cardápio digital, WhatsApp, Wi-Fi, cartão de visita e mais. Encontre a solução ideal pro seu negócio.",
  },
}

export default function SolucoesPage() {
  return (
    <div className="min-h-screen bg-white dark:bg-slate-950">
      <Navigation />

      <section className="pt-32 pb-16 px-4 bg-gradient-to-b from-purple-50 to-white dark:from-slate-900 dark:to-slate-950">
        <div className="max-w-4xl mx-auto text-center">
          <h1 className="text-4xl md:text-5xl font-bold text-slate-900 dark:text-white mb-6">
            Soluções com QR Code pro seu negócio
          </h1>
          <p className="text-xl text-slate-600 dark:text-slate-300 mb-8 max-w-2xl mx-auto">
            Do Pix ao cardápio digital, do WhatsApp ao cartão de visita: escolha sua necessidade e veja
            como o QR Flow resolve.
          </p>
          <Link href="/cadastro">
            <Button size="lg" className="bg-purple-600 hover:bg-purple-700 text-white px-8">
              Começar grátis
              <ArrowRight className="ml-2 w-5 h-5" />
            </Button>
          </Link>
        </div>
      </section>

      <section className="py-16 px-4">
        <div className="max-w-5xl mx-auto grid md:grid-cols-2 gap-6">
          {solucoes.map((s) => (
            <Link key={s.slug} href={`/solucoes/${s.slug}`}>
              <Card className="border-slate-200 dark:border-slate-800 hover:border-purple-400 dark:hover:border-purple-600 transition-colors h-full">
                <CardContent className="p-6">
                  <div className="flex items-start gap-4">
                    <div className="w-11 h-11 rounded-lg bg-purple-100 dark:bg-purple-900/40 flex items-center justify-center flex-shrink-0">
                      <QrCode className="w-5 h-5 text-purple-600 dark:text-purple-400" />
                    </div>
                    <div>
                      <h2 className="font-semibold text-lg text-slate-900 dark:text-white mb-1">
                        {s.label}
                      </h2>
                      <p className="text-slate-600 dark:text-slate-400 text-sm leading-relaxed">
                        {s.subtitle}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      </section>

      <Footer />
    </div>
  )
}
