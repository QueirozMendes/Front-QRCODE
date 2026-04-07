"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import Navigation from "@/components/Navigation";
import Footer from "@/components/Footer";
import {
  CheckCircle,
  MessageSquare,
  ArrowRight,
  Zap,
  Users,
  Upload,
  BarChart3,
  Image,
  Clock,
  Shield,
  Star,
} from "lucide-react";

export default function WhatsAppClientPage() {
  return (
    <div className="min-h-screen bg-white">
      <Navigation />

      {/* Hero */}
      <section className="pt-20 sm:pt-28 pb-12 sm:pb-20 bg-gradient-to-br from-[#075E54] via-[#128C7E] to-[#25D366]">
        <div className="container mx-auto px-4 sm:px-6 text-center">
          <Badge className="bg-white/20 text-white border-white/30 mb-4 text-sm">
            <MessageSquare className="w-3 h-3 mr-1" />
            Disparos WhatsApp em Massa
          </Badge>
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-white mb-6 max-w-4xl mx-auto">
            Alcance seus clientes no canal com{" "}
            <span className="text-[#dcf8c6]">94% de taxa de abertura</span>
          </h1>
          <p className="text-lg sm:text-xl text-white/85 mb-8 max-w-3xl mx-auto">
            Envie mensagens personalizadas em massa via WhatsApp. Importe listas CSV, use templates com
            variáveis, suporte a imagens e vídeos — tudo com progresso em tempo real.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/cadastro">
              <Button size="lg" className="bg-white text-[#075E54] hover:bg-white/90 font-bold px-8">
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
              { value: "94%", label: "Taxa de abertura" },
              { value: "67%", label: "Taxa de resposta" },
              { value: "5x", label: "Mais eficiente que e-mail" },
              { value: "∞", label: "Contatos por disparo" },
            ].map((stat, i) => (
              <div key={i} className="bg-white/15 backdrop-blur-sm rounded-xl p-4 text-center">
                <div className="text-2xl font-bold text-white">{stat.value}</div>
                <div className="text-xs text-white/80">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Como funciona */}
      <section className="py-12 sm:py-20 bg-white">
        <div className="container mx-auto px-4 sm:px-6">
          <div className="text-center mb-12">
            <Badge variant="secondary" className="bg-emerald-100 text-emerald-800 border-emerald-200 mb-4">
              Simples e Rápido
            </Badge>
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-slate-900 mb-4">
              Envie sua primeira campanha em menos de 5 minutos
            </h2>
            <p className="text-lg text-slate-600 max-w-2xl mx-auto">
              Do upload da lista ao primeiro disparo, o processo é direto e intuitivo.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 max-w-5xl mx-auto">
            {[
              {
                step: "01",
                icon: Upload,
                title: "Importe sua lista",
                desc: "Carregue um arquivo CSV com os números dos contatos e variáveis personalizadas.",
                color: "from-emerald-400 to-green-500",
              },
              {
                step: "02",
                icon: MessageSquare,
                title: "Crie o template",
                desc: "Escreva a mensagem com variáveis como {{nome}} e {{empresa}}. Inclua imagens ou documentos.",
                color: "from-[#25D366] to-[#128C7E]",
              },
              {
                step: "03",
                icon: Zap,
                title: "Inicie o disparo",
                desc: "Clique em disparar e acompanhe o progresso em tempo real com contador de enviados.",
                color: "from-blue-500 to-cyan-500",
              },
              {
                step: "04",
                icon: BarChart3,
                title: "Veja os resultados",
                desc: "Acesse o relatório completo com taxas de entrega, abertura e resposta por campanha.",
                color: "from-purple-500 to-violet-600",
              },
            ].map((item, i) => (
              <div key={i} className="text-center">
                <div className={`w-16 h-16 bg-gradient-to-br ${item.color} rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg`}>
                  <item.icon className="h-8 w-8 text-white" />
                </div>
                <div className="text-xs font-bold text-emerald-600 mb-2">PASSO {item.step}</div>
                <h3 className="text-lg font-bold text-slate-900 mb-2">{item.title}</h3>
                <p className="text-sm text-slate-600">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Funcionalidades */}
      <section className="py-12 sm:py-20 bg-gradient-to-br from-slate-50 to-emerald-50">
        <div className="container mx-auto px-4 sm:px-6">
          <div className="text-center mb-12">
            <Badge variant="secondary" className="bg-emerald-100 text-emerald-800 border-emerald-200 mb-4">
              Recursos Completos
            </Badge>
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-slate-900 mb-4">
              Tudo que você precisa para vender pelo WhatsApp
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 max-w-5xl mx-auto">
            {[
              {
                icon: Users,
                title: "Importação de Listas CSV",
                desc: "Importe contatos em massa via CSV com múltiplos campos. Suporte a qualquer estrutura de planilha.",
                color: "from-emerald-500 to-green-600",
              },
              {
                icon: MessageSquare,
                title: "Templates com Variáveis",
                desc: "Crie templates reutilizáveis com variáveis como {{nome}}, {{empresa}}, {{produto}} para personalizar cada mensagem.",
                color: "from-[#25D366] to-[#128C7E]",
              },
              {
                icon: Image,
                title: "Mídia e Documentos",
                desc: "Envie imagens, vídeos, áudios e documentos junto com as mensagens de texto. Suporte completo a mídia.",
                color: "from-blue-500 to-cyan-500",
              },
              {
                icon: Zap,
                title: "Progresso em Tempo Real",
                desc: "Acompanhe o envio em tempo real com barra de progresso, contador de enviados e status de cada disparo.",
                color: "from-purple-500 to-violet-600",
              },
              {
                icon: Clock,
                title: "Gerenciamento de Campanhas",
                desc: "Organize seus disparos por campanhas. Histórico completo de mensagens enviadas e resultados.",
                color: "from-orange-500 to-amber-500",
              },
              {
                icon: Shield,
                title: "Configuração de Provedores",
                desc: "Configure as notificações e provedores de WhatsApp. Suporte a múltiplas contas e configurações.",
                color: "from-rose-500 to-pink-600",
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

      {/* Comparação com outros canais */}
      <section className="py-12 sm:py-20 bg-white">
        <div className="container mx-auto px-4 sm:px-6">
          <div className="max-w-4xl mx-auto">
            <div className="text-center mb-12">
              <Badge variant="secondary" className="bg-emerald-100 text-emerald-800 border-emerald-200 mb-4">
                Por que WhatsApp?
              </Badge>
              <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 mb-4">
                WhatsApp supera todos os outros canais de comunicação
              </h2>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-slate-200">
                    <th className="text-left py-3 px-4 text-slate-600 font-medium">Canal</th>
                    <th className="text-center py-3 px-4 text-slate-600 font-medium">Taxa de Abertura</th>
                    <th className="text-center py-3 px-4 text-slate-600 font-medium">Taxa de Resposta</th>
                    <th className="text-center py-3 px-4 text-slate-600 font-medium">Tempo médio</th>
                  </tr>
                </thead>
                <tbody>
                  <tr className="border-b border-emerald-100 bg-emerald-50">
                    <td className="py-4 px-4 font-bold text-[#075E54] flex items-center gap-2">
                      <MessageSquare className="h-4 w-4 text-[#25D366]" /> WhatsApp
                    </td>
                    <td className="py-4 px-4 text-center font-bold text-emerald-700">94%</td>
                    <td className="py-4 px-4 text-center font-bold text-emerald-700">67%</td>
                    <td className="py-4 px-4 text-center text-slate-600">~3 minutos</td>
                  </tr>
                  <tr className="border-b border-slate-100">
                    <td className="py-4 px-4 text-slate-700">📧 E-mail</td>
                    <td className="py-4 px-4 text-center text-slate-600">20%</td>
                    <td className="py-4 px-4 text-center text-slate-600">6%</td>
                    <td className="py-4 px-4 text-center text-slate-600">~90 minutos</td>
                  </tr>
                  <tr className="border-b border-slate-100">
                    <td className="py-4 px-4 text-slate-700">📱 SMS</td>
                    <td className="py-4 px-4 text-center text-slate-600">45%</td>
                    <td className="py-4 px-4 text-center text-slate-600">8%</td>
                    <td className="py-4 px-4 text-center text-slate-600">~5 minutos</td>
                  </tr>
                  <tr>
                    <td className="py-4 px-4 text-slate-700">📣 Redes Sociais</td>
                    <td className="py-4 px-4 text-center text-slate-600">5%</td>
                    <td className="py-4 px-4 text-center text-slate-600">2%</td>
                    <td className="py-4 px-4 text-center text-slate-600">~6 horas</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </section>

      {/* Depoimentos */}
      <section className="py-12 sm:py-16 bg-gradient-to-br from-slate-50 to-emerald-50">
        <div className="container mx-auto px-4 sm:px-6">
          <div className="text-center mb-10">
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 mb-4">
              Quem já usa os Disparos WhatsApp do QR Flow
            </h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-4xl mx-auto">
            {[
              {
                name: "Carlos Mendes",
                role: "Dono de Imobiliária — São Paulo",
                text: "Enviei 2.000 mensagens para leads da nossa carteira na Black Friday e fechamos 47 visitas em uma tarde. Taxa de retorno absurda comparado com e-mail marketing.",
                letter: "C",
                color: "from-emerald-500 to-green-600",
              },
              {
                name: "Fernanda Rocha",
                role: "Diretora de Marketing — E-commerce",
                text: "O QR Flow simplificou nosso processo de disparo. Antes usávamos 3 ferramentas diferentes, agora tudo está numa plataforma só integrada com nosso CRM.",
                letter: "F",
                color: "from-blue-500 to-cyan-500",
              },
              {
                name: "Thiago Alves",
                role: "Agência de Marketing Digital",
                text: "Gerencio campanhas de WhatsApp para 12 clientes pela mesma plataforma. Os relatórios são excelentes e os clientes adoram ver os resultados em tempo real.",
                letter: "T",
                color: "from-purple-500 to-violet-600",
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
      <section className="py-16 bg-gradient-to-br from-[#075E54] to-[#25D366]">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-3xl lg:text-4xl font-bold text-white mb-4">
            Comece a vender pelo WhatsApp hoje mesmo
          </h2>
          <p className="text-xl text-white/80 mb-8 max-w-2xl mx-auto">
            7 dias grátis, sem cartão de crédito. Configure em minutos e dispare sua primeira campanha ainda hoje.
          </p>
          <Link href="/cadastro">
            <Button size="lg" className="bg-white text-[#075E54] hover:bg-white/90 font-bold px-10 py-4 text-lg">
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
