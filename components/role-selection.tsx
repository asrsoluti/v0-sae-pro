"use client"

import type { Screen } from "@/app/page"
import { Users, ShieldCheck, Grid3X3, LogOut, Lock } from "lucide-react"
import { useAuth } from "@/hooks/use-auth"
import { ClearCacheButton } from "./clear-cache-button"

interface RoleSelectionProps {
  onNavigate: (screen: Screen) => void
}

export function RoleSelection({ onNavigate }: RoleSelectionProps) {
  const { profile, signOut, hasRole, loading } = useAuth()

  const canAccessManagerDashboard = hasRole("administrador", "gestor", "supervisor")

  const getRoleLabel = (role: string) => {
    const labels: Record<string, string> = {
      administrador: "Administrador",
      gestor: "Gestor",
      supervisor: "Supervisor",
      operador: "Operador",
    }
    return labels[role] || role
  }

  if (loading) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-blue-500 border-t-transparent" />
      </div>
    )
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center px-4 py-8">
      <ClearCacheButton />

      {/* Logo */}
      <div className="mb-6 flex h-20 w-20 items-center justify-center rounded-2xl bg-[#2563eb] shadow-lg shadow-blue-500/20">
        <Grid3X3 className="h-10 w-10 text-white" />
      </div>

      {/* Title */}
      <h1 className="mb-2 text-3xl font-bold">
        <span className="text-white">SAE</span> <span className="text-[#60a5fa]">PRO</span>
      </h1>
      <p className="mb-8 text-sm text-[#94a3b8]">Sistema de Ação de Engenharia</p>

      {/* Role Cards */}
      <div className="flex w-full max-w-md flex-col gap-4">
        {/* Operador Fábrica - Todos podem acessar */}
        <button
          onClick={() => onNavigate("operator-menu")}
          className="group flex items-center gap-4 rounded-2xl border border-white/10 bg-white/5 p-5 backdrop-blur-sm transition-all hover:bg-white/10 hover:border-white/20"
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

        {canAccessManagerDashboard ? (
          <button
            onClick={() => onNavigate("manager-dashboard")}
            className="group flex items-center gap-4 rounded-2xl border border-white/10 bg-white/5 p-5 backdrop-blur-sm transition-all hover:bg-white/10 hover:border-white/20"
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
        ) : (
          <div className="flex items-center gap-4 rounded-2xl border border-white/5 bg-white/5 p-5 opacity-50 cursor-not-allowed">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#64748b]">
              <Lock className="h-6 w-6 text-white" />
            </div>
            <div className="flex-1 text-left">
              <h3 className="font-semibold text-white">Gestor Qualidade</h3>
              <p className="text-sm text-[#94a3b8]">Acesso restrito a Gestores e Administradores</p>
            </div>
          </div>
        )}
      </div>

      {profile && (
        <div className="mt-8 flex w-full max-w-md items-center gap-3">
          {/* Card do usuário */}
          <div className="flex-1 rounded-xl border border-[#1e3a5f] bg-[#0d2847] px-4 py-3">
            <p className="text-sm font-semibold text-white truncate">
              {profile.first_name} {profile.last_name}
            </p>
            <p className="text-xs text-[#60a5fa]">{getRoleLabel(profile.role)}</p>
          </div>

          {/* Botão sair */}
          <button
            onClick={signOut}
            className="flex items-center gap-2 rounded-xl border border-[#1e3a5f] bg-[#0d2847] px-4 py-3 text-sm text-[#94a3b8] transition-all hover:bg-[#1e3a5f] hover:text-white"
          >
            <LogOut className="h-4 w-4" />
            Sair
          </button>
        </div>
      )}
    </div>
  )
}
