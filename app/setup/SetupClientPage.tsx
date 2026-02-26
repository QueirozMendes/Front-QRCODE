"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { CheckCircle2, XCircle, Loader2, Database, Play } from "lucide-react"

export default function SetupClientPage() {
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [warning, setWarning] = useState<string | null>(null)
  const [tables, setTables] = useState<string[]>([])

  const handleSetup = async () => {
    setLoading(true)
    setError(null)
    setWarning(null)
    setSuccess(false)

    try {
      const response = await fetch("/api/setup-database", {
        method: "POST",
      })

      const data = await response.json()

      if (response.ok) {
        setSuccess(true)
        setTables(data.tables || [])
      } else if (response.status === 207) {
        setWarning(data.message)
        setSuccess(true)
        setTables(data.tables || [])
      } else {
        setError(data.message || data.error || "Erro desconhecido")
      }
    } catch (err: any) {
      setError(err.message || "Erro ao conectar com a API")
    } finally {
      setLoading(false)
    }
  }

  const copyScriptToClipboard = async () => {
    try {
      const response = await fetch("/scripts/000_init_database.sql")
      const script = await response.text()
      await navigator.clipboard.writeText(script)
      alert("Script SQL copiado para a área de transferência!")
    } catch (err) {
      alert("Erro ao copiar script. Acesse /scripts/000_init_database.sql manualmente.")
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-blue-50 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950 flex items-center justify-center p-4">
      <Card className="w-full max-w-2xl">
        <CardHeader className="text-center">
          <div className="flex justify-center mb-4">
            <div className="w-16 h-16 bg-purple-600 rounded-2xl flex items-center justify-center">
              <Database className="w-8 h-8 text-white" />
            </div>
          </div>
          <CardTitle className="text-3xl">Setup do Banco de Dados</CardTitle>
          <CardDescription>Execute este setup uma única vez para criar todas as tabelas necessárias</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Botão de executar */}
          <Button onClick={handleSetup} disabled={loading || success} className="w-full h-14 text-lg" size="lg">
            {loading ? (
              <>
                <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                Executando scripts...
              </>
            ) : success ? (
              <>
                <CheckCircle2 className="w-5 h-5 mr-2" />
                Setup concluído com sucesso!
              </>
            ) : (
              <>
                <Play className="w-5 h-5 mr-2" />
                Executar Setup do Banco de Dados
              </>
            )}
          </Button>

          {warning && (
            <div className="bg-yellow-50 dark:bg-yellow-950/20 border border-yellow-200 dark:border-yellow-800 rounded-lg p-4">
              <div className="flex items-start gap-3">
                <CheckCircle2 className="w-5 h-5 text-yellow-600 dark:text-yellow-400 flex-shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-semibold text-yellow-900 dark:text-yellow-100 mb-1">
                    Setup parcialmente concluído
                  </h4>
                  <p className="text-sm text-yellow-700 dark:text-yellow-300">{warning}</p>
                  <Button onClick={copyScriptToClipboard} variant="outline" size="sm" className="mt-3 bg-transparent">
                    Copiar Script SQL Completo
                  </Button>
                </div>
              </div>
            </div>
          )}

          {/* Mensagem de erro */}
          {error && (
            <div className="bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-800 rounded-lg p-4">
              <div className="flex items-start gap-3">
                <XCircle className="w-5 h-5 text-red-600 dark:text-red-400 flex-shrink-0 mt-0.5" />
                <div className="flex-1">
                  <h4 className="font-semibold text-red-900 dark:text-red-100 mb-1">Erro ao executar setup</h4>
                  <p className="text-sm text-red-700 dark:text-red-300 mb-3">{error}</p>
                  <div className="space-y-2">
                    <p className="text-xs text-red-600 dark:text-red-400 font-semibold">
                      Solução: Execute o script manualmente
                    </p>
                    <ol className="text-xs text-red-600 dark:text-red-400 space-y-1 ml-4 list-decimal">
                      <li>Acesse o Supabase Dashboard</li>
                      <li>Vá em SQL Editor</li>
                      <li>Copie e cole o script completo</li>
                      <li>Execute o script</li>
                    </ol>
                    <Button onClick={copyScriptToClipboard} variant="outline" size="sm" className="mt-3 bg-transparent">
                      Copiar Script SQL Completo
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Mensagem de sucesso */}
          {success && (
            <div className="bg-green-50 dark:bg-green-950/20 border border-green-200 dark:border-green-800 rounded-lg p-4">
              <div className="flex items-start gap-3">
                <CheckCircle2 className="w-5 h-5 text-green-600 dark:text-green-400 flex-shrink-0 mt-0.5" />
                <div className="flex-1">
                  <h4 className="font-semibold text-green-900 dark:text-green-100 mb-1">
                    Setup concluído com sucesso!
                  </h4>
                  <p className="text-sm text-green-700 dark:text-green-300 mb-3">
                    Todas as tabelas foram criadas no banco de dados
                  </p>
                  {tables.length > 0 && (
                    <div className="grid grid-cols-2 gap-2">
                      {tables.map((table) => (
                        <div
                          key={table}
                          className="text-xs bg-white dark:bg-slate-800 px-3 py-2 rounded border border-green-200 dark:border-green-800 text-green-800 dark:text-green-200"
                        >
                          ✓ {table}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Instruções */}
          <div className="bg-blue-50 dark:bg-blue-950/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4">
            <h4 className="font-semibold text-blue-900 dark:text-blue-100 mb-2">O que este setup faz:</h4>
            <ul className="text-sm text-blue-700 dark:text-blue-300 space-y-1">
              <li>• Cria 10 tabelas principais do sistema</li>
              <li>• Configura Row Level Security (RLS)</li>
              <li>• Cria índices para melhor performance</li>
              <li>• Configura triggers automáticos</li>
              <li>• Insere o usuário master</li>
              <li>• Configura sistema de trial de 3 dias</li>
            </ul>
          </div>

          {success && (
            <Button onClick={() => (window.location.href = "/login")} variant="outline" className="w-full">
              Ir para Login
            </Button>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
