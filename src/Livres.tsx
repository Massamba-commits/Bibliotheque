import { useState, useEffect } from "react"
import { Link } from "react-router-dom"
import { Search, BookOpen, LayoutGrid, List, SlidersHorizontal, Package, ArrowDown, ArrowRight, RotateCcw } from "lucide-react"
import api from "./api"
import { type Livre } from "./data"
import Modallivre from "./Modallivre"
import ModalCondition from "./ModalCondition"
import brandMark from "./assets/senbibliotheque-mark.svg"

const GENRES = ["Tous", "Roman", "Roman historique", "Philosophie", "Satire"]
const COUVERTURES = [
  `${import.meta.env.BASE_URL}images/laventure_ambigue.jpg`,
  `${import.meta.env.BASE_URL}images/les_bouts_de_bois_de_dieu.jpg`,
  `${import.meta.env.BASE_URL}images/une_si_longue_lettre.png`,
  `${import.meta.env.BASE_URL}images/xala.jpg`,
]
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

  const reinitialiserFiltres = () => {
    setRecherche("")
    setGenre("Tous")
    setDispo("tous")
    setAnneeMin("")
    setAnneeMax("")
  }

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

  const selectClass = "catalogue-control bg-[#12162A] border border-white/[0.08] text-white/70 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-indigo-500/50 transition"

  return (
    <div className="page-content catalogue-page min-h-screen bg-[#0D0F1C] p-4 md:p-8">

      <section className="catalogue-hero">
        <div className="catalogue-hero-copy">
          <div className="catalogue-brandline">
            <img src={brandMark} alt="" className="h-10 w-10 rounded-xl" />
            <span>SENBibliothèque <i /> Lire, partager, grandir</span>
          </div>
          <p className="page-eyebrow">Des histoires d'ici et d'ailleurs</p>
          <h1 className="catalogue-hero-title">
            Une bibliothèque<br />
            <em>qui vous ressemble.</em>
          </h1>
          <p className="catalogue-hero-description">
            Explorez les voix de la littérature sénégalaise et trouvez votre prochaine lecture.
            Consultez les ouvrages disponibles et empruntez en quelques instants.
          </p>
          <a href="#catalogue-books" className="catalogue-hero-action">
            Explorer les ouvrages <ArrowDown size={16} />
          </a>
          <div className="catalogue-hero-meta">
            <span><strong>{livres.length}</strong> ouvrage{livres.length !== 1 ? "s" : ""} au catalogue</span>
            <span className="catalogue-meta-divider" />
            <span>Un espace de lecture pour tous</span>
          </div>
        </div>
        <div className="catalogue-hero-art" aria-hidden="true">
          <div className="catalogue-art-orbit" />
          <div className="catalogue-cover-stack">
            {COUVERTURES.map((src, index) => (
              <img key={src} src={src} alt="" className={`catalogue-cover catalogue-cover--${index + 1}`} />
            ))}
          </div>
          <div className="catalogue-art-caption">
            <span>Les mots nous rapprochent</span>
            <strong>Teranga par la lecture</strong>
          </div>
        </div>
      </section>

      {!utilisateur && (
        <div className="catalogue-member-note">
          <BookOpen size={17} />
          <p>La consultation est libre. <button onClick={onLoginRequired}>Connectez-vous</button> pour emprunter un livre.</p>
          <ArrowRight size={16} className="catalogue-note-arrow" />
        </div>
      )}

      <section className="catalogue-browser" id="catalogue-books">
        <div className="catalogue-section-heading">
          <div>
            <p className="page-eyebrow">Parcourir la collection</p>
            <h2>À chacun son histoire.</h2>
          </div>
          <p>Recherchez un titre, un auteur ou laissez-vous guider par les filtres.</p>
        </div>

        <div className="catalogue-tools glass-card">
          <div className="catalogue-search-row">
            <div className="catalogue-search-box">
              <Search size={19} aria-hidden="true" />
              <input
                type="search"
                aria-label="Rechercher un titre ou un auteur"
                placeholder="Un titre, un auteur..."
                value={recherche}
                onChange={e => setRecherche(e.target.value)}
              />
            </div>
            <button
              onClick={() => setShowFiltres(v => !v)}
              aria-expanded={showFiltres}
              className={`catalogue-filter-button ${showFiltres ? "is-active" : ""}`}
            >
              <SlidersHorizontal size={17} />
              <span>Filtres</span>
            </button>
          </div>

          <div className="catalogue-genre-row" aria-label="Filtrer par genre">
            {GENRES.map(g => (
              <button
                key={g}
                onClick={() => setGenre(g)}
                className={`catalogue-genre-chip ${genre === g ? "is-active" : ""}`}
                aria-pressed={genre === g}
              >
                {g}
              </button>
            ))}
          </div>

          {showFiltres && (
            <div className="catalogue-advanced-filters">
              <select aria-label="Disponibilité" value={dispo} onChange={e => setDispo(e.target.value as typeof dispo)} className={selectClass}>
                <option value="tous">Toutes les disponibilités</option>
                <option value="dispo">Disponibles</option>
                <option value="emprunte">Empruntés</option>
              </select>
              <select aria-label="Trier les livres" value={tri} onChange={e => setTri(e.target.value)} className={selectClass}>
                {TRIS.map(t => <option key={t.value} value={t.value}>{t.label}</option>)}
              </select>
              <input aria-label="Année minimale" type="number" placeholder="Année min." value={anneeMin}
                onChange={e => setAnneeMin(e.target.value)} className={selectClass} />
              <input aria-label="Année maximale" type="number" placeholder="Année max." value={anneeMax}
                onChange={e => setAnneeMax(e.target.value)} className={selectClass} />
            </div>
          )}

          <div className="catalogue-results-toolbar">
            <p><strong>{livresFiltres.length}</strong> résultat{livresFiltres.length !== 1 ? "s" : ""}</p>
            <div className="catalogue-view-toggle" aria-label="Mode d'affichage">
              <button onClick={() => setVue("grille")} aria-label="Affichage en grille" aria-pressed={vue === "grille"}
                className={vue === "grille" ? "is-active" : ""}>
                <LayoutGrid size={17} />
              </button>
              <button onClick={() => setVue("liste")} aria-label="Affichage en liste" aria-pressed={vue === "liste"}
                className={vue === "liste" ? "is-active" : ""}>
                <List size={17} />
              </button>
            </div>
          </div>
        </div>
      </section>

      {loading ? (
        <div className="catalogue-status" role="status">
          <BookOpen size={28} className="animate-pulse" />
          <p>Nous ouvrons les rayons...</p>
        </div>
      ) : livresFiltres.length === 0 ? (
        livres.length === 0 ? (
          <section className="catalogue-empty">
            <div className="catalogue-empty-art" aria-hidden="true">
              <BookOpen size={42} />
              <span />
            </div>
            <div>
              <p className="page-eyebrow">Les rayons se remplissent</p>
              <h2>Votre prochaine lecture se prépare.</h2>
              <p>Le catalogue n'a pas encore reçu ses premiers ouvrages. Revenez bientôt pour découvrir la collection.</p>
              {utilisateur?.role === "admin" && (
                <Link to="/admin" className="catalogue-empty-action">
                  Ajouter le premier livre <ArrowRight size={16} />
                </Link>
              )}
            </div>
          </section>
        ) : (
          <section className="catalogue-empty catalogue-empty--search">
            <div className="catalogue-empty-art" aria-hidden="true"><Search size={36} /></div>
            <div>
              <p className="page-eyebrow">Aucun résultat</p>
              <h2>Essayez une autre recherche.</h2>
              <p>Aucun ouvrage ne correspond à ces critères. Modifiez les filtres pour élargir votre recherche.</p>
              <button onClick={reinitialiserFiltres} className="catalogue-empty-action">
                <RotateCcw size={15} /> Réinitialiser les filtres
              </button>
            </div>
          </section>
        )
      ) : (
        <div className={vue === "grille"
          ? "catalogue-book-grid grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4"
          : "catalogue-book-list space-y-3"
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