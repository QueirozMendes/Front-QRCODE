"use client"

import type React from "react"
import { createContext, useContext, useState, useEffect } from "react"
import { useRouter } from "next/navigation"

interface User {
  id: string
  email: string
  name: string
  role: "master" | "admin" | "user"
  subscription: "start" | "advanced" | "master" | null
  permissions: string[]
}

interface AuthContextType {
  user: User | null
  login: (email: string, password: string) => Promise<{ success: boolean; error?: string }>
  logout: () => void
  isAuthenticated: boolean
  isLoading: boolean
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

const MASTER_EMAIL = process.env.NEXT_PUBLIC_SUPPORT_EMAIL || "gabrielmqueiroz12@gmail.com"

const MASTER_USER = {
  email: MASTER_EMAIL,
  password: "123Senha",
  userData: {
    id: "master-001",
    email: MASTER_EMAIL,
    name: "Gabriel Queiroz",
    role: "master" as const,
    subscription: "master" as const,
    permissions: [
      "all", // Todas as permissões
      "create_account",
      "delete_account",
      "manage_users",
      "view_analytics",
      "manage_campaigns",
      "system_settings",
      "billing",
    ],
  },
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const router = useRouter()

  // Carregar usuário do localStorage ao iniciar
  useEffect(() => {
    const storedUser = localStorage.getItem("qrhub_user")
    if (storedUser) {
      try {
        setUser(JSON.parse(storedUser))
      } catch (error) {
        localStorage.removeItem("qrhub_user")
      }
    }
    setIsLoading(false)
  }, [])

  const login = async (email: string, password: string): Promise<{ success: boolean; error?: string }> => {
    // Simular delay de requisição
    await new Promise((resolve) => setTimeout(resolve, 1000))

    // Validar credenciais do usuário master
    if (email === MASTER_USER.email && password === MASTER_USER.password) {
      setUser(MASTER_USER.userData)
      localStorage.setItem("qrhub_user", JSON.stringify(MASTER_USER.userData))
      return { success: true }
    }

    // Aqui você pode adicionar mais usuários ou integrar com um backend
    return { success: false, error: "Email ou senha incorretos" }
  }

  const logout = () => {
    setUser(null)
    localStorage.removeItem("qrhub_user")
    router.push("/login")
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        login,
        logout,
        isAuthenticated: !!user,
        isLoading,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider")
  }
  return context
}
