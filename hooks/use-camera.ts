"use client"

import { useState, useRef, useCallback } from "react"

export interface CapturedMedia {
  id: string
  type: "photo" | "video"
  url: string
  timestamp: Date
}

export function useCamera() {
  const [isOpen, setIsOpen] = useState(false)
  const [isRecording, setIsRecording] = useState(false)
  const [stream, setStream] = useState<MediaStream | null>(null)
  const [capturedMedia, setCapturedMedia] = useState<CapturedMedia[]>([])
  const [error, setError] = useState<string | null>(null)
  const [facingMode, setFacingMode] = useState<"user" | "environment">("environment")

  const videoRef = useRef<HTMLVideoElement | null>(null)
  const mediaRecorderRef = useRef<MediaRecorder | null>(null)
  const chunksRef = useRef<Blob[]>([])

  const startCamera = useCallback(async () => {
    try {
      setError(null)
      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode },
        audio: true,
      })
      setStream(mediaStream)
      setIsOpen(true)

      // Pequeno delay para garantir que o video element está montado
      setTimeout(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = mediaStream
        }
      }, 100)
    } catch (err) {
      setError("Não foi possível acessar a câmera. Verifique as permissões.")
      console.error("Camera error:", err)
    }
  }, [facingMode])

  const stopCamera = useCallback(() => {
    if (stream) {
      stream.getTracks().forEach((track) => track.stop())
      setStream(null)
    }
    setIsOpen(false)
    setIsRecording(false)
  }, [stream])

  const switchCamera = useCallback(async () => {
    stopCamera()
    setFacingMode((prev) => (prev === "user" ? "environment" : "user"))
    // Aguarda um pouco antes de reiniciar
    setTimeout(() => {
      startCamera()
    }, 300)
  }, [stopCamera, startCamera])

  const takePhoto = useCallback(() => {
    if (!videoRef.current) return

    const canvas = document.createElement("canvas")
    canvas.width = videoRef.current.videoWidth
    canvas.height = videoRef.current.videoHeight

    const ctx = canvas.getContext("2d")
    if (ctx) {
      ctx.drawImage(videoRef.current, 0, 0)
      const url = canvas.toDataURL("image/jpeg", 0.8)

      setCapturedMedia((prev) => [
        ...prev,
        {
          id: Date.now().toString(),
          type: "photo",
          url,
          timestamp: new Date(),
        },
      ])
    }
  }, [])

  const startRecording = useCallback(() => {
    if (!stream) return

    chunksRef.current = []
    const mediaRecorder = new MediaRecorder(stream, { mimeType: "video/webm" })

    mediaRecorder.ondataavailable = (e) => {
      if (e.data.size > 0) {
        chunksRef.current.push(e.data)
      }
    }

    mediaRecorder.onstop = () => {
      const blob = new Blob(chunksRef.current, { type: "video/webm" })
      const url = URL.createObjectURL(blob)

      setCapturedMedia((prev) => [
        ...prev,
        {
          id: Date.now().toString(),
          type: "video",
          url,
          timestamp: new Date(),
        },
      ])
    }

    mediaRecorder.start()
    mediaRecorderRef.current = mediaRecorder
    setIsRecording(true)
  }, [stream])

  const stopRecording = useCallback(() => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop()
      setIsRecording(false)
    }
  }, [isRecording])

  const removeMedia = useCallback((id: string) => {
    setCapturedMedia((prev) => {
      const media = prev.find((m) => m.id === id)
      if (media && media.type === "video") {
        URL.revokeObjectURL(media.url)
      }
      return prev.filter((m) => m.id !== id)
    })
  }, [])

  const setVideoRef = useCallback(
    (element: HTMLVideoElement | null) => {
      videoRef.current = element
      if (element && stream) {
        element.srcObject = stream
      }
    },
    [stream],
  )

  return {
    isOpen,
    isRecording,
    stream,
    capturedMedia,
    error,
    facingMode,
    videoRef: setVideoRef,
    startCamera,
    stopCamera,
    switchCamera,
    takePhoto,
    startRecording,
    stopRecording,
    removeMedia,
  }
}
