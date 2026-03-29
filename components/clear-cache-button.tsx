"use client"

import { RotateCcw } from "lucide-react"
import { useState } from "react"
import { createClient } from "@/lib/supabase/client"
import { useRouter } from "next/navigation"

export function ClearCacheButton() {
  const [isClearing, setIsClearing] = useState(false)
  const router = useRouter()

  const clearAllCache = async () => {
    if (!confirm("Isso irá limpar todo o cache e você precisará fazer login novamente. Continuar?")) {
      return
    }

    setIsClearing(true)

    try {
      // 1. Fazer logout do Supabase primeiro
      const supabase = createClient()
      await supabase.auth.signOut()

      // 2. Aguardar um pouco para garantir que o logout foi processado
      await new Promise((resolve) => setTimeout(resolve, 300))

      // 3. Limpar localStorage
      localStorage.clear()

      // 4. Limpar sessionStorage
      sessionStorage.clear()

      // 5. Limpar cache do Service Worker (PWA)
      if ("serviceWorker" in navigator && "caches" in window) {
        try {
          const cacheNames = await caches.keys()
          await Promise.all(cacheNames.map((cacheName) => caches.delete(cacheName)))
        } catch (cacheError) {
          console.error("Erro ao limpar caches:", cacheError)
        }
      }

      // 6. Desregistrar Service Worker
      if ("serviceWorker" in navigator) {
        try {
          const registrations = await navigator.serviceWorker.getRegistrations()
          await Promise.all(registrations.map((registration) => registration.unregister()))
        } catch (swError) {
          console.error("Erro ao desregistrar service worker:", swError)
        }
      }

      // 7. Aguardar mais um pouco antes de redirecionar
      await new Promise((resolve) => setTimeout(resolve, 200))

      // 8. Redirecionar forçando reload completo
      window.location.replace("/auth/login")
      
      // 9. Força um reload completo como fallback
      setTimeout(() => {
        window.location.reload()
      }, 100)
    } catch (error) {
      console.error("Erro ao limpar cache:", error)
      alert("Erro ao limpar cache. Por favor, tente novamente.")
      setIsClearing(false)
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
