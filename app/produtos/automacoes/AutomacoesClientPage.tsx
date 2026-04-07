"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import Navigation from "@/components/Navigation";
import Footer from "@/components/Footer";
import {
  CheckCircle,
  ArrowRight,
  Zap,
  QrCode,
  MessageSquare,
  Send,
  Users,
  Clock,
  BarChart3,
  Star,
  FileText,
  Plug,
} from "lucide-react";

export default function AutomacoesClientPage() {
  return (
    <div className="min-h-screen bg-white">
      <Navigation />

      {/* Hero */}
      <section className="pt-20 sm:pt-28 pb-12 sm:pb-20 bg-gradient-to-br from-violet-700 via-purple-700 to-indigo-700">
        <div className="container mx-auto px-4 sm:px-6 text-center">
          <Badge className="bg-white/20 text-white border-white/30 mb-4 text-sm">
            <Zap className="w-3 h-3 mr-1" />
            Automações de Marketing
          </Badge>
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-white mb-6 max-w-4xl mx-auto">
            Seu marketing no{" "}
            <span className="text-violet-200">piloto automático</span>
          </h1>
          <p className="text-lg sm:text-xl text-white/85 mb-8 max-w-3xl mx-auto">
            Configure fluxos automáticos baseados em gatilhos. Quando um lead age, o QR Flow age por você —
            envia WhatsApp, e-mail, notifica o time e salva no CRM sem nenhuma intervenção manual.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/cadastro">
              <Button size="lg" className="bg-white text-violet-700 hover:bg-white/90 font-bold px-8">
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

          <div className="mt-12 grid grid-cols-2 sm:grid-cols-4 gap-4 max-w-3xl mx-auto">
            {[
              { value: "∞", label: "Automações possíveis" },
              { value: "0", label: "Trabalho manual" },
              { value: "24/7", label: "Funcionando sempre" },
              { value: "100%", label: "Rastreável no log" },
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
            <Badge variant="secondary" className="bg-violet-100 text-violet-800 border-violet-200 mb-4">
              Fluxo de Automação
            </Badge>
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-slate-900 mb-4">
              Gatilho → Condição → Ação. Simples assim.
            </h2>
            <p className="text-lg text-slate-600 max-w-2xl mx-auto">
              Configure uma vez e deixe o sistema trabalhar por você 24 horas por dia, 7 dias por semana.
            </p>
          </div>

          {/* Visual flow */}
          <div className="max-w-4xl mx-auto">
            <div className="flex flex-col lg:flex-row items-center gap-4 lg:gap-6 justify-center">
              {/* Gatilhos */}
              <div className="bg-violet-50 rounded-2xl p-6 border border-violet-100 w-full lg:w-64">
                <div className="text-center mb-4">
                  <div className="w-10 h-10 bg-gradient-to-br from-violet-500 to-purple-600 rounded-xl flex items-center justify-center mx-auto mb-2">
                    <Zap className="h-5 w-5 text-white" />
                  </div>
                  <div className="font-bold text-slate-900">Gatilhos</div>
                  <div className="text-xs text-slate-500">Quando acontece</div>
                </div>
                <div className="space-y-2">
                  {[
                    { icon: QrCode, label: "Scan de QR Code" },
                    { icon: FileText, label: "Preenchimento de formulário" },
                    { icon: Clock, label: "Intervalo de tempo" },
                    { icon: Users, label: "Novo lead criado" },
                  ].map((item, i) => (
                    <div key={i} className="flex items-center gap-2 text-xs text-slate-700 bg-white rounded-lg px-3 py-2 border border-violet-100">
                      <item.icon className="h-3.5 w-3.5 text-violet-500 flex-shrink-0" />
                      {item.label}
                    </div>
                  ))}
                </div>
              </div>

              <div className="text-4xl text-violet-400 font-bold hidden lg:block">→</div>
              <div className="text-4xl text-violet-400 font-bold lg:hidden">↓</div>

              {/* Ações */}
              <div className="bg-purple-50 rounded-2xl p-6 border border-purple-100 w-full lg:w-64">
                <div className="text-center mb-4">
                  <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-indigo-600 rounded-xl flex items-center justify-center mx-auto mb-2">
                    <Plug className="h-5 w-5 text-white" />
                  </div>
                  <div className="font-bold text-slate-900">Ações</div>
                  <div className="text-xs text-slate-500">O que fazer</div>
                </div>
                <div className="space-y-2">
                  {[
                    { icon: MessageSquare, label: "Enviar WhatsApp", color: "text-emerald-500" },
                    { icon: Send, label: "Enviar E-mail", color: "text-rose-500" },
                    { icon: Users, label: "Criar lead no CRM", color: "text-blue-500" },
                    { icon: Plug, label: "Webhook para API externa", color: "text-purple-500" },
                  ].map((item, i) => (
                    <div key={i} className="flex items-center gap-2 text-xs text-slate-700 bg-white rounded-lg px-3 py-2 border border-purple-100">
                      <item.icon className={`h-3.5 w-3.5 ${item.color} flex-shrink-0`} />
                      {item.label}
                    </div>
                  ))}
                </div>
              </div>

              <div className="text-4xl text-violet-400 font-bold hidden lg:block">→</div>
              <div className="text-4xl text-violet-400 font-bold lg:hidden">↓</div>

              {/* Log */}
              <div className="bg-indigo-50 rounded-2xl p-6 border border-indigo-100 w-full lg:w-64">
                <div className="text-center mb-4">
                  <div className="w-10 h-10 bg-gradient-to-br from-indigo-500 to-blue-600 rounded-xl flex items-center justify-center mx-auto mb-2">
                    <BarChart3 className="h-5 w-5 text-white" />
                  </div>
                  <div className="font-bold text-slate-900">Log e Resultados</div>
                  <div className="text-xs text-slate-500">Tudo rastreado</div>
                </div>
                <div className="space-y-2">
                  <div className="bg-white rounded-lg px-3 py-2 border border-indigo-100 text-xs">
                    <div className="flex items-center gap-1.5 text-green-600 font-medium mb-0.5">
                      <CheckCircle className="h-3 w-3" /> Executado com sucesso
                    </div>
                    <div className="text-slate-400">WhatsApp enviado — 14/04 10:32</div>
                  </div>
                  <div className="bg-white rounded-lg px-3 py-2 border border-indigo-100 text-xs">
                    <div className="flex items-center gap-1.5 text-green-600 font-medium mb-0.5">
                      <CheckCircle className="h-3 w-3" /> Executado com sucesso
                    </div>
                    <div className="text-slate-400">E-mail enviado — 14/04 10:33</div>
                  </div>
                  <div className="bg-white rounded-lg px-3 py-2 border border-indigo-100 text-xs">
                    <div className="flex items-center gap-1.5 text-blue-600 font-medium mb-0.5">
                      <Users className="h-3 w-3" /> Lead criado no CRM
                    </div>
                    <div className="text-slate-400">João Silva — 14/04 10:33</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Exemplos de automações */}
      <section className="py-12 sm:py-20 bg-gradient-to-br from-slate-50 to-violet-50">
        <div className="container mx-auto px-4 sm:px-6">
          <div className="text-center mb-12">
            <Badge variant="secondary" className="bg-violet-100 text-violet-800 border-violet-200 mb-4">
              Casos de Uso
            </Badge>
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-slate-900 mb-4">
              Automações que já funcionam para centenas de empresas
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 max-w-5xl mx-auto">
            {[
              {
                title: "Boas-vindas ao novo lead",
                trigger: "Formulário preenchido",
                actions: ["WhatsApp de boas-vindas", "E-mail de apresentação", "Lead criado no CRM"],
                color: "from-emerald-500 to-green-600",
                icon: Users,
              },
              {
                title: "Follow-up de evento",
                trigger: "Scan de QR Code em evento",
                actions: ["WhatsApp com material da palestra", "E-mail com apresentação PDF", "Webhook para HubSpot"],
                color: "from-purple-500 to-violet-600",
                icon: QrCode,
              },
              {
                title: "Reativação de leads frios",
                trigger: "30 dias sem interação",
                actions: ["E-mail de reativação", "WhatsApp de oferta exclusiva", "Alerta para equipe de vendas"],
                color: "from-blue-500 to-cyan-500",
                icon: Clock,
              },
              {
                title: "Confirmação de agendamento",
                trigger: "Lead agendou uma reunião",
                actions: ["WhatsApp de confirmação", "E-mail com detalhes do meeting", "Notificação no CRM"],
                color: "from-amber-500 to-orange-500",
                icon: Clock,
              },
              {
                title: "Campanha promocional",
                trigger: "Scan de QR em material físico",
                actions: ["Cupom de desconto via WhatsApp", "Newsletter com promoções", "Lead capturado com origem"],
                color: "from-rose-500 to-pink-600",
                icon: Zap,
              },
              {
                title: "Nutrição de leads",
                trigger: "Lead com score baixo",
                actions: ["Sequência de e-mails educativos", "Conteúdo via WhatsApp semanal", "Atualização de score"],
                color: "from-indigo-500 to-purple-600",
                icon: BarChart3,
              },
            ].map((item, i) => (
              <div key={i} className="bg-white rounded-2xl p-6 shadow-lg border border-slate-100 hover:shadow-xl transition-all group">
                <div className={`w-12 h-12 bg-gradient-to-br ${item.color} rounded-xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}>
                  <item.icon className="h-6 w-6 text-white" />
                </div>
                <h3 className="text-lg font-bold text-slate-900 mb-2">{item.title}</h3>
                <div className="text-xs text-violet-600 font-medium bg-violet-50 rounded-lg px-3 py-1.5 mb-3 border border-violet-100">
                  ⚡ Gatilho: {item.trigger}
                </div>
                <div className="space-y-1.5">
                  {item.actions.map((action, j) => (
                    <div key={j} className="flex items-center gap-2 text-xs text-slate-600">
                      <CheckCircle className="h-3.5 w-3.5 text-violet-500 flex-shrink-0" />
                      {action}
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Depoimentos */}
      <section className="py-12 sm:py-16 bg-white">
        <div className="container mx-auto px-4 sm:px-6">
          <div className="text-center mb-10">
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 mb-4">
              Quem já economiza tempo com as automações do QR Flow
            </h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-4xl mx-auto">
            {[
              {
                name: "Rafaela Sousa",
                role: "Diretora de Vendas — Clínica Médica",
                text: "Configuramos uma automação que envia WhatsApp para qualquer pessoa que escaneia nosso QR Code na recepção. O agendamento online cresceu 180% sem nenhum trabalho extra.",
                letter: "R",
                color: "from-violet-500 to-purple-600",
              },
              {
                name: "Diego Campos",
                role: "CEO — Agência de Marketing",
                text: "As automações são o coração da nossa operação. Criamos fluxos para 8 clientes e economizamos mais de 40 horas por mês em processos manuais de follow-up.",
                letter: "D",
                color: "from-indigo-500 to-blue-600",
              },
              {
                name: "Patrícia Lima",
                role: "Head de Vendas — Imobiliária",
                text: "Quando alguém escaneia o QR Code da placa, recebe um WhatsApp em segundos com as fotos do imóvel. Nossa taxa de contato subiu de 12% para 78%.",
                letter: "P",
                color: "from-emerald-500 to-green-600",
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
      <section className="py-16 bg-gradient-to-br from-violet-700 to-purple-800">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-3xl lg:text-4xl font-bold text-white mb-4">
            Configure suas primeiras automações hoje
          </h2>
          <p className="text-xl text-white/80 mb-8 max-w-2xl mx-auto">
            7 dias grátis, sem cartão de crédito. Comece com um fluxo simples e expanda conforme seu negócio cresce.
          </p>
          <Link href="/cadastro">
            <Button size="lg" className="bg-white text-violet-700 hover:bg-white/90 font-bold px-10 py-4 text-lg">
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
