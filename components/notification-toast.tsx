"use client"

import { useEffect } from "react"
import { CheckCircle, XCircle, AlertCircle, Info, X } from "lucide-react"

interface NotificationToastProps {
  type: "success" | "error" | "warning" | "info"
  title: string
  message?: string
  onClose: () => void
  duration?: number
}

export function NotificationToast({ type, title, message, onClose, duration = 4000 }: NotificationToastProps) {
  useEffect(() => {
    if (duration > 0) {
      const timer = setTimeout(onClose, duration)
      return () => clearTimeout(timer)
    }
  }, [duration, onClose])

  const styles = {
    success: {
      bg: "bg-[#22c55e]/20",
      border: "border-[#22c55e]/50",
      icon: <CheckCircle className="h-6 w-6 text-[#22c55e]" />,
      text: "text-[#22c55e]",
    },
    error: {
      bg: "bg-[#ef4444]/20",
      border: "border-[#ef4444]/50",
      icon: <XCircle className="h-6 w-6 text-[#ef4444]" />,
      text: "text-[#ef4444]",
    },
    warning: {
      bg: "bg-[#f59e0b]/20",
      border: "border-[#f59e0b]/50",
      icon: <AlertCircle className="h-6 w-6 text-[#f59e0b]" />,
      text: "text-[#f59e0b]",
    },
    info: {
      bg: "bg-[#3b82f6]/20",
      border: "border-[#3b82f6]/50",
      icon: <Info className="h-6 w-6 text-[#3b82f6]" />,
      text: "text-[#3b82f6]",
    },
  }

  const style = styles[type]

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm animate-in fade-in">
      <div
        className={`mx-4 max-w-md rounded-2xl border ${style.border} ${style.bg} p-6 shadow-2xl backdrop-blur-lg animate-in zoom-in-95 slide-in-from-top-4`}
      >
        <div className="flex items-start gap-4">
          <div className="flex-shrink-0">{style.icon}</div>
          <div className="flex-1">
            <h3 className={`text-lg font-semibold ${style.text}`}>{title}</h3>
            {message && <p className="mt-1 text-sm text-white/80">{message}</p>}
          </div>
          <button
            onClick={onClose}
            className="flex-shrink-0 rounded-lg p-1 text-white/60 transition-colors hover:bg-white/10 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
      </div>
    </div>
  )
}
