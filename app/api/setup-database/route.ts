import { createClient } from "@supabase/supabase-js"
import { type NextRequest, NextResponse } from "next/server"
import { getPool, getAuthUser } from "@/lib/db"
import { readFileSync } from "fs"
import { join } from "path"

export async function POST(request: NextRequest) {
  try {
    if (process.env.NODE_ENV === "production") return NextResponse.json({ error: "Endpoint de configuração desativado em produção" }, { status: 403 })
    const user = await getAuthUser(request)
    if (!user) return NextResponse.json({ error: "Não autenticado" }, { status: 401 })
    const profile = await getPool().query("SELECT role FROM profiles WHERE id = $1", [user.id])
    if (profile.rows[0]?.role !== "master") return NextResponse.json({ error: "Acesso negado" }, { status: 403 })
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
    const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY
    if (!supabaseUrl || !supabaseServiceKey) {
      return NextResponse.json(
        {
          error: "Variáveis de ambiente do Supabase não configuradas",
          message: "Por favor, configure NEXT_PUBLIC_SUPABASE_URL e SUPABASE_SERVICE_ROLE_KEY",
        },
        { status: 500 },
      )
    }

    const supabase = createClient(supabaseUrl, supabaseServiceKey, {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
      },
    })

    let sqlScript: string
    try {
      const scriptPath = join(process.cwd(), "scripts", "000_init_database.sql")
      sqlScript = readFileSync(scriptPath, "utf-8")
    } catch (fileError) {
      return NextResponse.json(
        {
          error: "Script SQL não encontrado",
          message:
            "O arquivo scripts/000_init_database.sql não foi encontrado. Execute o script manualmente no Supabase SQL Editor.",
          details: "Copie o conteúdo do script da pasta /scripts e execute no SQL Editor do Supabase Dashboard",
        },
        { status: 404 },
      )
    }

    const commands = sqlScript
      .split(";")
      .map((cmd) => cmd.trim())
      .filter((cmd) => cmd.length > 0 && !cmd.startsWith("--"))

    console.log(`[v0] Executando ${commands.length} comandos SQL...`)

    let successCount = 0
    let errorCount = 0
    const errors: string[] = []

    for (let i = 0; i < commands.length; i++) {
      const command = commands[i]

      // Pular comentários de bloco
      if (command.includes("============")) continue

      try {
        const { error } = await supabase.rpc("exec_sql", { sql: command + ";" })

        if (error) {
          console.error(`[v0] Erro no comando ${i + 1}:`, error.message)
          errorCount++
          errors.push(`Comando ${i + 1}: ${error.message}`)
        } else {
          successCount++
          console.log(`[v0] Comando ${i + 1} executado com sucesso`)
        }
      } catch (err: any) {
        console.error(`[v0] Exceção no comando ${i + 1}:`, err.message)
        errorCount++
        errors.push(`Comando ${i + 1}: ${err.message}`)
      }
    }

    if (errorCount > 0) {
      return NextResponse.json(
        {
          warning: true,
          message: `Setup parcialmente concluído. ${successCount} comandos bem-sucedidos, ${errorCount} com erros.`,
          errors: errors.slice(0, 5), // Mostrar apenas os primeiros 5 erros
          suggestion:
            "Execute o script manualmente no Supabase SQL Editor para garantir que tudo foi criado corretamente.",
        },
        { status: 207 }, // Multi-Status
      )
    }

    return NextResponse.json({
      success: true,
      message: "Banco de dados configurado com sucesso!",
      commandsExecuted: successCount,
      tables: [
        "organizations",
        "profiles",
        "campaigns",
        "qrcodes",
        "links",
        "leads",
        "forms",
        "scans",
        "analytics",
        "notifications",
      ],
    })
  } catch (error: any) {
    console.error("[v0] Erro ao configurar banco de dados:", error)
    return NextResponse.json(
      {
        error: "Erro ao configurar banco de dados",
        details: error.message,
        message: "Por favor, execute o script scripts/000_init_database.sql manualmente no Supabase SQL Editor",
      },
      { status: 500 },
    )
  }
}
