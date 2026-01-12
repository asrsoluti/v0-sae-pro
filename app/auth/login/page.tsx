"use client"

import type React from "react"
import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { User, Lock, Info, Mail, Eye, EyeOff, UserCircle, Send } from "lucide-react"
import { useRouter } from "next/navigation"
import { useState, useEffect } from "react"
import { useNotification } from "@/hooks/use-notification"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Textarea } from "@/components/ui/textarea"
import { ClearCacheButton } from "@/components/clear-cache-button"

export default function LoginPage() {
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [isCheckingSession, setIsCheckingSession] = useState(true)
  const [rememberMe, setRememberMe] = useState(true)
  const [showPassword, setShowPassword] = useState(false)
  const [lastUserName, setLastUserName] = useState<string | null>(null)
  const [emailError, setEmailError] = useState("")
  const [passwordError, setPasswordError] = useState("")
  const [forgotPasswordOpen, setForgotPasswordOpen] = useState(false)
  const [forgotPasswordEmail, setForgotPasswordEmail] = useState("")
  const [forgotPasswordLoading, setForgotPasswordLoading] = useState(false)
  const [requestAccessOpen, setRequestAccessOpen] = useState(false)
  const [accessRequestData, setAccessRequestData] = useState({ name: "", email: "", message: "" })
  const [accessRequestLoading, setAccessRequestLoading] = useState(false)
  const router = useRouter()
  const { showSuccess, showError, showInfo, NotificationToast } = useNotification()

  useEffect(() => {
    const checkExistingSession = async () => {
      const supabase = createClient()

      try {
        const {
          data: { session },
        } = await supabase.auth.getSession()

        if (session?.user) {
          // Usuário já logado, redirecionar para a página principal
          router.push("/")
          return
        }
      } catch (error) {
        console.error("Erro ao verificar sessão:", error)
      }

      // Carregar último usuário salvo
      const lastUser = localStorage.getItem("sae_last_user")
      const lastUserFullName = localStorage.getItem("sae_last_user_name")

      if (lastUser) {
        setEmail(lastUser)
        setLastUserName(lastUserFullName)
      }

      setIsCheckingSession(false)
    }

    checkExistingSession()
  }, [router])

  const validateEmail = (email: string): boolean => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!email) {
      setEmailError("Email é obrigatório")
      return false
    }
    if (!emailRegex.test(email)) {
      setEmailError("Email inválido")
      return false
    }
    setEmailError("")
    return true
  }

  const validatePassword = (password: string): boolean => {
    if (!password) {
      setPasswordError("Senha é obrigatória")
      return false
    }
    if (password.length < 6) {
      setPasswordError("Senha deve ter no mínimo 6 caracteres")
      return false
    }
    setPasswordError("")
    return true
  }

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()

    const isEmailValid = validateEmail(email)
    const isPasswordValid = validatePassword(password)

    if (!isEmailValid || !isPasswordValid) {
      return
    }

    const supabase = createClient()
    setIsLoading(true)

    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      })

      if (error) throw error

      if (data.user) {
        const { data: profileData } = await supabase
          .from("profiles")
          .select("first_name, last_name")
          .eq("id", data.user.id)
          .single()

        if (rememberMe) {
          localStorage.setItem("sae_last_user", email)
          if (profileData) {
            const fullName = [profileData.first_name, profileData.last_name].filter(Boolean).join(" ")
            localStorage.setItem("sae_last_user_name", fullName)
          }
        } else {
          localStorage.removeItem("sae_last_user")
          localStorage.removeItem("sae_last_user_name")
        }

        // Atualizar último login
        await supabase.from("profiles").update({ last_login: new Date().toISOString() }).eq("id", data.user.id)
      }

      showSuccess("Login realizado com sucesso!")
      setTimeout(() => router.push("/"), 1000)
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Erro ao fazer login"
      if (errorMessage.includes("Invalid login credentials")) {
        showError("Email ou senha incorretos")
      } else {
        showError(errorMessage)
      }
    } finally {
      setIsLoading(false)
    }
  }

  const handleForgotPassword = async () => {
    if (!forgotPasswordEmail) {
      showError("Digite seu email")
      return
    }

    const supabase = createClient()
    setForgotPasswordLoading(true)

    try {
      const { error } = await supabase.auth.resetPasswordForEmail(forgotPasswordEmail, {
        redirectTo: `${window.location.origin}/auth/reset-password`,
      })

      if (error) throw error

      showSuccess("Email de recuperação enviado! Verifique sua caixa de entrada.")
      setForgotPasswordOpen(false)
      setForgotPasswordEmail("")
    } catch (error: unknown) {
      showError(error instanceof Error ? error.message : "Erro ao enviar email")
    } finally {
      setForgotPasswordLoading(false)
    }
  }

  const handleRequestAccess = async () => {
    if (!accessRequestData.name || !accessRequestData.email) {
      showError("Preencha nome e email")
      return
    }

    setAccessRequestLoading(true)

    try {
      // Simular envio - em produção, integrar com API de email
      await new Promise((resolve) => setTimeout(resolve, 1000))

      showSuccess("Solicitação enviada! O administrador entrará em contato.")
      setRequestAccessOpen(false)
      setAccessRequestData({ name: "", email: "", message: "" })
    } catch (error) {
      showError("Erro ao enviar solicitação")
    } finally {
      setAccessRequestLoading(false)
    }
  }

  if (isCheckingSession) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-[#0a1628] via-[#0d2847] to-[#0a1628] flex items-center justify-center">
        <div className="h-12 w-12 animate-spin rounded-full border-4 border-blue-500 border-t-transparent" />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#0a1628] via-[#0d2847] to-[#0a1628] flex items-center justify-center p-4">
      <NotificationToast />
      <ClearCacheButton />

      <div className="w-full max-w-md">
        {/* Logo */}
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
                  {email ? (
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-blue-400" />
                  ) : (
                    <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-blue-300" />
                  )}
                  <Input
                    id="email"
                    type="email"
                    placeholder="seu@email.com"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value)
                      if (emailError) validateEmail(e.target.value)
                    }}
                    onBlur={() => validateEmail(email)}
                    className={`pl-10 bg-[#0d2847] border-blue-500/30 text-white placeholder:text-blue-300/50 ${
                      emailError ? "border-red-500" : ""
                    }`}
                  />
                </div>
                {emailError && <p className="text-xs text-red-400">{emailError}</p>}
              </div>

              <div className="space-y-2">
                <Label htmlFor="password" className="text-blue-100">
                  Senha
                </Label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-blue-300" />
                  <Input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value)
                      if (passwordError) validatePassword(e.target.value)
                    }}
                    onBlur={() => validatePassword(password)}
                    className={`pl-10 pr-10 bg-[#0d2847] border-blue-500/30 text-white ${
                      passwordError ? "border-red-500" : ""
                    }`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-blue-300 hover:text-blue-100"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                {passwordError && <p className="text-xs text-red-400">{passwordError}</p>}
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    id="remember"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="w-4 h-4 rounded border-blue-500/30 bg-[#0d2847] text-blue-500"
                  />
                  <Label htmlFor="remember" className="text-sm text-blue-200 cursor-pointer">
                    Lembrar usuário
                  </Label>
                </div>

                <Dialog open={forgotPasswordOpen} onOpenChange={setForgotPasswordOpen}>
                  <DialogTrigger asChild>
                    <button type="button" className="text-sm text-blue-400 hover:text-blue-300 hover:underline">
                      Esqueci minha senha
                    </button>
                  </DialogTrigger>
                  <DialogContent className="bg-[#1a2942] border-blue-500/20">
                    <DialogHeader>
                      <DialogTitle className="text-white">Recuperar Senha</DialogTitle>
                      <DialogDescription className="text-blue-200">
                        Digite seu email para receber um link de recuperação de senha.
                      </DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4 pt-4">
                      <div className="space-y-2">
                        <Label className="text-blue-100">Email</Label>
                        <Input
                          type="email"
                          placeholder="seu@email.com"
                          value={forgotPasswordEmail}
                          onChange={(e) => setForgotPasswordEmail(e.target.value)}
                          className="bg-[#0d2847] border-blue-500/30 text-white"
                        />
                      </div>
                      <Button
                        onClick={handleForgotPassword}
                        disabled={forgotPasswordLoading}
                        className="w-full bg-blue-500 hover:bg-blue-600"
                      >
                        {forgotPasswordLoading ? "Enviando..." : "Enviar Link de Recuperação"}
                      </Button>
                    </div>
                  </DialogContent>
                </Dialog>
              </div>

              <Button type="submit" className="w-full bg-blue-500 hover:bg-blue-600" disabled={isLoading}>
                {isLoading ? "Entrando..." : "Entrar"}
              </Button>

              <div className="flex items-start gap-2 rounded-lg bg-blue-500/10 border border-blue-500/20 p-3">
                <Info className="w-4 h-4 text-blue-400 mt-0.5 flex-shrink-0" />
                <div className="text-xs text-blue-200">
                  <p>O cadastro de novos usuários é realizado pelo Administrador ou Gestor.</p>
                  <Dialog open={requestAccessOpen} onOpenChange={setRequestAccessOpen}>
                    <DialogTrigger asChild>
                      <button
                        type="button"
                        className="text-blue-400 hover:text-blue-300 hover:underline mt-1 flex items-center gap-1"
                      >
                        <Send className="w-3 h-3" />
                        Solicitar Acesso
                      </button>
                    </DialogTrigger>
                    <DialogContent className="bg-[#1a2942] border-blue-500/20">
                      <DialogHeader>
                        <DialogTitle className="text-white">Solicitar Acesso ao Sistema</DialogTitle>
                        <DialogDescription className="text-blue-200">
                          Preencha os dados abaixo para solicitar acesso ao SAE PRO.
                        </DialogDescription>
                      </DialogHeader>
                      <div className="space-y-4 pt-4">
                        <div className="space-y-2">
                          <Label className="text-blue-100">Nome Completo</Label>
                          <Input
                            placeholder="Seu nome"
                            value={accessRequestData.name}
                            onChange={(e) => setAccessRequestData({ ...accessRequestData, name: e.target.value })}
                            className="bg-[#0d2847] border-blue-500/30 text-white"
                          />
                        </div>
                        <div className="space-y-2">
                          <Label className="text-blue-100">Email</Label>
                          <Input
                            type="email"
                            placeholder="seu@email.com"
                            value={accessRequestData.email}
                            onChange={(e) => setAccessRequestData({ ...accessRequestData, email: e.target.value })}
                            className="bg-[#0d2847] border-blue-500/30 text-white"
                          />
                        </div>
                        <div className="space-y-2">
                          <Label className="text-blue-100">Mensagem (opcional)</Label>
                          <Textarea
                            placeholder="Motivo da solicitação..."
                            value={accessRequestData.message}
                            onChange={(e) => setAccessRequestData({ ...accessRequestData, message: e.target.value })}
                            className="bg-[#0d2847] border-blue-500/30 text-white min-h-[80px]"
                          />
                        </div>
                        <Button
                          onClick={handleRequestAccess}
                          disabled={accessRequestLoading}
                          className="w-full bg-blue-500 hover:bg-blue-600"
                        >
                          {accessRequestLoading ? "Enviando..." : "Enviar Solicitação"}
                        </Button>
                      </div>
                    </DialogContent>
                  </Dialog>
                </div>
              </div>
            </form>

            {lastUserName && rememberMe && (
              <div className="mt-4 pt-4 border-t border-blue-500/20 flex items-center gap-2 text-blue-200">
                <UserCircle className="w-5 h-5 text-blue-400" />
                <span className="text-sm">
                  Último usuário: <span className="text-white font-medium">{lastUserName}</span>
                </span>
              </div>
            )}
          </CardContent>
        </Card>

        <p className="text-center text-blue-300/50 text-xs mt-4">SAE PRO v1.0.0 | Sistema de Ação de Engenharia</p>
      </div>
    </div>
  )
}
