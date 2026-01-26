"use client"

import type { Screen } from "@/app/page"
import { ArrowLeft, Plus, Search, Grid3X3, LogOut } from "lucide-react"
import { useAuth } from "@/hooks/use-auth"

interface OperatorMenuProps {
  onNavigate: (screen: Screen) => void
}

export function OperatorMenu({ onNavigate }: OperatorMenuProps) {
  const { profile, signOut } = useAuth()

  const handleSignOut = async () => {
    try {
      await signOut()
    } catch (error) {
      console.error("Erro ao sair:", error)
      // Força redirecionamento mesmo com erro
      window.location.href = "/auth/login"
    }
  }

  return (
    <div className="min-h-screen px-4 py-6">
      {/* Header */}
      <div className="mb-8 flex items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <button
            onClick={() => onNavigate("role-selection")}
            className="flex h-10 w-10 items-center justify-center rounded-full bg-[#2563eb] text-white transition-colors hover:bg-[#1d4ed8]"
          >
            <ArrowLeft className="h-5 w-5" />
          </button>
          <div className="flex items-center gap-3">
            <Grid3X3 className="h-6 w-6 text-[#2563eb]" />
            <div>
              <h1 className="text-xl font-bold">
                <span className="text-white">SAE</span> <span className="text-[#60a5fa]">PRO</span>
              </h1>
              <p className="text-xs text-[#94a3b8]">
                {profile?.first_name ? `${profile.first_name} - Operador` : "Operador de Fábrica"}
              </p>
            </div>
          </div>
        </div>

        <button
          onClick={handleSignOut}
          className="flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-white transition-colors hover:bg-red-500/20"
          title="Sair"
        >
          <LogOut className="h-5 w-5" />
        </button>
      </div>

      {/* Menu Options */}
      <div className="mx-auto flex max-w-md flex-col gap-4">
        {/* Abrir SAE */}
        <button
          onClick={() => onNavigate("open-sae")}
          className="group flex items-center gap-4 rounded-2xl bg-[#2563eb] p-5 transition-all hover:bg-[#1d4ed8]"
        >
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white/20">
            <Plus className="h-6 w-6 text-white" />
          </div>
          <div className="flex-1 text-left">
            <h3 className="text-lg font-semibold text-white">Abrir SAE</h3>
            <p className="text-sm text-white/70">Registrar novo desvio de qualidade</p>
          </div>
          <svg
            className="h-5 w-5 text-white/70 transition-transform group-hover:translate-x-1"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
          </svg>
        </button>

        {/* Consultar SAE */}
        <button
          onClick={() => onNavigate("consult-sae")}
          className="group flex items-center gap-4 rounded-2xl border border-white/10 bg-white/5 p-5 backdrop-blur-sm transition-all hover:bg-white/10"
        >
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#1e3a5f]">
            <Search className="h-6 w-6 text-white" />
          </div>
          <div className="flex-1 text-left">
            <h3 className="text-lg font-semibold text-white">Consultar SAE</h3>
            <p className="text-sm text-[#94a3b8]">Pesquisar e visualizar registros</p>
          </div>
          <svg
            className="h-5 w-5 text-[#64748b] transition-transform group-hover:translate-x-1"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
          </svg>
        </button>
      </div>
    </div>
  )
}
