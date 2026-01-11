"use client"

import { useState, useEffect } from "react"
import type { Screen } from "@/app/page"
import { ArrowLeft, Plus, Search, Edit, Trash2, Building2, X, Loader2 } from "lucide-react"
import { NotificationToast } from "./notification-toast"
import { useNotification } from "@/hooks/use-notification"

interface SectorsManagementProps {
  onNavigate: (screen: Screen) => void
}

interface Sector {
  id: string
  name: string
  responsible?: string
  email?: string
}

export function SectorsManagement({ onNavigate }: SectorsManagementProps) {
  const [searchTerm, setSearchTerm] = useState("")
  const [sectors, setSectors] = useState<Sector[]>([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [newSector, setNewSector] = useState({ name: "", responsible: "", email: "" })
  const [saving, setSaving] = useState(false)
  const { notification, showSuccess, showError, hideNotification } = useNotification()

  useEffect(() => {
    fetchSectors()
  }, [])

  const fetchSectors = async () => {
    try {
      const response = await fetch("/api/sectors")
      if (response.ok) {
        const data = await response.json()
        setSectors(data)
      }
    } catch (error) {
      console.error("[v0] Erro ao buscar setores:", error)
    } finally {
      setLoading(false)
    }
  }

  const handleAddSector = async () => {
    if (!newSector.name.trim()) {
      showError("Nome do setor é obrigatório")
      return
    }

    setSaving(true)
    try {
      const response = await fetch("/api/sectors", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newSector),
      })

      if (response.ok) {
        const data = await response.json()
        setSectors([...sectors, data])
        setShowModal(false)
        setNewSector({ name: "", responsible: "", email: "" })
        showSuccess("Setor cadastrado com sucesso!")
      } else {
        const error = await response.json()
        showError(error.error || "Erro ao cadastrar setor")
      }
    } catch (error) {
      showError("Erro ao cadastrar setor")
    } finally {
      setSaving(false)
    }
  }

  const handleDeleteSector = async (id: string) => {
    try {
      const response = await fetch(`/api/sectors?id=${id}`, { method: "DELETE" })
      if (response.ok) {
        setSectors(sectors.filter((s) => s.id !== id))
        showSuccess("Setor excluído com sucesso!")
      } else {
        showError("Erro ao excluir setor")
      }
    } catch (error) {
      showError("Erro ao excluir setor")
    }
  }

  const filteredSectors = sectors.filter(
    (sector) =>
      sector.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      sector.responsible?.toLowerCase().includes(searchTerm.toLowerCase()),
  )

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
            <h1 className="text-xl font-bold text-white">Setores</h1>
            <p className="text-xs text-[#94a3b8]">Cadastro de setores</p>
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
            placeholder="Buscar setor ou responsável..."
            className="w-full rounded-xl border border-white/10 bg-white/5 py-3 pl-12 pr-4 text-sm text-white placeholder:text-[#64748b] focus:border-[#2563eb] focus:outline-none"
          />
        </div>
      </div>

      {/* Sectors List */}
      {loading ? (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="h-8 w-8 animate-spin text-[#2563eb]" />
        </div>
      ) : filteredSectors.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-12 text-center">
          <Building2 className="mb-4 h-12 w-12 text-[#64748b]" />
          <p className="text-[#94a3b8]">Nenhum setor cadastrado</p>
          <p className="text-sm text-[#64748b]">Clique em "Novo" para adicionar</p>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredSectors.map((sector) => (
            <div
              key={sector.id}
              className="flex items-center justify-between rounded-2xl border border-white/10 bg-white/5 p-4 backdrop-blur-sm"
            >
              <div className="flex items-center gap-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#ef4444]/20">
                  <Building2 className="h-6 w-6 text-[#ef4444]" />
                </div>
                <div>
                  <h3 className="font-semibold text-white">{sector.name}</h3>
                  <p className="text-sm text-[#94a3b8]">
                    {sector.responsible || "Sem responsável"} {sector.email && `• ${sector.email}`}
                  </p>
                </div>
              </div>
              <div className="flex gap-2">
                <button className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/5 text-[#94a3b8] transition-colors hover:bg-white/10 hover:text-white">
                  <Edit className="h-4 w-4" />
                </button>
                <button
                  onClick={() => handleDeleteSector(sector.id)}
                  className="flex h-9 w-9 items-center justify-center rounded-lg bg-red-500/10 text-red-400 transition-colors hover:bg-red-500/20"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal Novo Setor */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
          <div className="mx-4 w-full max-w-md rounded-2xl border border-white/10 bg-[#0d2847] p-6">
            <div className="mb-6 flex items-center justify-between">
              <h2 className="text-lg font-bold text-white">Novo Setor</h2>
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
                  value={newSector.name}
                  onChange={(e) => setNewSector({ ...newSector, name: e.target.value })}
                  placeholder="Nome do setor"
                  className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-white placeholder:text-[#64748b] focus:border-[#2563eb] focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-2 block text-sm text-[#94a3b8]">Responsável</label>
                <input
                  type="text"
                  value={newSector.responsible}
                  onChange={(e) => setNewSector({ ...newSector, responsible: e.target.value })}
                  placeholder="Nome do responsável"
                  className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-white placeholder:text-[#64748b] focus:border-[#2563eb] focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-2 block text-sm text-[#94a3b8]">E-mail</label>
                <input
                  type="email"
                  value={newSector.email}
                  onChange={(e) => setNewSector({ ...newSector, email: e.target.value })}
                  placeholder="email@empresa.com"
                  className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-white placeholder:text-[#64748b] focus:border-[#2563eb] focus:outline-none"
                />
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
                onClick={handleAddSector}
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
