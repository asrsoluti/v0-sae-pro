"use client"

import { useState, useCallback } from "react"

interface Notification {
  id: string
  type: "success" | "error" | "warning" | "info"
  title: string
  message?: string
}

export function useNotification() {
  const [notification, setNotification] = useState<Notification | null>(null)

  const showNotification = useCallback((type: Notification["type"], title: string, message?: string) => {
    setNotification({
      id: Date.now().toString(),
      type,
      title,
      message,
    })
  }, [])

  const hideNotification = useCallback(() => {
    setNotification(null)
  }, [])

  return {
    notification,
    showNotification,
    hideNotification,
    showSuccess: (title: string, message?: string) => showNotification("success", title, message),
    showError: (title: string, message?: string) => showNotification("error", title, message),
    showWarning: (title: string, message?: string) => showNotification("warning", title, message),
    showInfo: (title: string, message?: string) => showNotification("info", title, message),
  }
}
