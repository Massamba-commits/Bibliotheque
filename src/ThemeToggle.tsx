import { Moon, Sun } from "lucide-react"

type Props = {
  isLightMode: boolean
  onToggle: () => void
  className?: string
}

export default function ThemeToggle({ isLightMode, onToggle, className = "" }: Props) {
  const label = isLightMode ? "Passer au mode sombre" : "Passer au mode clair"

  return (
    <button
      type="button"
      onClick={onToggle}
      aria-label={label}
      title={label}
      className={`theme-toggle inline-flex items-center justify-center gap-2 rounded-xl border border-white/[0.08] bg-white/[0.05] px-3 py-2 text-white/70 transition hover:bg-white/10 hover:text-white ${className}`}
    >
      {isLightMode ? <Moon size={16} /> : <Sun size={16} />}
      <span className="sr-only">{label}</span>
    </button>
  )
}
