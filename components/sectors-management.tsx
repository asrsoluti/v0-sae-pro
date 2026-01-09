"use client"

import { useState } from "react"
import type { Screen } from "@/app/page"
import { ArrowLeft, Plus, Search, Edit, Trash2, Building2 } from "lucide-react"

interface SectorsManagementProps {
  onNavigate: (screen: Screen) => void
}

const mockSectors = [
  { id: 1, nome: "Montagem", responsavel: "Carlos Oliveira", email: "carlos@empresa.com" },
  { id: 2, nome: "Qualidade", responsavel: "Ana Beatriz", email: "ana@empresa.com" },
  { id: 3, nome: "Engenharia", responsavel: "Roberto Lima", email: "roberto@empresa.com" },
  { id: 4, nome: "Produção", responsavel: "Fernanda Silva", email: "fernanda@empresa.com" },
]

export function SectorsManagement({ onNavigate }: SectorsManagementProps) {
  const [searchTerm, setSearchTerm] = useState("")

  const filteredSectors = mockSectors.filter(
    (sector) =>
      sector.nome.toLowerCase().includes(searchTerm.toLowerCase()) ||
      sector.responsavel.toLowerCase().includes(searchTerm.toLowerCase()),
  )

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
            <h1 className="text-xl font-bold text-white">Setores</h1>
            <p className="text-xs text-[#94a3b8]">Cadastro de setores</p>
          </div>
        </div>
        <button className="flex items-center gap-2 rounded-xl bg-[#2563eb] px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#1d4ed8]">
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
                <h3 className="font-semibold text-white">{sector.nome}</h3>
                <p className="text-sm text-[#94a3b8]">
                  {sector.responsavel} • {sector.email}
                </p>
              </div>
            </div>
            <div className="flex gap-2">
              <button className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/5 text-[#94a3b8] transition-colors hover:bg-white/10 hover:text-white">
                <Edit className="h-4 w-4" />
              </button>
              <button className="flex h-9 w-9 items-center justify-center rounded-lg bg-red-500/10 text-red-400 transition-colors hover:bg-red-500/20">
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
