import type { Metadata } from "next"
import Link from "next/link"
import { ArrowLeft } from "lucide-react"

export const metadata: Metadata = {
  title: "Política de Privacidade",
  description: "Política de Privacidade e Proteção de Dados do QR Flow - LGPD Compliant",
  alternates: {
    canonical: "https://qrflow.com.br/privacidade",
  },
  openGraph: {
    title: "Política de Privacidade | QR Flow",
    description: "Política de Privacidade e Proteção de Dados do QR Flow - LGPD Compliant",
    url: "https://qrflow.com.br/privacidade",
    type: "website",
    siteName: "QR Flow",
    locale: "pt_BR",
  },
  twitter: {
    card: "summary_large_image",
    title: "Política de Privacidade | QR Flow",
    description: "Política de Privacidade e Proteção de Dados do QR Flow - LGPD Compliant",
  },
}

const SUPPORT_EMAIL = process.env.NEXT_PUBLIC_SUPPORT_EMAIL || "gabrielmqueiroz12@gmail.com"

export default function PrivacidadePage() {
  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <Link href="/" className="inline-flex items-center text-purple-600 hover:text-purple-700 mb-8">
          <ArrowLeft className="w-4 h-4 mr-2" />
          Voltar para home
        </Link>

        <div className="bg-white rounded-lg shadow-sm p-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">Política de Privacidade</h1>
          <p className="text-sm text-gray-500 mb-8">Última atualização: {new Date().toLocaleDateString("pt-BR")}</p>

          <div className="prose prose-lg max-w-none">
            <section className="mb-8">
              <h2 className="text-2xl font-semibold text-gray-900 mb-4">1. Introdução</h2>
              <p className="text-gray-700 mb-4">
                A <strong>QR Flow</strong> ("nós", "nosso" ou "empresa") está comprometida em proteger sua privacidade.
                Esta Política de Privacidade explica como coletamos, usamos, divulgamos e protegemos suas informações
                pessoais em conformidade com a Lei Geral de Proteção de Dados (LGPD - Lei nº 13.709/2018).
              </p>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-semibold text-gray-900 mb-4">2. Dados que Coletamos</h2>
              <h3 className="text-xl font-semibold text-gray-800 mb-3">2.1 Dados Fornecidos por Você</h3>
              <ul className="list-disc pl-6 text-gray-700 mb-4 space-y-2">
                <li>
                  <strong>Cadastro:</strong> Nome completo, e-mail, telefone, nome da empresa
                </li>
                <li>
                  <strong>Pagamento:</strong> Informações processadas via Mercado Pago (não armazenamos dados de cartão)
                </li>
                <li>
                  <strong>Uso da Plataforma:</strong> QR Codes criados, campanhas, links, analytics
                </li>
                <li>
                  <strong>Formulários:</strong> Dados de leads capturados através de formulários personalizados
                </li>
              </ul>

              <h3 className="text-xl font-semibold text-gray-800 mb-3">2.2 Dados Coletados Automaticamente</h3>
              <ul className="list-disc pl-6 text-gray-700 mb-4 space-y-2">
                <li>Endereço IP e localização geográfica</li>
                <li>Tipo de dispositivo, navegador e sistema operacional</li>
                <li>Cookies e tecnologias similares para analytics</li>
                <li>Estatísticas de acesso aos QR Codes (scans, horários, localização)</li>
              </ul>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-semibold text-gray-900 mb-4">3. Como Usamos Seus Dados</h2>
              <ul className="list-disc pl-6 text-gray-700 mb-4 space-y-2">
                <li>Fornecer e gerenciar sua conta e serviços</li>
                <li>Processar pagamentos e assinaturas</li>
                <li>Gerar analytics e relatórios de desempenho</li>
                <li>Enviar notificações sobre sua conta e atualizações do serviço</li>
                <li>Melhorar nossos produtos e experiência do usuário</li>
                <li>Cumprir obrigações legais e prevenir fraudes</li>
                <li>Suporte ao cliente e comunicação</li>
              </ul>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-semibold text-gray-900 mb-4">4. Compartilhamento de Dados</h2>
              <p className="text-gray-700 mb-4">
                Não vendemos seus dados pessoais. Compartilhamos informações apenas com:
              </p>
              <ul className="list-disc pl-6 text-gray-700 mb-4 space-y-2">
                <li>
                  <strong>Processadores de Pagamento:</strong> Mercado Pago para processar transações
                </li>
                <li>
                  <strong>Infraestrutura:</strong> Vercel (hospedagem) e Supabase (banco de dados)
                </li>
                <li>
                  <strong>Analytics:</strong> Ferramentas de análise para melhorar o serviço
                </li>
                <li>
                  <strong>Autoridades:</strong> Quando exigido por lei ou ordem judicial
                </li>
              </ul>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-semibold text-gray-900 mb-4">5. Cookies e Tecnologias Similares</h2>
              <p className="text-gray-700 mb-4">Utilizamos cookies para:</p>
              <ul className="list-disc pl-6 text-gray-700 mb-4 space-y-2">
                <li>
                  <strong>Essenciais:</strong> Autenticação e funcionamento da plataforma
                </li>
                <li>
                  <strong>Analytics:</strong> Entender como você usa nosso serviço
                </li>
                <li>
                  <strong>Preferências:</strong> Lembrar suas configurações
                </li>
              </ul>
              <p className="text-gray-700 mb-4">
                Você pode gerenciar cookies através das configurações do seu navegador.
              </p>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-semibold text-gray-900 mb-4">6. Seus Direitos (LGPD)</h2>
              <p className="text-gray-700 mb-4">De acordo com a LGPD, você tem direito a:</p>
              <ul className="list-disc pl-6 text-gray-700 mb-4 space-y-2">
                <li>
                  <strong>Acesso:</strong> Confirmar se tratamos seus dados e solicitar cópia
                </li>
                <li>
                  <strong>Correção:</strong> Atualizar dados incompletos ou incorretos
                </li>
                <li>
                  <strong>Exclusão:</strong> Solicitar remoção de dados pessoais
                </li>
                <li>
                  <strong>Portabilidade:</strong> Receber seus dados em formato estruturado
                </li>
                <li>
                  <strong>Revogação:</strong> Retirar consentimento a qualquer momento
                </li>
                <li>
                  <strong>Oposição:</strong> Opor-se ao tratamento de dados
                </li>
              </ul>
              <p className="text-gray-700 mb-4">
                Para exercer seus direitos, entre em contato: <strong>{SUPPORT_EMAIL}</strong>
              </p>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-semibold text-gray-900 mb-4">7. Segurança dos Dados</h2>
              <p className="text-gray-700 mb-4">
                Implementamos medidas técnicas e organizacionais para proteger seus dados:
              </p>
              <ul className="list-disc pl-6 text-gray-700 mb-4 space-y-2">
                <li>Criptografia SSL/TLS para transmissão de dados</li>
                <li>Autenticação segura e controle de acesso</li>
                <li>Backups regulares e recuperação de desastres</li>
                <li>Monitoramento contínuo de segurança</li>
                <li>Banco de dados com Row Level Security (RLS)</li>
              </ul>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-semibold text-gray-900 mb-4">8. Retenção de Dados</h2>
              <p className="text-gray-700 mb-4">Mantemos seus dados pelo tempo necessário para:</p>
              <ul className="list-disc pl-6 text-gray-700 mb-4 space-y-2">
                <li>Fornecer nossos serviços enquanto sua conta estiver ativa</li>
                <li>Cumprir obrigações legais (ex: dados fiscais por 5 anos)</li>
                <li>Resolver disputas e fazer cumprir nossos acordos</li>
              </ul>
              <p className="text-gray-700 mb-4">
                Após o cancelamento da conta, dados são anonimizados ou excluídos em até 90 dias, exceto quando a
                retenção for obrigatória por lei.
              </p>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-semibold text-gray-900 mb-4">9. Transferência Internacional</h2>
              <p className="text-gray-700 mb-4">
                Seus dados podem ser armazenados em servidores localizados fora do Brasil, em países com nível adequado
                de proteção de dados conforme LGPD. Garantimos que todos os parceiros seguem padrões rigorosos de
                segurança.
              </p>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-semibold text-gray-900 mb-4">10. Menores de Idade</h2>
              <p className="text-gray-700 mb-4">
                Nossos serviços são destinados a empresas e maiores de 18 anos. Não coletamos intencionalmente dados de
                menores sem consentimento dos responsáveis legais.
              </p>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-semibold text-gray-900 mb-4">11. Alterações nesta Política</h2>
              <p className="text-gray-700 mb-4">
                Podemos atualizar esta política periodicamente. Notificaremos sobre mudanças significativas por e-mail
                ou aviso na plataforma. Recomendamos revisar esta página regularmente.
              </p>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-semibold text-gray-900 mb-4">12. Contato</h2>
              <p className="text-gray-700 mb-4">
                Para dúvidas sobre esta Política de Privacidade ou exercer seus direitos:
              </p>
              <div className="bg-purple-50 p-6 rounded-lg">
                <p className="text-gray-900 font-semibold mb-2">QR Flow - Soluções em QR Code Dinâmico</p>
                <p className="text-gray-700">Email: {SUPPORT_EMAIL}</p>
                <p className="text-gray-700">Encarregado de Dados (DPO): Gabriel Mendes Queiroz</p>
              </div>
            </section>
          </div>
        </div>
      </div>
    </div>
  )
}
