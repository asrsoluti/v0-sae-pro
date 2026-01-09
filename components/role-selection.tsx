"use client"

import type { Screen } from "@/app/page"
import { Users, ShieldCheck, Grid3X3 } from "lucide-react"

interface RoleSelectionProps {
  onNavigate: (screen: Screen) => void
}

export function RoleSelection({ onNavigate }: RoleSelectionProps) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center px-4 py-8">
      {/* Logo */}
      <div className="mb-6 flex h-20 w-20 items-center justify-center rounded-2xl bg-[#2563eb]">
        <Grid3X3 className="h-10 w-10 text-white" />
      </div>

      {/* Title */}
      <h1 className="mb-2 text-3xl font-bold">
        <span className="text-white">SAE</span> <span className="text-[#60a5fa]">PRO</span>
      </h1>
      <p className="mb-10 text-sm text-[#94a3b8]">Sistema de Ação de Engenharia</p>

      {/* Role Cards */}
      <div className="flex w-full max-w-md flex-col gap-4">
        {/* Operador Fábrica */}
        <button
          onClick={() => onNavigate("operator-menu")}
          className="group flex items-center gap-4 rounded-2xl border border-white/10 bg-white/5 p-5 backdrop-blur-sm transition-all hover:bg-white/10"
        >
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#2563eb]">
            <Users className="h-6 w-6 text-white" />
          </div>
          <div className="flex-1 text-left">
            <h3 className="font-semibold text-white">Operador Fábrica</h3>
            <p className="text-sm text-[#94a3b8]">Abrir e consultar SAEs</p>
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

        {/* Gestor Qualidade */}
        <button
          onClick={() => onNavigate("manager-dashboard")}
          className="group flex items-center gap-4 rounded-2xl border border-white/10 bg-white/5 p-5 backdrop-blur-sm transition-all hover:bg-white/10"
        >
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#22c55e]">
            <ShieldCheck className="h-6 w-6 text-white" />
          </div>
          <div className="flex-1 text-left">
            <h3 className="font-semibold text-white">Gestor Qualidade</h3>
            <p className="text-sm text-[#94a3b8]">Gestão completa do sistema</p>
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
