"use client"

import type React from "react"

import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { User, Lock, Info } from "lucide-react"
import { useRouter } from "next/navigation"
import { useState, useEffect } from "react"
import { useNotification } from "@/hooks/use-notification"

export default function LoginPage() {
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [rememberMe, setRememberMe] = useState(true)
  const router = useRouter()
  const { showSuccess, showError, NotificationToast } = useNotification()

  useEffect(() => {
    const lastUser = localStorage.getItem("sae_last_user")
    if (lastUser) {
      setEmail(lastUser)
    }
  }, [])

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    const supabase = createClient()
    setIsLoading(true)

    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      })

      if (error) throw error

      if (rememberMe) {
        localStorage.setItem("sae_last_user", email)
      } else {
        localStorage.removeItem("sae_last_user")
      }

      if (data.user) {
        await supabase.from("profiles").update({ last_login: new Date().toISOString() }).eq("id", data.user.id)
      }

      showSuccess("Login realizado com sucesso!")
      setTimeout(() => router.push("/"), 1000)
    } catch (error: unknown) {
      showError(error instanceof Error ? error.message : "Erro ao fazer login")
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#0a1628] via-[#0d2847] to-[#0a1628] flex items-center justify-center p-4">
      <NotificationToast />

      <div className="w-full max-w-md">
        <div className="flex items-center justify-center gap-3 mb-8">
          <div className="bg-blue-500 p-3 rounded-xl">
            <div className="grid grid-cols-2 gap-1">
              <div className="w-2 h-2 bg-white rounded-sm" />
              <div className="w-2 h-2 bg-white rounded-sm" />
              <div className="w-2 h-2 bg-white rounded-sm" />
              <div className="w-2 h-2 bg-white rounded-sm" />
            </div>
          </div>
          <div>
            <h1 className="text-2xl font-bold text-white">
              SAE <span className="text-blue-400">PRO</span>
            </h1>
            <p className="text-sm text-blue-200">Sistema de Ação de Engenharia</p>
          </div>
        </div>

        <Card className="bg-[#1a2942]/80 backdrop-blur-sm border-blue-500/20">
          <CardHeader>
            <CardTitle className="text-2xl text-white text-center">Entrar no Sistema</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleLogin} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="email" className="text-blue-100">
                  Email
                </Label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-blue-300" />
                  <Input
                    id="email"
                    type="email"
                    placeholder="seu@email.com"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="pl-10 bg-[#0d2847] border-blue-500/30 text-white placeholder:text-blue-300/50"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="password" className="text-blue-100">
                  Senha
                </Label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-blue-300" />
                  <Input
                    id="password"
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="pl-10 bg-[#0d2847] border-blue-500/30 text-white"
                  />
                </div>
              </div>

              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="remember"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="w-4 h-4 rounded border-blue-500/30 bg-[#0d2847] text-blue-500"
                />
                <Label htmlFor="remember" className="text-sm text-blue-200 cursor-pointer">
                  Lembrar meu usuário
                </Label>
              </div>

              <Button type="submit" className="w-full bg-blue-500 hover:bg-blue-600" disabled={isLoading}>
                {isLoading ? "Entrando..." : "Entrar"}
              </Button>

              <div className="flex items-start gap-2 rounded-lg bg-blue-500/10 border border-blue-500/20 p-3">
                <Info className="w-4 h-4 text-blue-400 mt-0.5 flex-shrink-0" />
                <p className="text-xs text-blue-200">
                  O cadastro de novos usuários é realizado pelo Administrador ou Gestor do sistema. Caso precise de
                  acesso, entre em contato com o responsável.
                </p>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
