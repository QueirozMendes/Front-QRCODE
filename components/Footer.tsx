import { QrCode } from "lucide-react"
import Link from "next/link"

export default function Footer() {
  return (
    <footer className="bg-slate-900 text-white py-16">
      <div className="container mx-auto px-4">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 mb-12">
          <div>
            <div className="flex items-center space-x-3 mb-6">
              <div className="w-10 h-10 bg-gradient-to-br from-purple-600 to-purple-700 rounded-lg flex items-center justify-center">
                <QrCode className="h-6 w-6 text-white" />
              </div>
              {/* Updated nome da marca para QR Flow */}
              <span className="text-xl font-bold">QR Flow</span>
            </div>
            <p className="text-slate-300 leading-relaxed mb-6">
              A plataforma completa para criar, gerenciar e otimizar QR Codes dinâmicos que convertem visitantes em
              clientes.
            </p>
            <div className="flex space-x-4">
              <div className="w-8 h-8 bg-slate-800 rounded-lg flex items-center justify-center hover:bg-purple-600 transition-colors cursor-pointer">
                <span className="text-sm font-bold">f</span>
              </div>
              <div className="w-8 h-8 bg-slate-800 rounded-lg flex items-center justify-center hover:bg-purple-600 transition-colors cursor-pointer">
                <span className="text-sm font-bold">in</span>
              </div>
              <div className="w-8 h-8 bg-slate-800 rounded-lg flex items-center justify-center hover:bg-purple-600 transition-colors cursor-pointer">
                <span className="text-sm font-bold">@</span>
              </div>
            </div>
          </div>

          <div>
            <h4 className="font-bold text-lg mb-6">Produtos</h4>
            <ul className="space-y-3">
              <li>
                <Link href="/produtos/qr-dinamicos" className="text-slate-300 hover:text-white transition-colors">
                  QR Codes Dinâmicos
                </Link>
              </li>
              <li>
                <Link href="/produtos/analytics" className="text-slate-300 hover:text-white transition-colors">
                  Analytics Avançados
                </Link>
              </li>
              <li>
                <Link href="/produtos/crm" className="text-slate-300 hover:text-white transition-colors">
                  CRM Integrado
                </Link>
              </li>
              <li>
                <Link href="/produtos/personalizacao" className="text-slate-300 hover:text-white transition-colors">
                  Personalização
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="font-bold text-lg mb-6">Recursos</h4>
            <ul className="space-y-3">
              <li>
                <Link href="/recursos/geracao" className="text-slate-300 hover:text-white transition-colors">
                  Geração de QR Codes
                </Link>
              </li>
              <li>
                <Link href="/recursos/rastreamento" className="text-slate-300 hover:text-white transition-colors">
                  Rastreamento
                </Link>
              </li>
              <li>
                <Link href="/recursos/campanhas" className="text-slate-300 hover:text-white transition-colors">
                  Campanhas
                </Link>
              </li>
              <li>
                <Link href="/recursos/integracoes" className="text-slate-300 hover:text-white transition-colors">
                  Integrações
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="font-bold text-lg mb-6">Suporte</h4>
            <ul className="space-y-3">
              <li>
                <Link href="/suporte" className="text-slate-300 hover:text-white transition-colors">
                  Central de Ajuda
                </Link>
              </li>
              <li>
                <Link href="/documentacao" className="text-slate-300 hover:text-white transition-colors">
                  Documentação
                </Link>
              </li>
              <li>
                <Link href="/contato" className="text-slate-300 hover:text-white transition-colors">
                  Contato
                </Link>
              </li>
              <li>
                <Link href="/status" className="text-slate-300 hover:text-white transition-colors">
                  Status do Sistema
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-slate-800 pt-8">
          <div className="flex flex-col md:flex-row items-center justify-between">
            {/* Updated copyright para QR Flow */}
            <p className="text-slate-400 text-sm">© 2025 QR Flow. Todos os direitos reservados.</p>
            <div className="flex space-x-6 mt-4 md:mt-0">
              <Link href="/privacidade" className="text-slate-400 hover:text-white text-sm transition-colors">
                Privacidade
              </Link>
              <Link href="/termos" className="text-slate-400 hover:text-white text-sm transition-colors">
                Termos
              </Link>
              <Link href="/cookies" className="text-slate-400 hover:text-white text-sm transition-colors">
                Cookies
              </Link>
            </div>
          </div>
        </div>
      </div>
    </footer>
  )
}
