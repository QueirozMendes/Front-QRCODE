"use client"

import type React from "react"
import { createContext, useContext, useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { createBrowserClient } from "@/lib/supabase/client"
import type { User as SupabaseUser } from "@supabase/supabase-js"

interface User {
  id: string
  email: string
  name: string
  role: "master" | "admin" | "user"
  subscription: "trial" | "start" | "avancado" | "master_hub" | null
  permissions: string[]
}

interface AuthContextType {
  user: User | null
  supabaseUser: SupabaseUser | null
  accessToken: string | null
  login: (email: string, password: string) => Promise<{ success: boolean; error?: string }>
  logout: () => void
  refreshProfile: () => Promise<void>
  isAuthenticated: boolean
  isLoading: boolean
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

function getPermissions(role: string): string[] {
  switch (role) {
    case "master":
      return [
        "all",
        "create_account",
        "delete_account",
        "manage_users",
        "view_analytics",
        "manage_campaigns",
        "system_settings",
        "billing",
      ]
    case "admin":
      return ["view_analytics", "manage_campaigns", "manage_users", "billing"]
    default:
      return ["view_analytics", "manage_campaigns"]
  }
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [supabaseUser, setSupabaseUser] = useState<SupabaseUser | null>(null)
  const [accessToken, setAccessToken] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const router = useRouter()

  useEffect(() => {
    const supabase = createBrowserClient()

    const loadUser = async () => {
      try {
        const { data: { session } } = await supabase.auth.getSession()

        if (session?.user) {
          setSupabaseUser(session.user)
          setAccessToken(session.access_token)
          const { data: profile } = await supabase
            .from("profiles")
            .select("*")
            .eq("id", session.user.id)
            .single()

          if (profile) {
            setUser({
              id: profile.id,
              email: profile.email,
              name: profile.full_name || "",
              role: profile.role || "user",
              subscription: profile.subscription || "trial",
              permissions: getPermissions(profile.role || "user"),
            })
          } else {
            const userName = session.user.user_metadata?.full_name || session.user.user_metadata?.name || ""
            const trialEndsAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString()
            await supabase.from("profiles").upsert({
              id: session.user.id,
              email: session.user.email || "",
              full_name: userName,
              role: "user",
              subscription: "trial",
              trial_qrcodes_created: 0,
              trial_qrcodes_limit: 5,
              trial_campaigns_created: 0,
              trial_campaigns_limit: 5,
              trial_ends_at: trialEndsAt,
              created_at: new Date().toISOString(),
              updated_at: new Date().toISOString(),
            })
            setUser({
              id: session.user.id,
              email: session.user.email || "",
              name: userName,
              role: "user",
              subscription: "trial",
              permissions: getPermissions("user"),
            })
          }
        }
      } catch (error) {
        console.error("Error loading user:", error)
      } finally {
        setIsLoading(false)
      }
    }

    loadUser()

    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event: string, session: any) => {
        if (event === "SIGNED_OUT") {
          setUser(null)
          setSupabaseUser(null)
          setAccessToken(null)
        } else if (event === "TOKEN_REFRESHED" && session?.access_token) {
          setAccessToken(session.access_token)
        }
      }
    )

    return () => {
      subscription.unsubscribe()
    }
  }, [])

  const refreshProfile = async () => {
    try {
      const supabase = createBrowserClient()
      const { data: { session } } = await supabase.auth.getSession()
      if (session?.user) {
        const { data: profile } = await supabase
          .from("profiles")
          .select("*")
          .eq("id", session.user.id)
          .single()
        if (profile) {
          setUser({
            id: profile.id,
            email: profile.email,
            name: profile.full_name || "",
            role: profile.role || "user",
            subscription: profile.subscription || "trial",
            permissions: getPermissions(profile.role || "user"),
          })
        }
      }
    } catch (error) {
      console.error("Error refreshing profile:", error)
    }
  }

  const login = async (email: string, password: string): Promise<{ success: boolean; error?: string }> => {
    try {
      const supabase = createBrowserClient()

      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      })

      if (error) {
        if (error.message.includes("Invalid login credentials")) {
          return { success: false, error: "Email ou senha incorretos" }
        }
        if (error.message.includes("Email not confirmed")) {
          return { success: false, error: "Email ainda não confirmado. Verifique sua caixa de entrada e clique no link de confirmação." }
        }
        if (error.message.includes("email_not_confirmed")) {
          return { success: false, error: "Email ainda não confirmado. Verifique sua caixa de entrada e clique no link de confirmação." }
        }
        return { success: false, error: error.message }
      }

      if (data.user && data.session) {
        setSupabaseUser(data.user)
        setAccessToken(data.session.access_token)
        setUser({
          id: data.user.id,
          email: data.user.email || email,
          name: data.user.user_metadata?.full_name || "",
          role: "user",
          subscription: "trial",
          permissions: getPermissions("user"),
        })

        supabase
          .from("profiles")
          .select("*")
          .eq("id", data.user.id)
          .single()
          .then(({ data: profile }: { data: any }) => {
            if (profile) {
              setUser({
                id: profile.id,
                email: profile.email,
                name: profile.full_name || "",
                role: profile.role || "user",
                subscription: profile.subscription || "trial",
                permissions: getPermissions(profile.role || "user"),
              })
            }
          })

        return { success: true }
      }

      return { success: false, error: "Erro ao fazer login" }
    } catch (error: any) {
      return { success: false, error: error.message || "Erro ao processar login" }
    }
  }

  const logout = async () => {
    try {
      const supabase = createBrowserClient()
      await supabase.auth.signOut()
    } catch (error) {
      console.error("Error signing out:", error)
    }
    setUser(null)
    setSupabaseUser(null)
    setAccessToken(null)
    router.push("/login")
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        supabaseUser,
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
