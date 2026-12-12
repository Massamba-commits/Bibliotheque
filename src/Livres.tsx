import { useState, useEffect } from "react"
import { Search, BookOpen, LayoutGrid, List, SlidersHorizontal, Package } from "lucide-react"
import api from "./api"
import { type Livre } from "./data"
import Modallivre from "./Modallivre"
import ModalCondition from "./ModalCondition"

const GENRES = ["Tous", "Roman", "Roman historique", "Philosophie", "Satire"]
const TRIS   = [
  { label: "Récent",   value: "recent"     },
  { label: "A → Z",   value: "az"          },
  { label: "Z → A",   value: "za"          },
  { label: "Année ↑",  value: "annee_asc"  },
  { label: "Année ↓",  value: "annee_desc" },
]

type Props = {
  utilisateur: any
  onLoginRequired: () => void
}

function CarteLivre({ livre, onClick, vue }: { livre: Livre; onClick: (l: Livre) => void; vue: "grille" | "liste" }) {
  const couleurGenre: Record<string, string> = {
    "Roman":            "from-indigo-600 to-indigo-800",
    "Roman historique": "from-amber-500 to-orange-700",
    "Philosophie":      "from-blue-600 to-indigo-800",
    "Satire":           "from-rose-500 to-pink-700",
  }
  const couleur  = couleurGenre[livre.genre] || "from-slate-600 to-slate-800"
  const hasImage = livre.image?.startsWith("http")
  // Semantic badge variants keep stock and availability readable in both themes.
  const disponibiliteBadge = livre.disponible
    ? "catalogue-badge--success"
    : "catalogue-badge--danger"
  const stockBadge = livre.stock > 2
    ? "catalogue-badge--success"
    : livre.stock > 0
      ? "catalogue-badge--warning"
      : "catalogue-badge--danger"

  if (vue === "liste") {
    return (
      <div onClick={() => onClick(livre)}
        className="glass-card rounded-xl p-4 flex items-center gap-4 cursor-pointer card-hover border border-white/[0.06] hover:border-indigo-500/30">
        {hasImage ? (
          <img src={livre.image} alt={livre.titre} className="w-11 h-14 object-cover rounded-lg flex-shrink-0" />
        ) : (
          <div className={`w-11 h-14 rounded-lg bg-gradient-to-br ${couleur} flex items-center justify-center flex-shrink-0`}>
            <BookOpen size={16} color="white" />
          </div>
        )}
        <div className="flex-1 min-w-0">
          <h3 className="catalogue-card-title text-white truncate">{livre.titre}</h3>
          <p className="text-white/40 text-xs mt-0.5">{livre.auteur} · {livre.annee}</p>
        </div>
        <div className="flex items-center gap-2 flex-shrink-0">
          <span className="catalogue-badge catalogue-badge--genre catalogue-badge--desktop-only">{livre.genre}</span>
          <span className="catalogue-badge catalogue-badge--neutral">
            <Package size={10} /> {livre.stock}
          </span>
          <span className={`catalogue-badge ${disponibiliteBadge}`}>
            {livre.disponible ? "Disponible" : "Épuisé"}
          </span>
        </div>
      </div>
    )
  }

  return (
    <div onClick={() => onClick(livre)}
      className="glass-card rounded-2xl overflow-hidden cursor-pointer card-hover border border-white/[0.06] hover:border-indigo-500/30">
      {hasImage ? (
        <img src={livre.image} alt={livre.titre} className="w-full h-48 object-cover" />
      ) : (
        <div className={`bg-gradient-to-br ${couleur} h-48 flex flex-col items-center justify-center gap-2`}>
          <BookOpen size={32} color="rgba(255,255,255,0.7)" />
          <p className="text-white/50 text-xs text-center px-4 font-medium">{livre.titre}</p>
        </div>
      )}
      <div className="p-4">
        <div className="flex justify-between items-start mb-2 gap-2">
          <h2 className="catalogue-card-title text-white line-clamp-2 flex-1">{livre.titre}</h2>
          <span className={`catalogue-badge flex-shrink-0 ${disponibiliteBadge}`}>
            {livre.disponible ? "Disponible" : "Épuisé"}
          </span>
        </div>
        <p className="catalogue-card-author text-white/40 mb-3">{livre.auteur}</p>
        <div className="flex justify-between items-center">
          <span className="catalogue-badge catalogue-badge--genre">{livre.genre}</span>
          <span className="catalogue-badge catalogue-badge--neutral">{livre.annee}</span>
        </div>
        <div className="mt-3">
          <span className={`catalogue-badge ${stockBadge}`}>
            <Package size={12} />
            {livre.stock} exemplaire{livre.stock !== 1 ? "s" : ""}
          </span>
        </div>
      </div>
    </div>
  )
}

export default function Livres({ utilisateur, onLoginRequired }: Props) {
  const [livres,    setLivres]    = useState<Livre[]>([])
  const [loading,   setLoading]   = useState(true)
  const [recherche, setRecherche] = useState("")
  const [genre,     setGenre]     = useState("Tous")
  const [tri,       setTri]       = useState("recent")
  const [dispo,     setDispo]     = useState<"tous" | "dispo" | "emprunte">("tous")
  const [anneeMin,  setAnneeMin]  = useState("")
  const [anneeMax,  setAnneeMax]  = useState("")
  const [vue,       setVue]       = useState<"grille" | "liste">("grille")
  const [livreSelectionne,   setLivreSelectionne]   = useState<Livre | null>(null)
  const [afficherConditions, setAfficherConditions] = useState(false)
  const [conditionAcceptee,  setConditionAcceptee]  = useState(false)
  const [showFiltres, setShowFiltres] = useState(false)

  useEffect(() => {
    api.get("/livres").then(r => setLivres(r.data)).catch(console.error).finally(() => setLoading(false))
  }, [])

  const livresFiltres = livres
    .filter(l => {
      const q = recherche.toLowerCase()
      return (
        (l.titre.toLowerCase().includes(q) || l.auteur.toLowerCase().includes(q)) &&
        (genre === "Tous" || l.genre === genre) &&
        (dispo === "tous" || (dispo === "dispo" ? l.disponible : !l.disponible)) &&
        (!anneeMin || l.annee >= +anneeMin) &&
        (!anneeMax || l.annee <= +anneeMax)
      )
    })
    .sort((a, b) => {
      if (tri === "az")         return a.titre.localeCompare(b.titre)
      if (tri === "za")         return b.titre.localeCompare(a.titre)
      if (tri === "annee_asc")  return a.annee - b.annee
      if (tri === "annee_desc") return b.annee - a.annee
      return b.id - a.id
    })

  const handleEmprunter = () => {
    if (!utilisateur) {
      onLoginRequired()
      return
    }
    setAfficherConditions(true)
  }

  const emprunterLivre = async () => {
    if (!utilisateur) { onLoginRequired(); return }
    if (!livreSelectionne || !conditionAcceptee) return
    try {
      await api.post("/emprunts", { livreId: livreSelectionne.id })
      setLivres(prev => prev.map(l =>
        l.id === livreSelectionne.id
          ? { ...l, stock: l.stock - 1, disponible: l.stock - 1 > 0 }
          : l
      ))
      alert(`✅ "${livreSelectionne.titre}" emprunté avec succès !`)
    } catch (e: any) {
      alert(e.response?.data?.message || "Erreur lors de l'emprunt.")
    } finally {
      setLivreSelectionne(null); setAfficherConditions(false); setConditionAcceptee(false)
    }
  }

  const selectClass = "bg-[#12162A] border border-white/[0.08] text-white/70 rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-indigo-500/50 transition"

  return (
    <div className="page-content min-h-screen bg-[#0D0F1C] text-white p-6">

      <div className="mb-6">
        <div className="page-heading">
          <div>
            <p className="page-eyebrow mb-2">À découvrir</p>
            <h2 className="text-3xl md:text-4xl font-black gradient-text">Le catalogue</h2>
            <p className="text-white/30 text-sm mt-2">{livres.length} livres à parcourir dans la bibliothèque</p>
          </div>
        </div>
        {!utilisateur && (
          <div className="bg-indigo-500/10 border border-indigo-500/20 rounded-xl px-4 py-2.5 flex items-center gap-2">
            <BookOpen size={14} className="text-indigo-400 flex-shrink-0" />
            <p className="text-indigo-300 text-xs">
              Parcourez le catalogue librement.{" "}
              <span onClick={onLoginRequired} className="text-amber-400 font-bold cursor-pointer hover:underline">
                Connectez-vous
              </span>{" "}
              pour emprunter un livre.
            </p>
          </div>
        )}
      </div>

      {/* Barre recherche */}
      <div className="glass-card rounded-2xl p-4 mb-5 border border-white/[0.06]">
        <div className="flex gap-3 mb-3">
          <div className="relative flex-1">
            <Search size={15} className="absolute left-4 top-1/2 -translate-y-1/2 text-white/25" />
            <input type="text" placeholder="Rechercher un titre ou un auteur..." value={recherche}
              onChange={e => setRecherche(e.target.value)}
              className="w-full bg-white/[0.05] border border-white/[0.07] text-white placeholder-white/25 rounded-xl pl-11 pr-4 py-2.5 text-sm focus:outline-none focus:border-indigo-500/50 transition" />
          </div>
          <button onClick={() => setShowFiltres(v => !v)}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl border text-sm font-semibold transition ${
              showFiltres ? "gradient-btn text-white border-transparent" : "border-white/10 text-white/50 hover:text-white hover:bg-white/5"
            }`}>
            <SlidersHorizontal size={15} />
            <span className="hidden md:block">Filtres</span>
          </button>
        </div>

        {showFiltres && (
          <div className="grid grid-cols-2 md:grid-cols-5 gap-3 pt-3 border-t border-white/[0.06]">
            <select value={genre} onChange={e => setGenre(e.target.value)} className={selectClass}>
              {GENRES.map(g => <option key={g} value={g} className="bg-[#12162A]">{g}</option>)}
            </select>
            <select value={dispo} onChange={e => setDispo(e.target.value as any)} className={selectClass}>
              <option value="tous"     className="bg-[#12162A]">Disponibilité</option>
              <option value="dispo"    className="bg-[#12162A]">Disponibles</option>
              <option value="emprunte" className="bg-[#12162A]">Empruntés</option>
            </select>
            <select value={tri} onChange={e => setTri(e.target.value)} className={selectClass}>
              {TRIS.map(t => <option key={t.value} value={t.value} className="bg-[#12162A]">{t.label}</option>)}
            </select>
            <input type="number" placeholder="Année min" value={anneeMin}
              onChange={e => setAnneeMin(e.target.value)}
              className="bg-[#12162A] border border-white/10 text-white/70 placeholder-white/25 rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-indigo-500/50" />
            <input type="number" placeholder="Année max" value={anneeMax}
              onChange={e => setAnneeMax(e.target.value)}
              className="bg-[#12162A] border border-white/10 text-white/70 placeholder-white/25 rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-indigo-500/50" />
          </div>
        )}

        <div className="flex items-center justify-between mt-3">
          <p className="text-white/30 text-xs">{livresFiltres.length} résultat{livresFiltres.length !== 1 ? "s" : ""}</p>
          <div className="flex gap-1">
            <button onClick={() => setVue("grille")}
              className={`p-2 rounded-lg transition ${vue === "grille" ? "gradient-btn text-white" : "text-white/30 hover:text-white hover:bg-white/5"}`}>
              <LayoutGrid size={15} />
            </button>
            <button onClick={() => setVue("liste")}
              className={`p-2 rounded-lg transition ${vue === "liste" ? "gradient-btn text-white" : "text-white/30 hover:text-white hover:bg-white/5"}`}>
              <List size={15} />
            </button>
          </div>
        </div>
      </div>

      {/* Résultats */}
      {loading ? (
        <div className="text-center py-20 text-white/30">
          <BookOpen size={40} className="mx-auto mb-4 animate-pulse" />
          <p>Chargement du catalogue...</p>
        </div>
      ) : livresFiltres.length === 0 ? (
        <div className="text-center py-20 text-white/30">
          <Search size={40} className="mx-auto mb-4" />
          <p>Aucun livre trouvé.</p>
        </div>
      ) : (
        <div className={vue === "grille"
          ? "grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4"
          : "space-y-2"
        }>
          {livresFiltres.map(l => <CarteLivre key={l.id} livre={l} onClick={setLivreSelectionne} vue={vue} />)}
        </div>
      )}

      {livreSelectionne && !afficherConditions && (
        <Modallivre livre={livreSelectionne} onFermer={() => setLivreSelectionne(null)}
          onEmprunter={handleEmprunter} />
      )}
      {afficherConditions && livreSelectionne && (
        <ModalCondition livre={livreSelectionne} conditionAcceptee={conditionAcceptee}
          setConditionAcceptee={setConditionAcceptee} onAccepter={emprunterLivre}
          onAnnuler={() => { setAfficherConditions(false); setConditionAcceptee(false) }} />
      )}
    </div>
  )
}