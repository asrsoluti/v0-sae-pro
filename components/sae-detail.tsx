"use client"

import { useState, useEffect } from "react"
import type { Screen } from "@/app/page"
import {
  ArrowLeft,
  Clock,
  User,
  MapPin,
  Package,
  Factory,
  Send,
  Paperclip,
  ImageIcon,
  CheckCircle,
  AlertCircle,
  RotateCcw,
  ChevronDown,
  ChevronUp,
  Loader2,
  FileX,
} from "lucide-react"
import { useNotification } from "@/hooks/use-notification"
import { useAuth } from "@/hooks/use-auth"
import { NotificationToast } from "@/components/notification-toast"

interface SaeDetailProps {
  onNavigate: (screen: Screen, data?: { saeId?: string }) => void
  saeId?: string
}

interface SAEData {
  id: string
  relato_tecnico: string
  ordem_producao?: string
  linha_producao?: string
  produto?: string
  setor?: string
  status: string
  prioridade?: string
  created_at: string
  updated_at?: string
  operator?: {
    id: string
    first_name: string
    last_name: string
    role?: string
  }
  media?: Array<{
    id: string
    media_url: string
    media_type: string
  }>
  comments?: Array<{
    id: string
    comment: string
    created_at: string
    user?: {
      id: string
      first_name: string
      last_name: string
    }
  }>
  status_history?: Array<{
    id: string
    old_status: string
    new_status: string
    comment?: string
    created_at: string
    user?: {
      id: string
      first_name: string
      last_name: string
    }
  }>
}

export function SaeDetail({ onNavigate, saeId }: SaeDetailProps) {
  const { user } = useAuth()
  const [saeData, setSaeData] = useState<SAEData | null>(null)
  const [loading, setLoading] = useState(true)
  const [novoComentario, setNovoComentario] = useState("")
  const [novoStatus, setNovoStatus] = useState("")
  const [historicoExpandido, setHistoricoExpandido] = useState(true)
  const [isSubmittingComment, setIsSubmittingComment] = useState(false)
  const [isUpdatingStatus, setIsUpdatingStatus] = useState(false)
  const { notification, hideNotification, showSuccess, showError } = useNotification()

  useEffect(() => {
    if (saeId) {
      fetchSaeData()
    } else {
      setLoading(false)
    }
  }, [saeId])

  const fetchSaeData = async () => {
    try {
      setLoading(true)
      const response = await fetch(`/api/saes/${saeId}`)
      if (response.ok) {
        const data = await response.json()
        setSaeData(data)
        setNovoStatus(data.status)
      } else {
        showError("Erro ao carregar", "Não foi possível carregar os dados da SAE")
      }
    } catch (error) {
      console.error("[v0] Erro ao buscar SAE:", error)
      showError("Erro ao carregar", "Falha na conexão com o servidor")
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
        return <RotateCcw className="h-4 w-4" />
      case "concluido":
        return <CheckCircle className="h-4 w-4" />
      default:
        return <Clock className="h-4 w-4" />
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

  const getPrioridadeColor = (prioridade?: string) => {
    switch (prioridade) {
      case "alta":
        return "bg-red-500/20 text-red-400"
      case "media":
        return "bg-yellow-500/20 text-yellow-400"
      case "baixa":
        return "bg-green-500/20 text-green-400"
      default:
        return "bg-gray-500/20 text-gray-400"
    }
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString("pt-BR", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    })
  }

  const handleEnviarComentario = async () => {
    if (!novoComentario.trim() || !saeId) return

    setIsSubmittingComment(true)
    try {
      const response = await fetch(`/api/saes/${saeId}/comments`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          comment: novoComentario,
          user_id: user?.id 
        }),
      })

      if (response.ok) {
        showSuccess("Comentário enviado", "Seu comentário foi adicionado à SAE com sucesso.")
        setNovoComentario("")
        fetchSaeData() // Recarregar dados para mostrar o novo comentário
      } else {
        const data = await response.json()
        showError("Erro ao enviar", data.error || "Não foi possível enviar o comentário")
      }
    } catch (error) {
      console.error("[v0] Erro ao enviar comentário:", error)
      showError("Erro ao enviar", "Falha na conexão com o servidor")
    } finally {
      setIsSubmittingComment(false)
    }
  }

  const handleAtualizarStatus = async () => {
    if (!saeId || novoStatus === saeData?.status) return

    setIsUpdatingStatus(true)
    try {
      const response = await fetch(`/api/saes/${saeId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: novoStatus }),
      })

      if (response.ok) {
        showSuccess("Status atualizado", `O status foi alterado para: ${getStatusLabel(novoStatus)}`)
        fetchSaeData() // Recarregar dados
      } else {
        const data = await response.json()
        showError("Erro ao atualizar", data.error || "Não foi possível atualizar o status")
      }
    } catch (error) {
      console.error("[v0] Erro ao atualizar status:", error)
      showError("Erro ao atualizar", "Falha na conexão com o servidor")
    } finally {
      setIsUpdatingStatus(false)
    }
  }

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-[#2563eb]" />
      </div>
    )
  }

  if (!saeId || !saeData) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 px-4">
        <FileX className="h-16 w-16 text-[#64748b]" />
        <h2 className="text-xl font-semibold text-white">SAE não encontrada</h2>
        <p className="text-center text-[#94a3b8]">
          Não foi possível encontrar os dados desta SAE.
        </p>
        <button
          onClick={() => onNavigate("manage-saes")}
          className="mt-4 rounded-xl bg-[#2563eb] px-6 py-3 text-sm font-medium text-white transition-colors hover:bg-[#1d4ed8]"
        >
          Voltar para Lista
        </button>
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
        <div className="flex-1">
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-xl font-bold text-white">{saeData.id.slice(0, 8).toUpperCase()}</h1>
            <span
              className={`flex items-center gap-1 rounded-full border px-2 py-1 text-xs font-medium ${getStatusColor(saeData.status)}`}
            >
              {getStatusIcon(saeData.status)}
              {getStatusLabel(saeData.status)}
            </span>
            {saeData.prioridade && (
              <span className={`rounded-full px-2 py-1 text-xs font-medium ${getPrioridadeColor(saeData.prioridade)}`}>
                Prioridade {saeData.prioridade.charAt(0).toUpperCase() + saeData.prioridade.slice(1)}
              </span>
            )}
          </div>
          <p className="text-xs text-[#94a3b8]">Aberta em {formatDate(saeData.created_at)}</p>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        {/* Coluna Principal */}
        <div className="space-y-4 lg:col-span-2">
          {/* Informações do Desvio */}
          <div className="rounded-2xl border border-white/10 bg-white/5 p-4 backdrop-blur-sm">
            <h2 className="mb-4 text-sm font-semibold uppercase tracking-wider text-white">Informações do Desvio</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#2563eb]/20">
                  <Package className="h-5 w-5 text-[#60a5fa]" />
                </div>
                <div>
                  <p className="text-xs text-[#94a3b8]">Produto</p>
                  <p className="text-sm font-medium text-white">{saeData.produto || "Não especificado"}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#22c55e]/20">
                  <Factory className="h-5 w-5 text-[#22c55e]" />
                </div>
                <div>
                  <p className="text-xs text-[#94a3b8]">Linha</p>
                  <p className="text-sm font-medium text-white">{saeData.linha_producao || "Não especificada"}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#f59e0b]/20">
                  <MapPin className="h-5 w-5 text-[#f59e0b]" />
                </div>
                <div>
                  <p className="text-xs text-[#94a3b8]">Setor</p>
                  <p className="text-sm font-medium text-white">{saeData.setor || "Não especificado"}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#8b5cf6]/20">
                  <User className="h-5 w-5 text-[#8b5cf6]" />
                </div>
                <div>
                  <p className="text-xs text-[#94a3b8]">Operador</p>
                  <p className="text-sm font-medium text-white">
                    {saeData.operator 
                      ? `${saeData.operator.first_name} ${saeData.operator.last_name}` 
                      : "Não identificado"}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Relato Técnico */}
          <div className="rounded-2xl border border-white/10 bg-white/5 p-4 backdrop-blur-sm">
            <h2 className="mb-3 text-sm font-semibold uppercase tracking-wider text-white">Relato Técnico</h2>
            <p className="text-sm leading-relaxed text-[#cbd5e1]">{saeData.relato_tecnico}</p>
            {saeData.media && saeData.media.length > 0 && (
              <div className="mt-4">
                <p className="mb-2 text-xs text-[#94a3b8]">Fotos anexadas:</p>
                <div className="flex gap-2">
                  {saeData.media.map((item) => (
                    <div key={item.id} className="h-20 w-20 overflow-hidden rounded-lg border border-white/10">
                      <img
                        src={item.media_url || "/placeholder.svg"}
                        alt="Evidência"
                        className="h-full w-full object-cover"
                      />
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Comentários */}
          <div className="rounded-2xl border border-white/10 bg-white/5 p-4 backdrop-blur-sm">
            <h2 className="mb-4 text-sm font-semibold uppercase tracking-wider text-white">
              Comentários e Atualizações
            </h2>
            <div className="space-y-4">
              {saeData.comments && saeData.comments.length > 0 ? (
                saeData.comments.map((comentario) => (
                  <div key={comentario.id} className="flex gap-3">
                    <div className="h-10 w-10 flex-shrink-0 overflow-hidden rounded-full bg-[#2563eb]/20">
                      <div className="flex h-full w-full items-center justify-center">
                        <User className="h-5 w-5 text-[#60a5fa]" />
                      </div>
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-semibold text-white">
                          {comentario.user 
                            ? `${comentario.user.first_name} ${comentario.user.last_name}` 
                            : "Usuário"}
                        </span>
                        <span className="text-xs text-[#64748b]">• {formatDate(comentario.created_at)}</span>
                      </div>
                      <p className="mt-1 text-sm text-[#cbd5e1]">{comentario.comment}</p>
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-center text-sm text-[#64748b]">Nenhum comentário ainda</p>
              )}
            </div>

            {/* Novo Comentário */}
            <div className="mt-4 border-t border-white/10 pt-4">
              <textarea
                value={novoComentario}
                onChange={(e) => setNovoComentario(e.target.value)}
                placeholder="Adicione um comentário ou atualização..."
                className="w-full resize-none rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white placeholder:text-[#64748b] focus:border-[#2563eb] focus:outline-none"
                rows={3}
              />
              <div className="mt-2 flex items-center justify-between">
                <div className="flex gap-2">
                  <button className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/5 text-[#94a3b8] transition-colors hover:bg-white/10">
                    <ImageIcon className="h-4 w-4" />
                  </button>
                  <button className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/5 text-[#94a3b8] transition-colors hover:bg-white/10">
                    <Paperclip className="h-4 w-4" />
                  </button>
                </div>
                <button
                  onClick={handleEnviarComentario}
                  disabled={!novoComentario.trim() || isSubmittingComment}
                  className="flex items-center gap-2 rounded-xl bg-[#2563eb] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[#1d4ed8] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {isSubmittingComment ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Send className="h-4 w-4" />
                  )}
                  Enviar
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Coluna Lateral */}
        <div className="space-y-4">
          {/* Atualizar Status */}
          <div className="rounded-2xl border border-white/10 bg-white/5 p-4 backdrop-blur-sm">
            <h2 className="mb-3 text-sm font-semibold uppercase tracking-wider text-white">Atualizar Status</h2>
            <select
              value={novoStatus}
              onChange={(e) => setNovoStatus(e.target.value)}
              className="mb-3 w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white focus:border-[#2563eb] focus:outline-none"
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
            <button
              onClick={handleAtualizarStatus}
              disabled={novoStatus === saeData.status || isUpdatingStatus}
              className="w-full rounded-xl bg-[#22c55e] py-3 text-sm font-semibold text-white transition-colors hover:bg-[#16a34a] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isUpdatingStatus ? (
                <span className="flex items-center justify-center gap-2">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Salvando...
                </span>
              ) : (
                "Salvar Status"
              )}
            </button>
          </div>

          {/* Histórico de Status */}
          <div className="rounded-2xl border border-white/10 bg-white/5 p-4 backdrop-blur-sm">
            <button
              onClick={() => setHistoricoExpandido(!historicoExpandido)}
              className="flex w-full items-center justify-between"
            >
              <h2 className="text-sm font-semibold uppercase tracking-wider text-white">Histórico de Status</h2>
              {historicoExpandido ? (
                <ChevronUp className="h-5 w-5 text-[#94a3b8]" />
              ) : (
                <ChevronDown className="h-5 w-5 text-[#94a3b8]" />
              )}
            </button>
            {historicoExpandido && (
              <div className="mt-4 space-y-4">
                {saeData.status_history && saeData.status_history.length > 0 ? (
                  saeData.status_history.map((item, index) => (
                    <div key={item.id} className="relative flex gap-3 pl-4">
                      {index < saeData.status_history!.length - 1 && (
                        <div className="absolute left-[7px] top-6 h-full w-0.5 bg-white/10" />
                      )}
                      <div className="relative z-10 flex h-4 w-4 items-center justify-center rounded-full bg-[#2563eb]">
                        <div className="h-2 w-2 rounded-full bg-white" />
                      </div>
                      <div className="flex-1 pb-4">
                        <p className="text-sm font-medium text-white">
                          {getStatusLabel(item.old_status)} → {getStatusLabel(item.new_status)}
                        </p>
                        {item.comment && <p className="text-xs text-[#94a3b8]">{item.comment}</p>}
                        <p className="mt-1 text-xs text-[#64748b]">
                          {item.user ? `${item.user.first_name} ${item.user.last_name}` : "Sistema"} • {formatDate(item.created_at)}
                        </p>
                      </div>
                    </div>
                  ))
                ) : (
                  <p className="text-center text-sm text-[#64748b]">Nenhuma alteração de status</p>
                )}
              </div>
            )}
          </div>

          {/* Informações Adicionais */}
          <div className="rounded-2xl border border-white/10 bg-white/5 p-4 backdrop-blur-sm">
            <h2 className="mb-3 text-sm font-semibold uppercase tracking-wider text-white">Informações</h2>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs text-[#94a3b8]">OP</span>
                <span className="text-sm text-white">{saeData.ordem_producao || "Não informada"}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-xs text-[#94a3b8]">Criado por</span>
                <span className="text-sm text-white">
                  {saeData.operator 
                    ? `${saeData.operator.first_name} ${saeData.operator.last_name}` 
                    : "Não identificado"}
                </span>
              </div>
              {saeData.updated_at && (
                <div className="flex items-center justify-between">
                  <span className="text-xs text-[#94a3b8]">Última atualização</span>
                  <span className="text-sm text-white">{formatDate(saeData.updated_at)}</span>
                </div>
              )}
            </div>
          </div>

          {/* Botão Editar */}
          <button
            onClick={() => onNavigate("edit-sae", { saeId: saeData.id })}
            className="w-full rounded-xl bg-[#2563eb]/20 py-3 text-sm font-semibold text-[#60a5fa] transition-colors hover:bg-[#2563eb]/30"
          >
            Editar SAE
          </button>
        </div>
      </div>
    </div>
  )
}
