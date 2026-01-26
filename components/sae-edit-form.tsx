"use client"

import { useState, useEffect } from "react"
import type { Screen } from "@/app/page"
import { ArrowLeft, Save, Loader2 } from "lucide-react"
import { useNotification } from "@/hooks/use-notification"
import { NotificationToast } from "@/components/notification-toast"
import { useAuth } from "@/hooks/use-auth"

interface SaeEditFormProps {
  saeId: string
  onNavigate: (screen: Screen) => void
}

export function SaeEditForm({ saeId, onNavigate }: SaeEditFormProps) {
  const { user, profile } = useAuth()
  const [loading, setLoading] = useState(true)
  const [relatoTecnico, setRelatoTecnico] = useState("")
  const [ordemProducao, setOrdemProducao] = useState("")
  const [linhaProducao, setLinhaProducao] = useState("")
  const [produto, setProduto] = useState("")
  const [setor, setSetor] = useState("")
  const [status, setStatus] = useState<"aberto" | "em_tratativa" | "concluido">("aberto")
  const [isSubmitting, setIsSubmitting] = useState(false)

  const { notification, showSuccess, showError, hideNotification } = useNotification()

  useEffect(() => {
    const fetchSae = async () => {
      try {
        const response = await fetch(`/api/saes/${saeId}`)
        if (!response.ok) throw new Error("Erro ao carregar SAE")

        const data = await response.json()
        setRelatoTecnico(data.relato_tecnico || "")
        setOrdemProducao(data.ordem_producao || "")
        setLinhaProducao(data.linha_producao || "")
        setProduto(data.produto || "")
        setSetor(data.setor || "")
        setStatus(data.status)
      } catch (error) {
        showError("Erro ao carregar SAE", "Não foi possível carregar os dados")
      } finally {
        setLoading(false)
      }
    }

    fetchSae()
  }, [saeId, showError])

  const handleSubmit = async () => {
    if (!relatoTecnico.trim()) {
      showError("Campo obrigatório", "O Relato Técnico não pode estar vazio")
      return
    }

    setIsSubmitting(true)

    try {
      const response = await fetch(`/api/saes/${saeId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          relato_tecnico: relatoTecnico,
          ordem_producao: ordemProducao || null,
          linha_producao: linhaProducao || null,
          produto: produto || null,
          setor: setor || null,
          status,
        }),
      })

      if (!response.ok) {
        const data = await response.json()
        throw new Error(data.error || "Erro ao atualizar SAE")
      }

      showSuccess("SAE atualizada!", "As alterações foram salvas com sucesso")

      setTimeout(() => {
        onNavigate("manage-saes")
      }, 2000)
    } catch (error) {
      showError("Erro ao atualizar", error instanceof Error ? error.message : "Tente novamente")
    } finally {
      setIsSubmitting(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-[#2563eb]" />
      </div>
    )
  }

  return (
    <div className="min-h-screen px-4 py-6">
      {notification && (
        <NotificationToast
          type={notification.type}
          title={notification.title}
          message={notification.message}
          onClose={hideNotification}
        />
      )}

      {/* Header */}
      <div className="mb-6 flex items-center gap-4">
        <button
          onClick={() => onNavigate("manage-saes")}
          className="flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-white transition-colors hover:bg-white/20"
        >
          <ArrowLeft className="h-5 w-5" />
        </button>
        <div>
          <h1 className="text-xl font-bold text-white">Editar SAE</h1>
          <p className="text-xs text-[#94a3b8]">
            {profile?.first_name} - {profile?.role}
          </p>
        </div>
      </div>

      {/* Form */}
      <div className="mx-auto max-w-lg space-y-4">
        {/* Relato Técnico */}
        <div className="rounded-2xl border border-white/10 bg-white/5 p-4 backdrop-blur-sm">
          <h3 className="mb-3 text-sm font-semibold text-white">
            Relato Técnico <span className="text-red-400">*</span>
          </h3>
          <textarea
            value={relatoTecnico}
            onChange={(e) => setRelatoTecnico(e.target.value)}
            className="h-32 w-full resize-none rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white placeholder:text-[#64748b] focus:border-[#2563eb] focus:outline-none"
            placeholder="Descrição do problema..."
          />
        </div>

        {/* Status */}
        <div className="rounded-2xl border border-white/10 bg-white/5 p-4 backdrop-blur-sm">
          <h3 className="mb-3 text-sm font-semibold text-white">Status</h3>
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value as any)}
            className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white focus:border-[#2563eb] focus:outline-none"
          >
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
        </div>

        {/* Ordem de Produção */}
        <div className="rounded-2xl border border-white/10 bg-white/5 p-4 backdrop-blur-sm">
          <h3 className="mb-3 text-sm font-semibold text-white">Ordem de Produção</h3>
          <input
            type="text"
            value={ordemProducao}
            onChange={(e) => setOrdemProducao(e.target.value)}
            placeholder="OP-000"
            className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white placeholder:text-[#64748b] focus:border-[#2563eb] focus:outline-none"
          />
        </div>

        {/* Linha de Produção */}
        <div className="rounded-2xl border border-white/10 bg-white/5 p-4 backdrop-blur-sm">
          <h3 className="mb-3 text-sm font-semibold text-white">Linha de Produção</h3>
          <input
            type="text"
            value={linhaProducao}
            onChange={(e) => setLinhaProducao(e.target.value)}
            placeholder="Ex: Linha 1, Montagem A..."
            className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white placeholder:text-[#64748b] focus:border-[#2563eb] focus:outline-none"
          />
        </div>

        {/* Produto */}
        <div className="rounded-2xl border border-white/10 bg-white/5 p-4 backdrop-blur-sm">
          <h3 className="mb-3 text-sm font-semibold text-white">Produto / SKU</h3>
          <input
            type="text"
            value={produto}
            onChange={(e) => setProduto(e.target.value)}
            placeholder="Ex: CAMA 222, Motor XYZ..."
            className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white placeholder:text-[#64748b] focus:border-[#2563eb] focus:outline-none"
          />
        </div>

        {/* Setor */}
        <div className="rounded-2xl border border-white/10 bg-white/5 p-4 backdrop-blur-sm">
          <h3 className="mb-3 text-sm font-semibold text-white">Setor Responsável</h3>
          <input
            type="text"
            value={setor}
            onChange={(e) => setSetor(e.target.value)}
            placeholder="Ex: Montagem, Qualidade..."
            className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white placeholder:text-[#64748b] focus:border-[#2563eb] focus:outline-none"
          />
        </div>

        {/* Submit Button */}
        <button
          onClick={handleSubmit}
          disabled={isSubmitting || !relatoTecnico.trim()}
          className={`w-full flex items-center justify-center gap-2 rounded-2xl py-4 text-base font-semibold text-white transition-colors ${
            isSubmitting || !relatoTecnico.trim()
              ? "cursor-not-allowed bg-gray-500/50"
              : "bg-[#2563eb] hover:bg-[#1d4ed8]"
          }`}
        >
          {isSubmitting ? (
            <>
              <Loader2 className="h-5 w-5 animate-spin" />
              Salvando...
            </>
          ) : (
            <>
              <Save className="h-5 w-5" />
              Salvar Alterações
            </>
          )}
        </button>
      </div>
    </div>
  )
}
