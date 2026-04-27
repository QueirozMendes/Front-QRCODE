"use client"

import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import Navigation from "@/components/Navigation"
import {
  QrCode,
  Kanban,
  Trello,
  GripVertical,
  TrendingUp,
  Trophy,
  XCircle,
  DollarSign,
  Clock,
  Users,
  Filter,
  Download,
  Settings2,
  Plus,
  CheckCircle,
  ArrowRight,
  Sparkles,
  Layers,
  PieChart,
  BarChart3,
  Mail,
  Plug,
  ShieldCheck,
  Star,
} from "lucide-react"

const features = [
  {
    icon: Kanban,
    title: "Kanban Visual com Drag-and-Drop",
    description: "Arraste e solte cards entre etapas do funil. Visualize todo o seu pipeline em uma tela só.",
    benefit: "Visão completa do funil em 1 clique",
    gradient: "from-purple-500 to-fuchsia-500",
  },
  {
    icon: Layers,
    title: "Funis Ilimitados e Customizáveis",
    description: "Crie quantos funis quiser para diferentes processos: vendas, atendimento, parcerias, recrutamento.",
    benefit: "1 sistema, infinitos processos",
    gradient: "from-fuchsia-500 to-pink-500",
  },
  {
    icon: Settings2,
    title: "Etapas com Cor e Ordem Personalizável",
    description: "Defina nome, cor e posição de cada etapa. Renomeie, reordene ou exclua com leads movidos automaticamente.",
    benefit: "Adapta-se ao seu processo, não o contrário",
    gradient: "from-violet-500 to-purple-500",
  },
  {
    icon: DollarSign,
    title: "Valor por Negócio + Soma por Etapa",
    description: "Registre o valor estimado de cada deal. Veja em tempo real o total parado em cada etapa do funil.",
    benefit: "Saiba quanto há na pipeline agora",
    gradient: "from-purple-600 to-indigo-500",
  },
  {
    icon: Trophy,
    title: "Marcação de Ganho e Perdido",
    description: "Feche negócios com 1 clique. Registre o motivo da perda e construa um histórico de objeções para a equipe.",
    benefit: "Aprenda com cada perda",
    gradient: "from-emerald-500 to-green-500",
  },
  {
    icon: Clock,
    title: "Alerta de Leads Esquecidos",
    description: "Cards mostram badge automático quando um lead fica parado por mais de 14 dias na mesma etapa.",
    benefit: "Nenhum lead esquecido na gaveta",
    gradient: "from-amber-500 to-orange-500",
  },
  {
    icon: QrCode,
    title: "Captura Automática via QR Code",
    description: "Cada scan de formulário vira lead instantâneo no funil padrão. Sem trabalho manual.",
    benefit: "Do mundo físico ao CRM em 1 scan",
    gradient: "from-purple-500 to-violet-500",
  },
  {
    icon: Filter,
    title: "Visão de Lista com Filtros",
    description: "Alterne entre Kanban e Lista a qualquer momento. Filtre por status, score, campanha, origem e exporte.",
    benefit: "Cada um trabalha do seu jeito",
    gradient: "from-blue-500 to-purple-500",
  },
  {
    icon: Plug,
    title: "Integrações com CRMs Externos",
    description: "Envie leads automaticamente para Salesforce, HubSpot, Zoho CRM, RD Station via API REST e webhooks.",
    benefit: "Conecte com sua stack atual",
    gradient: "from-pink-500 to-rose-500",
  },
]

const howItWorks = [
  {
    step: "01",
    title: "Capture leads automaticamente",
    description:
      "Pessoas escaneiam seu QR Code, preenchem o formulário e o lead entra direto no seu funil padrão — sem digitar nada.",
    icon: QrCode,
  },
  {
    step: "02",
    title: "Organize visualmente no Kanban",
    description:
      "Cada lead vira um card colorido na coluna da etapa. Arraste para mover entre estágios e veja o funil em tempo real.",
    icon: Trello,
  },
  {
    step: "03",
    title: "Acompanhe valor e prazo",
    description:
      "Registre quanto vale cada negócio e a data esperada de fechamento. O sistema soma tudo automaticamente por etapa.",
    icon: DollarSign,
  },
  {
    step: "04",
    title: "Feche ganhos ou perdidos",
    description:
      "Marque o desfecho com 1 clique. Registre motivo da perda para construir aprendizado para o time. Reabra leads quando quiser.",
    icon: Trophy,
  },
]

const useCases = [
  {
    title: "Imobiliárias",
    icon: "🏠",
    pipeline: "Captação → Visita Agendada → Visita Realizada → Proposta → Fechamento",
    description: "Cada placa com QR Code vira um lead no funil de captação, com valor do imóvel e prazo da negociação.",
    metrics: ["Visão dos imóveis com mais interessados", "Histórico completo por cliente", "Soma de R$ na pipeline"],
  },
  {
    title: "Eventos e Cursos",
    icon: "🎟️",
    pipeline: "Inscrito → Confirmado → Pagamento Pendente → Pagamento Aprovado → Compareceu",
    description: "QR Code do evento captura inscritos. Mova-os pelo funil até a confirmação de comparecimento.",
    metrics: ["Tracking de inscrições em tempo real", "Identificação de gargalos no funil", "Lista pronta para follow-up"],
  },
  {
    title: "Vendas B2B",
    icon: "💼",
    pipeline: "Prospect → Qualificado → Reunião → Proposta → Negociação → Fechado",
    description: "Funil completo de SDR e Closer com valores estimados, prazos e motivos de perda para análise.",
    metrics: ["Forecast de receita por etapa", "Análise de motivos de perda", "Tempo médio em cada estágio"],
  },
  {
    title: "Serviços e Consultoria",
    icon: "🛠️",
    pipeline: "Briefing → Proposta → Aprovação → Contrato → Em Execução → Concluído",
    description: "Acompanhe cada projeto desde o briefing inicial até a entrega, com valor do contrato e prazo.",
    metrics: ["Visão de capacidade da equipe", "Projetos em risco identificados", "Histórico de clientes ganhos/perdidos"],
  },
]

const integrations = [
  { name: "Salesforce", emoji: "☁️", color: "from-blue-500 to-cyan-500" },
  { name: "HubSpot", emoji: "🔗", color: "from-orange-500 to-red-500" },
  { name: "Zoho CRM", emoji: "📊", color: "from-emerald-500 to-green-500" },
  { name: "RD Station", emoji: "🚀", color: "from-blue-600 to-indigo-500" },
  { name: "Mailchimp", emoji: "📧", color: "from-yellow-500 to-amber-500" },
  { name: "ActiveCampaign", emoji: "⚡", color: "from-blue-500 to-purple-500" },
  { name: "Zapier", emoji: "🔌", color: "from-orange-500 to-amber-500" },
  { name: "Google Sheets", emoji: "📋", color: "from-green-600 to-emerald-500" },
]

const testimonials = [
  {
    name: "Carlos Mendes",
    role: "Diretor Comercial",
    company: "Imobiliária Premium",
    avatar: "CM",
    content:
      "Migrei de planilha para o kanban do QR Flow e ganhei tempo absurdo. Hoje toda minha equipe vê o funil em tempo real, sabe quanto tem na pipeline e qual cliente está parado há mais de duas semanas.",
    metric: "R$ 2,8M visualizados em pipeline",
  },
  {
    name: "Ana Silva",
    role: "Coordenadora de Eventos",
    company: "Eventos & Cia",
    avatar: "AS",
    content:
      "Criei um funil só para inscritos do meu evento. O QR Code captura e o lead entra na primeira coluna automaticamente. Movi 800 inscritos pelo funil sem precisar digitar nada.",
    metric: "800 inscritos em 1 evento",
  },
  {
    name: "Rafael Costa",
    role: "Head de Vendas B2B",
    company: "TechSolutions",
    avatar: "RC",
    content:
      "O recurso de motivo de perda mudou nossas reuniões de pipeline. Em 60 dias, identificamos que 40% das perdas eram por preço — ajustamos a estratégia comercial e o ticket subiu.",
    metric: "+38% no ticket médio",
  },
]

const faqs = [
  {
    q: "Quantos funis posso criar?",
    a: "Funis ilimitados em todos os planos pagos. Crie um para vendas, outro para atendimento, recrutamento, parcerias — quantos seu processo precisar.",
  },
  {
    q: "O Kanban funciona em celular?",
    a: "Sim. A interface é responsiva e o drag-and-drop funciona com toque. Sua equipe pode atualizar deals do celular, durante reuniões externas ou visitas.",
  },
  {
    q: "Posso ter etapas diferentes em cada funil?",
    a: "Sim. Cada funil tem suas próprias etapas com nome, cor e ordem totalmente customizáveis. Crie, renomeie, mova ou exclua etapas a qualquer momento.",
  },
  {
    q: "O que acontece se eu excluir uma etapa com leads dentro?",
    a: "Os leads são automaticamente movidos para a etapa anterior do funil. Nenhum dado é perdido — você pode reorganizar o pipeline com tranquilidade.",
  },
  {
    q: "Como funciona a soma de valores por etapa?",
    a: "Você registra o valor estimado de cada negócio (R$). O sistema soma automaticamente o total parado em cada coluna do kanban, dando visibilidade do forecast em tempo real.",
  },
  {
    q: "Posso reabrir um lead marcado como Perdido?",
    a: "Sim. A qualquer momento você pode reabrir um lead Ganho ou Perdido e ele volta para o fluxo normal do funil. Histórico de mudanças preservado.",
  },
  {
    q: "O CRM se integra com Salesforce e HubSpot?",
    a: "Sim. Temos integrações via API REST e webhooks para Salesforce, HubSpot, Zoho CRM, RD Station, Mailchimp, ActiveCampaign, Zapier, Make e n8n. Configure em poucos minutos na área de Integrações.",
  },
  {
    q: "Tem teste grátis?",
    a: "Sim! 7 dias grátis com acesso a todas as funcionalidades do CRM, sem cartão de crédito.",
  },
]

export default function CRMClientPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-fuchsia-50 dark:from-slate-950 dark:via-slate-950 dark:to-purple-950/30">
      <Navigation />

      {/* Hero */}
      <section className="relative pt-20 pb-24 overflow-hidden">
        {/* Background blobs */}
        <div className="absolute top-20 -left-20 w-72 h-72 bg-purple-300/30 rounded-full blur-3xl" />
        <div className="absolute top-40 -right-20 w-96 h-96 bg-fuchsia-300/30 rounded-full blur-3xl" />

        <div className="container mx-auto px-4 relative">
          <div className="max-w-6xl mx-auto">
            <div className="grid lg:grid-cols-2 gap-12 items-center">
              <div>
                <Badge className="mb-6 bg-purple-100 text-purple-800 border-purple-200 dark:bg-purple-950 dark:text-purple-200 dark:border-purple-800 inline-flex items-center gap-1.5">
                  <Sparkles className="h-3.5 w-3.5" /> Novo • CRM Visual com Kanban
                </Badge>
                <h1 className="text-4xl md:text-6xl font-bold text-slate-900 dark:text-white mb-6 leading-[1.1]">
                  O CRM que organiza seus leads em um{" "}
                  <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-600 via-fuchsia-500 to-pink-500">
                    funil visual
                  </span>
                </h1>
                <p className="text-xl text-slate-600 dark:text-slate-300 mb-8 leading-relaxed">
                  Crie funis ilimitados, arraste cards entre etapas, registre valor e prazo de cada negócio e
                  acompanhe ganhos e perdas — tudo integrado ao seu QR Code.
                </p>
                <div className="flex flex-col sm:flex-row gap-4 mb-8">
                  <Button
                    asChild
                    size="lg"
                    className="bg-gradient-to-r from-purple-600 to-fuchsia-600 hover:from-purple-700 hover:to-fuchsia-700 text-white shadow-lg shadow-purple-500/30"
                  >
                    <Link href="/cadastro">
                      Testar grátis por 7 dias
                      <ArrowRight className="ml-2 h-5 w-5" />
                    </Link>
                  </Button>
                  <Button
                    asChild
                    size="lg"
                    variant="outline"
                    className="border-purple-300 text-purple-700 hover:bg-purple-50 dark:border-purple-800 dark:text-purple-300 dark:hover:bg-purple-950"
                  >
                    <Link href="/precos">Ver planos</Link>
                  </Button>
                </div>
                <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-slate-600 dark:text-slate-400">
                  <div className="flex items-center gap-1.5">
                    <CheckCircle className="h-4 w-4 text-green-500" />
                    Sem cartão de crédito
                  </div>
                  <div className="flex items-center gap-1.5">
                    <CheckCircle className="h-4 w-4 text-green-500" />
                    Funis ilimitados
                  </div>
                  <div className="flex items-center gap-1.5">
                    <CheckCircle className="h-4 w-4 text-green-500" />
                    100% em português
                  </div>
                </div>
              </div>

              {/* Mock do Kanban */}
              <div className="relative">
                <div className="absolute inset-0 bg-gradient-to-br from-purple-400 to-fuchsia-400 rounded-3xl blur-2xl opacity-30" />
                <div className="relative bg-white dark:bg-slate-900 rounded-2xl shadow-2xl p-5 border border-purple-100 dark:border-purple-900">
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-2">
                      <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-purple-500 to-fuchsia-500 flex items-center justify-center">
                        <Kanban className="h-4 w-4 text-white" />
                      </div>
                      <span className="font-bold text-slate-900 dark:text-white text-sm">Funil Principal</span>
                    </div>
                    <Badge className="bg-purple-100 text-purple-800 dark:bg-purple-950 dark:text-purple-200 text-xs">
                      18 deals • R$ 247k
                    </Badge>
                  </div>

                  <div className="grid grid-cols-3 gap-2">
                    {/* Coluna 1 */}
                    <div className="bg-slate-50 dark:bg-slate-800/60 rounded-xl p-2.5">
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-1.5">
                          <div className="w-2 h-2 rounded-full bg-blue-500" />
                          <span className="text-[10px] font-semibold text-slate-700 dark:text-slate-300">Novo</span>
                        </div>
                        <span className="text-[10px] text-slate-500">8</span>
                      </div>
                      <div className="space-y-1.5">
                        <div className="bg-white dark:bg-slate-900 rounded-lg p-2 shadow-sm border border-slate-200 dark:border-slate-700">
                          <p className="text-[10px] font-semibold text-slate-900 dark:text-white truncate">João Silva</p>
                          <p className="text-[9px] text-purple-600 font-bold">R$ 12.000</p>
                        </div>
                        <div className="bg-white dark:bg-slate-900 rounded-lg p-2 shadow-sm border border-slate-200 dark:border-slate-700">
                          <p className="text-[10px] font-semibold text-slate-900 dark:text-white truncate">Maria L.</p>
                          <p className="text-[9px] text-purple-600 font-bold">R$ 8.500</p>
                        </div>
                        <div className="bg-white dark:bg-slate-900 rounded-lg p-2 shadow-sm border border-slate-200 dark:border-slate-700">
                          <p className="text-[10px] font-semibold text-slate-900 dark:text-white truncate">Pedro K.</p>
                          <p className="text-[9px] text-purple-600 font-bold">R$ 5.200</p>
                        </div>
                      </div>
                    </div>

                    {/* Coluna 2 - destacada */}
                    <div className="bg-purple-50 dark:bg-purple-950/40 rounded-xl p-2.5 ring-2 ring-purple-300 dark:ring-purple-700">
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-1.5">
                          <div className="w-2 h-2 rounded-full bg-purple-500" />
                          <span className="text-[10px] font-semibold text-slate-700 dark:text-slate-300">Reunião</span>
                        </div>
                        <span className="text-[10px] text-slate-500">5</span>
                      </div>
                      <div className="space-y-1.5">
                        <div className="bg-white dark:bg-slate-900 rounded-lg p-2 shadow-md border-2 border-purple-300 dark:border-purple-700 transform rotate-1">
                          <div className="flex items-center gap-1 mb-0.5">
                            <GripVertical className="h-2.5 w-2.5 text-purple-400" />
                            <p className="text-[10px] font-semibold text-slate-900 dark:text-white truncate">Tech Co.</p>
                          </div>
                          <p className="text-[9px] text-purple-600 font-bold">R$ 45.000</p>
                          <Badge className="mt-1 text-[8px] bg-amber-100 text-amber-800 px-1 py-0">parado 18d</Badge>
                        </div>
                        <div className="bg-white dark:bg-slate-900 rounded-lg p-2 shadow-sm border border-slate-200 dark:border-slate-700">
                          <p className="text-[10px] font-semibold text-slate-900 dark:text-white truncate">Studio X</p>
                          <p className="text-[9px] text-purple-600 font-bold">R$ 22.000</p>
                        </div>
                      </div>
                    </div>

                    {/* Coluna 3 */}
                    <div className="bg-slate-50 dark:bg-slate-800/60 rounded-xl p-2.5">
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-1.5">
                          <div className="w-2 h-2 rounded-full bg-emerald-500" />
                          <span className="text-[10px] font-semibold text-slate-700 dark:text-slate-300">Proposta</span>
                        </div>
                        <span className="text-[10px] text-slate-500">5</span>
                      </div>
                      <div className="space-y-1.5">
                        <div className="bg-white dark:bg-slate-900 rounded-lg p-2 shadow-sm border border-slate-200 dark:border-slate-700">
                          <p className="text-[10px] font-semibold text-slate-900 dark:text-white truncate">Ana B.</p>
                          <p className="text-[9px] text-purple-600 font-bold">R$ 78.000</p>
                        </div>
                        <div className="bg-white dark:bg-slate-900 rounded-lg p-2 shadow-sm border border-slate-200 dark:border-slate-700">
                          <p className="text-[10px] font-semibold text-slate-900 dark:text-white truncate">Mega Inc.</p>
                          <p className="text-[9px] text-purple-600 font-bold">R$ 76.300</p>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="mt-4 p-3 bg-gradient-to-r from-purple-50 to-fuchsia-50 dark:from-purple-950/40 dark:to-fuchsia-950/40 rounded-xl border border-purple-100 dark:border-purple-900">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-[10px] text-slate-600 dark:text-slate-400">Total na pipeline</p>
                        <p className="text-lg font-bold text-purple-600 dark:text-purple-400">R$ 247.000</p>
                      </div>
                      <div className="text-right">
                        <p className="text-[10px] text-slate-600 dark:text-slate-400">Ganhos no mês</p>
                        <p className="text-lg font-bold text-emerald-600 flex items-center gap-1">
                          <TrendingUp className="h-4 w-4" />
                          R$ 89k
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Stats bar */}
      <section className="py-12 bg-white dark:bg-slate-950 border-y border-purple-100 dark:border-purple-900">
        <div className="container mx-auto px-4">
          <div className="max-w-5xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
            <div>
              <p className="text-3xl font-bold text-purple-600">∞</p>
              <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">Funis e etapas</p>
            </div>
            <div>
              <p className="text-3xl font-bold text-purple-600">2</p>
              <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">Visões: Kanban + Lista</p>
            </div>
            <div>
              <p className="text-3xl font-bold text-purple-600">1</p>
              <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">Clique para mover deals</p>
            </div>
            <div>
              <p className="text-3xl font-bold text-purple-600">9+</p>
              <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">Integrações via API</p>
            </div>
          </div>
        </div>
      </section>

      {/* Como funciona */}
      <section className="py-20 bg-white dark:bg-slate-950">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16 max-w-3xl mx-auto">
            <Badge className="mb-4 bg-purple-100 text-purple-800 border-purple-200 dark:bg-purple-950 dark:text-purple-200">
              Como funciona
            </Badge>
            <h2 className="text-3xl md:text-5xl font-bold text-slate-900 dark:text-white mb-4">
              Do scan ao fechamento em 4 passos
            </h2>
            <p className="text-lg text-slate-600 dark:text-slate-300">
              Sem planilha, sem CRM complicado, sem treinamento de meses. Simples como deveria ser.
            </p>
          </div>

          <div className="max-w-6xl mx-auto grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {howItWorks.map((step, idx) => (
              <Card
                key={idx}
                className="border-0 shadow-md hover:shadow-xl transition-all duration-300 bg-gradient-to-br from-white to-purple-50/30 dark:from-slate-900 dark:to-purple-950/20 group"
              >
                <CardContent className="p-6">
                  <div className="flex items-center gap-3 mb-4">
                    <span className="text-5xl font-black text-transparent bg-clip-text bg-gradient-to-br from-purple-200 to-purple-400 dark:from-purple-800 dark:to-purple-600">
                      {step.step}
                    </span>
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-purple-500 to-fuchsia-500 flex items-center justify-center group-hover:scale-110 transition-transform">
                      <step.icon className="h-5 w-5 text-white" />
                    </div>
                  </div>
                  <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2">{step.title}</h3>
                  <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">{step.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-20 bg-gradient-to-br from-purple-50 via-white to-fuchsia-50 dark:from-purple-950/20 dark:via-slate-950 dark:to-fuchsia-950/20">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16 max-w-3xl mx-auto">
            <Badge className="mb-4 bg-fuchsia-100 text-fuchsia-800 border-fuchsia-200 dark:bg-fuchsia-950 dark:text-fuchsia-200">
              Tudo que você precisa
            </Badge>
            <h2 className="text-3xl md:text-5xl font-bold text-slate-900 dark:text-white mb-4">
              Recursos que aceleram suas vendas
            </h2>
            <p className="text-lg text-slate-600 dark:text-slate-300">
              Um CRM completo desenhado para vender mais — sem complexidade.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-7xl mx-auto">
            {features.map((feature, idx) => (
              <Card
                key={idx}
                className="border-0 shadow-md hover:shadow-2xl transition-all duration-300 hover:-translate-y-1 bg-white dark:bg-slate-900 group"
              >
                <CardContent className="p-6">
                  <div
                    className={`w-12 h-12 rounded-xl bg-gradient-to-br ${feature.gradient} flex items-center justify-center mb-4 group-hover:scale-110 transition-transform shadow-lg`}
                  >
                    <feature.icon className="h-6 w-6 text-white" />
                  </div>
                  <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2 group-hover:text-purple-600 transition-colors">
                    {feature.title}
                  </h3>
                  <p className="text-sm text-slate-600 dark:text-slate-400 mb-4 leading-relaxed">
                    {feature.description}
                  </p>
                  <div className="flex items-center gap-2 text-xs font-semibold text-purple-600 dark:text-purple-400">
                    <CheckCircle className="h-4 w-4" />
                    {feature.benefit}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Visões: Kanban vs Lista */}
      <section className="py-20 bg-white dark:bg-slate-950">
        <div className="container mx-auto px-4">
          <div className="max-w-6xl mx-auto">
            <div className="text-center mb-12">
              <Badge className="mb-4 bg-purple-100 text-purple-800 border-purple-200 dark:bg-purple-950 dark:text-purple-200">
                Cada um trabalha do seu jeito
              </Badge>
              <h2 className="text-3xl md:text-4xl font-bold text-slate-900 dark:text-white mb-4">
                Kanban ou Lista, você escolhe
              </h2>
              <p className="text-lg text-slate-600 dark:text-slate-300">
                Alterne entre as visões a qualquer momento. Mesmos dados, perspectivas diferentes.
              </p>
            </div>

            <div className="grid md:grid-cols-2 gap-8">
              <Card className="border-2 border-purple-200 dark:border-purple-800 shadow-xl bg-gradient-to-br from-purple-50 to-white dark:from-purple-950/30 dark:to-slate-900">
                <CardContent className="p-8">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-purple-500 to-fuchsia-500 flex items-center justify-center">
                      <Kanban className="h-6 w-6 text-white" />
                    </div>
                    <div>
                      <h3 className="text-xl font-bold text-slate-900 dark:text-white">Visão Kanban</h3>
                      <Badge className="mt-1 bg-purple-100 text-purple-800 dark:bg-purple-950 dark:text-purple-200 text-xs">
                        Padrão
                      </Badge>
                    </div>
                  </div>
                  <p className="text-slate-600 dark:text-slate-400 mb-4">
                    Funil visual com colunas coloridas. Ideal para gerentes acompanharem o pipeline e equipe comercial
                    que vive movendo deals.
                  </p>
                  <ul className="space-y-2 text-sm text-slate-700 dark:text-slate-300">
                    <li className="flex items-start gap-2">
                      <CheckCircle className="h-4 w-4 text-purple-600 mt-0.5 flex-shrink-0" />
                      Drag-and-drop entre etapas
                    </li>
                    <li className="flex items-start gap-2">
                      <CheckCircle className="h-4 w-4 text-purple-600 mt-0.5 flex-shrink-0" />
                      Soma de R$ por coluna em tempo real
                    </li>
                    <li className="flex items-start gap-2">
                      <CheckCircle className="h-4 w-4 text-purple-600 mt-0.5 flex-shrink-0" />
                      Adicionar lead direto na coluna
                    </li>
                    <li className="flex items-start gap-2">
                      <CheckCircle className="h-4 w-4 text-purple-600 mt-0.5 flex-shrink-0" />
                      Botões Ganho/Perdido no card
                    </li>
                  </ul>
                </CardContent>
              </Card>

              <Card className="border-2 border-slate-200 dark:border-slate-800 shadow-xl bg-white dark:bg-slate-900">
                <CardContent className="p-8">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-slate-600 to-slate-700 flex items-center justify-center">
                      <BarChart3 className="h-6 w-6 text-white" />
                    </div>
                    <div>
                      <h3 className="text-xl font-bold text-slate-900 dark:text-white">Visão Lista</h3>
                      <Badge className="mt-1 bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-200 text-xs">
                        Tabular
                      </Badge>
                    </div>
                  </div>
                  <p className="text-slate-600 dark:text-slate-400 mb-4">
                    Tabela completa com filtros e exportação. Ideal para análise em massa, follow-up por lote e
                    relatórios.
                  </p>
                  <ul className="space-y-2 text-sm text-slate-700 dark:text-slate-300">
                    <li className="flex items-start gap-2">
                      <CheckCircle className="h-4 w-4 text-purple-600 mt-0.5 flex-shrink-0" />
                      Filtros por status, score, campanha
                    </li>
                    <li className="flex items-start gap-2">
                      <CheckCircle className="h-4 w-4 text-purple-600 mt-0.5 flex-shrink-0" />
                      Exportação em CSV (Excel)
                    </li>
                    <li className="flex items-start gap-2">
                      <CheckCircle className="h-4 w-4 text-purple-600 mt-0.5 flex-shrink-0" />
                      Edição rápida de campos
                    </li>
                    <li className="flex items-start gap-2">
                      <CheckCircle className="h-4 w-4 text-purple-600 mt-0.5 flex-shrink-0" />
                      Visão completa de todos os leads
                    </li>
                  </ul>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </section>

      {/* Casos de uso */}
      <section className="py-20 bg-gradient-to-br from-purple-50 to-fuchsia-50 dark:from-purple-950/20 dark:to-fuchsia-950/20">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16 max-w-3xl mx-auto">
            <Badge className="mb-4 bg-purple-100 text-purple-800 border-purple-200 dark:bg-purple-950 dark:text-purple-200">
              Casos de uso
            </Badge>
            <h2 className="text-3xl md:text-5xl font-bold text-slate-900 dark:text-white mb-4">
              Funis prontos para qualquer setor
            </h2>
            <p className="text-lg text-slate-600 dark:text-slate-300">
              Veja exemplos reais de funis customizados para diferentes negócios.
            </p>
          </div>

          <div className="max-w-6xl mx-auto grid md:grid-cols-2 gap-6">
            {useCases.map((useCase, idx) => (
              <Card
                key={idx}
                className="border-0 shadow-lg hover:shadow-2xl transition-all duration-300 bg-white dark:bg-slate-900 group"
              >
                <CardContent className="p-6">
                  <div className="flex items-start gap-4 mb-4">
                    <div className="text-4xl">{useCase.icon}</div>
                    <div>
                      <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-1">{useCase.title}</h3>
                      <p className="text-sm text-slate-600 dark:text-slate-400">{useCase.description}</p>
                    </div>
                  </div>
                  <div className="bg-purple-50 dark:bg-purple-950/40 rounded-xl p-4 mb-4 border border-purple-100 dark:border-purple-900">
                    <p className="text-xs font-semibold text-purple-700 dark:text-purple-300 mb-2 uppercase tracking-wider">
                      Funil sugerido
                    </p>
                    <p className="text-sm font-medium text-slate-700 dark:text-slate-300">{useCase.pipeline}</p>
                  </div>
                  <div className="space-y-2">
                    {useCase.metrics.map((metric, i) => (
                      <div
                        key={i}
                        className="flex items-center gap-2 text-sm text-slate-700 dark:text-slate-300"
                      >
                        <CheckCircle className="h-4 w-4 text-purple-600 flex-shrink-0" />
                        {metric}
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Integrações */}
      <section className="py-20 bg-white dark:bg-slate-950">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16 max-w-3xl mx-auto">
            <Badge className="mb-4 bg-purple-100 text-purple-800 border-purple-200 dark:bg-purple-950 dark:text-purple-200">
              Integrações
            </Badge>
            <h2 className="text-3xl md:text-5xl font-bold text-slate-900 dark:text-white mb-4">
              Conecte com sua stack atual
            </h2>
            <p className="text-lg text-slate-600 dark:text-slate-300">
              Envie leads para os principais CRMs do mercado via API REST e webhooks.
            </p>
          </div>

          <div className="max-w-5xl mx-auto grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
            {integrations.map((int, idx) => (
              <Card
                key={idx}
                className="border-0 shadow-md hover:shadow-xl transition-all duration-300 bg-white dark:bg-slate-900 group hover:-translate-y-1"
              >
                <CardContent className="p-6 text-center">
                  <div
                    className={`w-14 h-14 mx-auto rounded-xl bg-gradient-to-br ${int.color} flex items-center justify-center mb-3 text-2xl group-hover:scale-110 transition-transform shadow-lg`}
                  >
                    {int.emoji}
                  </div>
                  <p className="text-sm font-bold text-slate-900 dark:text-white">{int.name}</p>
                </CardContent>
              </Card>
            ))}
          </div>

          <div className="text-center">
            <p className="text-slate-600 dark:text-slate-400 mb-4">
              + Zapier, Make, n8n e API REST completa para integrações customizadas
            </p>
            <Button
              asChild
              variant="outline"
              className="border-purple-300 text-purple-700 hover:bg-purple-50 dark:border-purple-800 dark:text-purple-300 dark:hover:bg-purple-950"
            >
              <Link href="/recursos/integracoes">
                Ver todas as integrações
                <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Depoimentos */}
      <section className="py-20 bg-gradient-to-br from-purple-50 to-fuchsia-50 dark:from-purple-950/20 dark:to-fuchsia-950/20">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16 max-w-3xl mx-auto">
            <Badge className="mb-4 bg-purple-100 text-purple-800 border-purple-200 dark:bg-purple-950 dark:text-purple-200">
              Quem usa, recomenda
            </Badge>
            <h2 className="text-3xl md:text-5xl font-bold text-slate-900 dark:text-white mb-4">
              Empresas vendendo mais com o CRM do QR Flow
            </h2>
          </div>

          <div className="max-w-6xl mx-auto grid md:grid-cols-3 gap-6">
            {testimonials.map((t, idx) => (
              <Card key={idx} className="border-0 shadow-lg bg-white dark:bg-slate-900 hover:shadow-2xl transition-shadow">
                <CardContent className="p-6">
                  <div className="flex items-center gap-1 mb-4">
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} className="h-4 w-4 fill-amber-400 text-amber-400" />
                    ))}
                  </div>
                  <p className="text-slate-700 dark:text-slate-300 mb-6 leading-relaxed text-sm italic">
                    "{t.content}"
                  </p>
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-purple-500 to-fuchsia-500 flex items-center justify-center text-white font-bold text-sm">
                      {t.avatar}
                    </div>
                    <div>
                      <p className="font-semibold text-slate-900 dark:text-white text-sm">{t.name}</p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        {t.role} • {t.company}
                      </p>
                    </div>
                  </div>
                  <div className="bg-purple-50 dark:bg-purple-950/40 rounded-lg p-3 border border-purple-100 dark:border-purple-900">
                    <p className="text-xs font-bold text-purple-700 dark:text-purple-300 flex items-center gap-1">
                      <TrendingUp className="h-3.5 w-3.5" />
                      {t.metric}
                    </p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="py-20 bg-white dark:bg-slate-950">
        <div className="container mx-auto px-4">
          <div className="max-w-3xl mx-auto">
            <div className="text-center mb-12">
              <Badge className="mb-4 bg-purple-100 text-purple-800 border-purple-200 dark:bg-purple-950 dark:text-purple-200">
                Perguntas frequentes
              </Badge>
              <h2 className="text-3xl md:text-4xl font-bold text-slate-900 dark:text-white mb-4">
                Dúvidas comuns sobre o CRM
              </h2>
            </div>

            <div className="space-y-3">
              {faqs.map((faq, idx) => (
                <details
                  key={idx}
                  className="group bg-gradient-to-br from-purple-50/50 to-white dark:from-purple-950/20 dark:to-slate-900 rounded-xl border border-purple-100 dark:border-purple-900 overflow-hidden"
                >
                  <summary className="cursor-pointer p-5 font-semibold text-slate-900 dark:text-white flex items-center justify-between hover:bg-purple-50 dark:hover:bg-purple-950/40 transition-colors">
                    <span>{faq.q}</span>
                    <Plus className="h-5 w-5 text-purple-600 group-open:rotate-45 transition-transform" />
                  </summary>
                  <div className="px-5 pb-5 text-slate-600 dark:text-slate-300 leading-relaxed">{faq.a}</div>
                </details>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* CTA Final */}
      <section className="py-20 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-purple-600 via-fuchsia-600 to-pink-600" />
        <div className="absolute top-0 left-0 w-96 h-96 bg-white/10 rounded-full blur-3xl" />
        <div className="absolute bottom-0 right-0 w-96 h-96 bg-white/10 rounded-full blur-3xl" />

        <div className="container mx-auto px-4 relative">
          <div className="max-w-3xl mx-auto text-center text-white">
            <Badge className="mb-6 bg-white/20 text-white border-white/30 backdrop-blur-sm">
              <Sparkles className="h-3.5 w-3.5 mr-1.5" /> Comece em 2 minutos
            </Badge>
            <h2 className="text-3xl md:text-5xl font-bold mb-6 leading-tight">
              Organize seus leads em um funil visual hoje mesmo
            </h2>
            <p className="text-xl text-white/90 mb-8 leading-relaxed">
              7 dias grátis com acesso completo. Sem cartão de crédito. Cancele quando quiser.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button asChild size="lg" className="bg-white text-purple-700 hover:bg-purple-50 shadow-xl">
                <Link href="/cadastro">
                  Criar conta grátis
                  <ArrowRight className="ml-2 h-5 w-5" />
                </Link>
              </Button>
              <Button
                asChild
                size="lg"
                variant="outline"
                className="border-white/40 text-white hover:bg-white/10 bg-transparent backdrop-blur-sm"
              >
                <Link href="/precos">Ver planos</Link>
              </Button>
            </div>
            <div className="mt-8 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-sm text-white/80">
              <div className="flex items-center gap-1.5">
                <ShieldCheck className="h-4 w-4" />
                Dados seguros LGPD
              </div>
              <div className="flex items-center gap-1.5">
                <Users className="h-4 w-4" />
                Multi-usuário com permissões
              </div>
              <div className="flex items-center gap-1.5">
                <Mail className="h-4 w-4" />
                Suporte 100% em português
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-slate-900 dark:bg-slate-950 text-white py-16 border-t border-slate-800">
        <div className="container mx-auto px-4">
          <div className="grid md:grid-cols-4 gap-8">
            <div>
              <div className="flex items-center space-x-2 mb-4">
                <div className="w-8 h-8 bg-gradient-to-br from-purple-500 to-fuchsia-500 rounded-lg flex items-center justify-center">
                  <QrCode className="w-5 h-5 text-white" />
                </div>
                <span className="text-xl font-bold">QR Flow</span>
              </div>
              <p className="text-slate-400 text-sm leading-relaxed">
                A plataforma completa de Marketing Digital para criar QR Codes, gerenciar leads em CRM visual e
                automatizar campanhas.
              </p>
            </div>
            <div>
              <h3 className="font-semibold mb-4">Produto</h3>
              <ul className="space-y-2 text-slate-400 text-sm">
                <li>
                  <Link href="/produtos/qr-dinamicos" className="hover:text-purple-300 transition-colors">
                    QR Codes Dinâmicos
                  </Link>
                </li>
                <li>
                  <Link href="/produtos/analytics" className="hover:text-purple-300 transition-colors">
                    Analytics
                  </Link>
                </li>
                <li>
                  <Link href="/produtos/crm" className="hover:text-purple-300 transition-colors">
                    CRM Visual
                  </Link>
                </li>
                <li>
                  <Link href="/produtos/whatsapp" className="hover:text-purple-300 transition-colors">
                    WhatsApp
                  </Link>
                </li>
                <li>
                  <Link href="/produtos/email-marketing" className="hover:text-purple-300 transition-colors">
                    E-mail Marketing
                  </Link>
                </li>
              </ul>
            </div>
            <div>
              <h3 className="font-semibold mb-4">Recursos</h3>
              <ul className="space-y-2 text-slate-400 text-sm">
                <li>
                  <Link href="/recursos" className="hover:text-purple-300 transition-colors">
                    Todos os Recursos
                  </Link>
                </li>
                <li>
                  <Link href="/recursos/rastreamento" className="hover:text-purple-300 transition-colors">
                    Rastreamento
                  </Link>
                </li>
                <li>
                  <Link href="/recursos/campanhas" className="hover:text-purple-300 transition-colors">
                    Campanhas
                  </Link>
                </li>
                <li>
                  <Link href="/recursos/integracoes" className="hover:text-purple-300 transition-colors">
                    Integrações
                  </Link>
                </li>
              </ul>
            </div>
            <div>
              <h3 className="font-semibold mb-4">Suporte</h3>
              <ul className="space-y-2 text-slate-400 text-sm">
                <li>
                  <Link href="/suporte" className="hover:text-purple-300 transition-colors">
                    Central de Ajuda
                  </Link>
                </li>
                <li>
                  <Link href="/precos" className="hover:text-purple-300 transition-colors">
                    Preços
                  </Link>
                </li>
                <li>
                  <Link href="/cadastro" className="hover:text-purple-300 transition-colors">
                    Criar Conta
                  </Link>
                </li>
              </ul>
            </div>
          </div>
          <div className="border-t border-slate-800 mt-12 pt-8 text-center text-slate-400 text-sm">
            <p>© 2026 QR Flow. Todos os direitos reservados.</p>
          </div>
        </div>
      </footer>
    </div>
  )
}
