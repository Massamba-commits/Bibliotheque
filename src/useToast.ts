import { useState, useCallback } from "react"
import { type ToastData, type ToastType } from "./Toast"

export function useToast() {
  const [toasts, setToasts] = useState<ToastData[]>([])

  const toast = useCallback((type: ToastType, title: string, message?: string) => {
    const id = Math.random().toString(36).slice(2)
    setToasts(prev => [...prev, { id, type, title, message }])
  }, [])

  const removeToast = useCallback((id: string) => {
    setToasts(prev => prev.filter(t => t.id !== id))
  }, [])

  return {
    toasts,
    removeToast,
    success: (title: string, message?: string) => toast("success", title, message),
    error:   (title: string, message?: string) => toast("error",   title, message),
    warning: (title: string, message?: string) => toast("warning", title, message),
    info:    (title: string, message?: string) => toast("info",    title, message),
  }
}