"use client"

import { createClient } from "@/lib/supabase/client"
import { useEffect, useState, useMemo, useCallback } from "react"

export type UserRole = "operador" | "supervisor" | "gestor" | "administrador"

export interface UserProfile {
  id: string
  first_name: string | null
  last_name: string | null
  role: UserRole
  created_at: string
  last_login: string | null
}

export function useAuth() {
  const [user, setUser] = useState<any>(null)
  const [profile, setProfile] = useState<UserProfile | null>(null)
  const [loading, setLoading] = useState(true)

  const supabase = useMemo(() => createClient(), [])

  useEffect(() => {
    let isMounted = true
    const loadingTimeout = setTimeout(() => {
      if (isMounted && loading) {
        setLoading(false)
      }
    }, 4000)

    const checkUser = async () => {
      try {
        const {
          data: { session },
        } = await supabase.auth.getSession()

        if (!isMounted) return

        if (session?.user) {
          setUser(session.user)
          // Buscar perfil do usuário
          try {
            const { data: profileData } = await supabase.from("profiles").select("*").eq("id", session.user.id).single()
            if (isMounted) {
              setProfile(profileData)
            }
          } catch (profileError) {
            console.error("Erro ao buscar perfil:", profileError)
          }
        } else {
          setUser(null)
          setProfile(null)
        }
      } catch (error) {
        console.error("Erro ao verificar autenticação:", error)
        if (isMounted) {
          setUser(null)
          setProfile(null)
        }
      } finally {
        if (isMounted) {
          clearTimeout(loadingTimeout)
          setLoading(false)
        }
      }
    }

    checkUser()

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (event, session) => {
      if (!isMounted) return

      if (event === "SIGNED_IN" && session?.user) {
        setUser(session.user)
        try {
          const { data: profileData } = await supabase.from("profiles").select("*").eq("id", session.user.id).single()
          if (isMounted) {
            setProfile(profileData)
          }
        } catch (error) {
          console.error("Erro ao buscar perfil no auth change:", error)
        }
      } else if (event === "SIGNED_OUT") {
        setUser(null)
        setProfile(null)
      }
    })

    return () => {
      isMounted = false
      clearTimeout(loadingTimeout)
      subscription.unsubscribe()
    }
  }, [supabase])

  const signOut = useCallback(async () => {
    try {
      setLoading(true)
      await supabase.auth.signOut()
      localStorage.removeItem("sae_last_user")
      setUser(null)
      setProfile(null)
    } catch (error) {
      console.error("Erro ao fazer logout:", error)
    } finally {
      // Forçar reload completo para limpar todo o estado da aplicação
      window.location.href = "/auth/login"
    }
  }, [supabase])

  const hasRole = useCallback(
    (...roles: UserRole[]) => {
      if (!profile) return false
      return roles.includes(profile.role)
    },
    [profile],
  )

  return {
    user,
    profile,
    loading,
    signOut,
    hasRole,
    isAuthenticated: !!user,
  }
}
