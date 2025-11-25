import { QrCode } from "lucide-react"

export default function Loading() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-violet-50 flex items-center justify-center">
      <div className="text-center space-y-8">
        <div className="relative">
          <div className="w-20 h-20 bg-gradient-to-br from-purple-600 to-violet-600 rounded-2xl flex items-center justify-center animate-loading-pulse">
            <QrCode className="h-10 w-10 text-white" />
          </div>
          <div className="absolute inset-0 w-20 h-20 border-4 border-purple-200 rounded-2xl animate-loading-spin"></div>
        </div>
        <div className="space-y-2">
          <h2 className="text-2xl font-bold text-slate-900">Carregando Suporte</h2>
          <div className="flex items-center justify-center space-x-1">
            <div className="w-2 h-2 bg-purple-600 rounded-full animate-loading-pulse"></div>
            <div className="w-2 h-2 bg-purple-600 rounded-full animate-loading-pulse animation-delay-200"></div>
            <div className="w-2 h-2 bg-purple-600 rounded-full animate-loading-pulse animation-delay-400"></div>
          </div>
        </div>
      </div>
    </div>
  )
}
