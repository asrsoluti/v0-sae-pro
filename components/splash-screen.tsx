"use client"

import { useEffect, useState } from "react"
import { LayoutGrid } from "lucide-react"

interface SplashScreenProps {
  message?: string
}

export function SplashScreen({ message = "Acessando Sistema..." }: SplashScreenProps) {
  const [progress, setProgress] = useState(0)

  useEffect(() => {
    // Simular progresso suave
    const interval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 90) {
          clearInterval(interval)
          return 90
        }
        return prev + Math.random() * 15
      })
    }, 200)

    return () => clearInterval(interval)
  }, [])

  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-gradient-to-b from-[#0a1628] via-[#0d2847] to-[#0a1628]">
      {/* Logo animada */}
      <div className="mb-8 animate-pulse">
        <div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-blue-600 shadow-lg shadow-blue-500/30">
          <LayoutGrid className="h-10 w-10 text-white" />
        </div>
      </div>

      {/* Nome do sistema */}
      <h1 className="mb-2 text-3xl font-bold tracking-tight">
        <span className="text-white">SAE</span>
        <span className="ml-2 text-blue-400">PRO</span>
      </h1>
      <p className="mb-8 text-sm text-slate-400">Sistema de Ação de Engenharia</p>

      {/* Progress bar */}
      <div className="w-64">
        <div className="mb-2 h-1.5 overflow-hidden rounded-full bg-slate-700">
          <div
            className="h-full rounded-full bg-gradient-to-r from-blue-500 to-blue-400 transition-all duration-300 ease-out"
            style={{ width: `${progress}%` }}
          />
        </div>
        <p className="text-center text-sm text-slate-400">{message}</p>
      </div>

      {/* Dots animados */}
      <div className="mt-8 flex gap-2">
        {[0, 1, 2].map((i) => (
          <div
            key={i}
            className="h-2 w-2 rounded-full bg-blue-500"
            style={{
              animation: "bounce 1.4s infinite ease-in-out both",
              animationDelay: `${i * 0.16}s`,
            }}
          />
        ))}
      </div>

      <style jsx>{`
        @keyframes bounce {
          0%, 80%, 100% {
            transform: scale(0);
          }
          40% {
            transform: scale(1);
          }
        }
      `}</style>
    </main>
  )
}
