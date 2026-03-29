import Link from "next/link"
import { QrCode, AlertTriangle, CreditCard, ArrowRight } from "lucide-react"

export default function QrBloqueadoPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 flex flex-col items-center justify-center px-4">
      <div className="max-w-md w-full bg-white rounded-2xl shadow-xl overflow-hidden">
        <div className="bg-gradient-to-r from-red-500 to-orange-500 p-8 flex flex-col items-center text-center">
          <div className="w-20 h-20 bg-white/20 rounded-full flex items-center justify-center mb-4">
            <AlertTriangle className="h-10 w-10 text-white" />
          </div>
          <h1 className="text-2xl font-bold text-white mb-2">QR Code Bloqueado</h1>
          <p className="text-red-100 text-sm">
            Este QR code está temporariamente suspenso
          </p>
        </div>

        <div className="p-8 text-center space-y-4">
          <p className="text-slate-600 leading-relaxed">
            O período de teste do proprietário desta campanha expirou. O QR code voltará a funcionar normalmente assim que o plano for regularizado.
          </p>

          <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 text-left space-y-2">
            <p className="text-amber-800 font-semibold text-sm">Se você é o proprietário deste QR Code:</p>
            <ul className="text-amber-700 text-sm space-y-1">
              <li>• Acesse sua conta no QR Flow</li>
              <li>• Escolha um plano a partir de R$29/mês</li>
              <li>• Seus QR codes serão reativados imediatamente</li>
            </ul>
          </div>

          <Link
            href="https://qrflow.com.br/precos"
            className="flex items-center justify-center gap-2 w-full bg-purple-600 hover:bg-purple-700 text-white font-semibold py-3 px-6 rounded-xl transition-colors"
          >
            <CreditCard className="h-5 w-5" />
            Ver Planos e Reativar
            <ArrowRight className="h-4 w-4" />
          </Link>

          <Link
            href="https://qrflow.com.br/login"
            className="block text-sm text-slate-500 hover:text-purple-600 transition-colors"
          >
            Já tem conta? Faça login
          </Link>
        </div>

        <div className="border-t border-slate-100 px-8 py-4 flex items-center justify-center gap-2">
          <div className="w-6 h-6 bg-purple-600 rounded flex items-center justify-center">
            <QrCode className="h-4 w-4 text-white" />
          </div>
          <span className="text-sm text-slate-500">Powered by <strong className="text-purple-600">QR Flow</strong></span>
        </div>
      </div>
    </div>
  )
}
