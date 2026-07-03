import { useState, useEffect } from "react"
import api from "./api"
import { type Livre, genres } from "./data"
import Modallivre from "./Modallivre"
import ModalCondition from "./ModalCondition"
import Cartelivre from "./Cartelivre"

export default function Livres() {
  const [listeLivres, setListeLivres] = useState<Livre[]>([])
  const [loading, setLoading]         = useState(true)
  const [recherche, setRecherche]     = useState("")
  const [genreSelectionne, setGenreSelectionne] = useState("Tous")
  const [livreSelectionne, setLivreSelectionne] = useState<Livre | null>(null)
  const [afficherConditions, setAfficherConditions] = useState(false)
  const [conditionAcceptee, setConditionAcceptee]   = useState(false)

  // ── Charger les livres depuis le backend ──
  useEffect(() => {
    api.get("/livres")
      .then(res => setListeLivres(res.data))
      .catch(err => console.error(err))
      .finally(() => setLoading(false))
  }, [])

  const livresFiltres = listeLivres.filter((l) =>
    (l.titre.toLowerCase().includes(recherche.toLowerCase()) ||
      l.auteur.toLowerCase().includes(recherche.toLowerCase())) &&
    (genreSelectionne === "Tous" || l.genre === genreSelectionne)
  )

  // ── Emprunter → appel backend ──
  const emprunterLivre = async () => {
    if (!livreSelectionne || !conditionAcceptee) return
    try {
      await api.post("/emprunts", { livreId: livreSelectionne.id })

      // Mettre à jour le stock localement
      setListeLivres(prev =>
        prev.map(l =>
          l.id === livreSelectionne.id
            ? { ...l, stock: (l.stock ?? 1) - 1, disponible: ((l.stock ?? 1) - 1) > 0 }
            : l
        )
      )

      alert(`✅ Livre "${livreSelectionne.titre}" emprunté avec succès !`)
    } catch (err: any) {
      alert(err.response?.data?.message || "Erreur lors de l'emprunt.")
    } finally {
      setLivreSelectionne(null)
      setAfficherConditions(false)
      setConditionAcceptee(false)
    }
  }

  if (loading) return (
    <div className="flex items-center justify-center py-20 text-gray-400">
      Chargement des livres...
    </div>
  )

  return (
    <div className="max-w-6xl mx-auto px-6 py-8">

      <div className="mb-6">
        <h2 className="text-3xl font-black text-gray-800">Catalogue des livres 📖</h2>
        <p className="text-gray-500 mt-1">{listeLivres.length} livres dans la bibliothèque</p>
      </div>

      {/* Recherche */}
      <div className="bg-white rounded-2xl shadow p-5 mb-8 border border-gray-100">
        <div className="flex flex-col md:flex-row gap-4">
          <input
            type="text"
            placeholder="🔍 Rechercher un livre ou un auteur..."
            value={recherche}
            onChange={(e) => setRecherche(e.target.value)}
            className="flex-1 border-2 border-blue-200 rounded-xl px-4 py-3 text-gray-700 focus:outline-none focus:border-blue-500 bg-blue-50"
          />
          <select
            value={genreSelectionne}
            onChange={(e) => setGenreSelectionne(e.target.value)}
            className="border-2 border-blue-200 rounded-xl px-4 py-3 text-gray-700 focus:outline-none focus:border-blue-500 bg-blue-50"
          >
            {genres.map((g) => <option key={g} value={g}>{g}</option>)}
          </select>
        </div>
      </div>

      {/* Grille livres */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {livresFiltres.map((livre) => (
          <Cartelivre key={livre.id} livre={livre} onClick={setLivreSelectionne} />
        ))}
      </div>

      {livresFiltres.length === 0 && !loading && (
        <div className="text-center py-16 text-gray-400">
          <div className="text-5xl mb-4">🔍</div>
          <p className="text-lg">Aucun livre trouvé.</p>
        </div>
      )}

      {/* Modal livre */}
      {livreSelectionne && !afficherConditions && (
        <Modallivre
          livre={livreSelectionne}
          onFermer={() => setLivreSelectionne(null)}
          onEmprunter={() => setAfficherConditions(true)}
        />
      )}

      {/* Modal conditions */}
      {afficherConditions && livreSelectionne && (
        <ModalCondition
          livre={livreSelectionne}
          conditionAcceptee={conditionAcceptee}
          setConditionAcceptee={setConditionAcceptee}
          onAccepter={emprunterLivre}
          onAnnuler={() => {
            setAfficherConditions(false)
            setConditionAcceptee(false)
          }}
        />
      )}
    </div>
  )
}