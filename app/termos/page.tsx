import type { Metadata } from "next"
import Link from "next/link"
import { ArrowLeft } from "lucide-react"

export const metadata: Metadata = {
  title: "Termos de Uso",
  description: "Termos de Uso e Condições da plataforma QR Flow",
  alternates: {
    canonical: "https://qrflow.com.br/termos",
  },
  openGraph: {
    title: "Termos de Uso | QR Flow",
    description: "Termos de Uso e Condições da plataforma QR Flow",
    url: "https://qrflow.com.br/termos",
    type: "website",
    siteName: "QR Flow",
    locale: "pt_BR",
  },
  twitter: {
    card: "summary_large_image",
    title: "Termos de Uso | QR Flow",
    description: "Termos de Uso e Condições da plataforma QR Flow",
  },
}

const SUPPORT_EMAIL = process.env.NEXT_PUBLIC_SUPPORT_EMAIL || "gabrielmqueiroz12@gmail.com"

export default function TermosPage() {
  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <Link href="/" className="inline-flex items-center text-purple-600 hover:text-purple-700 mb-8">
          <ArrowLeft className="w-4 h-4 mr-2" />
          Voltar para home
        </Link>

        <div className="bg-white rounded-lg shadow-sm p-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">Termos de Uso</h1>
          <p className="text-sm text-gray-500 mb-8">Última atualização: {new Date().toLocaleDateString("pt-BR")}</p>

          <div className="prose prose-lg max-w-none">
            <section className="mb-8">
              <h2 className="text-2xl font-semibold text-gray-900 mb-4">1. Aceitação dos Termos</h2>
              <p className="text-gray-700 mb-4">
                Ao acessar e usar a plataforma <strong>QR Flow</strong> ("Serviço", "Plataforma"), você concorda em
                cumprir e estar vinculado a estes Termos de Uso. Se você não concordar com qualquer parte destes termos,
                não utilize nossos serviços.
              </p>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-semibold text-gray-900 mb-4">2. Descrição do Serviço</h2>
              <p className="text-gray-700 mb-4">O QR Flow é uma plataforma SaaS que oferece:</p>
              <ul className="list-disc pl-6 text-gray-700 mb-4 space-y-2">
                <li>Criação e gerenciamento de QR Codes dinâmicos</li>
                <li>Edição de destinos sem necessidade de reimpressão</li>
                <li>Analytics avançados e rastreamento em tempo real</li>
                <li>Gerenciamento de campanhas de marketing</li>
                <li>Captura de leads através de formulários personalizados</li>
                <li>Integração com CRM e ferramentas de terceiros</li>
              </ul>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-semibold text-gray-900 mb-4">3. Cadastro e Conta</h2>
              <h3 className="text-xl font-semibold text-gray-800 mb-3">3.1 Requisitos</h3>
              <ul className="list-disc pl-6 text-gray-700 mb-4 space-y-2">
                <li>Você deve ter pelo menos 18 anos ou maioridade legal em sua jurisdição</li>
                <li>Fornecer informações precisas, completas e atualizadas</li>
                <li>Manter a confidencialidade de sua senha</li>
                <li>Notificar imediatamente sobre uso não autorizado da conta</li>
              </ul>

              <h3 className="text-xl font-semibold text-gray-800 mb-3">3.2 Período de Teste Gratuito</h3>
              <p className="text-gray-700 mb-4">
                Oferecemos um período de teste de <strong>7 dias grátis</strong> com:
              </p>
              <ul className="list-disc pl-6 text-gray-700 mb-4 space-y-2">
                <li>Limite de 5 QR Codes dinâmicos</li>
                <li>Limite de 5 campanhas</li>
                <li>Acesso a todas as funcionalidades básicas</li>
                <li>Sem necessidade de cartão de crédito</li>
              </ul>
              <p className="text-gray-700 mb-4">
                Após o período de teste, é necessário assinar um plano pago para continuar usando a plataforma.
              </p>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-semibold text-gray-900 mb-4">4. Planos e Pagamento</h2>
              <h3 className="text-xl font-semibold text-gray-800 mb-3">4.1 Planos Disponíveis</h3>
              <ul className="list-disc pl-6 text-gray-700 mb-4 space-y-2">
                <li>
                  <strong>Plano Start:</strong> Para pequenos negócios e iniciantes
                </li>
                <li>
                  <strong>Plano Avançado:</strong> Para empresas em crescimento
                </li>
                <li>
                  <strong>Plano Master Hub:</strong> Para grandes empresas com necessidades avançadas
                </li>
              </ul>

              <h3 className="text-xl font-semibold text-gray-800 mb-3">4.2 Cobrança</h3>
              <ul className="list-disc pl-6 text-gray-700 mb-4 space-y-2">
                <li>Pagamentos processados via Mercado Pago</li>
                <li>Cobranças mensais ou anuais conforme plano escolhido</li>
                <li>Renovação automática, salvo cancelamento</li>
                <li>Preços em Reais (BRL) conforme página de preços</li>
              </ul>

              <h3 className="text-xl font-semibold text-gray-800 mb-3">4.3 Reembolsos</h3>
              <p className="text-gray-700 mb-4">
                Não oferecemos reembolsos para períodos já pagos, exceto quando exigido por lei. Você pode cancelar sua
                assinatura a qualquer momento, mas continuará tendo acesso até o fim do período pago.
              </p>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-semibold text-gray-900 mb-4">5. Uso Aceitável</h2>
              <p className="text-gray-700 mb-4">Você concorda em NÃO usar o QR Flow para:</p>
              <ul className="list-disc pl-6 text-gray-700 mb-4 space-y-2">
                <li>Atividades ilegais ou fraudulentas</li>
                <li>Disseminar malware, vírus ou conteúdo malicioso</li>
                <li>Violar direitos de propriedade intelectual de terceiros</li>
                <li>Spam, phishing ou práticas enganosas</li>
                <li>Conteúdo ofensivo, pornográfico ou discriminatório</li>
                <li>Tentar acessar áreas restritas ou contas de outros usuários</li>
                <li>Sobrecarregar ou comprometer a infraestrutura do serviço</li>
              </ul>
              <p className="text-gray-700 mb-4">
                Reservamos o direito de suspender ou encerrar contas que violem estas diretrizes.
              </p>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-semibold text-gray-900 mb-4">6. Propriedade Intelectual</h2>
              <h3 className="text-xl font-semibold text-gray-800 mb-3">6.1 Nossa Propriedade</h3>
              <p className="text-gray-700 mb-4">
                O QR Flow, incluindo código, design, marca, logo e conteúdo são propriedade exclusiva da empresa e
                protegidos por leis de propriedade intelectual.
              </p>

              <h3 className="text-xl font-semibold text-gray-800 mb-3">6.2 Seu Conteúdo</h3>
              <p className="text-gray-700 mb-4">
                Você mantém todos os direitos sobre o conteúdo que criar na plataforma (QR Codes, campanhas, dados de
                leads). Concede-nos uma licença limitada para hospedar e processar esse conteúdo conforme necessário
                para fornecer o serviço.
              </p>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-semibold text-gray-900 mb-4">7. Disponibilidade e SLA</h2>
              <p className="text-gray-700 mb-4">
                Embora nos esforcemos para manter o serviço disponível 24/7, não garantimos operação ininterrupta.
                Podemos realizar manutenções programadas com aviso prévio. Não nos responsabilizamos por:
              </p>
              <ul className="list-disc pl-6 text-gray-700 mb-4 space-y-2">
                <li>Interrupções causadas por terceiros (provedores, internet)</li>
                <li>Problemas fora de nosso controle razoável</li>
                <li>Manutenções emergenciais de segurança</li>
              </ul>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-semibold text-gray-900 mb-4">8. Limitação de Responsabilidade</h2>
              <p className="text-gray-700 mb-4">Na máxima extensão permitida por lei:</p>
              <ul className="list-disc pl-6 text-gray-700 mb-4 space-y-2">
                <li>O serviço é fornecido "como está" sem garantias implícitas</li>
                <li>Não garantimos resultados específicos de marketing ou vendas</li>
                <li>Não nos responsabilizamos por perda de dados, lucros ou oportunidades</li>
                <li>Nossa responsabilidade total está limitada ao valor pago nos últimos 12 meses</li>
              </ul>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-semibold text-gray-900 mb-4">9. Cancelamento e Encerramento</h2>
              <h3 className="text-xl font-semibold text-gray-800 mb-3">9.1 Por Você</h3>
              <p className="text-gray-700 mb-4">
                Você pode cancelar sua assinatura a qualquer momento através da página de Assinaturas. Dados serão
                mantidos por 90 dias após cancelamento para eventual reativação.
              </p>

              <h3 className="text-xl font-semibold text-gray-800 mb-3">9.2 Por Nós</h3>
              <p className="text-gray-700 mb-4">Podemos suspender ou encerrar sua conta imediatamente em caso de:</p>
              <ul className="list-disc pl-6 text-gray-700 mb-4 space-y-2">
                <li>Violação destes Termos de Uso</li>
                <li>Não pagamento</li>
                <li>Atividade fraudulenta ou ilegal</li>
                <li>Risco à segurança ou integridade do serviço</li>
              </ul>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-semibold text-gray-900 mb-4">10. Privacidade</h2>
              <p className="text-gray-700 mb-4">
                Sua privacidade é importante. Consulte nossa{" "}
                <Link href="/privacidade" className="text-purple-600 hover:underline font-medium">
                  Política de Privacidade
                </Link>{" "}
                para entender como coletamos, usamos e protegemos seus dados.
              </p>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-semibold text-gray-900 mb-4">11. Modificações dos Termos</h2>
              <p className="text-gray-700 mb-4">
                Reservamos o direito de modificar estes termos a qualquer momento. Mudanças significativas serão
                notificadas por e-mail ou aviso na plataforma com 30 dias de antecedência. O uso continuado após
                mudanças constitui aceitação dos novos termos.
              </p>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-semibold text-gray-900 mb-4">12. Lei Aplicável</h2>
              <p className="text-gray-700 mb-4">
                Estes termos são regidos pelas leis da República Federativa do Brasil. Quaisquer disputas serão
                resolvidas no foro da comarca de [sua cidade], com exclusão de qualquer outro, por mais privilegiado que
                seja.
              </p>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-semibold text-gray-900 mb-4">13. Contato</h2>
              <p className="text-gray-700 mb-4">Para dúvidas sobre estes Termos de Uso:</p>
              <div className="bg-purple-50 p-6 rounded-lg">
                <p className="text-gray-900 font-semibold mb-2">QR Flow - Soluções em QR Code Dinâmico</p>
                <p className="text-gray-700">Email: {SUPPORT_EMAIL}</p>
                <p className="text-gray-700">Suporte: Através da plataforma ou e-mail acima</p>
              </div>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-semibold text-gray-900 mb-4">14. Disposições Gerais</h2>
              <ul className="list-disc pl-6 text-gray-700 mb-4 space-y-2">
                <li>
                  <strong>Integralidade:</strong> Estes termos constituem o acordo completo entre as partes
                </li>
                <li>
                  <strong>Independência:</strong> Se alguma cláusula for inválida, as demais permanecem válidas
                </li>
                <li>
                  <strong>Não Renúncia:</strong> Falha em exercer direitos não constitui renúncia
                </li>
                <li>
                  <strong>Cessão:</strong> Você não pode transferir seus direitos sem nosso consentimento
                </li>
              </ul>
            </section>
          </div>
        </div>
      </div>
    </div>
  )
}
