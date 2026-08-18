import { QrCode } from "lucide-react"
import Link from "next/link"

export default function Footer() {
  return (
    <footer className="bg-slate-900 text-white py-16">
      <div className="container mx-auto px-4">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8 mb-12">
          <div>
            <div className="flex items-center space-x-3 mb-6">
              <div className="w-10 h-10 bg-gradient-to-br from-purple-600 to-purple-700 rounded-lg flex items-center justify-center">
                <QrCode className="h-6 w-6 text-white" />
              </div>
              {/* Updated nome da marca para QR Flow */}
              <span className="text-xl font-bold">QR Flow</span>
            </div>
            <p className="text-slate-300 leading-relaxed mb-6">
              A plataforma completa de marketing digital para negócios brasileiros — QR Codes dinâmicos,
              WhatsApp em massa, e-mail marketing, CRM e automações em um único lugar.
            </p>
            <a
              href="https://wa.me/5511960926422"
              target="_blank"
              rel="noopener noreferrer"
              className="text-slate-300 hover:text-purple-300 transition-colors"
            >
              Contato: (11) 96092-6422
            </a>
          </div>

          <div>
            <h4 className="font-bold text-lg mb-6">Produtos</h4>
            <ul className="space-y-3">
              <li>
                <Link href="/produtos/qr-dinamicos" className="text-slate-300 hover:text-purple-300 transition-colors">
                  QR Codes Dinâmicos
                </Link>
              </li>
              <li>
                <Link href="/produtos/analytics" className="text-slate-300 hover:text-purple-300 transition-colors">
                  Analytics Avançados
                </Link>
              </li>
              <li>
                <Link href="/produtos/crm" className="text-slate-300 hover:text-purple-300 transition-colors">
                  CRM Integrado
                </Link>
              </li>
              <li>
                <Link href="/produtos/personalizacao" className="text-slate-300 hover:text-purple-300 transition-colors">
                  Personalização
                </Link>
              </li>
              <li>
                <Link href="/produtos/whatsapp" className="text-slate-300 hover:text-purple-300 transition-colors">
                  Disparos WhatsApp
                </Link>
              </li>
              <li>
                <Link href="/produtos/email-marketing" className="text-slate-300 hover:text-purple-300 transition-colors">
                  E-mail Marketing
                </Link>
              </li>
              <li>
                <Link href="/produtos/automacoes" className="text-slate-300 hover:text-purple-300 transition-colors">
                  Automações
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="font-bold text-lg mb-6">Soluções</h4>
            <ul className="space-y-3">
              <li>
                <Link href="/solucoes/qr-code-pix" className="text-slate-300 hover:text-purple-300 transition-colors">
                  QR Code Pix
                </Link>
              </li>
              <li>
                <Link href="/solucoes/qr-code-cardapio-digital" className="text-slate-300 hover:text-purple-300 transition-colors">
                  Cardápio Digital
                </Link>
              </li>
              <li>
                <Link href="/solucoes/qr-code-whatsapp" className="text-slate-300 hover:text-purple-300 transition-colors">
                  QR Code WhatsApp
                </Link>
              </li>
              <li>
                <Link href="/solucoes/qr-code-wifi" className="text-slate-300 hover:text-purple-300 transition-colors">
                  QR Code Wi-Fi
                </Link>
              </li>
              <li>
                <Link href="/solucoes/qr-code-cartao-de-visita" className="text-slate-300 hover:text-purple-300 transition-colors">
                  Cartão de Visita Digital
                </Link>
              </li>
              <li>
                <Link href="/solucoes" className="text-slate-300 hover:text-purple-300 transition-colors">
                  Ver todas as soluções
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="font-bold text-lg mb-6">Recursos</h4>
            <ul className="space-y-3">
              <li>
                <Link href="/recursos/geracao" className="text-slate-300 hover:text-purple-300 transition-colors">
                  Geração de QR Codes
                </Link>
              </li>
              <li>
                <Link href="/recursos/rastreamento" className="text-slate-300 hover:text-purple-300 transition-colors">
                  Rastreamento
                </Link>
              </li>
              <li>
                <Link href="/recursos/campanhas" className="text-slate-300 hover:text-purple-300 transition-colors">
                  Campanhas
                </Link>
              </li>
              <li>
                <Link href="/recursos/integracoes" className="text-slate-300 hover:text-purple-300 transition-colors">
                  Integrações
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="font-bold text-lg mb-6">Suporte</h4>
            <ul className="space-y-3">
              <li>
                <Link href="/suporte" className="text-slate-300 hover:text-purple-300 transition-colors">
                  Central de Ajuda
                </Link>
              </li>
              <li>
                <Link href="/demonstracao" className="text-slate-300 hover:text-purple-300 transition-colors">
                  Demonstração
                </Link>
              </li>
              <li>
                <Link href="/precos" className="text-slate-300 hover:text-purple-300 transition-colors">
                  Preços
                </Link>
              </li>
              <li>
                <Link href="/termos" className="text-slate-300 hover:text-purple-300 transition-colors">
                  Termos de Uso
                </Link>
              </li>
              <li>
                <Link href="/privacidade" className="text-slate-300 hover:text-purple-300 transition-colors">
                  Privacidade
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-slate-800 pt-8">
          <div className="flex flex-col md:flex-row items-center justify-between">
            {/* Updated copyright para QR Flow */}
            <p className="text-slate-400 text-sm">© 2026 QR Flow. Todos os direitos reservados.</p>
            <div className="flex space-x-6 mt-4 md:mt-0">
              <Link href="/privacidade" className="text-slate-400 hover:text-purple-300 text-sm transition-colors">
                Privacidade
              </Link>
              <Link href="/termos" className="text-slate-400 hover:text-purple-300 text-sm transition-colors">
                Termos
              </Link>
              <Link href="/suporte" className="text-slate-400 hover:text-purple-300 text-sm transition-colors">
                Suporte
              </Link>
            </div>
          </div>
        </div>
      </div>
    </footer>
  )
}
