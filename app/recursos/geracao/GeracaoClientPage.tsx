"use client"

import Link from "next/link"
import {
  QrCode,
  Zap,
  CheckCircle,
  Download,
  Smartphone,
  Globe,
  FileText,
  Mail,
  ChevronDown,
  ArrowRight,
  BarChart3,
  Users,
  Palette,
  Target,
  Code,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"

const qrTypes = [
  {
    icon: Globe,
    title: "URL/Website",
    description: "Direciona usuários para páginas web, landing pages ou sites",
    useCases: ["Marketing digital", "Campanhas publicitárias", "Materiais impressos"],
    bestPractices: ["URLs curtas e memoráveis", "HTTPS obrigatório", "Mobile-friendly"],
  },
  {
    icon: FileText,
    title: "Texto Simples",
    description: "Exibe texto diretamente no dispositivo do usuário",
    useCases: ["Informações de contato", "Instruções", "Códigos promocionais"],
    bestPractices: ["Máximo 300 caracteres", "Texto claro e objetivo", "Formatação simples"],
  },
  {
    icon: Mail,
    title: "E-mail",
    description: "Abre cliente de e-mail com destinatário e assunto pré-definidos",
    useCases: ["Contato comercial", "Suporte técnico", "Newsletter"],
    bestPractices: ["Assunto atrativo", "Corpo da mensagem opcional", "E-mail válido"],
  },
  {
    icon: Smartphone,
    title: "Telefone",
    description: "Inicia chamada telefônica automaticamente",
    useCases: ["Atendimento ao cliente", "Vendas", "Emergências"],
    bestPractices: ["Código do país", "Formato internacional", "Número válido"],
  },
]

const generationSteps = [
  {
    step: 1,
    title: "Defina o Objetivo",
    description: "Determine qual ação você quer que o usuário execute após escanear",
    details: [
      "Visitar uma página específica",
      "Fazer download de um arquivo",
      "Entrar em contato",
      "Participar de uma promoção",
    ],
  },
  {
    step: 2,
    title: "Escolha o Tipo",
    description: "Selecione o tipo de QR Code mais adequado para seu objetivo",
    details: ["URL para websites", "Texto para informações", "E-mail para contato", "Telefone para chamadas"],
  },
  {
    step: 3,
    title: "Configure o Conteúdo",
    description: "Insira as informações que serão codificadas no QR Code",
    details: [
      "URLs completas e funcionais",
      "Textos claros e concisos",
      "Informações de contato válidas",
      "Parâmetros de rastreamento",
    ],
  },
  {
    step: 4,
    title: "Personalize o Design",
    description: "Ajuste cores, logo e elementos visuais conforme sua marca",
    details: ["Cores que contrastam bem", "Logo centralizado", "Margem branca adequada", "Tamanho apropriado"],
  },
  {
    step: 5,
    title: "Teste e Valide",
    description: "Sempre teste o QR Code antes de usar em campanhas",
    details: [
      "Teste em diferentes dispositivos",
      "Verifique a velocidade de carregamento",
      "Confirme a funcionalidade",
      "Valide em diferentes distâncias",
    ],
  },
]

const bulkGeneration = [
  {
    title: "Preparação dos Dados",
    description: "Organize suas informações em planilha ou arquivo CSV",
    tips: ["Uma linha por QR Code", "Colunas bem definidas", "Dados validados", "Encoding UTF-8"],
  },
  {
    title: "Configuração em Massa",
    description: "Defina configurações padrão para todos os QR Codes",
    tips: ["Tamanho uniforme", "Cores da marca", "Formato de saída", "Qualidade de imagem"],
  },
  {
    title: "Geração Automatizada",
    description: "Execute o processo de criação em lote",
    tips: ["Processamento em background", "Monitoramento de progresso", "Tratamento de erros", "Backup dos arquivos"],
  },
  {
    title: "Organização e Download",
    description: "Organize os arquivos gerados para fácil utilização",
    tips: ["Nomenclatura consistente", "Pastas organizadas", "Arquivo ZIP compactado", "Lista de verificação"],
  },
]

const bestPractices = [
  {
    category: "Tamanho e Resolução",
    practices: [
      "Mínimo 2x2cm para impressão",
      "300 DPI para materiais impressos",
      "Formato vetorial (SVG) quando possível",
      "Teste de legibilidade em diferentes tamanhos",
    ],
  },
  {
    category: "Cores e Contraste",
    practices: [
      "Alto contraste entre código e fundo",
      "Cores escuras para o código",
      "Fundo claro preferencialmente",
      "Evitar cores muito próximas",
    ],
  },
  {
    category: "Posicionamento",
    practices: [
      "Altura dos olhos para melhor visibilidade",
      "Superfície plana e bem iluminada",
      "Distância adequada para leitura",
      "Evitar dobras ou deformações",
    ],
  },
  {
    category: "Conteúdo",
    practices: [
      "URLs curtas e diretas",
      "Conteúdo sempre atualizado",
      "Páginas otimizadas para mobile",
      "Carregamento rápido (menos de 3s)",
    ],
  },
]

export default function GeracaoClientPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-50 via-white to-yellow-50">
      {/* Header */}
      <header className="border-b border-slate-200 bg-white backdrop_blur supports-[backdrop-filter]:bg-white/95 sticky top-0 z-50 shadow-sm">
        <div className="container mx-auto px-6 h-16 flex items-center justify-between">
          {/* Logo */}
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-gradient-to-br from-amber-500 to-yellow-500 rounded-lg flex items-center justify-center">
              <QrCode className="h-6 w-6 text-white" />
            </div>
            <span className="text-xl font-bold text-slate-900">QR Hub</span>
          </div>

          {/* Navigation Menu */}
          <nav className="hidden lg:flex items-center space-x-8">
            <div className="relative group">
              <button className="flex items-center space-x-1 text-slate-700 hover:text-amber-600 transition-colors font-medium py-2">
                <span>Produtos</span>
                <ChevronDown className="h-4 w-4 transition-transform group-hover:rotate-180" />
              </button>
              <div className="absolute top-full left-0 mt-2 w-64 bg-white rounded-lg shadow-lg border border-slate-200 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-50">
                <div className="p-2">
                  <Link
                    href="/produtos/qr-dinamicos"
                    className="flex items-center space-x-3 p-3 rounded-lg hover:bg-amber-50 transition-colors"
                  >
                    <QrCode className="h-5 w-5 text-amber-600" />
                    <div>
                      <div className="font-medium text-slate-900">QR Codes Dinâmicos</div>
                      <div className="text-sm text-slate-600">Edite destinos sem reimprimir</div>
                    </div>
                  </Link>
                  <Link
                    href="/produtos/analytics"
                    className="flex items-center space-x-3 p-3 rounded-lg hover:bg-amber-50 transition-colors"
                  >
                    <BarChart3 className="h-5 w-5 text-amber-600" />
                    <div>
                      <div className="font-medium text-slate-900">Analytics Avançados</div>
                      <div className="text-sm text-slate-600">Métricas em tempo real</div>
                    </div>
                  </Link>
                  <Link
                    href="/produtos/crm"
                    className="flex items-center space-x-3 p-3 rounded-lg hover:bg-amber-50 transition-colors"
                  >
                    <Users className="h-5 w-5 text-amber-600" />
                    <div>
                      <div className="font-medium text-slate-900">CRM Integrado</div>
                      <div className="text-sm text-slate-600">Capture leads automaticamente</div>
                    </div>
                  </Link>
                  <Link
                    href="/produtos/personalizacao"
                    className="flex items-center space-x-3 p-3 rounded-lg hover:bg-amber-50 transition-colors"
                  >
                    <Palette className="h-5 w-5 text-amber-600" />
                    <div>
                      <div className="font-medium text-slate-900">Personalização Total</div>
                      <div className="text-sm text-slate-600">Cores e logos infinitos</div>
                    </div>
                  </Link>
                  <Link
                    href="/produtos"
                    className="flex items-center space-x-3 p-3 rounded-lg hover:bg-amber-50 transition-colors border-t border-slate-100 mt-2 pt-3"
                  >
                    <ArrowRight className="h-5 w-5 text-amber-600" />
                    <div>
                      <div className="font-medium text-slate-900">Ver Todos os Produtos</div>
                      <div className="text-sm text-slate-600">Página completa de produtos</div>
                    </div>
                  </Link>
                </div>
              </div>
            </div>

            <div className="relative group">
              <button className="flex items-center space-x-1 text-amber-600 font-medium py-2">
                <span>Recursos</span>
                <ChevronDown className="h-4 w-4 transition-transform group-hover:rotate-180" />
              </button>
              <div className="absolute top-full left-0 mt-2 w-64 bg-white rounded-lg shadow-lg border border-slate-200 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-50">
                <div className="p-2">
                  <Link
                    href="/recursos/geracao"
                    className="flex items-center space-x-3 p-3 rounded-lg bg-amber-50 transition-colors"
                  >
                    <Zap className="h-5 w-5 text-amber-600" />
                    <div>
                      <div className="font-medium text-amber-600">Geração de QR Codes</div>
                      <div className="text-sm text-amber-500">Guias e melhores práticas</div>
                    </div>
                  </Link>
                  <Link
                    href="/recursos/rastreamento"
                    className="flex items-center space-x-3 p-3 rounded-lg hover:bg-amber-50 transition-colors"
                  >
                    <BarChart3 className="h-5 w-5 text-amber-600" />
                    <div>
                      <div className="font-medium text-slate-900">Rastreamento</div>
                      <div className="text-sm text-slate-600">Analytics e métricas</div>
                    </div>
                  </Link>
                  <Link
                    href="/recursos/campanhas"
                    className="flex items-center space-x-3 p-3 rounded-lg hover:bg-amber-50 transition-colors"
                  >
                    <Target className="h-5 w-5 text-amber-600" />
                    <div>
                      <div className="font-medium text-slate-900">Campanhas</div>
                      <div className="text-sm text-slate-600">Estratégias de marketing</div>
                    </div>
                  </Link>
                  <Link
                    href="/recursos/integracoes"
                    className="flex items-center space-x-3 p-3 rounded-lg hover:bg-amber-50 transition-colors"
                  >
                    <Code className="h-5 w-5 text-amber-600" />
                    <div>
                      <div className="font-medium text-slate-900">Integrações</div>
                      <div className="text-sm text-slate-600">APIs e conectores</div>
                    </div>
                  </Link>
                  <Link
                    href="/recursos"
                    className="flex items-center space-x-3 p-3 rounded-lg hover:bg-amber-50 transition-colors border-t border-slate-100 mt-2 pt-3"
                  >
                    <ArrowRight className="h-5 w-5 text-amber-600" />
                    <div>
                      <div className="font-medium text-slate-900">Todos os Recursos</div>
                      <div className="text-sm text-slate-600">Centro de recursos completo</div>
                    </div>
                  </Link>
                </div>
              </div>
            </div>

            <a
              href="#precos"
              onClick={(e) => {
                e.preventDefault()
                document.getElementById("precos")?.scrollIntoView({ behavior: "smooth" })
              }}
              className="text-slate-700 hover:text-amber-600 transition-colors font-medium py-2"
            >
              Preços
            </a>
            <a
              href="#suporte"
              onClick={(e) => {
                e.preventDefault()
                document.getElementById("suporte")?.scrollIntoView({ behavior: "smooth" })
              }}
              className="text-slate-700 hover:text-amber-600 transition-colors font-medium py-2"
            >
              Suporte
            </a>
          </nav>

          {/* Action Buttons */}
          <div className="flex items-center space-x-3">
            <div className="relative group hidden md:block">
              <button className="flex items-center space-x-1 text-slate-700 hover:text-amber-600 transition-colors font-medium py-2 px-3 rounded-lg hover:bg-slate-50">
                <span>Login</span>
              </button>
            </div>
            <Button
              variant="outline"
              size="sm"
              className="border-amber-200 text-amber-600 hover:bg-amber-50 hover:border-amber-300 hover:text-black font-medium hidden sm:inline-flex bg-transparent"
            >
              Teste grátis
            </Button>
            <Button
              size="sm"
              className="bg-gradient-to-r from-amber-500 to-yellow-500 hover:from-amber-600 hover:to-yellow-600 text-white font-medium shadow-sm"
            >
              Fale com especialista
            </Button>
          </div>

          {/* Mobile Menu Button */}
          <button className="lg:hidden p-2 text-slate-600 hover:text-slate-900">
            <ChevronDown className="h-6 w-6" />
          </button>
        </div>
      </header>

      {/* Breadcrumb */}
      <div className="bg-white border-b">
        <div className="container mx-auto px-4 py-3">
          <div className="flex items-center space-x-2 text-sm text-slate-600">
            <Link href="/recursos" className="hover:text-amber-600">
              Recursos
            </Link>
            <span>/</span>
            <span className="text-amber-600">Geração de QR Codes</span>
          </div>
        </div>
      </div>

      {/* Hero Section */}
      <section className="py-20">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto text-center">
            <Badge className="mb-6 bg-amber-100 text-amber-800 border-amber-200">Geração de QR Codes</Badge>
            <h1 className="text-4xl md:text-5xl font-bold text-slate-900 mb-6">
              Domine a
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-500 to-yellow-500">
                {" "}
                Geração
              </span>
              <br />
              de QR Codes
            </h1>
            <p className="text-xl text-slate-600 mb-8 leading-relaxed">
              Guia completo para criar QR Codes otimizados, desde configurações básicas até geração em massa e automação
              via API. Aprenda as melhores práticas para cada tipo de campanha.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button
                size="lg"
                className="bg-gradient-to-r from-amber-500 to-yellow-500 hover:from-amber-600 hover:to-yellow-600"
              >
                <Zap className="mr-2 w-5 h-5" />
                Começar Agora
              </Button>
              <Button
                size="lg"
                variant="outline"
                className="border-amber-200 text-amber-600 hover:bg-amber-50 bg-transparent"
              >
                <Download className="mr-2 w-5 h-5" />
                Baixar Guia PDF
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* QR Types Section */}
      <section className="py-20 bg-white">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-slate-900 mb-4">Tipos de QR Codes</h2>
            <p className="text-xl text-slate-600 max-w-3xl mx-auto">
              Cada tipo de QR Code serve para um objetivo específico. Escolha o mais adequado para sua campanha.
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-8 max-w-6xl mx-auto">
            {qrTypes.map((type, index) => (
              <Card key={index} className="border-0 shadow-lg hover:shadow-xl transition-all duration-300">
                <CardHeader className="pb-4">
                  <div className="w-12 h-12 rounded-lg bg-gradient-to-r from-amber-500 to-yellow-500 flex items-center justify-center mb-4">
                    <type.icon className="w-6 h-6 text-white" />
                  </div>
                  <CardTitle className="text-xl text-slate-900">{type.title}</CardTitle>
                  <CardDescription className="text-slate-600">{type.description}</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <h4 className="font-semibold text-slate-900 mb-2">Casos de uso:</h4>
                    <ul className="space-y-1">
                      {type.useCases.map((useCase, idx) => (
                        <li key={idx} className="flex items-center text-sm text-slate-600">
                          <CheckCircle className="w-3 h-3 text-green-500 mr-2 flex-shrink-0" />
                          {useCase}
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <h4 className="font-semibold text-slate-900 mb-2">Melhores práticas:</h4>
                    <ul className="space-y-1">
                      {type.bestPractices.map((practice, idx) => (
                        <li key={idx} className="flex items-center text-sm text-slate-600">
                          <CheckCircle className="w-3 h-3 text-amber-500 mr-2 flex-shrink-0" />
                          {practice}
                        </li>
                      ))}
                    </ul>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Generation Steps */}
      <section className="py-20 bg-gradient-to-br from-amber-50 to-yellow-50">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-slate-900 mb-4">Processo de Geração</h2>
            <p className="text-xl text-slate-600 max-w-3xl mx-auto">
              Siga este processo passo a passo para criar QR Codes eficazes e otimizados
            </p>
          </div>

          <div className="max-w-4xl mx-auto">
            {generationSteps.map((step, index) => (
              <div key={index} className="flex items-start mb-12 last:mb-0">
                <div className="flex-shrink-0 w-12 h-12 bg-gradient-to-r from-amber-500 to-yellow-500 rounded-full flex items-center justify-center text-white font-bold text-lg mr-6">
                  {step.step}
                </div>
                <div className="flex-1">
                  <h3 className="text-2xl font-semibold text-slate-900 mb-3">{step.title}</h3>
                  <p className="text-slate-600 mb-4">{step.description}</p>
                  <ul className="grid md:grid-cols-2 gap-2">
                    {step.details.map((detail, idx) => (
                      <li key={idx} className="flex items-center text-slate-600">
                        <CheckCircle className="w-4 h-4 text-green-500 mr-2 flex-shrink-0" />
                        {detail}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Bulk Generation */}
      <section className="py-20 bg-white">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-slate-900 mb-4">Geração em Massa</h2>
            <p className="text-xl text-slate-600 max-w-3xl mx-auto">
              Para campanhas grandes, aprenda a gerar centenas ou milhares de QR Codes de uma só vez
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 max-w-6xl mx-auto">
            {bulkGeneration.map((phase, index) => (
              <Card key={index} className="border-0 shadow-lg">
                <CardHeader className="pb-4">
                  <div className="w-8 h-8 bg-gradient-to-r from-amber-500 to-yellow-500 rounded-full flex items-center justify-center text-white font-bold text-sm mb-4">
                    {index + 1}
                  </div>
                  <CardTitle className="text-lg text-slate-900">{phase.title}</CardTitle>
                  <CardDescription className="text-slate-600 text-sm">{phase.description}</CardDescription>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-2">
                    {phase.tips.map((tip, idx) => (
                      <li key={idx} className="flex items-center text-xs text-slate-600">
                        <CheckCircle className="w-3 h-3 text-green-500 mr-2 flex-shrink-0" />
                        {tip}
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Best Practices */}
      <section className="py-20 bg-gradient-to-br from-amber-50 to-yellow-50">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-slate-900 mb-4">Melhores Práticas</h2>
            <p className="text-xl text-slate-600 max-w-3xl mx-auto">
              Diretrizes essenciais para garantir que seus QR Codes funcionem perfeitamente
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-8 max-w-6xl mx-auto">
            {bestPractices.map((category, index) => (
              <Card key={index} className="border-0 shadow-lg">
                <CardHeader className="pb-4">
                  <CardTitle className="text-xl text-slate-900">{category.category}</CardTitle>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-3">
                    {category.practices.map((practice, idx) => (
                      <li key={idx} className="flex items-start text-slate-600">
                        <CheckCircle className="w-4 h-4 text-green-500 mr-3 mt-0.5 flex-shrink-0" />
                        <span className="text-sm">{practice}</span>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-gradient-to-r from-amber-500 via-yellow-500 to-orange-500">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-6">Pronto para Gerar Seus QR Codes?</h2>
          <p className="text-xl text-white/90 mb-8 max-w-2xl mx-auto">
            Coloque em prática tudo que aprendeu. Comece a criar QR Codes otimizados para suas campanhas agora mesmo.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button size="lg" className="bg-white text-amber-600 hover:bg-gray-50">
              <Zap className="mr-2 w-5 h-5" />
              Começar Geração
            </Button>
            <Button size="lg" variant="outline" className="border-white text-white hover:bg-white/10 bg-transparent">
              Ver Exemplos
            </Button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-slate-900 text-white py-16">
        <div className="container mx-auto px-4">
          <div className="grid md:grid-cols-4 gap-8">
            <div>
              <div className="flex items-center space-x-2 mb-4">
                <div className="w-8 h-8 bg-gradient-to-br from-amber-500 to-yellow-500 rounded-lg flex items-center justify-center">
                  <QrCode className="w-5 h-5 text-white" />
                </div>
                <span className="text-xl font-bold">QR Hub</span>
              </div>
              <p className="text-slate-400">
                A plataforma completa para criar, personalizar e rastrear QR Codes dinâmicos que impulsionam seus
                resultados.
              </p>
            </div>
            <div>
              <h3 className="font-semibold mb-4">Produto</h3>
              <ul className="space-y-2 text-slate-400">
                <li>
                  <Link href="/produtos/qr-dinamicos" className="hover:text-white transition-colors">
                    QR Codes Dinâmicos
                  </Link>
                </li>
                <li>
                  <Link href="/produtos/analytics" className="hover:text-white transition-colors">
                    Analytics
                  </Link>
                </li>
                <li>
                  <Link href="/produtos/crm" className="hover:text-white transition-colors">
                    CRM Integrado
                  </Link>
                </li>
                <li>
                  <Link href="/produtos/personalizacao" className="hover:text-white transition-colors">
                    Personalização
                  </Link>
                </li>
              </ul>
            </div>
            <div>
              <h3 className="font-semibold mb-4">Recursos</h3>
              <ul className="space-y-2 text-slate-400">
                <li>
                  <Link href="/recursos/geracao" className="hover:text-white transition-colors">
                    Geração
                  </Link>
                </li>
                <li>
                  <Link href="/recursos/rastreamento" className="hover:text-white transition-colors">
                    Rastreamento
                  </Link>
                </li>
                <li>
                  <Link href="/recursos/campanhas" className="hover:text-white transition-colors">
                    Campanhas
                  </Link>
                </li>
                <li>
                  <Link href="/recursos/integracoes" className="hover:text-white transition-colors">
                    Integrações
                  </Link>
                </li>
              </ul>
            </div>
            <div>
              <h3 className="font-semibold mb-4">Suporte</h3>
              <ul className="space-y-2 text-slate-400">
                <li>
                  <Link href="/ajuda" className="hover:text-white transition-colors">
                    Central de Ajuda
                  </Link>
                </li>
                <li>
                  <Link href="/documentacao" className="hover:text-white transition-colors">
                    Documentação
                  </Link>
                </li>
                <li>
                  <Link href="/contato" className="hover:text-white transition-colors">
                    Contato
                  </Link>
                </li>
              </ul>
            </div>
          </div>
          <div className="border-t border-slate-800 mt-12 pt-8 text-center text-slate-400">
            <p>© 2025 QR Hub. Todos os direitos reservados.</p>
          </div>
        </div>
      </footer>
    </div>
  )
}
