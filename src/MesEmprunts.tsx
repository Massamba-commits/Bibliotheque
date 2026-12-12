import { useState, useEffect } from "react"
import { AlertTriangle, Archive, BookOpen, Undo2 } from "lucide-react"
import api from "./api"

type Emprunt = {
  id: number
  livre: { id: number; titre: string; auteur: string; genre: string; image: string }
  dateEmprunt: string
  dateRetourPrevue: string
  dateRetourEffective?: string
  statut: "en_cours" | "en_retard" | "retourne"
}

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("fr-FR", { day: "2-digit", month: "2-digit", year: "numeric" })
}

function BadgeStatut({ statut }: { statut: Emprunt["statut"] }) {
  const s = {
    en_cours:  { bg: "bg-blue-500/20 text-blue-400",   label: "En cours"  },
    en_retard: { bg: "bg-red-500/20 text-red-400",     label: "En retard" },
    retourne:  { bg: "bg-green-500/20 text-green-400", label: "Retourné"  },
  }[statut]
  return <span className={`text-xs font-bold px-3 py-1 rounded-full ${s.bg}`}>{s.label}</span>
}

export default function MesEmprunts() {
  const [emprunts, setEmprunts] = useState<Emprunt[]>([])
  const [loading,  setLoading]  = useState(true)
  const [onglet,   setOnglet]   = useState<"encours" | "historique">("encours")

  useEffect(() => {
    api.get("/emprunts/mes-emprunts")
      .then(r => setEmprunts(r.data))
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [])

  const retourner = async (id: number) => {
    try {
      await api.patch(`/emprunts/${id}/retourner`)
      setEmprunts(prev => prev.map(e =>
        e.id === id ? { ...e, statut: "retourne" as const, dateRetourEffective: new Date().toISOString() } : e
      ))
    } catch (e) { console.error(e) }
  }

  const enCours    = emprunts.filter(e => e.statut !== "retourne")
  const historique = emprunts.filter(e => e.statut === "retourne")
  const enRetard   = emprunts.filter(e => e.statut === "en_retard")

  if (loading) return <div className="min-h-screen bg-[#0F0A1E] flex items-center justify-center text-white/40">Chargement...</div>

  return (
    <div className="min-h-screen bg-[#0F0A1E] text-white">
      <div className="max-w-3xl mx-auto px-6 py-8">

        <h2 className="text-3xl font-black gradient-text mb-1">Mes emprunts</h2>
        <p className="text-white/40 text-sm mb-6">Suivi de vos emprunts</p>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-4 mb-6">
          {[
            { label: "En cours",  value: enCours.length,    gradient: "from-violet-600 to-purple-800" },
            { label: "En retard", value: enRetard.length,   gradient: "from-orange-500 to-red-700"    },
            { label: "Retournés", value: historique.length, gradient: "from-emerald-500 to-teal-700"  },
          ].map(s => (
            <div key={s.label} className={`bg-gradient-to-br ${s.gradient} rounded-2xl p-4 text-white shadow-xl`}>
              <p className="text-3xl font-black">{s.value}</p>
              <p className="text-xs opacity-80 mt-1">{s.label}</p>
            </div>
          ))}
        </div>

        {/* Alerte retard */}
        {enRetard.length > 0 && (
          <div className="bg-red-500/10 border border-red-500/30 rounded-2xl px-5 py-4 mb-6 flex items-center gap-3">
            <AlertTriangle size={20} className="flex-shrink-0 text-red-400" aria-hidden="true" />
            <div>
              <p className="text-red-400 font-bold text-sm">
                {enRetard.length} livre{enRetard.length > 1 ? "s" : ""} en retard
              </p>
              <p className="text-red-400/60 text-xs">Merci de les retourner dès que possible.</p>
            </div>
          </div>
        )}

        {/* Onglets */}
        <div className="flex gap-2 mb-5">
          {(["encours", "historique"] as const).map(tab => (
            <button key={tab} onClick={() => setOnglet(tab)}
              className={`px-5 py-2.5 rounded-xl text-sm font-semibold transition-all ${
                onglet === tab ? "gradient-btn text-white shadow-lg" : "bg-white/5 text-white/40 hover:text-white hover:bg-white/10"
              }`}>
              {tab === "encours" ? `En cours (${enCours.length})` : `Historique (${historique.length})`}
            </button>
          ))}
        </div>

        {/* Liste */}
        <div className="space-y-3">
          {(onglet === "encours" ? enCours : historique).map(e => (
            <div key={e.id} className="glass-card rounded-2xl p-4 flex items-center gap-4 border border-white/10">
              {e.livre.image?.startsWith("http") ? (
                <img src={e.livre.image} alt={e.livre.titre} className="w-12 h-16 object-cover rounded-xl flex-shrink-0" />
              ) : (
                <div className="book-cover-placeholder w-12 h-16 rounded-xl flex items-center justify-center flex-shrink-0">
                  <BookOpen size={20} aria-hidden="true" />
                </div>
              )}
              <div className="flex-1 min-w-0">
                <p className="font-bold text-white truncate">{e.livre.titre}</p>
                <p className="text-white/40 text-xs">{e.livre.auteur}</p>
                <div className="flex flex-wrap gap-x-4 mt-1">
                  <span className="text-xs text-white/30">
                    Emprunté le <span className="text-white/60">{formatDate(e.dateEmprunt)}</span>
                  </span>
                  {e.dateRetourEffective ? (
                    <span className="text-xs text-green-400">
                      Retourné le {formatDate(e.dateRetourEffective)}
                    </span>
                  ) : (
                    <span className={`text-xs ${e.statut === "en_retard" ? "text-red-400 font-bold" : "text-white/30"}`}>
                      Retour le {formatDate(e.dateRetourPrevue)}
                    </span>
                  )}
                </div>
              </div>
              <div className="flex flex-col items-end gap-2">
                <BadgeStatut statut={e.statut} />
                {e.statut !== "retourne" && (
                  <button onClick={() => retourner(e.id)}
                    className="inline-flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-xl border border-violet-500 text-violet-400 hover:bg-violet-500 hover:text-white transition">
                    <Undo2 size={14} aria-hidden="true" /> Retourner
                  </button>
                )}
              </div>
            </div>
          ))}

          {(onglet === "encours" ? enCours : historique).length === 0 && (
            <div className="text-center py-16 text-white/30">
              <div className="empty-state-icon mx-auto mb-3">
                {onglet === "encours"
                  ? <BookOpen size={26} aria-hidden="true" />
                  : <Archive size={26} aria-hidden="true" />}
              </div>
              <p>{onglet === "encours" ? "Aucun emprunt en cours." : "Aucun historique."}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}