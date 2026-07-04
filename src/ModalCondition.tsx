import { X, Clock, RefreshCw, AlertCircle, BookOpen, Ban } from "lucide-react"
import type { Livre } from "./data"

type Props = {
  livre: Livre; conditionAcceptee: boolean
  setConditionAcceptee: (v: boolean) => void
  onAccepter: () => void; onAnnuler: () => void
}

export default function ModalCondition({ livre, conditionAcceptee, setConditionAcceptee, onAccepter, onAnnuler }: Props) {
  const retour = new Date()
  retour.setDate(retour.getDate() + 15)

  const conditions = [
    { icon: Clock,        text: `Durée d'emprunt : 15 jours (retour avant le ${retour.toLocaleDateString("fr-FR")})` },
    { icon: RefreshCw,    text: "Renouvellement possible une seule fois."                                              },
    { icon: AlertCircle,  text: "Pénalité de 500 FCFA par jour de retard."                                            },
    { icon: BookOpen,     text: "Le livre doit être retourné en bon état."                                             },
    { icon: Ban,          text: "Le prêt est strictement personnel."                                                   },
  ]

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-md flex items-center justify-center z-50 px-4">
      <div className="glass-card rounded-3xl max-w-md w-full p-7 border border-white/[0.08] shadow-2xl">
        <div className="flex items-start justify-between mb-5">
          <div>
            <h2 className="text-xl font-black text-white">Conditions d'emprunt</h2>
            <p className="text-indigo-400 text-sm mt-0.5 truncate max-w-[260px]">"{livre.titre}"</p>
          </div>
          <button onClick={onAnnuler} className="text-white/25 hover:text-white transition p-1">
            <X size={18} />
          </button>
        </div>

        <div className="space-y-2.5 mb-5">
          {conditions.map((c, i) => (
            <div key={i} className="flex items-start gap-3 p-3 bg-white/[0.04] rounded-xl">
              <div className="w-7 h-7 rounded-lg bg-indigo-500/15 flex items-center justify-center flex-shrink-0 mt-0.5">
                <c.icon size={13} className="text-indigo-400" />
              </div>
              <p className="text-white/60 text-sm leading-relaxed">{c.text}</p>
            </div>
          ))}
        </div>

        <label className="flex items-center gap-3 cursor-pointer mb-5 p-4 bg-white/[0.04] rounded-xl border border-white/[0.07] hover:border-indigo-500/30 transition">
          <div className={`w-5 h-5 rounded-md border-2 flex items-center justify-center flex-shrink-0 transition ${
            conditionAcceptee ? "bg-indigo-500 border-indigo-500" : "border-white/20"
          }`}>
            {conditionAcceptee && <span className="text-white text-xs font-black">✓</span>}
          </div>
          <input type="checkbox" checked={conditionAcceptee}
            onChange={e => setConditionAcceptee(e.target.checked)} className="hidden" />
          <span className="text-white/60 text-sm">J'accepte les conditions d'emprunt</span>
        </label>

        <button onClick={onAccepter} disabled={!conditionAcceptee}
          className={`w-full py-3 rounded-xl font-bold text-sm transition-all flex items-center justify-center gap-2 ${
            conditionAcceptee ? "gradient-btn text-white" : "bg-white/[0.05] text-white/20 cursor-not-allowed"
          }`}>
          <BookOpen size={16} />
          Confirmer l'emprunt
        </button>
      </div>
    </div>
  )
}