"use client"

import { X, Video, Square, FlipHorizontal } from "lucide-react"

interface CameraModalProps {
  isOpen: boolean
  isRecording: boolean
  facingMode: "user" | "environment"
  error: string | null
  videoRef: (element: HTMLVideoElement | null) => void
  onClose: () => void
  onTakePhoto: () => void
  onStartRecording: () => void
  onStopRecording: () => void
  onSwitchCamera: () => void
}

export function CameraModal({
  isOpen,
  isRecording,
  facingMode,
  error,
  videoRef,
  onClose,
  onTakePhoto,
  onStartRecording,
  onStopRecording,
  onSwitchCamera,
}: CameraModalProps) {
  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/90">
      <div className="relative flex h-full w-full max-w-2xl flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-4">
          <h2 className="text-lg font-semibold text-white">Capturar Evidência</h2>
          <button
            onClick={onClose}
            className="flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-white transition-colors hover:bg-white/20"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Video Preview */}
        <div className="relative flex-1 overflow-hidden">
          {error ? (
            <div className="flex h-full items-center justify-center p-4">
              <div className="rounded-xl bg-red-500/20 p-4 text-center">
                <p className="text-red-400">{error}</p>
              </div>
            </div>
          ) : (
            <>
              <video
                ref={videoRef}
                autoPlay
                playsInline
                muted
                className={`h-full w-full object-cover ${facingMode === "user" ? "scale-x-[-1]" : ""}`}
              />

              {isRecording && (
                <div className="absolute left-4 top-4 flex items-center gap-2 rounded-full bg-red-500/80 px-3 py-1">
                  <span className="relative flex h-3 w-3">
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-white opacity-75"></span>
                    <span className="relative inline-flex h-3 w-3 rounded-full bg-white"></span>
                  </span>
                  <span className="text-sm font-medium text-white">Gravando</span>
                </div>
              )}
            </>
          )}
        </div>

        {/* Controls */}
        <div className="flex items-center justify-center gap-6 p-6">
          {/* Switch Camera */}
          <button
            onClick={onSwitchCamera}
            className="flex h-12 w-12 items-center justify-center rounded-full bg-white/10 text-white transition-colors hover:bg-white/20"
          >
            <FlipHorizontal className="h-5 w-5" />
          </button>

          {/* Take Photo */}
          <button
            onClick={onTakePhoto}
            disabled={isRecording}
            className={`flex h-16 w-16 items-center justify-center rounded-full border-4 border-white transition-all ${
              isRecording ? "opacity-50" : "hover:scale-105 active:scale-95"
            }`}
          >
            <div className="h-12 w-12 rounded-full bg-white" />
          </button>

          {/* Record Video */}
          {isRecording ? (
            <button
              onClick={onStopRecording}
              className="flex h-12 w-12 items-center justify-center rounded-full bg-red-500 text-white transition-colors hover:bg-red-600"
            >
              <Square className="h-5 w-5 fill-current" />
            </button>
          ) : (
            <button
              onClick={onStartRecording}
              className="flex h-12 w-12 items-center justify-center rounded-full bg-white/10 text-red-500 transition-colors hover:bg-white/20"
            >
              <Video className="h-5 w-5" />
            </button>
          )}
        </div>

        {/* Instructions */}
        <p className="pb-4 text-center text-xs text-[#94a3b8]">
          Toque no círculo para foto • Toque no ícone de vídeo para gravar
        </p>
      </div>
    </div>
  )
}
