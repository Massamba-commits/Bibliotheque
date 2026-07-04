import { X, BookOpen, User, Calendar, Hash, Package } from "lucide-react"
import type { Livre } from "./data"

type Props = { livre: Livre; onFermer: () => void; onEmprunter: () => void }

export default function Modallivre({ livre, onFermer, onEmprunter }: Props) {
  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-md flex items-center justify-center z-50 px-4" onClick={onFermer}>
      <div className="glass-card rounded-3xl max-w-sm w-full overflow-hidden border border-white/[0.08] shadow-2xl" onClick={e => e.stopPropagation()}>
        {livre.image?.startsWith("http") ? (
          <img src={livre.image} alt={livre.titre} className="w-full h-52 object-cover" />
        ) : (
          <div className="w-full h-52 bg-gradient-to-br from-indigo-600 to-amber-500 flex items-center justify-center">
            <BookOpen size={48} color="rgba(255,255,255,0.6)" />
          </div>
        )}

        <div className="p-6">
          <div className="flex justify-between items-start mb-4">
            <div className="flex-1 pr-3">
              <h2 className="text-xl font-black text-white leading-tight">{livre.titre}</h2>
              <p className="text-white/45 text-sm mt-1">{livre.auteur}</p>
            </div>
            <button onClick={onFermer} className="text-white/25 hover:text-white transition p-1">
              <X size={18} />
            </button>
          </div>

          <div className="space-y-2 mb-5">
            {[
              { icon: Hash,     label: "Genre",  value: livre.genre                              },
              { icon: Calendar, label: "Année",  value: livre.annee                              },
              { icon: Package,  label: "Stock",  value: `${livre.stock} exemplaire(s)`           },
              { icon: BookOpen, label: "Statut", value: livre.disponible ? "Disponible" : "Épuisé" },
            ].map(info => (
              <div key={info.label} className="flex items-center justify-between px-4 py-2.5 bg-white/[0.04] rounded-xl">
                <div className="flex items-center gap-2 text-white/40">
                  <info.icon size={13} />
                  <span className="text-xs">{info.label}</span>
                </div>
                <span className={`text-sm font-semibold ${
                  info.label === "Statut"
                    ? livre.disponible ? "text-emerald-400" : "text-red-400"
                    : "text-white"
                }`}>{info.value}</span>
              </div>
            ))}
          </div>

          <button disabled={!livre.disponible} onClick={onEmprunter}
            className={`w-full py-3 rounded-xl font-bold text-sm transition-all flex items-center justify-center gap-2 ${
              livre.disponible ? "gradient-btn text-white" : "bg-white/[0.05] text-white/20 cursor-not-allowed"
            }`}>
            <BookOpen size={16} />
            {livre.disponible ? "Emprunter ce livre" : "Indisponible"}
          </button>
        </div>
      </div>
    </div>
  )
}