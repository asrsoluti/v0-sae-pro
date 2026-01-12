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
      // 1. Fazer logout do Supabase
      const supabase = createClient()
      await supabase.auth.signOut()

      // 2. Limpar localStorage
      localStorage.clear()

      // 3. Limpar sessionStorage
      sessionStorage.clear()

      // 4. Limpar cache do Service Worker (PWA)
      if ("serviceWorker" in navigator && "caches" in window) {
        const cacheNames = await caches.keys()
        await Promise.all(cacheNames.map((cacheName) => caches.delete(cacheName)))
      }

      // 5. Desregistrar Service Worker
      if ("serviceWorker" in navigator) {
        const registrations = await navigator.serviceWorker.getRegistrations()
        await Promise.all(registrations.map((registration) => registration.unregister()))
      }

      // 6. Recarregar a página
      window.location.href = "/auth/login"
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
