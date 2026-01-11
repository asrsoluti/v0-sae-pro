"use client"

import type React from "react"
import { useState, useEffect } from "react"
import type { Screen } from "@/app/page"
import { ArrowLeft, Mic, MicOff, Camera, Zap, Upload, Sparkles, Loader2, Grid3X3 } from "lucide-react"
import { useSpeechRecognition } from "@/hooks/use-speech-recognition"
import { useCamera } from "@/hooks/use-camera"
import { useNotification } from "@/hooks/use-notification"
import { useAuth } from "@/hooks/use-auth"
import { CameraModal } from "@/components/camera-modal"
import { MediaGallery } from "@/components/media-gallery"
import { NotificationToast } from "@/components/notification-toast"

interface OpenSaeFormProps {
  onNavigate: (screen: Screen) => void
}

export function OpenSaeForm({ onNavigate }: OpenSaeFormProps) {
  const { user, profile } = useAuth()
  const [relatoTecnico, setRelatoTecnico] = useState("")
  const [ordemProducao, setOrdemProducao] = useState("")
  const [linhaProducao, setLinhaProducao] = useState("")
  const [produto, setProduto] = useState("")
  const [setor, setSetor] = useState("")
  const [inputMode, setInputMode] = useState<"lista" | "texto">("lista")
  const [isExtracting, setIsExtracting] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submitSuccess, setSubmitSuccess] = useState(false)

  const { notification, showSuccess, showError, showWarning, hideNotification } = useNotification()

  const {
    isListening,
    transcript,
    interimTranscript,
    isSupported: isSpeechSupported,
    startListening,
    stopListening,
    resetTranscript,
  } = useSpeechRecognition()

  const {
    isOpen: isCameraOpen,
    isRecording: isCameraRecording,
    capturedMedia,
    error: cameraError,
    facingMode,
    videoRef,
    startCamera,
    stopCamera,
    switchCamera,
    takePhoto,
    startRecording: startCameraRecording,
    stopRecording: stopCameraRecording,
    removeMedia,
  } = useCamera()

  useEffect(() => {
    if (transcript) {
      setRelatoTecnico(transcript)
    }
  }, [transcript])

  useEffect(() => {
    if (submitSuccess && !notification) {
      onNavigate("operator-menu")
    }
  }, [submitSuccess, notification, onNavigate])

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files
    if (!files) return
    showSuccess("Arquivos selecionados", `${files.length} arquivo(s) adicionado(s)`)
  }

  const extractFieldsFromText = async (text: string) => {
    if (!text || text.trim().length < 10) {
      showWarning("Texto muito curto", "Digite mais detalhes para análise da IA")
      return
    }

    setIsExtracting(true)

    try {
      const response = await fetch("/api/extract-fields", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ relatoTecnico: text }),
      })

      const contentType = response.headers.get("content-type")

      if (!contentType || !contentType.includes("application/json")) {
        const textResponse = await response.text()
        console.error("[v0] Resposta não é JSON:", textResponse)
        throw new Error("Erro no servidor. Tente novamente.")
      }

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || "Erro na extração")
      }

      if (data.error) {
        throw new Error(data.error)
      }

      let fieldsFound = 0
      const fieldsUpdated: string[] = []

      if (data.ordemProducao && !ordemProducao) {
        setOrdemProducao(data.ordemProducao)
        fieldsFound++
        fieldsUpdated.push("OP")
      }
      if (data.linhaProducao && !linhaProducao) {
        setLinhaProducao(data.linhaProducao)
        fieldsFound++
        fieldsUpdated.push("Linha")
      }
      if (data.produto && !produto) {
        setProduto(data.produto)
        fieldsFound++
        fieldsUpdated.push("Produto")
      }
      if (data.setor && !setor) {
        setSetor(data.setor)
        fieldsFound++
        fieldsUpdated.push("Setor")
      }

      if (fieldsFound > 0) {
        showSuccess("Campos preenchidos pela IA", `${fieldsUpdated.join(", ")} identificados automaticamente`)
      } else {
        showWarning("Nenhum campo identificado", "Tente descrever com mais detalhes (OP, linha, produto, setor)")
      }
    } catch (err) {
      console.error("[v0] Erro na extração:", err)
      showError("Erro ao extrair campos", err instanceof Error ? err.message : "Tente novamente")
    } finally {
      setIsExtracting(false)
    }
  }

  const handleVoiceToggle = () => {
    if (isListening) {
      stopListening()
    } else {
      resetTranscript()
      startListening()
    }
  }

  const handleSubmit = async () => {
    if (!relatoTecnico.trim()) {
      showError("Campo obrigatório", "Por favor, descreva o problema no Relato Técnico")
      return
    }

    if (!user?.id) {
      showError("Sessão expirada", "Faça login novamente para abrir uma SAE")
      return
    }

    setIsSubmitting(true)

    try {
      const response = await fetch("/api/saes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          relato_tecnico: relatoTecnico,
          ordem_producao: ordemProducao || null,
          linha_producao_id: linhaProducao || null, // Campo correto conforme schema
          produto_id: produto || null, // Campo correto conforme schema
          setor_id: setor || null,
          operator_id: user.id,
        }),
      })

      const contentType = response.headers.get("content-type")
      if (!contentType || !contentType.includes("application/json")) {
        const textResponse = await response.text()
        console.error("[v0] Resposta não é JSON:", textResponse)
        throw new Error("Erro no servidor. Tente novamente.")
      }

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || "Erro ao criar SAE")
      }

      showSuccess(
        "SAE criada com sucesso!",
        `Código: ${data.codigo || data.id?.slice(0, 8).toUpperCase()}. Os campos podem ser completados pelo Gestor.`,
      )

      setSubmitSuccess(true)
    } catch (err) {
      console.error("[v0] Erro ao criar SAE:", err)
      showError("Erro ao criar SAE", err instanceof Error ? err.message : "Tente novamente ou contate o suporte")
    } finally {
      setIsSubmitting(false)
    }
  }

  const displayText = relatoTecnico + (interimTranscript ? " " + interimTranscript : "")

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
          onClick={() => onNavigate("operator-menu")}
          className="flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-white transition-colors hover:bg-white/20"
        >
          <ArrowLeft className="h-5 w-5" />
        </button>
        <div className="flex items-center gap-3">
          <Grid3X3 className="h-6 w-6 text-[#2563eb]" />
          <div>
            <h1 className="text-xl font-bold text-white">Abrir Nova SAE</h1>
            <p className="text-xs text-[#94a3b8]">
              {profile?.first_name ? `${profile.first_name} - Operador` : "Registrar desvio de qualidade"}
            </p>
          </div>
        </div>
      </div>

      {/* Form */}
      <div className="mx-auto max-w-lg space-y-4">
        {/* Relato Técnico */}
        <div className="rounded-2xl border border-white/10 bg-white/5 p-4 backdrop-blur-sm">
          <div className="mb-2 flex items-center gap-2">
            <Zap className="h-4 w-4 text-[#f59e0b]" />
            <h3 className="font-semibold text-white">Relato Técnico</h3>
            <span className="text-xs text-red-400">*</span>
          </div>
          <p className="mb-3 text-xs text-[#94a3b8]">Descreva a ocorrência</p>

          <div className="relative">
            <textarea
              value={displayText}
              onChange={(e) => setRelatoTecnico(e.target.value)}
              placeholder="Descreva o problema identificado... Exemplo: 'Motor da linha 3 com vibração excessiva, OP-1234, produto ABC-500'"
              className={`mb-3 h-32 w-full resize-none rounded-xl border px-4 py-3 text-sm text-white placeholder:text-[#64748b] focus:outline-none transition-colors ${
                isListening
                  ? "border-red-500/50 bg-red-500/5 focus:border-red-500"
                  : "border-white/10 bg-white/5 focus:border-[#2563eb]"
              }`}
            />
            {isListening && (
              <div className="absolute bottom-6 right-3 flex items-center gap-2">
                <span className="relative flex h-3 w-3">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-red-400 opacity-75"></span>
                  <span className="relative inline-flex h-3 w-3 rounded-full bg-red-500"></span>
                </span>
                <span className="text-xs text-red-400">Ouvindo...</span>
              </div>
            )}
          </div>

          <div className="flex gap-2">
            <button
              onClick={handleVoiceToggle}
              disabled={!isSpeechSupported}
              className={`flex flex-1 items-center justify-center gap-2 rounded-xl py-3 text-sm font-medium transition-all ${
                !isSpeechSupported
                  ? "cursor-not-allowed bg-gray-500/20 text-gray-500"
                  : isListening
                    ? "bg-red-500/20 text-red-400 hover:bg-red-500/30 animate-pulse"
                    : "bg-[#1e3a5f] text-[#94a3b8] hover:bg-[#1e3a5f]/80 hover:text-white"
              }`}
              title={!isSpeechSupported ? "Seu navegador não suporta reconhecimento de voz" : ""}
            >
              {isListening ? (
                <>
                  <MicOff className="h-4 w-4" />
                  Parar Gravação
                </>
              ) : (
                <>
                  <Mic className="h-4 w-4" />
                  Gravar Voz
                </>
              )}
            </button>

            <button
              onClick={() => extractFieldsFromText(relatoTecnico)}
              disabled={isExtracting || !relatoTecnico.trim() || relatoTecnico.length < 10}
              className={`flex items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-medium transition-all ${
                isExtracting || !relatoTecnico.trim() || relatoTecnico.length < 10
                  ? "cursor-not-allowed bg-gray-500/20 text-gray-500"
                  : "bg-[#8b5cf6]/20 text-[#a78bfa] hover:bg-[#8b5cf6]/30"
              }`}
              title="Preencher campos com IA"
            >
              {isExtracting ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <>
                  <Sparkles className="h-4 w-4" />
                  <span className="hidden sm:inline">Preencher com IA</span>
                </>
              )}
            </button>
          </div>

          {!isSpeechSupported && (
            <p className="mt-2 text-center text-xs text-amber-400">
              Seu navegador não suporta reconhecimento de voz. Use Chrome ou Edge.
            </p>
          )}

          <p className="mt-2 text-center text-xs text-[#64748b]">
            Grave sua voz ou digite, depois clique no botão de IA para preencher os campos
          </p>
        </div>

        {/* Fotos do Desvio */}
        <div className="rounded-2xl border border-white/10 bg-white/5 p-4 backdrop-blur-sm">
          <div className="mb-2 flex items-center gap-2">
            <Camera className="h-4 w-4 text-[#94a3b8]" />
            <h3 className="font-semibold text-white">Fotos do Desvio</h3>
            <span className="ml-auto text-xs text-[#64748b]">opcional</span>
          </div>

          <div className="flex gap-2">
            <button
              onClick={startCamera}
              className="flex flex-1 flex-col items-center justify-center rounded-xl border border-dashed border-white/20 bg-white/5 py-6 text-[#94a3b8] transition-colors hover:border-[#2563eb]/50 hover:bg-[#2563eb]/10 hover:text-[#2563eb]"
            >
              <Camera className="mb-2 h-6 w-6" />
              <span className="text-sm">Tirar Foto</span>
            </button>

            <label className="flex flex-1 cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed border-white/20 bg-white/5 py-6 text-[#94a3b8] transition-colors hover:border-[#2563eb]/50 hover:bg-[#2563eb]/10 hover:text-[#2563eb]">
              <Upload className="mb-2 h-6 w-6" />
              <span className="text-sm">Selecionar</span>
              <input type="file" accept="image/*,video/*" multiple onChange={handleFileUpload} className="hidden" />
            </label>
          </div>

          <MediaGallery media={capturedMedia} onRemove={removeMedia} />

          {capturedMedia.length > 0 && (
            <p className="mt-3 text-center text-xs text-[#64748b]">{capturedMedia.length} evidência(s) capturada(s)</p>
          )}
        </div>

        {/* Ordem de Produção */}
        <div className="rounded-2xl border border-white/10 bg-white/5 p-4 backdrop-blur-sm">
          <div className="mb-1 flex items-center justify-between">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[#94a3b8]">Ordem de Produção (OP)</h3>
            <span className="text-xs text-[#64748b]">opcional</span>
          </div>
          <p className="mb-3 text-xs text-[#64748b]">Pode ser preenchido pelo gestor posteriormente</p>
          <input
            type="text"
            value={ordemProducao}
            onChange={(e) => setOrdemProducao(e.target.value)}
            placeholder="OP-000"
            className={`w-full rounded-xl border px-4 py-3 text-sm text-white placeholder:text-[#64748b] focus:border-[#2563eb] focus:outline-none transition-colors ${
              ordemProducao ? "border-[#22c55e]/30 bg-[#22c55e]/5" : "border-white/10 bg-white/5"
            }`}
          />
        </div>

        {/* Linha de Produção */}
        <div className="rounded-2xl border border-white/10 bg-white/5 p-4 backdrop-blur-sm">
          <div className="mb-3 flex items-center justify-between">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[#94a3b8]">Linha de Produção</h3>
            <span className="text-xs text-[#64748b]">opcional</span>
          </div>
          <input
            type="text"
            value={linhaProducao}
            onChange={(e) => setLinhaProducao(e.target.value)}
            placeholder="Linha ou Posto..."
            className={`w-full rounded-xl border px-4 py-3 text-sm text-white placeholder:text-[#64748b] focus:border-[#2563eb] focus:outline-none transition-colors ${
              linhaProducao ? "border-[#22c55e]/30 bg-[#22c55e]/5" : "border-white/10 bg-white/5"
            }`}
          />
        </div>

        {/* Produto / SKU */}
        <div className="rounded-2xl border border-white/10 bg-white/5 p-4 backdrop-blur-sm">
          <div className="mb-3 flex items-center justify-between">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[#94a3b8]">Produto / SKU</h3>
            <div className="flex items-center gap-2">
              <span className="text-xs text-[#64748b]">opcional</span>
              <div className="flex gap-1 rounded-lg bg-white/10 p-1">
                <button
                  onClick={() => setInputMode("lista")}
                  className={`rounded-md px-3 py-1 text-xs font-medium transition-colors ${
                    inputMode === "lista" ? "bg-[#2563eb] text-white" : "text-[#94a3b8] hover:text-white"
                  }`}
                >
                  Lista
                </button>
                <button
                  onClick={() => setInputMode("texto")}
                  className={`rounded-md px-3 py-1 text-xs font-medium transition-colors ${
                    inputMode === "texto" ? "bg-[#2563eb] text-white" : "text-[#94a3b8] hover:text-white"
                  }`}
                >
                  Texto
                </button>
              </div>
            </div>
          </div>
          <input
            type="text"
            value={produto}
            onChange={(e) => setProduto(e.target.value)}
            placeholder="Pesquisar material..."
            className={`w-full rounded-xl border px-4 py-3 text-sm text-white placeholder:text-[#64748b] focus:border-[#2563eb] focus:outline-none transition-colors ${
              produto ? "border-[#22c55e]/30 bg-[#22c55e]/5" : "border-white/10 bg-white/5"
            }`}
          />
        </div>

        {/* Setor Responsável */}
        <div className="rounded-2xl border border-white/10 bg-white/5 p-4 backdrop-blur-sm">
          <div className="mb-3 flex items-center justify-between">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[#94a3b8]">Setor Responsável</h3>
            <span className="text-xs text-[#64748b]">opcional</span>
          </div>
          <select
            value={setor}
            onChange={(e) => setSetor(e.target.value)}
            className={`w-full appearance-none rounded-xl border px-4 py-3 text-sm text-white focus:border-[#2563eb] focus:outline-none transition-colors ${
              setor ? "border-[#22c55e]/30 bg-[#22c55e]/5" : "border-white/10 bg-white/5"
            }`}
          >
            <option value="" className="bg-[#0d2847]">
              Selecione o setor...
            </option>
            <option value="montagem" className="bg-[#0d2847]">
              Montagem
            </option>
            <option value="qualidade" className="bg-[#0d2847]">
              Qualidade
            </option>
            <option value="engenharia" className="bg-[#0d2847]">
              Engenharia
            </option>
            <option value="producao" className="bg-[#0d2847]">
              Produção
            </option>
          </select>
        </div>

        {/* Submit Button */}
        <button
          onClick={handleSubmit}
          disabled={isSubmitting || !relatoTecnico.trim()}
          className={`w-full rounded-2xl py-4 text-base font-semibold text-white transition-colors ${
            isSubmitting || !relatoTecnico.trim()
              ? "cursor-not-allowed bg-gray-500/50"
              : "bg-[#2563eb] hover:bg-[#1d4ed8]"
          }`}
        >
          {isSubmitting ? (
            <span className="flex items-center justify-center gap-2">
              <Loader2 className="h-5 w-5 animate-spin" />
              Salvando...
            </span>
          ) : (
            "ABRIR SAE"
          )}
        </button>

        <p className="text-center text-xs text-[#64748b]">
          Apenas o Relato Técnico é obrigatório. Os demais campos podem ser preenchidos pelo Gestor.
        </p>
      </div>

      <CameraModal
        isOpen={isCameraOpen}
        isRecording={isCameraRecording}
        facingMode={facingMode}
        error={cameraError}
        videoRef={videoRef}
        onClose={stopCamera}
        onTakePhoto={takePhoto}
        onStartRecording={startCameraRecording}
        onStopRecording={stopCameraRecording}
        onSwitchCamera={switchCamera}
      />
    </div>
  )
}
