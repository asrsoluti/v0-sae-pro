"use client"

import { useState } from "react"
import type { Screen } from "@/app/page"
import { ArrowLeft, Download, TrendingUp, TrendingDown, Minus } from "lucide-react"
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

const saesPorMes = [
  { mes: "Jul", abertas: 12, fechadas: 10 },
  { mes: "Ago", abertas: 19, fechadas: 15 },
  { mes: "Set", abertas: 15, fechadas: 18 },
  { mes: "Out", abertas: 22, fechadas: 20 },
  { mes: "Nov", abertas: 18, fechadas: 16 },
  { mes: "Dez", abertas: 25, fechadas: 22 },
  { mes: "Jan", abertas: 8, fechadas: 5 },
]

const saesPorSetor = [
  { name: "Montagem", value: 35, color: "#2563eb" },
  { name: "Qualidade", value: 25, color: "#22c55e" },
  { name: "Engenharia", value: 20, color: "#f59e0b" },
  { name: "Produção", value: 15, color: "#ef4444" },
  { name: "Outros", value: 5, color: "#8b5cf6" },
]

const tempoMedioResolucao = [
  { mes: "Jul", dias: 5.2 },
  { mes: "Ago", dias: 4.8 },
  { mes: "Set", dias: 4.5 },
  { mes: "Out", dias: 4.2 },
  { mes: "Nov", dias: 3.9 },
  { mes: "Dez", dias: 3.5 },
  { mes: "Jan", dias: 3.2 },
]

const eficienciaPorLinha = [
  { linha: "Linha A", eficiencia: 92 },
  { linha: "Linha B", eficiencia: 88 },
  { linha: "Linha C", eficiencia: 95 },
  { linha: "Linha D", eficiencia: 78 },
  { linha: "Linha E", eficiencia: 85 },
]

const topProblemas = [
  { problema: "Ruído anormal", quantidade: 15, tendencia: "up" },
  { problema: "Vazamento", quantidade: 12, tendencia: "down" },
  { problema: "Desalinhamento", quantidade: 10, tendencia: "stable" },
  { problema: "Vibração excessiva", quantidade: 8, tendencia: "up" },
  { problema: "Aquecimento", quantidade: 6, tendencia: "down" },
]

export function AnalyticsDashboard({ onNavigate }: AnalyticsDashboardProps) {
  const [periodo, setPeriodo] = useState("7d")

  const getTendenciaIcon = (tendencia: string) => {
    switch (tendencia) {
      case "up":
        return <TrendingUp className="h-4 w-4 text-red-400" />
      case "down":
        return <TrendingDown className="h-4 w-4 text-green-400" />
      default:
        return <Minus className="h-4 w-4 text-yellow-400" />
    }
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
            <h1 className="text-xl font-bold text-white">Dashboard de Análises</h1>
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
              Últimos 7 dias
            </option>
            <option value="30d" className="bg-[#0d2847]">
              Últimos 30 dias
            </option>
            <option value="90d" className="bg-[#0d2847]">
              Últimos 90 dias
            </option>
            <option value="1y" className="bg-[#0d2847]">
              Último ano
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
          <p className="text-2xl font-bold text-white">127</p>
          <p className="flex items-center gap-1 text-xs text-green-400">
            <TrendingUp className="h-3 w-3" /> +8% vs mês anterior
          </p>
        </div>
        <div className="rounded-2xl border border-white/10 bg-white/5 p-4 backdrop-blur-sm">
          <p className="text-xs uppercase tracking-wider text-[#94a3b8]">Taxa Resolução</p>
          <p className="text-2xl font-bold text-white">94.2%</p>
          <p className="flex items-center gap-1 text-xs text-green-400">
            <TrendingUp className="h-3 w-3" /> +2.5%
          </p>
        </div>
        <div className="rounded-2xl border border-white/10 bg-white/5 p-4 backdrop-blur-sm">
          <p className="text-xs uppercase tracking-wider text-[#94a3b8]">Tempo Médio</p>
          <p className="text-2xl font-bold text-white">3.2 dias</p>
          <p className="flex items-center gap-1 text-xs text-green-400">
            <TrendingDown className="h-3 w-3" /> -0.3 dias
          </p>
        </div>
        <div className="rounded-2xl border border-white/10 bg-white/5 p-4 backdrop-blur-sm">
          <p className="text-xs uppercase tracking-wider text-[#94a3b8]">Pendentes</p>
          <p className="text-2xl font-bold text-white">8</p>
          <p className="flex items-center gap-1 text-xs text-yellow-400">
            <Minus className="h-3 w-3" /> Estável
          </p>
        </div>
      </div>

      {/* Charts Grid */}
      <div className="mb-6 grid gap-4 md:grid-cols-2">
        {/* SAEs por Mês */}
        <div className="rounded-2xl border border-white/10 bg-white/5 p-4 backdrop-blur-sm">
          <h3 className="mb-4 text-sm font-semibold text-white">SAEs Abertas vs Fechadas</h3>
          <div className="h-64">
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
          </div>
        </div>

        {/* SAEs por Setor */}
        <div className="rounded-2xl border border-white/10 bg-white/5 p-4 backdrop-blur-sm">
          <h3 className="mb-4 text-sm font-semibold text-white">Distribuição por Setor</h3>
          <div className="h-64">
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
          </div>
        </div>

        {/* Tempo Médio de Resolução */}
        <div className="rounded-2xl border border-white/10 bg-white/5 p-4 backdrop-blur-sm">
          <h3 className="mb-4 text-sm font-semibold text-white">Tempo Médio de Resolução (dias)</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={tempoMedioResolucao}>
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
                <Area type="monotone" dataKey="dias" stroke="#60a5fa" fill="url(#colorDias)" strokeWidth={2} />
                <defs>
                  <linearGradient id="colorDias" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#60a5fa" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#60a5fa" stopOpacity={0} />
                  </linearGradient>
                </defs>
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Eficiência por Linha */}
        <div className="rounded-2xl border border-white/10 bg-white/5 p-4 backdrop-blur-sm">
          <h3 className="mb-4 text-sm font-semibold text-white">Eficiência por Linha (%)</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={eficienciaPorLinha} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="#1e3a5f" />
                <XAxis type="number" stroke="#64748b" fontSize={12} domain={[0, 100]} />
                <YAxis dataKey="linha" type="category" stroke="#64748b" fontSize={12} width={70} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#0d2847",
                    border: "1px solid rgba(255,255,255,0.1)",
                    borderRadius: "12px",
                    color: "#fff",
                  }}
                />
                <Bar
                  dataKey="eficiencia"
                  fill="#22c55e"
                  radius={[0, 4, 4, 0]}
                  background={{ fill: "rgba(255,255,255,0.05)" }}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Top Problemas */}
      <div className="rounded-2xl border border-white/10 bg-white/5 p-4 backdrop-blur-sm">
        <h3 className="mb-4 text-sm font-semibold text-white">Top 5 Problemas Recorrentes</h3>
        <div className="space-y-3">
          {topProblemas.map((item, index) => (
            <div key={item.problema} className="flex items-center gap-4">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/5 text-sm font-bold text-[#60a5fa]">
                {index + 1}
              </span>
              <div className="flex-1">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-white">{item.problema}</span>
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-semibold text-white">{item.quantidade}</span>
                    {getTendenciaIcon(item.tendencia)}
                  </div>
                </div>
                <div className="mt-1 h-2 overflow-hidden rounded-full bg-white/10">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[#2563eb] to-[#60a5fa]"
                    style={{ width: `${(item.quantidade / 15) * 100}%` }}
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
