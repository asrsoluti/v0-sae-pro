"use client"

import { useState, useEffect } from "react"
import type { Screen } from "@/app/page"
import { ArrowLeft, Plus, Search, Edit, Trash2, Factory, X, Loader2 } from "lucide-react"
import { NotificationToast } from "./notification-toast"
import { useNotification } from "@/hooks/use-notification"

interface LinesManagementProps {
  onNavigate: (screen: Screen) => void
}

interface ProductionLine {
  id: string
  name: string
  capacity?: string
  shift?: string
  sector_id?: string
  sector?: { id: string; name: string }
}

interface Sector {
  id: string
  name: string
}

export function LinesManagement({ onNavigate }: LinesManagementProps) {
  const [searchTerm, setSearchTerm] = useState("")
  const [lines, setLines] = useState<ProductionLine[]>([])
  const [sectors, setSectors] = useState<Sector[]>([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [newLine, setNewLine] = useState({ name: "", capacity: "", shift: "", sector_id: "" })
  const [saving, setSaving] = useState(false)
  const { notification, showSuccess, showError, hideNotification } = useNotification()

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    try {
      const [linesRes, sectorsRes] = await Promise.all([fetch("/api/lines"), fetch("/api/sectors")])

      if (linesRes.ok) {
        const linesData = await linesRes.json()
        setLines(linesData)
      }
      if (sectorsRes.ok) {
        const sectorsData = await sectorsRes.json()
        setSectors(sectorsData)
      }
    } catch (error) {
      console.error("[v0] Erro ao buscar dados:", error)
    } finally {
      setLoading(false)
    }
  }

  const handleAddLine = async () => {
    if (!newLine.name.trim()) {
      showError("Nome da linha é obrigatório")
      return
    }

    setSaving(true)
    try {
      const response = await fetch("/api/lines", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newLine),
      })

      if (response.ok) {
        const data = await response.json()
        setLines([...lines, data])
        setShowModal(false)
        setNewLine({ name: "", capacity: "", shift: "", sector_id: "" })
        showSuccess("Linha cadastrada com sucesso!")
      } else {
        const error = await response.json()
        showError(error.error || "Erro ao cadastrar linha")
      }
    } catch (error) {
      showError("Erro ao cadastrar linha")
    } finally {
      setSaving(false)
    }
  }

  const handleDeleteLine = async (id: string) => {
    try {
      const response = await fetch(`/api/lines?id=${id}`, { method: "DELETE" })
      if (response.ok) {
        setLines(lines.filter((l) => l.id !== id))
        showSuccess("Linha excluída com sucesso!")
      } else {
        showError("Erro ao excluir linha")
      }
    } catch (error) {
      showError("Erro ao excluir linha")
    }
  }

  const filteredLines = lines.filter((line) => line.name?.toLowerCase().includes(searchTerm.toLowerCase()))

  return (
    <div className="min-h-screen px-4 py-6">
      <NotificationToast notification={notification} onClose={hideNotification} />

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
            <h1 className="text-xl font-bold text-white">Linhas de Produção</h1>
            <p className="text-xs text-[#94a3b8]">Cadastro de linhas</p>
          </div>
        </div>
        <button
          onClick={() => setShowModal(true)}
          className="flex items-center gap-2 rounded-xl bg-[#2563eb] px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#1d4ed8]"
        >
          <Plus className="h-4 w-4" />
          Novo
        </button>
      </div>

      {/* Search */}
      <div className="mb-4">
        <div className="relative">
          <Search className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-[#64748b]" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Buscar linha de produção..."
            className="w-full rounded-xl border border-white/10 bg-white/5 py-3 pl-12 pr-4 text-sm text-white placeholder:text-[#64748b] focus:border-[#2563eb] focus:outline-none"
          />
        </div>
      </div>

      {/* Lines List */}
      {loading ? (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="h-8 w-8 animate-spin text-[#2563eb]" />
        </div>
      ) : filteredLines.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-12 text-center">
          <Factory className="mb-4 h-12 w-12 text-[#64748b]" />
          <p className="text-[#94a3b8]">Nenhuma linha cadastrada</p>
          <p className="text-sm text-[#64748b]">Clique em "Novo" para adicionar</p>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredLines.map((line) => (
            <div
              key={line.id}
              className="flex items-center justify-between rounded-2xl border border-white/10 bg-white/5 p-4 backdrop-blur-sm"
            >
              <div className="flex items-center gap-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#60a5fa]/20">
                  <Factory className="h-6 w-6 text-[#60a5fa]" />
                </div>
                <div>
                  <h3 className="font-semibold text-white">{line.name}</h3>
                  <p className="text-sm text-[#94a3b8]">
                    {line.capacity || "Capacidade não definida"} {line.shift && `• ${line.shift}`}
                    {line.sector?.name && ` • ${line.sector.name}`}
                  </p>
                </div>
              </div>
              <div className="flex gap-2">
                <button className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/5 text-[#94a3b8] transition-colors hover:bg-white/10 hover:text-white">
                  <Edit className="h-4 w-4" />
                </button>
                <button
                  onClick={() => handleDeleteLine(line.id)}
                  className="flex h-9 w-9 items-center justify-center rounded-lg bg-red-500/10 text-red-400 transition-colors hover:bg-red-500/20"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal Nova Linha */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
          <div className="mx-4 w-full max-w-md rounded-2xl border border-white/10 bg-[#0d2847] p-6">
            <div className="mb-6 flex items-center justify-between">
              <h2 className="text-lg font-bold text-white">Nova Linha</h2>
              <button
                onClick={() => setShowModal(false)}
                className="flex h-8 w-8 items-center justify-center rounded-lg text-[#94a3b8] hover:bg-white/10"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="space-y-4">
              <div>
                <label className="mb-2 block text-sm text-[#94a3b8]">Nome *</label>
                <input
                  type="text"
                  value={newLine.name}
                  onChange={(e) => setNewLine({ ...newLine, name: e.target.value })}
                  placeholder="Nome da linha"
                  className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-white placeholder:text-[#64748b] focus:border-[#2563eb] focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-2 block text-sm text-[#94a3b8]">Capacidade</label>
                <input
                  type="text"
                  value={newLine.capacity}
                  onChange={(e) => setNewLine({ ...newLine, capacity: e.target.value })}
                  placeholder="Ex: 500 un/dia"
                  className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-white placeholder:text-[#64748b] focus:border-[#2563eb] focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-2 block text-sm text-[#94a3b8]">Turno</label>
                <input
                  type="text"
                  value={newLine.shift}
                  onChange={(e) => setNewLine({ ...newLine, shift: e.target.value })}
                  placeholder="Ex: Manhã/Tarde"
                  className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-white placeholder:text-[#64748b] focus:border-[#2563eb] focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-2 block text-sm text-[#94a3b8]">Setor</label>
                <select
                  value={newLine.sector_id}
                  onChange={(e) => setNewLine({ ...newLine, sector_id: e.target.value })}
                  className="w-full appearance-none rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-white focus:border-[#2563eb] focus:outline-none"
                >
                  <option value="" className="bg-[#0d2847]">
                    Selecione o setor
                  </option>
                  {sectors.map((sector) => (
                    <option key={sector.id} value={sector.id} className="bg-[#0d2847]">
                      {sector.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div className="mt-6 flex gap-3">
              <button
                onClick={() => setShowModal(false)}
                className="flex-1 rounded-xl border border-white/10 py-3 text-sm font-medium text-white transition-colors hover:bg-white/5"
              >
                Cancelar
              </button>
              <button
                onClick={handleAddLine}
                disabled={saving}
                className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#2563eb] py-3 text-sm font-medium text-white transition-colors hover:bg-[#1d4ed8] disabled:opacity-50"
              >
                {saving && <Loader2 className="h-4 w-4 animate-spin" />}
                Salvar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
