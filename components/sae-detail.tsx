"use client"

import { useState } from "react"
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
} from "lucide-react"
import { useNotification } from "@/hooks/use-notification"
import { NotificationToast } from "@/components/notification-toast"

interface SaeDetailProps {
  onNavigate: (screen: Screen) => void
  saeId?: string
}

const saeData = {
  id: "SAE-001",
  produto: "Motor Elétrico 3CV",
  sku: "MTR-3CV-001",
  linha: "Linha A",
  setor: "Montagem",
  op: "OP-2026-001",
  status: "em_andamento",
  prioridade: "alta",
  dataAbertura: "08/01/2026 09:15",
  dataAtualizacao: "08/01/2026 14:30",
  responsavel: "Carlos Engenheiro",
  relato:
    "Ruído anormal no eixo do motor durante operação em alta rotação. O problema foi identificado após 2 horas de funcionamento contínuo.",
  usuario: "João Silva",
  fotos: ["/motor-issue-photo-1.jpg", "/motor-issue-photo-2.jpg"],
}

const historicoStatus = [
  { status: "Aberta", data: "08/01/2026 09:15", usuario: "João Silva", descricao: "SAE aberta pelo operador" },
  { status: "Em Triagem", data: "08/01/2026 10:30", usuario: "Maria Santos", descricao: "SAE enviada para triagem" },
  {
    status: "Em Andamento",
    data: "08/01/2026 14:30",
    usuario: "Carlos Engenheiro",
    descricao: "Análise iniciada pela engenharia",
  },
]

const comentarios = [
  {
    id: 1,
    usuario: "João Silva",
    cargo: "Operador",
    data: "08/01/2026 09:15",
    texto: "Identifiquei o ruído durante o teste de qualidade. O motor estava operando por aproximadamente 2 horas.",
    avatar: "/male-operator-avatar.jpg",
  },
  {
    id: 2,
    usuario: "Maria Santos",
    cargo: "Analista de Qualidade",
    data: "08/01/2026 10:30",
    texto: "Recebi a SAE para triagem. Vou encaminhar para a engenharia avaliar o problema do eixo.",
    avatar: "/female-quality-analyst-avatar.jpg",
  },
  {
    id: 3,
    usuario: "Carlos Engenheiro",
    cargo: "Engenheiro de Produção",
    data: "08/01/2026 14:30",
    texto:
      "Análise preliminar indica possível desgaste no rolamento do eixo. Vou solicitar peça de reposição para teste.",
    avatar: "/male-engineer-avatar.jpg",
  },
]

export function SaeDetail({ onNavigate, saeId }: SaeDetailProps) {
  const [novoComentario, setNovoComentario] = useState("")
  const [novoStatus, setNovoStatus] = useState(saeData.status)
  const [historicoExpandido, setHistoricoExpandido] = useState(true)
  const { notification, hideNotification, showSuccess } = useNotification()

  const getStatusColor = (status: string) => {
    switch (status) {
      case "aberta":
        return "bg-red-500/20 text-red-400 border-red-500/30"
      case "em_triagem":
        return "bg-orange-500/20 text-orange-400 border-orange-500/30"
      case "em_andamento":
        return "bg-yellow-500/20 text-yellow-400 border-yellow-500/30"
      case "fechada":
        return "bg-green-500/20 text-green-400 border-green-500/30"
      default:
        return "bg-gray-500/20 text-gray-400 border-gray-500/30"
    }
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "aberta":
        return <AlertCircle className="h-4 w-4" />
      case "em_triagem":
        return <Clock className="h-4 w-4" />
      case "em_andamento":
        return <RotateCcw className="h-4 w-4" />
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
      case "em_triagem":
        return "Em Triagem"
      case "em_andamento":
        return "Em Andamento"
      case "fechada":
        return "Fechada"
      default:
        return status
    }
  }

  const getPrioridadeColor = (prioridade: string) => {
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

  const handleEnviarComentario = () => {
    if (novoComentario.trim()) {
      showSuccess("Comentário enviado", "Seu comentário foi adicionado à SAE com sucesso.")
      setNovoComentario("")
    }
  }

  const handleAtualizarStatus = () => {
    showSuccess("Status atualizado", `O status foi alterado para: ${getStatusLabel(novoStatus)}`)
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
          <div className="flex items-center gap-3">
            <h1 className="text-xl font-bold text-white">{saeData.id}</h1>
            <span
              className={`flex items-center gap-1 rounded-full border px-2 py-1 text-xs font-medium ${getStatusColor(saeData.status)}`}
            >
              {getStatusIcon(saeData.status)}
              {getStatusLabel(saeData.status)}
            </span>
            <span className={`rounded-full px-2 py-1 text-xs font-medium ${getPrioridadeColor(saeData.prioridade)}`}>
              Prioridade {saeData.prioridade.charAt(0).toUpperCase() + saeData.prioridade.slice(1)}
            </span>
          </div>
          <p className="text-xs text-[#94a3b8]">Aberta em {saeData.dataAbertura}</p>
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
                  <p className="text-sm font-medium text-white">{saeData.produto}</p>
                  <p className="text-xs text-[#64748b]">SKU: {saeData.sku}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#22c55e]/20">
                  <Factory className="h-5 w-5 text-[#22c55e]" />
                </div>
                <div>
                  <p className="text-xs text-[#94a3b8]">Linha</p>
                  <p className="text-sm font-medium text-white">{saeData.linha}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#f59e0b]/20">
                  <MapPin className="h-5 w-5 text-[#f59e0b]" />
                </div>
                <div>
                  <p className="text-xs text-[#94a3b8]">Setor</p>
                  <p className="text-sm font-medium text-white">{saeData.setor}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#8b5cf6]/20">
                  <User className="h-5 w-5 text-[#8b5cf6]" />
                </div>
                <div>
                  <p className="text-xs text-[#94a3b8]">Responsável</p>
                  <p className="text-sm font-medium text-white">{saeData.responsavel}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Relato Técnico */}
          <div className="rounded-2xl border border-white/10 bg-white/5 p-4 backdrop-blur-sm">
            <h2 className="mb-3 text-sm font-semibold uppercase tracking-wider text-white">Relato Técnico</h2>
            <p className="text-sm leading-relaxed text-[#cbd5e1]">{saeData.relato}</p>
            {saeData.fotos.length > 0 && (
              <div className="mt-4">
                <p className="mb-2 text-xs text-[#94a3b8]">Fotos anexadas:</p>
                <div className="flex gap-2">
                  {saeData.fotos.map((foto, index) => (
                    <div key={index} className="h-20 w-20 overflow-hidden rounded-lg border border-white/10">
                      <img
                        src={foto || "/placeholder.svg"}
                        alt={`Foto ${index + 1}`}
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
              {comentarios.map((comentario) => (
                <div key={comentario.id} className="flex gap-3">
                  <div className="h-10 w-10 flex-shrink-0 overflow-hidden rounded-full">
                    <img
                      src={comentario.avatar || "/placeholder.svg"}
                      alt={comentario.usuario}
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-semibold text-white">{comentario.usuario}</span>
                      <span className="text-xs text-[#64748b]">{comentario.cargo}</span>
                      <span className="text-xs text-[#64748b]">• {comentario.data}</span>
                    </div>
                    <p className="mt-1 text-sm text-[#cbd5e1]">{comentario.texto}</p>
                  </div>
                </div>
              ))}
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
                  disabled={!novoComentario.trim()}
                  className="flex items-center gap-2 rounded-xl bg-[#2563eb] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[#1d4ed8] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <Send className="h-4 w-4" />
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
              <option value="aberta" className="bg-[#0d2847]">
                Aberta
              </option>
              <option value="em_triagem" className="bg-[#0d2847]">
                Em Triagem
              </option>
              <option value="em_andamento" className="bg-[#0d2847]">
                Em Andamento
              </option>
              <option value="fechada" className="bg-[#0d2847]">
                Fechada
              </option>
            </select>
            <button
              onClick={handleAtualizarStatus}
              className="w-full rounded-xl bg-[#22c55e] py-3 text-sm font-semibold text-white transition-colors hover:bg-[#16a34a]"
            >
              Salvar Status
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
                {historicoStatus.map((item, index) => (
                  <div key={index} className="relative flex gap-3 pl-4">
                    {index < historicoStatus.length - 1 && (
                      <div className="absolute left-[7px] top-6 h-full w-0.5 bg-white/10" />
                    )}
                    <div className="relative z-10 flex h-4 w-4 items-center justify-center rounded-full bg-[#2563eb]">
                      <div className="h-2 w-2 rounded-full bg-white" />
                    </div>
                    <div className="flex-1 pb-4">
                      <p className="text-sm font-medium text-white">{item.status}</p>
                      <p className="text-xs text-[#94a3b8]">{item.descricao}</p>
                      <p className="mt-1 text-xs text-[#64748b]">
                        {item.usuario} • {item.data}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Informações Adicionais */}
          <div className="rounded-2xl border border-white/10 bg-white/5 p-4 backdrop-blur-sm">
            <h2 className="mb-3 text-sm font-semibold uppercase tracking-wider text-white">Informações</h2>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs text-[#94a3b8]">OP</span>
                <span className="text-sm text-white">{saeData.op}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-xs text-[#94a3b8]">Criado por</span>
                <span className="text-sm text-white">{saeData.usuario}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-xs text-[#94a3b8]">Última atualização</span>
                <span className="text-sm text-white">{saeData.dataAtualizacao}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
