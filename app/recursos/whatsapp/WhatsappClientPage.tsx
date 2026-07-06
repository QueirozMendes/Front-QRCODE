"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import {
  QrCode,
  MessageSquare,
  Zap,
  CheckCircle,
  Users,
  Image as ImageIcon,
  Clock,
  ShieldCheck,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import Navigation from "@/components/Navigation"
import { LoadingScreen } from "@/components/LoadingScreen"

const whatsappFeatures = [
  {
    icon: Users,
    title: "Listas de Contatos",
    description: "Organize seus contatos em listas segmentadas para campanhas direcionadas",
    useCases: ["Segmentação por interesse", "Listas por campanha", "Importação via CSV"],
    bestPractices: ["Contatos com opt-in", "Listas atualizadas", "Segmentação clara"],
  },
  {
    icon: MessageSquare,
    title: "Variáveis Personalizadas",
    description: "Use {nome}, {telefone} e {email} para personalizar cada mensagem automaticamente",
    useCases: ["Mensagens de boas-vindas", "Confirmações de pedido", "Lembretes personalizados"],
    bestPractices: ["Testar variáveis antes do envio", "Fallback para dados ausentes", "Tom natural"],
  },
  {
    icon: ImageIcon,
    title: "Envio de Imagens",
    description: "Acompanhe suas mensagens com imagens e legendas para maior engajamento",
    useCases: ["Catálogos de produtos", "Banners promocionais", "QR Codes de campanha"],
    bestPractices: ["Imagens otimizadas", "Legendas curtas", "Formato compatível"],
  },
  {
    icon: ShieldCheck,
    title: "Controle Anti-Bloqueio",
    description: "Configure intervalos entre disparos para reduzir o risco de bloqueio do número",
    useCases: ["Disparos em grande volume", "Campanhas contínuas", "Múltiplos números"],
    bestPractices: ["Intervalos aleatórios", "Volume gradual", "Monitoramento de status"],
  },
]

const sendingSteps = [
  {
    step: 1,
    title: "Importe seus Contatos",
    description: "Faça upload de uma planilha CSV com os dados dos seus contatos",
    details: ["Colunas para nome, telefone e email", "Validação automática de números", "Remoção de duplicados"],
  },
  {
    step: 2,
    title: "Crie sua Mensagem",
    description: "Escreva o texto da campanha usando variáveis de personalização",
    details: ["Insira {nome}, {telefone} ou {email}", "Adicione uma imagem opcional", "Pré-visualize antes de enviar"],
  },
  {
    step: 3,
    title: "Configure o Intervalo",
    description: "Defina o tempo entre cada envio para proteger seu número",
    details: ["Intervalos recomendados por volume", "Envio pausado automaticamente se necessário", "Retomada segura"],
  },
  {
    step: 4,
    title: "Acompanhe os Resultados",
    description: "Monitore o status de entrega de cada mensagem em tempo real",
    details: ["Status de enviado e falhado", "Histórico de campanhas", "Exportação de relatórios"],
  },
]

const bestPractices = [
  {
    category: "Antes de Enviar",
    practices: [
      "Use apenas contatos com consentimento (opt-in)",
      "Revise a mensagem e as variáveis utilizadas",
      "Teste com um pequeno grupo antes do envio completo",
      "Confirme que a imagem, se houver, está otimizada",
    ],
  },
  {
    category: "Durante o Envio",
    practices: [
      "Respeite os intervalos recomendados entre mensagens",
      "Evite enviar para grandes volumes de uma só vez",
      "Monitore o status de entrega em tempo real",
      "Pause a campanha se notar falhas recorrentes",
    ],
  },
]

export default function WhatsappClientPage() {
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsLoading(false)
    }, 2000)

    return () => clearTimeout(timer)
  }, [])

  if (isLoading) {
    return <LoadingScreen text="Carregando Disparos WhatsApp..." />
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-white to-green-50">
      <Navigation />

      <div className="bg-white border-b">
        <div className="container mx-auto px-4 py-3">
          <div className="flex items-center space-x-2 text-sm text-slate-600">
            <Link href="/recursos" className="hover:text-purple-600">
              Recursos
            </Link>
            <span>/</span>
            <span className="text-purple-600">Disparos WhatsApp</span>
          </div>
        </div>
      </div>

      <section className="py-20">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto text-center">
            <Badge className="mb-6 bg-emerald-100 text-emerald-800 border-emerald-200">Disparos WhatsApp</Badge>
            <h1 className="text-4xl md:text-5xl font-bold text-slate-900 mb-6">
              Mensagens em Massa com
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-500 to-green-500">
                {" "}
                Personalização
              </span>
            </h1>
            <p className="text-xl text-slate-600 mb-8 leading-relaxed">
              Crie listas de contatos, importe via CSV e dispare mensagens personalizadas pelo WhatsApp com imagens e
              variáveis por contato, respeitando intervalos anti-bloqueio.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button
                asChild
                size="lg"
                className="bg-gradient-to-r from-emerald-500 to-green-500 hover:from-emerald-600 hover:to-green-600"
              >
                <Link href="/cadastro">
                  <Zap className="mr-2 w-5 h-5" />
                  Começar Agora
                </Link>
              </Button>
              <Button
                asChild
                size="lg"
                variant="outline"
                className="border-emerald-200 text-emerald-600 hover:bg-emerald-50 bg-transparent"
              >
                <Link href="/produtos/whatsapp">
                  <MessageSquare className="mr-2 w-5 h-5" />
                  Ver Produto Completo
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      <section className="py-20 bg-white">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-slate-900 mb-4">Recursos Principais</h2>
            <p className="text-xl text-slate-600 max-w-3xl mx-auto">
              Tudo que você precisa para campanhas de WhatsApp eficazes e seguras
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-8 max-w-6xl mx-auto">
            {whatsappFeatures.map((feature, index) => (
              <Card key={index} className="border-0 shadow-lg hover:shadow-xl transition-all duration-300">
                <CardHeader className="pb-4">
                  <div className="w-12 h-12 rounded-lg bg-gradient-to-r from-emerald-500 to-green-500 flex items-center justify-center mb-4">
                    <feature.icon className="w-6 h-6 text-white" />
                  </div>
                  <CardTitle className="text-xl text-slate-900">{feature.title}</CardTitle>
                  <CardDescription className="text-slate-600">{feature.description}</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <h4 className="font-semibold text-slate-900 mb-2">Casos de uso:</h4>
                    <ul className="space-y-1">
                      {feature.useCases.map((useCase, idx) => (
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
                      {feature.bestPractices.map((practice, idx) => (
                        <li key={idx} className="flex items-center text-sm text-slate-600">
                          <CheckCircle className="w-3 h-3 text-emerald-500 mr-2 flex-shrink-0" />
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

      <section className="py-20 bg-gradient-to-br from-emerald-50 to-green-50">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-slate-900 mb-4">Como Disparar Mensagens</h2>
            <p className="text-xl text-slate-600 max-w-3xl mx-auto">
              Siga este processo passo a passo para criar campanhas de WhatsApp eficazes
            </p>
          </div>

          <div className="max-w-4xl mx-auto">
            {sendingSteps.map((step, index) => (
              <div key={index} className="flex items-start mb-12 last:mb-0">
                <div className="flex-shrink-0 w-12 h-12 bg-gradient-to-r from-emerald-500 to-green-500 rounded-full flex items-center justify-center text-white font-bold text-lg mr-6">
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

      <section className="py-20 bg-white">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-slate-900 mb-4">Melhores Práticas</h2>
            <p className="text-xl text-slate-600 max-w-3xl mx-auto">
              Diretrizes essenciais para proteger seu número e maximizar resultados
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-8 max-w-6xl mx-auto">
            {bestPractices.map((category, index) => (
              <Card key={index} className="border-0 shadow-lg">
                <CardHeader className="pb-4">
                  <CardTitle className="text-xl text-slate-900 flex items-center gap-2">
                    <Clock className="w-5 h-5 text-emerald-500" />
                    {category.category}
                  </CardTitle>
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

      <section className="py-20 bg-gradient-to-r from-emerald-500 via-green-500 to-emerald-600">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-6">Pronto para Disparar suas Campanhas?</h2>
          <p className="text-xl text-white/90 mb-8 max-w-2xl mx-auto">
            Importe seus contatos e comece a enviar mensagens personalizadas pelo WhatsApp em poucos minutos.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button asChild size="lg" className="bg-white text-emerald-600 hover:bg-gray-50">
              <Link href="/cadastro">
                <Zap className="mr-2 w-5 h-5" />
                Começar Grátis
              </Link>
            </Button>
            <Button asChild size="lg" variant="outline" className="border-white text-white hover:bg-white/10 bg-transparent">
              <Link href="/produtos/whatsapp">Ver Produto Completo</Link>
            </Button>
          </div>
        </div>
      </section>

      <footer className="bg-slate-900 text-white py-16">
        <div className="container mx-auto px-4">
          <div className="grid md:grid-cols-4 gap-8">
            <div>
              <div className="flex items-center space-x-2 mb-4">
                <div className="w-8 h-8 bg-gradient-to-br from-purple-500 to-violet-500 rounded-lg flex items-center justify-center">
                  <QrCode className="w-5 h-5 text-white" />
                </div>
                <span className="text-xl font-bold">QR Flow</span>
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
                  <Link href="/produtos/qr-dinamicos" className="hover:text-purple-300 transition-colors">
                    QR Codes Dinâmicos
                  </Link>
                </li>
                <li>
                  <Link href="/produtos/whatsapp" className="hover:text-purple-300 transition-colors">
                    Disparos WhatsApp
                  </Link>
                </li>
                <li>
                  <Link href="/produtos/crm" className="hover:text-purple-300 transition-colors">
                    CRM Integrado
                  </Link>
                </li>
                <li>
                  <Link href="/produtos/personalizacao" className="hover:text-purple-300 transition-colors">
                    Personalização
                  </Link>
                </li>
              </ul>
            </div>
            <div>
              <h3 className="font-semibold mb-4">Recursos</h3>
              <ul className="space-y-2 text-slate-400">
                <li>
                  <Link href="/recursos/geracao" className="hover:text-purple-300 transition-colors">
                    Geração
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
              <ul className="space-y-2 text-slate-400">
                <li>
                  <Link href="/suporte" className="hover:text-purple-300 transition-colors">
                    Central de Ajuda
                  </Link>
                </li>
                <li>
                  <Link href="/suporte" className="hover:text-purple-300 transition-colors">
                    Documentação
                  </Link>
                </li>
                <li>
                  <Link href="/suporte" className="hover:text-purple-300 transition-colors">
                    Contato
                  </Link>
                </li>
              </ul>
            </div>
          </div>
          <div className="border-t border-slate-800 mt-12 pt-8 text-center text-slate-400">
            <p>© 2026 QR Flow. Todos os direitos reservados.</p>
          </div>
        </div>
      </footer>
    </div>
  )
}
