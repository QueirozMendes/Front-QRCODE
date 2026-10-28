import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import { ArrowRight, CheckCircle, QrCode, Sparkles } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import Navigation from "@/components/Navigation"
import Footer from "@/components/Footer"
import { solucoes, getSolucao } from "@/lib/solucoes-data"

export const dynamicParams = false

export function generateStaticParams() {
  return solucoes.map((s) => ({ slug: s.slug }))
}

export async function generateMetadata(props: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const params = await props.params;
  const solucao = getSolucao(params.slug)
  if (!solucao) return {}
  const url = `https://qrflow.com.br/solucoes/${solucao.slug}`
  return {
    title: solucao.metaTitle,
    description: solucao.metaDescription,
    keywords: solucao.keywords,
    alternates: { canonical: url },
    openGraph: {
      title: solucao.metaTitle,
      description: solucao.metaDescription,
      url,
      type: "website",
      locale: "pt_BR",
      siteName: "QR Flow",
    },
    twitter: {
      card: "summary_large_image",
      title: solucao.metaTitle,
      description: solucao.metaDescription,
    },
  }
}

export default async function SolucaoPage(props: { params: Promise<{ slug: string }> }) {
  const params = await props.params;
  const solucao = getSolucao(params.slug)
  if (!solucao) notFound()

  const url = `https://qrflow.com.br/solucoes/${solucao.slug}`

  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: solucao.faq.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: f.a },
    })),
  }

  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Início", item: "https://qrflow.com.br" },
      { "@type": "ListItem", position: 2, name: "Soluções", item: "https://qrflow.com.br/solucoes" },
      { "@type": "ListItem", position: 3, name: solucao.label, item: url },
    ],
  }

  const relatedSolucoes = solucao.related
    .map((slug) => getSolucao(slug))
    .filter(Boolean)

  return (
    <div className="min-h-screen bg-white dark:bg-slate-950">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <Navigation />

      {/* Hero */}
      <section className="pt-32 pb-16 px-4 bg-gradient-to-b from-purple-50 to-white dark:from-slate-900 dark:to-slate-950">
        <div className="max-w-4xl mx-auto text-center">
          <Badge className="mb-4 bg-purple-100 text-purple-700 dark:bg-purple-900/40 dark:text-purple-300 hover:bg-purple-100">
            <Sparkles className="w-3.5 h-3.5 mr-1" />
            {solucao.label}
          </Badge>
          <h1 className="text-4xl md:text-5xl font-bold text-slate-900 dark:text-white mb-6 leading-tight">
            {solucao.h1}
          </h1>
          <p className="text-xl text-slate-600 dark:text-slate-300 mb-8 max-w-2xl mx-auto">
            {solucao.subtitle}
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/cadastro">
              <Button size="lg" className="bg-purple-600 hover:bg-purple-700 text-white px-8">
                Começar grátis
                <ArrowRight className="ml-2 w-5 h-5" />
              </Button>
            </Link>
            <Link href="/precos">
              <Button size="lg" variant="outline" className="px-8">
                Ver planos e preços
              </Button>
            </Link>
          </div>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-4">
            Teste grátis por 7 dias · Sem cartão de crédito
          </p>
        </div>
      </section>

      {/* Intro */}
      <section className="py-12 px-4">
        <div className="max-w-3xl mx-auto">
          <p className="text-lg text-slate-700 dark:text-slate-300 leading-relaxed">{solucao.intro}</p>
        </div>
      </section>

      {/* Benefits */}
      <section className="py-12 px-4 bg-slate-50 dark:bg-slate-900/50">
        <div className="max-w-5xl mx-auto">
          <h2 className="text-3xl font-bold text-slate-900 dark:text-white text-center mb-10">
            Por que usar o QR Flow
          </h2>
          <div className="grid md:grid-cols-2 gap-6">
            {solucao.benefits.map((b) => (
              <Card key={b.title} className="border-slate-200 dark:border-slate-800">
                <CardContent className="p-6">
                  <div className="flex items-start gap-4">
                    <div className="w-10 h-10 rounded-lg bg-purple-100 dark:bg-purple-900/40 flex items-center justify-center flex-shrink-0">
                      <CheckCircle className="w-5 h-5 text-purple-600 dark:text-purple-400" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-slate-900 dark:text-white mb-2">{b.title}</h3>
                      <p className="text-slate-600 dark:text-slate-400 text-sm leading-relaxed">
                        {b.description}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Steps */}
      <section className="py-16 px-4">
        <div className="max-w-3xl mx-auto">
          <h2 className="text-3xl font-bold text-slate-900 dark:text-white text-center mb-10">
            Como funciona
          </h2>
          <ol className="space-y-6">
            {solucao.steps.map((step, i) => (
              <li key={i} className="flex items-start gap-4">
                <span className="w-9 h-9 rounded-full bg-purple-600 text-white font-bold flex items-center justify-center flex-shrink-0">
                  {i + 1}
                </span>
                <p className="text-lg text-slate-700 dark:text-slate-300 pt-1">{step}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* FAQ */}
      <section className="py-16 px-4 bg-slate-50 dark:bg-slate-900/50">
        <div className="max-w-3xl mx-auto">
          <h2 className="text-3xl font-bold text-slate-900 dark:text-white text-center mb-10">
            Perguntas frequentes
          </h2>
          <div className="space-y-6">
            {solucao.faq.map((f) => (
              <Card key={f.q} className="border-slate-200 dark:border-slate-800">
                <CardContent className="p-6">
                  <h3 className="font-semibold text-slate-900 dark:text-white mb-2">{f.q}</h3>
                  <p className="text-slate-600 dark:text-slate-400 leading-relaxed">{f.a}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Related */}
      {relatedSolucoes.length > 0 && (
        <section className="py-16 px-4">
          <div className="max-w-4xl mx-auto">
            <h2 className="text-2xl font-bold text-slate-900 dark:text-white text-center mb-8">
              Veja também
            </h2>
            <div className="grid md:grid-cols-3 gap-4">
              {relatedSolucoes.map((r) => (
                <Link key={r!.slug} href={`/solucoes/${r!.slug}`}>
                  <Card className="border-slate-200 dark:border-slate-800 hover:border-purple-400 dark:hover:border-purple-600 transition-colors h-full">
                    <CardContent className="p-5 flex items-center gap-3">
                      <QrCode className="w-5 h-5 text-purple-600 dark:text-purple-400 flex-shrink-0" />
                      <span className="font-medium text-slate-900 dark:text-white">{r!.label}</span>
                    </CardContent>
                  </Card>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* CTA */}
      <section className="py-20 px-4 bg-gradient-to-r from-purple-600 to-purple-800">
        <div className="max-w-3xl mx-auto text-center">
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">{solucao.ctaTitle}</h2>
          <p className="text-xl text-purple-100 mb-8">{solucao.ctaSubtitle}</p>
          <Link href="/cadastro">
            <Button size="lg" className="bg-white text-purple-700 hover:bg-purple-50 px-10 font-semibold">
              Criar conta grátis
              <ArrowRight className="ml-2 w-5 h-5" />
            </Button>
          </Link>
        </div>
      </section>

      <Footer />
    </div>
  )
}
