"use client"

import type React from "react"
import { createContext, useContext, useState, useEffect } from "react"
import { useRouter } from "next/navigation"

interface User {
  id: string
  email: string
  name: string
  role: "master" | "admin" | "user"
  subscription: "trial" | "start" | "avancado" | "master_hub" | null
  subscription_status?: "active" | "paused" | "cancelled" | "inactive" | null
  subscription_ends_at?: string | null
  permissions: string[]
  trial_ends_at: string | null
  is_active: boolean
  must_change_password?: boolean
}

interface AuthContextType {
  user: User | null
  supabaseUser: null
  accessToken: string | null
  login: (email: string, password: string) => Promise<{ success: boolean; error?: string }>
  logout: () => void
  refreshProfile: () => Promise<void>
  isAuthenticated: boolean
  isLoading: boolean
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [accessToken, setAccessToken] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const router = useRouter()

  const loadSession = async () => {
    try {
      const headers: HeadersInit = {}
      const storedToken = typeof window !== "undefined" ? sessionStorage.getItem("qrflow_token") : null
      if (storedToken) headers["Authorization"] = `Bearer ${storedToken}`

      const response = await fetch("/api/auth/me", {
        credentials: "include",
        headers,
      })

      if (response.ok) {
        const data = await response.json()
        setUser(data.user)
        setAccessToken(data.token)
        if (typeof window !== "undefined" && data.token) {
          sessionStorage.setItem("qrflow_token", data.token)
        }
      } else {
        setUser(null)
        setAccessToken(null)
        if (typeof window !== "undefined") sessionStorage.removeItem("qrflow_token")
      }
    } catch {
      setUser(null)
      setAccessToken(null)
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    loadSession()
  }, [])

  const login = async (email: string, password: string): Promise<{ success: boolean; error?: string }> => {
    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
        credentials: "include",
      })

      const data = await response.json()

      if (response.ok && data.success) {
        setUser(data.user)
        setAccessToken(data.token)
        if (typeof window !== "undefined" && data.token) {
          sessionStorage.setItem("qrflow_token", data.token)
        }
        return { success: true }
      }

      return { success: false, error: data.error || "Erro ao fazer login" }
    } catch {
      return { success: false, error: "Erro ao conectar ao servidor" }
    }
  }

  const logout = async () => {
    try {
      if (typeof navigator !== "undefined" && "serviceWorker" in navigator) {
        const registration = await navigator.serviceWorker.getRegistration()
        const subscription = await registration?.pushManager.getSubscription()
        if (subscription) {
          await fetch("/api/push/subscriptions", {
            method: "DELETE",
            credentials: "include",
            headers: {
              "Content-Type": "application/json",
              ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
            },
            body: JSON.stringify({ endpoint: subscription.endpoint }),
          }).catch(() => {})
          await subscription.unsubscribe().catch(() => false)
        }
      }
      // Se for master, desconecta o WhatsApp interno antes de sair
      if (user?.role === "master") {
        const headers: HeadersInit = {}
        if (accessToken) headers["Authorization"] = `Bearer ${accessToken}`
        await fetch("/api/wa-status", { method: "DELETE", credentials: "include", headers }).catch(() => {})
      }
      await fetch("/api/auth/logout", { method: "POST", credentials: "include" })
    } catch {}
    setUser(null)
    setAccessToken(null)
    if (typeof window !== "undefined") sessionStorage.removeItem("qrflow_token")
    router.push("/login")
  }

  const refreshProfile = async () => {
    try {
      const headers: HeadersInit = {}
      if (accessToken) headers["Authorization"] = `Bearer ${accessToken}`

      const response = await fetch("/api/auth/me", {
        credentials: "include",
        headers,
      })

      if (response.ok) {
        const data = await response.json()
        setUser(data.user)
        setAccessToken(data.token)
        if (typeof window !== "undefined" && data.token) {
          sessionStorage.setItem("qrflow_token", data.token)
        }
      }
    } catch (error) {
      console.error("Error refreshing profile:", error)
    }
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        supabaseUser: null,
        accessToken,
        login,
        logout,
        refreshProfile,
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
