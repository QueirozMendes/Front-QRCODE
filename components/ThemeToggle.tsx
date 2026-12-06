"use client"

import { Moon, Sun } from "lucide-react"
import { useTheme } from "next-themes"
import { useEffect, useState } from "react"

interface ThemeToggleProps {
  className?: string
  size?: "sm" | "md"
}

export function ThemeToggle({ className = "", size = "md" }: ThemeToggleProps) {
  const { resolvedTheme, setTheme } = useTheme()
  const [mounted, setMounted] = useState(false)

  useEffect(() => setMounted(true), [])

  if (!mounted) {
    return (
      <div
        className={`${size === "sm" ? "w-8 h-8" : "w-9 h-9"} rounded-lg ${className}`}
      />
    )
  }

  const isDark = resolvedTheme === "dark"

  return (
    <button
      onClick={() => setTheme(isDark ? "light" : "dark")}
      type="button"
      aria-pressed={isDark}
      aria-label={isDark ? "Ativar modo claro" : "Ativar modo escuro"}
      title={isDark ? "Modo claro" : "Modo escuro"}
      className={`
        ${size === "sm" ? "w-8 h-8" : "w-9 h-9"}
        flex items-center justify-center rounded-lg
        transition-all duration-200
        text-slate-500 hover:text-purple-600
        hover:bg-slate-100 dark:hover:bg-slate-700 dark:text-slate-400 dark:hover:text-purple-400
        ${className}
      `}
    >
      {isDark ? (
        <Sun className={`${size === "sm" ? "h-4 w-4" : "h-5 w-5"} transition-transform duration-300 rotate-0`} />
      ) : (
        <Moon className={`${size === "sm" ? "h-4 w-4" : "h-5 w-5"} transition-transform duration-300 rotate-0`} />
      )}
    </button>
  )
}
