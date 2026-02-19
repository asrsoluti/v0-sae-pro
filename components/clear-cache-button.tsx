"use client"

import { RotateCcw } from "lucide-react"
import { useState } from "react"
import { createClient } from "@/lib/supabase/client"

export function ClearCacheButton() {
  const [isClearing, setIsClearing] = useState(false)

  const clearAllCache = async () => {
    if (!confirm("Isso irá limpar todo o cache e você precisará fazer login novamente. Continuar?")) {
      return
    }

    setIsClearing(true)

    try {
      // 1. Fazer logout do Supabase (dentro de try/catch próprio para não bloquear o restante)
      try {
        const supabase = createClient()
        await supabase.auth.signOut()
      } catch (e) {
        console.warn("Erro ao fazer signOut do Supabase (continuando limpeza):", e)
      }

      // 2. Limpar localStorage
      try {
        localStorage.clear()
      } catch (e) {
        console.warn("Erro ao limpar localStorage:", e)
      }

      // 3. Limpar sessionStorage
      try {
        sessionStorage.clear()
      } catch (e) {
        console.warn("Erro ao limpar sessionStorage:", e)
      }

      // 4. Limpar cache do Service Worker (PWA)
      if ("caches" in window) {
        try {
          const cacheNames = await caches.keys()
          await Promise.all(cacheNames.map((cacheName) => caches.delete(cacheName)))
        } catch (e) {
          console.warn("Erro ao limpar caches:", e)
        }
      }

      // 5. Desregistrar Service Worker
      if ("serviceWorker" in navigator) {
        try {
          const registrations = await navigator.serviceWorker.getRegistrations()
          await Promise.all(registrations.map((registration) => registration.unregister()))
        } catch (e) {
          console.warn("Erro ao desregistrar service workers:", e)
        }
      }

      // 6. Limpar cookies do Supabase
      try {
        document.cookie.split(";").forEach((c) => {
          document.cookie = c.replace(/^ +/, "").replace(/=.*/, "=;expires=" + new Date().toUTCString() + ";path=/")
        })
      } catch (e) {
        console.warn("Erro ao limpar cookies:", e)
      }
    } catch (error) {
      console.error("Erro geral ao limpar cache:", error)
    } finally {
      // Sempre redirecionar, mesmo se alguma etapa falhar
      window.location.href = "/auth/login"
    }
  }

  return (
    <button
      onClick={clearAllCache}
      disabled={isClearing}
      className="fixed bottom-4 right-4 p-2 rounded-full bg-white/5 hover:bg-white/10 border border-white/10 text-gray-400 hover:text-white transition-all shadow-lg backdrop-blur-sm disabled:opacity-50 disabled:cursor-not-allowed group"
      title="Limpar cache e reiniciar"
    >
      <RotateCcw
        className={`w-4 h-4 ${isClearing ? "animate-spin" : "group-hover:rotate-180 transition-transform duration-500"}`}
      />
    </button>
  )
}
