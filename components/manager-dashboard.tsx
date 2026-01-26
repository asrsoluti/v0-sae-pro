"use client"

import { useState, useEffect } from "react"
import type { Screen } from "@/app/page"
import {
  ArrowLeft,
  Bell,
  FileText,
  Box,
  Building2,
  Factory,
  TrendingUp,
  BarChart3,
  AlertTriangle,
  RotateCcw,
  Target,
  Grid3X3,
  LogOut,
  Users,
  Loader2,
} from "lucide-react"
import { useAuth } from "@/hooks/use-auth"

interface ManagerDashboardProps {
  onNavigate: (screen: Screen) => void
}

interface SAE {
  id: string
  status: string
  setor?: string
  created_at: string
}

interface Stats {
  total: number
  abertos: number
  emTratativa: number
  concluidos: number
  eficiencia: number
  gargalos: Array<{ setor: string; count: number }>
}

export function ManagerDashboard({ onNavigate }: ManagerDashboardProps) {
  const { profile, signOut, hasRole } = useAuth()
  const [loading, setLoading] = useState(true)
  const [stats, setStats] = useState<Stats>({
    total: 0,
    abertos: 0,
    emTratativa: 0,
    concluidos: 0,
    eficiencia: 0,
    gargalos: [],
  })

  const canManageUsers = hasRole("administrador", "gestor")

  useEffect(() => {
    fetchStats()
  }, [])

  const fetchStats = async () => {
    try {
      setLoading(true)
      const response = await fetch("/api/saes")
      if (response.ok) {
        const saes: SAE[] = await response.json()
        calculateStats(saes)
      }
    } catch (error) {
      console.error("[v0] Erro ao buscar estatisticas:", error)
    } finally {
      setLoading(false)
    }
  }

  const calculateStats = (saes: SAE[]) => {
    const total = saes.length
    const abertos = saes.filter((s) => s.status === "aberto").length
    const emTratativa = saes.filter((s) => s.status === "em_tratativa").length
    const concluidos = saes.filter((s) => s.status === "concluido").length
    const eficiencia = total > 0 ? Math.round((concluidos / total) * 100 * 10) / 10 : 0

    // Calcular gargalos por setor
    const setoresCount: { [key: string]: number } = {}
    saes
      .filter((s) => s.status !== "concluido")
      .forEach((sae) => {
        const setor = sae.setor || "Nao especificado"
        setoresCount[setor] = (setoresCount[setor] || 0) + 1
      })

    const gargalos = Object.entries(setoresCount)
      .map(([setor, count]) => ({ setor, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 3)

    setStats({ total, abertos, emTratativa, concluidos, eficiencia, gargalos })
  }

  const handleSignOut = async () => {
    try {
      await signOut()
    } catch (error) {
      console.error("Erro ao sair:", error)
      window.location.href = "/auth/login"
    }
  }

  const maxGargalo = stats.gargalos.length > 0 ? Math.max(...stats.gargalos.map((g) => g.count)) : 1

  return (
    <div className="min-h-screen px-4 py-6">
      {/* Header */}
      <div className="mb-6 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <button
            onClick={() => onNavigate("role-selection")}
            className="flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-white transition-colors hover:bg-white/20"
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
                {profile?.first_name} {profile?.last_name} - <span className="capitalize">{profile?.role}</span>
              </p>
            </div>
          </div>
        </div>
        <div className="flex gap-2">
          <button className="flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-white transition-colors hover:bg-white/20">
            <Bell className="h-5 w-5" />
          </button>
          <button
            onClick={handleSignOut}
            className="flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-white transition-colors hover:bg-red-500/20"
            title="Sair"
          >
            <LogOut className="h-5 w-5" />
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="mb-6 grid grid-cols-2 gap-3 md:grid-cols-4">
        {/* Ocorrencias */}
        <div className="rounded-2xl border border-white/10 bg-white/5 p-4 backdrop-blur-sm">
          <div className="mb-2 flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#2563eb]/20">
              <FileText className="h-4 w-4 text-[#2563eb]" />
            </div>
            <span className="text-xs uppercase tracking-wider text-[#94a3b8]">Ocorrencias</span>
          </div>
          {loading ? (
            <Loader2 className="h-6 w-6 animate-spin text-[#2563eb]" />
          ) : (
            <>
              <p className="text-3xl font-bold text-white">{stats.total}</p>
              <p className="text-xs text-[#64748b]">Total de SAEs</p>
            </>
          )}
        </div>

        {/* Abertos */}
        <div className="rounded-2xl border border-white/10 bg-white/5 p-4 backdrop-blur-sm">
          <div className="mb-2 flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#ef4444]/20">
              <AlertTriangle className="h-4 w-4 text-[#ef4444]" />
            </div>
            <span className="text-xs uppercase tracking-wider text-[#94a3b8]">Abertos</span>
          </div>
          {loading ? (
            <Loader2 className="h-6 w-6 animate-spin text-[#ef4444]" />
          ) : (
            <>
              <p className="text-3xl font-bold text-white">{stats.abertos}</p>
              <p className="text-xs text-[#64748b]">Aguardando</p>
            </>
          )}
        </div>

        {/* Em Tratativa */}
        <div className="rounded-2xl border border-white/10 bg-white/5 p-4 backdrop-blur-sm">
          <div className="mb-2 flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#f59e0b]/20">
              <RotateCcw className="h-4 w-4 text-[#f59e0b]" />
            </div>
            <span className="text-xs uppercase tracking-wider text-[#94a3b8]">Em Tratativa</span>
          </div>
          {loading ? (
            <Loader2 className="h-6 w-6 animate-spin text-[#f59e0b]" />
          ) : (
            <>
              <p className="text-3xl font-bold text-white">{stats.emTratativa}</p>
              <p className="text-xs text-[#64748b]">Em andamento</p>
            </>
          )}
        </div>

        {/* Eficiencia */}
        <div className="rounded-2xl border border-white/10 bg-white/5 p-4 backdrop-blur-sm">
          <div className="mb-2 flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#22c55e]/20">
              <Target className="h-4 w-4 text-[#22c55e]" />
            </div>
            <span className="text-xs uppercase tracking-wider text-[#94a3b8]">Eficiencia</span>
          </div>
          {loading ? (
            <Loader2 className="h-6 w-6 animate-spin text-[#22c55e]" />
          ) : (
            <>
              <p className="text-3xl font-bold text-white">{stats.eficiencia}%</p>
              <p className="text-xs text-[#64748b]">{stats.concluidos} concluidos</p>
            </>
          )}
        </div>
      </div>

      {/* Gargalos */}
      <div className="mb-6 rounded-2xl border border-white/10 bg-white/5 p-4 backdrop-blur-sm">
        <h3 className="mb-4 text-sm font-semibold uppercase tracking-wider text-white">Gargalos</h3>
        {loading ? (
          <div className="flex justify-center py-4">
            <Loader2 className="h-6 w-6 animate-spin text-[#2563eb]" />
          </div>
        ) : stats.gargalos.length > 0 ? (
          <div className="space-y-3">
            {stats.gargalos.map((gargalo) => (
              <div key={gargalo.setor} className="flex items-center justify-between">
                <span className="text-sm text-[#94a3b8]">{gargalo.setor}</span>
                <div className="flex flex-1 items-center gap-3 px-4">
                  <div className="h-2 flex-1 overflow-hidden rounded-full bg-white/10">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-[#2563eb] to-[#60a5fa]"
                      style={{ width: `${(gargalo.count / maxGargalo) * 100}%` }}
                    />
                  </div>
                </div>
                <span className="text-sm font-semibold text-white">
                  {gargalo.count} {gargalo.count === 1 ? "OCORRENCIA" : "OCORRENCIAS"}
                </span>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-center text-sm text-[#64748b]">Nenhum gargalo identificado</p>
        )}
      </div>

      {/* Dashboard de Analises */}
      <button
        onClick={() => onNavigate("analytics")}
        className="mb-6 w-full rounded-2xl border border-white/10 bg-white/5 p-4 backdrop-blur-sm transition-colors hover:bg-white/10 text-left"
      >
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#1e3a5f]">
            <BarChart3 className="h-6 w-6 text-[#60a5fa]" />
          </div>
          <div>
            <h3 className="font-semibold text-white">Dashboard de Analises</h3>
            <p className="text-sm text-[#94a3b8]">Visualize graficos e indicadores de desempenho em tempo real</p>
          </div>
        </div>
      </button>

      {/* Quick Access Cards */}
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <button
          onClick={() => onNavigate("manage-saes")}
          className="flex flex-col items-start rounded-2xl border border-white/10 bg-white/5 p-4 backdrop-blur-sm transition-colors hover:bg-white/10"
        >
          <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-[#2563eb]/20">
            <FileText className="h-6 w-6 text-[#2563eb]" />
          </div>
          <h4 className="font-semibold text-white">Gerenciar SAEs</h4>
          <p className="text-xs text-[#94a3b8]">Controle completo de SAEs</p>
        </button>

        <button
          onClick={() => onNavigate("products")}
          className="flex flex-col items-start rounded-2xl border border-white/10 bg-white/5 p-4 backdrop-blur-sm transition-colors hover:bg-white/10"
        >
          <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-[#a855f7]/20">
            <Box className="h-6 w-6 text-[#a855f7]" />
          </div>
          <h4 className="font-semibold text-white">Produtos</h4>
          <p className="text-xs text-[#94a3b8]">Cadastro de produtos</p>
        </button>

        <button
          onClick={() => onNavigate("sectors")}
          className="flex flex-col items-start rounded-2xl border border-white/10 bg-white/5 p-4 backdrop-blur-sm transition-colors hover:bg-white/10"
        >
          <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-[#ef4444]/20">
            <Building2 className="h-6 w-6 text-[#ef4444]" />
          </div>
          <h4 className="font-semibold text-white">Setores</h4>
          <p className="text-xs text-[#94a3b8]">Cadastro de setores</p>
        </button>

        <button
          onClick={() => onNavigate("lines")}
          className="flex flex-col items-start rounded-2xl border border-white/10 bg-white/5 p-4 backdrop-blur-sm transition-colors hover:bg-white/10"
        >
          <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-[#60a5fa]/20">
            <Factory className="h-6 w-6 text-[#60a5fa]" />
          </div>
          <h4 className="font-semibold text-white">Linhas</h4>
          <p className="text-xs text-[#94a3b8]">Linhas de producao</p>
        </button>

        {canManageUsers && (
          <button
            onClick={() => onNavigate("users")}
            className="flex flex-col items-start rounded-2xl border border-white/10 bg-white/5 p-4 backdrop-blur-sm transition-colors hover:bg-white/10"
          >
            <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-[#f59e0b]/20">
              <Users className="h-6 w-6 text-[#f59e0b]" />
            </div>
            <h4 className="font-semibold text-white">Usuarios</h4>
            <p className="text-xs text-[#94a3b8]">Gerenciar usuarios</p>
          </button>
        )}
      </div>
    </div>
  )
}
