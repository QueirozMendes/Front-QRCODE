"use client"

import { QrCode } from "lucide-react"

interface LoadingScreenProps {
  title?: string
  subtitle?: string
  variant?: "purple" | "orange"
  text?: string
}

export function LoadingScreen({
  title = "QR Flow",
  subtitle,
  text = "Carregando...",
  variant = "purple",
}: LoadingScreenProps) {
  const displaySubtitle = subtitle || text

  const gradientClass =
    variant === "orange" ? "from-orange-50 via-white to-amber-50" : "from-purple-50 via-white to-violet-50"

  const iconGradientClass = variant === "orange" ? "from-orange-600 to-amber-600" : "from-purple-600 to-violet-600"

  const dotColorClass = variant === "orange" ? "bg-orange-600" : "bg-purple-600"

  return (
    <div
      className={`fixed inset-0 min-h-screen bg-gradient-to-br ${gradientClass} flex items-center justify-center z-50`}
    >
      <div className="text-center space-y-6 flex flex-col items-center">
        <div className="relative flex items-center justify-center">
          <div
            className={`w-20 h-20 bg-gradient-to-br ${iconGradientClass} rounded-2xl flex items-center justify-center animate-loading-pulse shadow-lg`}
          >
            <QrCode className="h-10 w-10 text-white" />
          </div>
          <div
            className={`absolute inset-0 w-20 h-20 border-4 ${variant === "orange" ? "border-orange-200" : "border-purple-200"} rounded-2xl animate-loading-spin`}
          ></div>
        </div>
        <div className="space-y-3 flex flex-col items-center">
          <h2 className="text-2xl font-bold text-slate-900">{title}</h2>
          <p className="text-slate-600 text-lg">{displaySubtitle}</p>
          <div className="flex items-center justify-center space-x-1 pt-2">
            <div className={`w-2 h-2 ${dotColorClass} rounded-full animate-loading-pulse`}></div>
            <div className={`w-2 h-2 ${dotColorClass} rounded-full animate-loading-pulse animation-delay-200`}></div>
            <div className={`w-2 h-2 ${dotColorClass} rounded-full animate-loading-pulse animation-delay-400`}></div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default LoadingScreen
