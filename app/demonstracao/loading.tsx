import { QrCode } from "lucide-react"

export default function Loading() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-purple-50 via-white to-violet-50">
      <div className="text-center">
        <div className="w-16 h-16 bg-purple-600 rounded-xl flex items-center justify-center mx-auto mb-4 animate-pulse">
          <QrCode className="h-10 w-10 text-white" />
        </div>
        <p className="text-slate-600">Carregando demonstração...</p>
      </div>
    </div>
  )
}
