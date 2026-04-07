"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import Navigation from "@/components/Navigation";
import Footer from "@/components/Footer";
import {
  CheckCircle,
  Send,
  ArrowRight,
  Palette,
  Users,
  BarChart3,
  FileText,
  Zap,
  Star,
  Mail,
} from "lucide-react";

export default function EmailMarketingClientPage() {
  return (
    <div className="min-h-screen bg-white">
      <Navigation />

      {/* Hero */}
      <section className="pt-20 sm:pt-28 pb-12 sm:pb-20 bg-gradient-to-br from-rose-600 via-pink-600 to-purple-700">
        <div className="container mx-auto px-4 sm:px-6 text-center">
          <Badge className="bg-white/20 text-white border-white/30 mb-4 text-sm">
            <Mail className="w-3 h-3 mr-1" />
            E-mail Marketing Profissional
          </Badge>
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-white mb-6 max-w-4xl mx-auto">
            Crie e-mails profissionais com{" "}
            <span className="text-pink-200">editor visual estilo Canva</span>
          </h1>
          <p className="text-lg sm:text-xl text-white/85 mb-8 max-w-3xl mx-auto">
            Drag-and-drop, 8 blocos de conteúdo, 5 templates prontos, personalização com variáveis
            e métricas completas de abertura, cliques e conversão.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/cadastro">
              <Button size="lg" className="bg-white text-rose-700 hover:bg-white/90 font-bold px-8">
                Começar grátis — 7 dias
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </Link>
            <Link href="/demonstracao">
              <Button size="lg" variant="outline" className="border-white/50 text-white hover:bg-white/10 bg-transparent">
                Ver demonstração
              </Button>
            </Link>
          </div>

          {/* Stats */}
          <div className="mt-12 grid grid-cols-2 sm:grid-cols-4 gap-4 max-w-3xl mx-auto">
            {[
              { value: "8", label: "Blocos de conteúdo" },
              { value: "5", label: "Templates prontos" },
              { value: "∞", label: "Destinatários" },
              { value: "100%", label: "Visual personalizado" },
            ].map((stat, i) => (
              <div key={i} className="bg-white/15 backdrop-blur-sm rounded-xl p-4 text-center">
                <div className="text-2xl font-bold text-white">{stat.value}</div>
                <div className="text-xs text-white/80">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Editor Preview */}
      <section className="py-12 sm:py-20 bg-white">
        <div className="container mx-auto px-4 sm:px-6">
          <div className="max-w-5xl mx-auto">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 sm:gap-12 items-center">
              <div>
                <Badge variant="secondary" className="bg-rose-100 text-rose-800 border-rose-200 mb-4">
                  Editor Visual
                </Badge>
                <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 mb-4">
                  Monte e-mails incríveis sem saber nada de HTML
                </h2>
                <p className="text-slate-600 mb-6">
                  Nosso editor canvas com drag-and-drop permite criar e-mails profissionais em minutos.
                  Arraste blocos, ajuste cores, adicione imagens e botões — preview em tempo real.
                </p>
                <div className="space-y-3">
                  {[
                    "Header com título, subtítulo e logo da empresa",
                    "Hero com imagem de destaque e call-to-action",
                    "Blocos de texto com formatação rica",
                    "Imagens com redimensionamento e alinhamento",
                    "Botões com cores e links personalizados",
                    "Divisores, espaços e rodapé profissional",
                  ].map((item, i) => (
                    <div key={i} className="flex items-center gap-3">
                      <CheckCircle className="h-4 w-4 text-rose-500 flex-shrink-0" />
                      <span className="text-sm text-slate-700">{item}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Mock Editor */}
              <div className="bg-gradient-to-br from-rose-50 to-pink-50 rounded-2xl p-4 shadow-xl border border-rose-100">
                <div className="bg-white rounded-xl overflow-hidden shadow-md">
                  {/* Editor header bar */}
                  <div className="bg-slate-100 px-4 py-2 flex items-center justify-between border-b">
                    <div className="text-xs font-medium text-slate-600">Editor de Campanha</div>
                    <div className="flex gap-1.5">
                      <div className="w-2.5 h-2.5 bg-red-400 rounded-full"></div>
                      <div className="w-2.5 h-2.5 bg-yellow-400 rounded-full"></div>
                      <div className="w-2.5 h-2.5 bg-green-400 rounded-full"></div>
                    </div>
                  </div>
                  {/* Blocks */}
                  <div className="p-3 space-y-2">
                    <div className="bg-gradient-to-r from-purple-600 to-violet-600 rounded-lg p-4 text-white text-center">
                      <div className="text-sm font-bold">🚀 Oferta especial para você!</div>
                      <div className="text-xs text-purple-200 mt-0.5">Bloco Header</div>
                    </div>
                    <div className="bg-slate-50 rounded-lg p-3 border border-dashed border-rose-200 text-xs text-center text-slate-400">
                      [Imagem de destaque] — Bloco Hero
                    </div>
                    <div className="bg-white rounded-lg p-3 border border-slate-100 text-xs text-slate-700">
                      <span className="font-medium">Olá {"{{nome}}"}</span>, preparamos algo especial...
                      <div className="text-slate-400 mt-1">Bloco de Texto com variáveis</div>
                    </div>
                    <div className="bg-rose-500 rounded-lg py-2 px-3 text-white text-center text-xs font-medium">
                      Quero aproveitar a oferta →<div className="text-rose-200 text-xs">Bloco Botão</div>
                    </div>
                    <div className="bg-slate-50 rounded-lg py-2 px-3 text-center border-t text-xs text-slate-400">
                      Descadastrar | Política de Privacidade — Bloco Footer
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Templates */}
      <section className="py-12 sm:py-16 bg-gradient-to-br from-slate-50 to-rose-50">
        <div className="container mx-auto px-4 sm:px-6">
          <div className="text-center mb-10">
            <Badge variant="secondary" className="bg-rose-100 text-rose-800 border-rose-200 mb-4">
              Templates Prontos
            </Badge>
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 mb-4">
              5 templates prontos para você começar imediatamente
            </h2>
            <p className="text-slate-600 max-w-2xl mx-auto">
              Escolha um template, personalize com a sua marca e envie. Simples assim.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 max-w-5xl mx-auto">
            {[
              { name: "Promoção", color: "from-red-500 to-orange-500", emoji: "🔥", desc: "Ofertas e descontos" },
              { name: "Newsletter", color: "from-blue-500 to-cyan-500", emoji: "📰", desc: "Conteúdo e novidades" },
              { name: "Boas-vindas", color: "from-green-500 to-emerald-500", emoji: "👋", desc: "Novos clientes" },
              { name: "Lembrete", color: "from-yellow-500 to-amber-500", emoji: "⏰", desc: "Avisos e eventos" },
              { name: "Em Branco", color: "from-purple-500 to-violet-600", emoji: "✏️", desc: "Crie do zero" },
            ].map((tmpl, i) => (
              <div key={i} className="bg-white rounded-2xl overflow-hidden shadow-md border border-slate-100 text-center group hover:shadow-lg transition-all">
                <div className={`bg-gradient-to-br ${tmpl.color} p-6`}>
                  <div className="text-3xl mb-1">{tmpl.emoji}</div>
                </div>
                <div className="p-4">
                  <div className="font-bold text-slate-900 text-sm">{tmpl.name}</div>
                  <div className="text-xs text-slate-500 mt-1">{tmpl.desc}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Funcionalidades */}
      <section className="py-12 sm:py-20 bg-white">
        <div className="container mx-auto px-4 sm:px-6">
          <div className="text-center mb-12">
            <Badge variant="secondary" className="bg-rose-100 text-rose-800 border-rose-200 mb-4">
              Tudo incluído
            </Badge>
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-slate-900 mb-4">
              Recursos completos de e-mail marketing
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 max-w-5xl mx-auto">
            {[
              {
                icon: Palette,
                title: "Editor Visual Canvas",
                desc: "Arraste e solte blocos de conteúdo. Preview em tempo real. Zero código necessário.",
                color: "from-rose-500 to-pink-600",
              },
              {
                icon: Users,
                title: "Destinatários Flexíveis",
                desc: "Use leads do seu CRM (filtrados por campanha) ou importe uma lista CSV personalizada.",
                color: "from-purple-500 to-violet-600",
              },
              {
                icon: FileText,
                title: "Mala Direta com Variáveis",
                desc: "Personalize cada e-mail com {{nome}}, {{email}} e outras variáveis. Cada destinatário recebe uma mensagem única.",
                color: "from-blue-500 to-cyan-500",
              },
              {
                icon: Send,
                title: "Envio em Massa",
                desc: "Disparo em lote via Gmail/SMTP. Envie para centenas ou milhares de contatos de uma vez.",
                color: "from-emerald-500 to-green-600",
              },
              {
                icon: BarChart3,
                title: "Métricas Detalhadas",
                desc: "Acompanhe taxa de abertura, cliques em links, bounces e histórico de campanhas anteriores.",
                color: "from-amber-500 to-orange-500",
              },
              {
                icon: Zap,
                title: "Integrado ao CRM",
                desc: "Leads capturados via QR Code ou formulário vão direto para suas campanhas de e-mail. Fluxo completo.",
                color: "from-indigo-500 to-purple-600",
              },
            ].map((item, i) => (
              <div key={i} className="bg-white rounded-2xl p-6 shadow-lg border border-slate-100 group hover:shadow-xl transition-all">
                <div className={`w-12 h-12 bg-gradient-to-br ${item.color} rounded-xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}>
                  <item.icon className="h-6 w-6 text-white" />
                </div>
                <h3 className="text-lg font-bold text-slate-900 mb-2">{item.title}</h3>
                <p className="text-sm text-slate-600">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Depoimentos */}
      <section className="py-12 sm:py-16 bg-gradient-to-br from-slate-50 to-rose-50">
        <div className="container mx-auto px-4 sm:px-6">
          <div className="text-center mb-10">
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 mb-4">
              Quem já usa o E-mail Marketing do QR Flow
            </h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-4xl mx-auto">
            {[
              {
                name: "Ana Beatriz Costa",
                role: "Diretora de Conteúdo — EdTech",
                text: "Nossos e-mails de boas-vindas têm 52% de abertura desde que migramos para o QR Flow. O editor visual é muito mais fácil que as outras plataformas que testamos.",
                letter: "A",
                color: "from-rose-500 to-pink-600",
              },
              {
                name: "Lucas Ferreira",
                role: "Head de Marketing — SaaS",
                text: "A integração entre o CRM de leads e as campanhas de e-mail é o diferencial. Quando um lead converte via QR Code, ele já entra automaticamente na sequência de nutrição.",
                letter: "L",
                color: "from-purple-500 to-violet-600",
              },
              {
                name: "Juliana Martins",
                role: "Gerente de Loja — Varejo",
                text: "Montei minha primeira campanha de e-mail em 15 minutos usando o template de Promoção. Enviamos para 3.000 clientes e tivemos 180 retornos à loja na semana seguinte.",
                letter: "J",
                color: "from-blue-500 to-cyan-500",
              },
            ].map((t, i) => (
              <div key={i} className="bg-white rounded-2xl p-6 shadow-lg border border-slate-100">
                <div className="flex items-center gap-3 mb-4">
                  <div className={`w-10 h-10 bg-gradient-to-br ${t.color} rounded-full flex items-center justify-center text-white font-bold`}>
                    {t.letter}
                  </div>
                  <div>
                    <div className="font-bold text-slate-900 text-sm">{t.name}</div>
                    <div className="text-xs text-slate-500">{t.role}</div>
                  </div>
                </div>
                <p className="text-slate-700 text-sm mb-3 leading-relaxed">{`"${t.text}"`}</p>
                <div className="flex gap-0.5">
                  {[...Array(5)].map((_, j) => (
                    <Star key={j} className="w-3.5 h-3.5 text-yellow-400 fill-yellow-400" />
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-16 bg-gradient-to-br from-rose-600 to-pink-700">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-3xl lg:text-4xl font-bold text-white mb-4">
            Comece a criar campanhas de e-mail profissionais hoje
          </h2>
          <p className="text-xl text-white/80 mb-8 max-w-2xl mx-auto">
            7 dias grátis, sem cartão de crédito. Monte sua primeira campanha em minutos com nosso editor visual.
          </p>
          <Link href="/cadastro">
            <Button size="lg" className="bg-white text-rose-700 hover:bg-white/90 font-bold px-10 py-4 text-lg">
              Criar conta grátis
              <ArrowRight className="ml-2 h-5 w-5" />
            </Button>
          </Link>
        </div>
      </section>

      <Footer />
    </div>
  );
}
