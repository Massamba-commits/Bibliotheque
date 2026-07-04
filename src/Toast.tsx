import { useEffect, useState } from "react"
import { CheckCircle, XCircle, AlertTriangle, Info, X } from "lucide-react"

export type ToastType = "success" | "error" | "warning" | "info"

export type ToastData = {
  id: string
  type: ToastType
  title: string
  message?: string
}

type Props = {
  toasts: ToastData[]
  onRemove: (id: string) => void
}

function ToastItem({ toast, onRemove }: { toast: ToastData; onRemove: (id: string) => void }) {
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    setTimeout(() => setVisible(true), 10)
    const timer = setTimeout(() => {
      setVisible(false)
      setTimeout(() => onRemove(toast.id), 300)
    }, 4000)
    return () => clearTimeout(timer)
  }, [])

  const config = {
    success: {
      icon: CheckCircle,
      bg:   "bg-emerald-500/15 border-emerald-500/30",
      icon_color: "text-emerald-400",
      title_color: "text-emerald-300",
    },
    error: {
      icon: XCircle,
      bg:   "bg-red-500/15 border-red-500/30",
      icon_color: "text-red-400",
      title_color: "text-red-300",
    },
    warning: {
      icon: AlertTriangle,
      bg:   "bg-amber-500/15 border-amber-500/30",
      icon_color: "text-amber-400",
      title_color: "text-amber-300",
    },
    info: {
      icon: Info,
      bg:   "bg-indigo-500/15 border-indigo-500/30",
      icon_color: "text-indigo-400",
      title_color: "text-indigo-300",
    },
  }[toast.type]

  const Icon = config.icon

  return (
    <div className={`flex items-start gap-3 p-4 rounded-2xl border backdrop-blur-xl shadow-2xl transition-all duration-300 ${config.bg} ${
      visible ? "opacity-100 translate-x-0" : "opacity-0 translate-x-full"
    }`}
      style={{ minWidth: "300px", maxWidth: "380px" }}>
      <div className={`mt-0.5 flex-shrink-0 ${config.icon_color}`}>
        <Icon size={18} strokeWidth={2} />
      </div>
      <div className="flex-1 min-w-0">
        <p className={`font-bold text-sm ${config.title_color}`}>{toast.title}</p>
        {toast.message && (
          <p className="text-white/45 text-xs mt-0.5 leading-relaxed">{toast.message}</p>
        )}
      </div>
      <button onClick={() => { setVisible(false); setTimeout(() => onRemove(toast.id), 300) }}
        className="text-white/25 hover:text-white/60 transition flex-shrink-0">
        <X size={14} />
      </button>
    </div>
  )
}

export function ToastContainer({ toasts, onRemove }: Props) {
  return (
    <div className="fixed top-5 right-5 z-[100] space-y-2 pointer-events-none">
      {toasts.map(t => (
        <div key={t.id} className="pointer-events-auto">
          <ToastItem toast={t} onRemove={onRemove} />
        </div>
      ))}
    </div>
  )
}