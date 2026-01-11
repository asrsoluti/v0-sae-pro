"use client"

import { useState, useEffect } from "react"
import { ArrowLeft, Search, Filter, Clock, CheckCircle, AlertCircle, Edit, Eye, Loader2, FileX } from "lucide-react"

interface ManageSaesProps {
  onNavigate: (screen: string, data?: { saeId?: string }) => void
}

interface SAE {
  id: string
  relato_tecnico: string
  ordem_producao?: string
  status: string
  created_at: string
  linha_producao?: string
  produto?: string
  setor?: string
  operator?: { id: string; first_name: string; last_name: string }
}

export function ManageSaes({ onNavigate }: ManageSaesProps) {
  const [searchTerm, setSearchTerm] = useState("")
  const [filterStatus, setFilterStatus] = useState<string>("todos")
  const [saes, setSaes] = useState<SAE[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchSaes()
  }, [])

  const fetchSaes = async () => {
    try {
      const response = await fetch("/api/saes")
      if (response.ok) {
        const data = await response.json()
        setSaes(data)
      }
    } catch (error) {
      console.error("[v0] Erro ao buscar SAEs:", error)
    } finally {
      setLoading(false)
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "aberto":
        return "bg-red-500/20 text-red-400 border-red-500/30"
      case "em_tratativa":
        return "bg-yellow-500/20 text-yellow-400 border-yellow-500/30"
      case "concluido":
        return "bg-green-500/20 text-green-400 border-green-500/30"
      default:
        return "bg-gray-500/20 text-gray-400 border-gray-500/30"
    }
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "aberto":
        return <AlertCircle className="h-4 w-4" />
      case "em_tratativa":
        return <Clock className="h-4 w-4" />
      case "concluido":
        return <CheckCircle className="h-4 w-4" />
      default:
        return null
    }
  }

  const getStatusLabel = (status: string) => {
    switch (status) {
      case "aberto":
        return "Aberto"
      case "em_tratativa":
        return "Em Tratativa"
      case "concluido":
        return "Concluído"
      default:
        return status
    }
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("pt-BR")
  }

  const filteredSaes = saes.filter((sae) => {
    const matchesSearch =
      sae.id?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      sae.produto?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      sae.relato_tecnico?.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesFilter = filterStatus === "todos" || sae.status === filterStatus
    return matchesSearch && matchesFilter
  })

  return (
    <div className="min-h-screen px-4 py-6">
      {/* Header */}
      <div className="mb-6 flex items-center gap-4">
        <button
          onClick={() => onNavigate("manager-dashboard")}
          className="flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-white transition-colors hover:bg-white/20"
        >
          <ArrowLeft className="h-5 w-5" />
        </button>
        <div>
          <h1 className="text-xl font-bold text-white">Gerenciar SAEs</h1>
          <p className="text-xs text-[#94a3b8]">Controle completo de SAEs</p>
        </div>
      </div>

      {/* Search and Filter */}
      <div className="mb-4 flex flex-col gap-3 sm:flex-row">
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
        <div className="flex gap-2">
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="appearance-none rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white focus:border-[#2563eb] focus:outline-none"
          >
            <option value="todos" className="bg-[#0d2847]">
              Todos
            </option>
            <option value="aberto" className="bg-[#0d2847]">
              Aberto
            </option>
            <option value="em_tratativa" className="bg-[#0d2847]">
              Em Tratativa
            </option>
            <option value="concluido" className="bg-[#0d2847]">
              Concluído
            </option>
          </select>
          <button className="flex h-12 w-12 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-[#94a3b8] transition-colors hover:bg-white/10">
            <Filter className="h-5 w-5" />
          </button>
        </div>
      </div>

      {/* SAE List */}
      {loading ? (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="h-8 w-8 animate-spin text-[#2563eb]" />
        </div>
      ) : filteredSaes.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-12 text-center">
          <FileX className="mb-4 h-12 w-12 text-[#64748b]" />
          <p className="text-[#94a3b8]">Nenhuma SAE encontrada</p>
          <p className="text-sm text-[#64748b]">Ajuste os filtros ou aguarde novas aberturas</p>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredSaes.map((sae) => (
            <div key={sae.id} className="rounded-2xl border border-white/10 bg-white/5 p-4 backdrop-blur-sm">
              <div className="mb-3 flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <span className="font-mono text-sm font-semibold text-[#60a5fa]">
                    {sae.id.slice(0, 8).toUpperCase()}
                  </span>
                  <span
                    className={`flex items-center gap-1 rounded-full border px-2 py-1 text-xs font-medium ${getStatusColor(
                      sae.status,
                    )}`}
                  >
                    {getStatusIcon(sae.status)}
                    {getStatusLabel(sae.status)}
                  </span>
                </div>
              </div>
              <h3 className="mb-1 font-semibold text-white">{sae.produto || "Produto não especificado"}</h3>
              <p className="mb-3 text-sm text-[#94a3b8] line-clamp-2">{sae.relato_tecnico}</p>
              <div className="mb-3 flex flex-wrap gap-2 text-xs text-[#64748b]">
                {sae.linha_producao && <span className="rounded-full bg-white/5 px-2 py-1">{sae.linha_producao}</span>}
                {sae.setor && <span className="rounded-full bg-white/5 px-2 py-1">{sae.setor}</span>}
                {sae.ordem_producao && (
                  <span className="rounded-full bg-white/5 px-2 py-1">OP: {sae.ordem_producao}</span>
                )}
                {sae.operator && (
                  <span className="rounded-full bg-white/5 px-2 py-1">
                    {sae.operator.first_name} {sae.operator.last_name}
                  </span>
                )}
              </div>
              <div className="flex items-center justify-between">
                <span className="text-xs text-[#64748b]">{formatDate(sae.created_at)}</span>
                <div className="flex gap-2">
                  <button
                    onClick={() => onNavigate("sae-detail", { saeId: sae.id })}
                    className="flex items-center gap-1 rounded-lg bg-white/5 px-3 py-1.5 text-xs text-[#94a3b8] transition-colors hover:bg-white/10"
                  >
                    <Eye className="h-3 w-3" />
                    Ver
                  </button>
                  <button
                    onClick={() => onNavigate("edit-sae", { saeId: sae.id })}
                    className="flex items-center gap-1 rounded-lg bg-[#2563eb]/20 px-3 py-1.5 text-xs text-[#60a5fa] transition-colors hover:bg-[#2563eb]/30"
                  >
                    <Edit className="h-3 w-3" />
                    Editar
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
