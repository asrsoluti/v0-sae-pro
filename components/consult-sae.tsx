"use client"

import { useState } from "react"
import type { Screen } from "@/app/page"
import { ArrowLeft, Search, Filter, Clock, CheckCircle, AlertCircle, Grid3X3 } from "lucide-react"
import { useAuth } from "@/hooks/use-auth"

interface OpenSaeFormProps {
  onNavigate: (screen: Screen) => void
}

const mockSaes = [
  {
    id: "SAE-001",
    produto: "Motor Elétrico 3CV",
    linha: "Linha A",
    status: "aberta",
    data: "08/01/2026",
    relato: "Ruído anormal no eixo do motor",
  },
  {
    id: "SAE-002",
    produto: "Bomba Hidráulica",
    linha: "Linha B",
    status: "em_andamento",
    data: "07/01/2026",
    relato: "Vazamento na vedação",
  },
  {
    id: "SAE-003",
    produto: "Redutor Industrial",
    linha: "Linha A",
    status: "fechada",
    data: "05/01/2026",
    relato: "Desalinhamento detectado",
  },
]

export function ConsultSae({ onNavigate }: OpenSaeFormProps) {
  const { profile } = useAuth()
  const [searchTerm, setSearchTerm] = useState("")

  const getStatusColor = (status: string) => {
    switch (status) {
      case "aberta":
        return "bg-red-500/20 text-red-400"
      case "em_andamento":
        return "bg-yellow-500/20 text-yellow-400"
      case "fechada":
        return "bg-green-500/20 text-green-400"
      default:
        return "bg-gray-500/20 text-gray-400"
    }
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "aberta":
        return <AlertCircle className="h-4 w-4" />
      case "em_andamento":
        return <Clock className="h-4 w-4" />
      case "fechada":
        return <CheckCircle className="h-4 w-4" />
      default:
        return null
    }
  }

  const getStatusLabel = (status: string) => {
    switch (status) {
      case "aberta":
        return "Aberta"
      case "em_andamento":
        return "Em Andamento"
      case "fechada":
        return "Fechada"
      default:
        return status
    }
  }

  const filteredSaes = mockSaes.filter(
    (sae) =>
      sae.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      sae.produto.toLowerCase().includes(searchTerm.toLowerCase()) ||
      sae.relato.toLowerCase().includes(searchTerm.toLowerCase()),
  )

  return (
    <div className="min-h-screen px-4 py-6">
      {/* Header */}
      <div className="mb-6 flex items-center gap-4">
        <button
          onClick={() => onNavigate("operator-menu")}
          className="flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-white transition-colors hover:bg-white/20"
        >
          <ArrowLeft className="h-5 w-5" />
        </button>
        <div className="flex items-center gap-3">
          <Grid3X3 className="h-6 w-6 text-[#2563eb]" />
          <div>
            <h1 className="text-xl font-bold text-white">Consultar SAE</h1>
            <p className="text-xs text-[#94a3b8]">
              {profile?.first_name ? `${profile.first_name} - ${profile.role}` : "Pesquisar e visualizar registros"}
            </p>
          </div>
        </div>
      </div>

      {/* Search */}
      <div className="mx-auto mb-6 max-w-lg">
        <div className="flex gap-2">
          <div className="relative flex-1">
            <Search className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-[#64748b]" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Buscar por ID, produto ou descrição..."
              className="w-full rounded-xl border border-white/10 bg-white/5 py-3 pl-12 pr-4 text-sm text-white placeholder:text-[#64748b] focus:border-[#2563eb] focus:outline-none"
            />
          </div>
          <button className="flex h-12 w-12 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-[#94a3b8] transition-colors hover:bg-white/10">
            <Filter className="h-5 w-5" />
          </button>
        </div>
      </div>

      {/* SAE List */}
      <div className="mx-auto max-w-lg space-y-3">
        {filteredSaes.map((sae) => (
          <div
            key={sae.id}
            className="rounded-2xl border border-white/10 bg-white/5 p-4 backdrop-blur-sm transition-colors hover:bg-white/10"
          >
            <div className="mb-2 flex items-center justify-between">
              <span className="font-mono text-sm font-semibold text-[#60a5fa]">{sae.id}</span>
              <span
                className={`flex items-center gap-1 rounded-full px-2 py-1 text-xs font-medium ${getStatusColor(
                  sae.status,
                )}`}
              >
                {getStatusIcon(sae.status)}
                {getStatusLabel(sae.status)}
              </span>
            </div>
            <h3 className="mb-1 font-semibold text-white">{sae.produto}</h3>
            <p className="mb-2 text-sm text-[#94a3b8]">{sae.relato}</p>
            <div className="flex items-center justify-between text-xs text-[#64748b]">
              <span>{sae.linha}</span>
              <span>{sae.data}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
