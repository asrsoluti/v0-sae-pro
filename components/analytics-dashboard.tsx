"use client"

import { useState, useEffect } from "react"
import type { Screen } from "@/app/page"
import { ArrowLeft, Download, TrendingUp, TrendingDown, Minus, Loader2 } from "lucide-react"
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
  Area,
  AreaChart,
} from "recharts"

interface AnalyticsDashboardProps {
  onNavigate: (screen: Screen) => void
}

interface SAE {
  id: string
  status: string
  setor?: string
  linha_producao?: string
  created_at: string
  updated_at?: string
}

const COLORS = ["#2563eb", "#22c55e", "#f59e0b", "#ef4444", "#8b5cf6"]

export function AnalyticsDashboard({ onNavigate }: AnalyticsDashboardProps) {
  const [periodo, setPeriodo] = useState("30d")
  const [loading, setLoading] = useState(true)
  const [saes, setSaes] = useState<SAE[]>([])
  const [stats, setStats] = useState({
    total: 0,
    abertos: 0,
    emTratativa: 0,
    concluidos: 0,
    taxaResolucao: 0,
  })

  useEffect(() => {
    fetchData()
  }, [periodo])

  const fetchData = async () => {
    try {
      setLoading(true)
      const response = await fetch("/api/saes")
      if (response.ok) {
        const data = await response.json()
        setSaes(data)
        calculateStats(data)
      }
    } catch (error) {
      console.error("[v0] Erro ao buscar dados:", error)
    } finally {
      setLoading(false)
    }
  }

  const calculateStats = (data: SAE[]) => {
    const total = data.length
    const abertos = data.filter((s) => s.status === "aberto").length
    const emTratativa = data.filter((s) => s.status === "em_tratativa").length
    const concluidos = data.filter((s) => s.status === "concluido").length
    const taxaResolucao = total > 0 ? Math.round((concluidos / total) * 100 * 10) / 10 : 0

    setStats({ total, abertos, emTratativa, concluidos, taxaResolucao })
  }

  // Agrupar SAEs por mes
  const getSaesPorMes = () => {
    const meses: { [key: string]: { mes: string; abertas: number; fechadas: number } } = {}
    const monthNames = ["Jan", "Fev", "Mar", "Abr", "Mai", "Jun", "Jul", "Ago", "Set", "Out", "Nov", "Dez"]

    saes.forEach((sae) => {
      const date = new Date(sae.created_at)
      const key = `${date.getFullYear()}-${date.getMonth()}`
      const mesName = monthNames[date.getMonth()]

      if (!meses[key]) {
        meses[key] = { mes: mesName, abertas: 0, fechadas: 0 }
      }
      meses[key].abertas++
      if (sae.status === "concluido") {
        meses[key].fechadas++
      }
    })

    return Object.values(meses).slice(-6)
  }

  // Agrupar SAEs por setor
  const getSaesPorSetor = () => {
    const setores: { [key: string]: number } = {}

    saes.forEach((sae) => {
      const setor = sae.setor || "Não especificado"
      setores[setor] = (setores[setor] || 0) + 1
    })

    return Object.entries(setores)
      .map(([name, value], index) => ({
        name,
        value,
        color: COLORS[index % COLORS.length],
      }))
      .slice(0, 5)
  }

  // Agrupar SAEs por linha
  const getSaesPorLinha = () => {
    const linhas: { [key: string]: number } = {}

    saes.forEach((sae) => {
      const linha = sae.linha_producao || "Não especificada"
      linhas[linha] = (linhas[linha] || 0) + 1
    })

    return Object.entries(linhas)
      .map(([linha, total]) => ({
        linha,
        total,
      }))
      .slice(0, 5)
  }

  const saesPorMes = getSaesPorMes()
  const saesPorSetor = getSaesPorSetor()
  const saesPorLinha = getSaesPorLinha()

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-[#2563eb]" />
      </div>
    )
  }

  return (
    <div className="min-h-screen px-4 py-6">
      {/* Header */}
      <div className="mb-6 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <button
            onClick={() => onNavigate("manager-dashboard")}
            className="flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-white transition-colors hover:bg-white/20"
          >
            <ArrowLeft className="h-5 w-5" />
          </button>
          <div>
            <h1 className="text-xl font-bold text-white">Dashboard de Analises</h1>
            <p className="text-xs text-[#94a3b8]">Indicadores de desempenho em tempo real</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <select
            value={periodo}
            onChange={(e) => setPeriodo(e.target.value)}
            className="rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm text-white focus:border-[#2563eb] focus:outline-none"
          >
            <option value="7d" className="bg-[#0d2847]">
              Ultimos 7 dias
            </option>
            <option value="30d" className="bg-[#0d2847]">
              Ultimos 30 dias
            </option>
            <option value="90d" className="bg-[#0d2847]">
              Ultimos 90 dias
            </option>
            <option value="1y" className="bg-[#0d2847]">
              Ultimo ano
            </option>
          </select>
          <button className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-[#94a3b8] transition-colors hover:bg-white/10">
            <Download className="h-5 w-5" />
          </button>
        </div>
      </div>

      {/* KPIs Resumo */}
      <div className="mb-6 grid grid-cols-2 gap-3 md:grid-cols-4">
        <div className="rounded-2xl border border-white/10 bg-white/5 p-4 backdrop-blur-sm">
          <p className="text-xs uppercase tracking-wider text-[#94a3b8]">Total SAEs</p>
          <p className="text-2xl font-bold text-white">{stats.total}</p>
          <p className="text-xs text-[#64748b]">Registros no sistema</p>
        </div>
        <div className="rounded-2xl border border-white/10 bg-white/5 p-4 backdrop-blur-sm">
          <p className="text-xs uppercase tracking-wider text-[#94a3b8]">Taxa Resolucao</p>
          <p className="text-2xl font-bold text-white">{stats.taxaResolucao}%</p>
          <p className="flex items-center gap-1 text-xs text-green-400">
            <TrendingUp className="h-3 w-3" /> SAEs concluidas
          </p>
        </div>
        <div className="rounded-2xl border border-white/10 bg-white/5 p-4 backdrop-blur-sm">
          <p className="text-xs uppercase tracking-wider text-[#94a3b8]">Em Tratativa</p>
          <p className="text-2xl font-bold text-yellow-400">{stats.emTratativa}</p>
          <p className="text-xs text-[#64748b]">Em andamento</p>
        </div>
        <div className="rounded-2xl border border-white/10 bg-white/5 p-4 backdrop-blur-sm">
          <p className="text-xs uppercase tracking-wider text-[#94a3b8]">Abertos</p>
          <p className="text-2xl font-bold text-red-400">{stats.abertos}</p>
          <p className="text-xs text-[#64748b]">Aguardando tratativa</p>
        </div>
      </div>

      {/* Charts Grid */}
      <div className="mb-6 grid gap-4 md:grid-cols-2">
        {/* SAEs por Mes */}
        <div className="rounded-2xl border border-white/10 bg-white/5 p-4 backdrop-blur-sm">
          <h3 className="mb-4 text-sm font-semibold text-white">SAEs Abertas vs Fechadas</h3>
          <div className="h-64">
            {saesPorMes.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={saesPorMes}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e3a5f" />
                  <XAxis dataKey="mes" stroke="#64748b" fontSize={12} />
                  <YAxis stroke="#64748b" fontSize={12} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#0d2847",
                      border: "1px solid rgba(255,255,255,0.1)",
                      borderRadius: "12px",
                      color: "#fff",
                    }}
                  />
                  <Legend />
                  <Bar dataKey="abertas" name="Abertas" fill="#ef4444" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="fechadas" name="Fechadas" fill="#22c55e" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex h-full items-center justify-center text-[#64748b]">
                Sem dados disponiveis
              </div>
            )}
          </div>
        </div>

        {/* SAEs por Setor */}
        <div className="rounded-2xl border border-white/10 bg-white/5 p-4 backdrop-blur-sm">
          <h3 className="mb-4 text-sm font-semibold text-white">Distribuicao por Setor</h3>
          <div className="h-64">
            {saesPorSetor.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={saesPorSetor}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={5}
                    dataKey="value"
                    label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                    labelLine={false}
                  >
                    {saesPorSetor.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#0d2847",
                      border: "1px solid rgba(255,255,255,0.1)",
                      borderRadius: "12px",
                      color: "#fff",
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex h-full items-center justify-center text-[#64748b]">
                Sem dados disponiveis
              </div>
            )}
          </div>
        </div>

        {/* Status Overview */}
        <div className="rounded-2xl border border-white/10 bg-white/5 p-4 backdrop-blur-sm">
          <h3 className="mb-4 text-sm font-semibold text-white">Distribuicao por Status</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={[
                    { name: "Abertos", value: stats.abertos, color: "#ef4444" },
                    { name: "Em Tratativa", value: stats.emTratativa, color: "#f59e0b" },
                    { name: "Concluidos", value: stats.concluidos, color: "#22c55e" },
                  ]}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  labelLine={false}
                >
                  <Cell fill="#ef4444" />
                  <Cell fill="#f59e0b" />
                  <Cell fill="#22c55e" />
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#0d2847",
                    border: "1px solid rgba(255,255,255,0.1)",
                    borderRadius: "12px",
                    color: "#fff",
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* SAEs por Linha */}
        <div className="rounded-2xl border border-white/10 bg-white/5 p-4 backdrop-blur-sm">
          <h3 className="mb-4 text-sm font-semibold text-white">SAEs por Linha de Producao</h3>
          <div className="h-64">
            {saesPorLinha.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={saesPorLinha} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e3a5f" />
                  <XAxis type="number" stroke="#64748b" fontSize={12} />
                  <YAxis dataKey="linha" type="category" stroke="#64748b" fontSize={12} width={100} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#0d2847",
                      border: "1px solid rgba(255,255,255,0.1)",
                      borderRadius: "12px",
                      color: "#fff",
                    }}
                  />
                  <Bar
                    dataKey="total"
                    fill="#2563eb"
                    radius={[0, 4, 4, 0]}
                    background={{ fill: "rgba(255,255,255,0.05)" }}
                  />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex h-full items-center justify-center text-[#64748b]">
                Sem dados disponiveis
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Resumo Detalhado */}
      <div className="rounded-2xl border border-white/10 bg-white/5 p-4 backdrop-blur-sm">
        <h3 className="mb-4 text-sm font-semibold text-white">Resumo Detalhado</h3>
        <div className="grid gap-4 md:grid-cols-3">
          <div className="rounded-xl bg-white/5 p-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-red-500/20">
                <TrendingUp className="h-5 w-5 text-red-400" />
              </div>
              <div>
                <p className="text-xs text-[#94a3b8]">SAEs Abertas</p>
                <p className="text-xl font-bold text-white">{stats.abertos}</p>
              </div>
            </div>
          </div>
          <div className="rounded-xl bg-white/5 p-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-yellow-500/20">
                <Minus className="h-5 w-5 text-yellow-400" />
              </div>
              <div>
                <p className="text-xs text-[#94a3b8]">Em Tratativa</p>
                <p className="text-xl font-bold text-white">{stats.emTratativa}</p>
              </div>
            </div>
          </div>
          <div className="rounded-xl bg-white/5 p-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-green-500/20">
                <TrendingDown className="h-5 w-5 text-green-400" />
              </div>
              <div>
                <p className="text-xs text-[#94a3b8]">Concluidos</p>
                <p className="text-xl font-bold text-white">{stats.concluidos}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
