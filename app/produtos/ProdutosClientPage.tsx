"use client"

import Link from "next/link"
import { ArrowRight, QrCode, BarChart3, Users, Palette, CheckCircle, Star, MessageSquare } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import Navigation from "@/components/Navigation"

const products = [
  {
    id: "qr-dinamicos",
    title: "QR Codes Dinâmicos",
    description: "Crie QR Codes editáveis que você pode modificar sem reimprimir",
    longDescription:
      "Crie e gerencie 8 tipos de QR Codes dinâmicos: URL, vCard, WiFi, WhatsApp, Email, SMS, Pix e Localização. Altere o destino a qualquer momento sem reimprimir, organize com pastas e escolha entre 20 templates profissionais.",
    icon: QrCode,
    features: [
      "8 tipos de QR Code (URL, vCard, WiFi, WhatsApp, Email, SMS, Pix, Localização)",
      "20 templates de design profissionais",
      "Edição do destino sem reimpressão",
      "Organização por pastas",
      "Personalização completa de cores e logos",
      "Rastreamento em tempo real de cada scan",
    ],
    benefits: [
      "Economia de custos de impressão",
      "Flexibilidade total nas campanhas",
      "Dados precisos de performance",
      "Escalabilidade para grandes volumes",
    ],
    href: "/cadastro",
    color: "from-amber-500 to-yellow-500",
  },
  {
    id: "analytics",
    title: "Analytics Avançados",
    description: "Dashboards inteligentes com métricas de conversão e performance",
    longDescription:
      "Acompanhe cada scan com dados detalhados de dispositivo, navegador, sistema operacional e geolocalização. Configure parâmetros UTM, integre com Google Analytics e exporte relatórios em PDF.",
    icon: BarChart3,
    features: [
      "Rastreamento de dispositivo, navegador e sistema operacional",
      "Geolocalização de scans",
      "Parâmetros UTM para campanhas",
      "Integração com Google Analytics",
      "Relatórios exportáveis em PDF",
      "Métricas em tempo real no dashboard",
    ],
    benefits: ["Decisões baseadas em dados", "ROI mensurável", "Otimização contínua", "Insights de comportamento"],
    href: "/cadastro",
    color: "from-blue-500 to-cyan-500",
  },
  {
    id: "crm",
    title: "CRM Visual com Kanban",
    description: "Funis customizáveis com drag-and-drop, valor por negócio e ganhos/perdidos",
    longDescription:
      "CRM completo estilo kanban com funis ilimitados, etapas customizáveis (cor, nome, ordem), drag-and-drop entre estágios, valor por negócio com soma por etapa, marcação de Ganho/Perdido com motivo, alerta de leads parados, alterna entre Kanban e Lista, captura automática via QR Code e integra com Salesforce, HubSpot, Zoho CRM, RD Station e mais via API REST e webhooks.",
    icon: Users,
    features: [
      "Kanban visual com drag-and-drop entre etapas",
      "Funis ilimitados e etapas customizáveis (cor + nome)",
      "Valor por negócio com soma por etapa em tempo real",
      "Botões Ganho/Perdido com motivo de perda",
      "Alerta de lead parado há +14 dias",
      "Alterna entre visão Kanban e Lista",
      "Captura automática de leads via QR Code",
      "Lead scoring e segmentação inteligente",
      "Exportação CSV e API REST completa",
      "Integra com Salesforce, HubSpot, Zoho, RD Station via API/webhooks",
    ],
    benefits: [
      "Visão completa do funil em 1 clique",
      "Forecast de receita em tempo real",
      "Aprende com cada perda (motivos registrados)",
      "Nenhum lead esquecido na gaveta",
    ],
    href: "/cadastro",
    color: "from-purple-600 to-fuchsia-500",
  },
  {
    id: "personalizacao",
    title: "Personalização Total",
    description: "Domínios customizados, templates por segmento e gestão de equipe",
    longDescription:
      "Personalize seus QR Codes com domínios próprios (white-label), escolha entre templates organizados por 8 categorias de segmento, adicione gradientes e logos, e gerencie sua equipe com diferentes níveis de acesso.",
    icon: Palette,
    features: [
      "Domínios customizados (white-label)",
      "Templates por segmento (8 categorias)",
      "Suporte a gradientes e cores personalizadas",
      "Upload de logo da empresa",
      "Gestão de equipe com papéis e permissões",
      "Identidade visual consistente em todos os QR Codes",
    ],
    benefits: ["Consistência de marca", "Maior reconhecimento", "Profissionalismo elevado", "Diferenciação no mercado"],
    href: "/cadastro",
    color: "from-purple-500 to-pink-500",
  },
  {
    id: "whatsapp",
    title: "Disparos WhatsApp",
    description: "Envie mensagens em massa pelo WhatsApp com imagens e personalização por contato",
    longDescription:
      "Crie listas de contatos, importe via CSV e dispare mensagens personalizadas em massa pelo WhatsApp — com imagens, variáveis por contato (nome, telefone, e-mail) e controle inteligente de intervalo para evitar bloqueios. Suporte a WhatsApp interno (QR Code) e Evolution API.",
    icon: MessageSquare,
    features: [
      "Listas de contatos com importação via CSV",
      "Mensagens com variáveis: {nome}, {telefone}, {email}",
      "Envio de imagens junto com a mensagem",
      "Controle de intervalo com jitter anti-bloqueio",
      "Suporte a WhatsApp interno (QR Code) e Evolution API",
      "Logs detalhados de envio por contato",
    ],
    benefits: [
      "Alcance massivo sem custo por mensagem",
      "Personalização individual em escala",
      "Proteção contra bloqueios do WhatsApp",
      "Relatório completo de entrega",
    ],
    href: "/cadastro",
    color: "from-emerald-500 to-green-500",
  },
]

const testimonials = [
  {
    name: "Carlos Silva",
    company: "Imobiliária Premium",
    content:
      "Os QR Codes dinâmicos revolucionaram nossas campanhas. Conseguimos rastrear cada visita e otimizar nossos materiais em tempo real.",
    rating: 5,
  },
  {
    name: "Ana Costa",
    company: "Eventos & Cia",
    content:
      "Migramos do nosso CRM antigo para o Kanban do QR Flow e foi outro nível. Vejo o funil inteiro em 1 tela, arrasto cards entre etapas e a soma de R$ por coluna ajuda demais no forecast.",
    rating: 5,
  },
  {
    name: "Rodrigo Mendes",
    company: "Rede de Franquias",
    content:
      "Com os disparos de WhatsApp do QR Flow, alcançamos nossa base de 2.000 contatos em minutos. A personalização por nome faz toda a diferença na taxa de resposta.",
    rating: 5,
  },
]

export default function ProdutosClientPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-50 via-white to-yellow-50">
      <Navigation />

      {/* Hero Section */}
      <section className="py-20">
        <div className="container mx-auto px-4">
          <div className="text-center max-w-4xl mx-auto">
            <Badge className="mb-6 bg-amber-100 text-amber-800 border-amber-200">Produtos QR Flow</Badge>
            <h1 className="text-4xl md:text-6xl font-bold text-slate-900 mb-6">
              QR Codes, Analytics, CRM e
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-500 to-yellow-500">
                {" "}
                Disparos WhatsApp
              </span>
            </h1>
            <p className="text-xl text-slate-600 mb-8 leading-relaxed">
              Descubra todos os produtos do QR Flow: crie QR Codes dinâmicos editáveis, rastreie cada scan com analytics
              avançados, capture leads automaticamente e envie mensagens em massa pelo WhatsApp com personalização por contato.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link href="/cadastro">
                <Button
                  size="lg"
                  className="bg-gradient-to-r from-amber-500 to-yellow-500 hover:from-amber-600 hover:to-yellow-600"
                >
                  Começar Teste Grátis
                  <ArrowRight className="ml-2 w-5 h-5" />
                </Button>
              </Link>
              <Link href="/suporte">
                <Button
                  size="lg"
                  variant="outline"
                  className="border-amber-200 text-amber-600 hover:bg-amber-50 bg-transparent"
                >
                  Agendar Demonstração
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Products Grid */}
      <section className="py-20 bg-white">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-slate-900 mb-4">Nossos Produtos</h2>
            <p className="text-xl text-slate-600 max-w-3xl mx-auto">
              Cada produto foi desenvolvido para resolver desafios específicos do marketing digital moderno
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8 max-w-6xl mx-auto">
            {products.map((product, index) => (
              <Card key={product.id} className="group hover:shadow-xl transition-all duration-300 border-0 shadow-lg">
                <CardHeader className="pb-4">
                  <div
                    className={`w-12 h-12 rounded-lg bg-gradient-to-r ${product.color} flex items-center justify-center mb-4`}
                  >
                    <product.icon className="w-6 h-6 text-white" />
                  </div>
                  <CardTitle className="text-2xl text-slate-900 group-hover:text-amber-600 transition-colors">
                    {product.title}
                  </CardTitle>
                  <CardDescription className="text-slate-600 text-base">{product.longDescription}</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div>
                    <h4 className="font-semibold text-slate-900 mb-3">Principais Recursos:</h4>
                    <ul className="space-y-2">
                      {product.features.map((feature, idx) => (
                        <li key={idx} className="flex items-center text-slate-600">
                          <CheckCircle className="w-4 h-4 text-green-500 mr-2 flex-shrink-0" />
                          {feature}
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <h4 className="font-semibold text-slate-900 mb-3">Benefícios:</h4>
                    <ul className="space-y-2">
                      {product.benefits.map((benefit, idx) => (
                        <li key={idx} className="flex items-center text-slate-600">
                          <CheckCircle className="w-4 h-4 text-amber-500 mr-2 flex-shrink-0" />
                          {benefit}
                        </li>
                      ))}
                    </ul>
                  </div>
                  <Link href={product.href}>
                    <Button className="w-full bg-gradient-to-r from-amber-500 to-yellow-500 hover:from-amber-600 hover:to-yellow-600">
                      Começar Agora
                      <ArrowRight className="ml-2 w-4 h-4" />
                    </Button>
                  </Link>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-20 bg-gradient-to-br from-amber-50 to-yellow-50">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-slate-900 mb-4">O que nossos clientes dizem</h2>
            <p className="text-xl text-slate-600">Resultados reais de empresas que transformaram seu marketing</p>
          </div>

          <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
            {testimonials.map((testimonial, index) => (
              <Card key={index} className="border-0 shadow-lg">
                <CardContent className="p-6">
                  <div className="flex mb-4">
                    {[...Array(testimonial.rating)].map((_, i) => (
                      <Star key={i} className="w-5 h-5 text-yellow-400 fill-current" />
                    ))}
                  </div>
                  <p className="text-slate-600 mb-4 italic">"{testimonial.content}"</p>
                  <div>
                    <p className="font-semibold text-slate-900">{testimonial.name}</p>
                    <p className="text-slate-500">{testimonial.company}</p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-gradient-to-r from-amber-500 via-yellow-500 to-orange-500">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-6">Pronto para revolucionar suas campanhas?</h2>
          <p className="text-xl text-white/90 mb-8 max-w-2xl mx-auto">
            Junte-se a milhares de empresas que já estão usando QR Codes dinâmicos para captar mais leads e aumentar
            vendas.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/cadastro">
              <Button size="lg" className="bg-white text-amber-600 hover:bg-gray-50">
                Teste grátis por 7 dias
              </Button>
            </Link>
            <Link href="/suporte">
              <Button size="lg" variant="outline" className="border-white text-white hover:bg-white/10 bg-transparent">
                Falar com especialista
              </Button>
            </Link>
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
                  <Link href="/produtos" className="hover:text-purple-300 transition-colors">
                    Produtos
                  </Link>
                </li>
                <li>
                  <Link href="/precos" className="hover:text-purple-300 transition-colors">
                    Preços
                  </Link>
                </li>
                <li>
                  <Link href="/recursos" className="hover:text-purple-300 transition-colors">
                    Recursos
                  </Link>
                </li>
              </ul>
            </div>
            <div>
              <h3 className="font-semibold mb-4">Legal</h3>
              <ul className="space-y-2 text-slate-400">
                <li>
                  <Link href="/termos" className="hover:text-purple-300 transition-colors">
                    Termos de Uso
                  </Link>
                </li>
                <li>
                  <Link href="/privacidade" className="hover:text-purple-300 transition-colors">
                    Privacidade
                  </Link>
                </li>
              </ul>
            </div>
            <div>
              <h3 className="font-semibold mb-4">Suporte</h3>
              <ul className="space-y-2 text-slate-400">
                <li>
                  <Link href="/suporte" className="hover:text-purple-300 transition-colors">
                    Central de Suporte
                  </Link>
                </li>
                <li>
                  <Link href="/recursos" className="hover:text-purple-300 transition-colors">
                    Recursos
                  </Link>
                </li>
                <li>
                  <Link href="/produtos" className="hover:text-purple-300 transition-colors">
                    Documentação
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
