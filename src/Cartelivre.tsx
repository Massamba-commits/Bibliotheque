import type { Livre } from "./data"

type Props = {
  livre: Livre
  onClick: (l: Livre) => void
}

const couleurGenre: Record<string, string> = {
  "Roman":            "from-blue-400 to-blue-600",
  "Roman historique": "from-amber-400 to-amber-600",
  "Philosophie":      "from-purple-400 to-purple-600",
  "Satire":           "from-rose-400 to-rose-600",
}

export default function CarteLivre({ livre, onClick }: Props) {
  if (!livre) return null

  const couleur = couleurGenre[livre.genre] || "from-gray-400 to-gray-600"
  const hasImage = livre.image && livre.image.startsWith("http")

  return (
    <div onClick={() => onClick(livre)}
      className="bg-white rounded-2xl shadow-md hover:shadow-xl transition-all duration-300 cursor-pointer border border-blue-100 hover:border-blue-400 hover:-translate-y-1">

      {/* Image */}
      {hasImage ? (
        <img src={livre.image} alt={livre.titre}
          className="w-full h-40 object-cover rounded-t-2xl" />
      ) : (
        <div className={`bg-gradient-to-br ${couleur} rounded-t-2xl h-40 flex flex-col items-center justify-center text-white`}>
          <span className="text-5xl mb-1">📖</span>
          <p className="text-xs font-bold opacity-90 px-2 text-center">{livre.titre}</p>
        </div>
      )}

      {/* Infos */}
      <div className="p-5">
        <div className="flex justify-between items-start mb-2">
          <h2 className="font-bold text-gray-800 text-lg leading-tight line-clamp-2">{livre.titre}</h2>
          <span className={`text-xs px-2 py-1 rounded-full font-medium ml-2 shrink-0 ${
            livre.disponible ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"
          }`}>
            {livre.disponible ? "Disponible" : "Épuisé"}
          </span>
        </div>
        <p className="text-gray-500 text-sm">{livre.auteur}</p>
        <div className="flex justify-between items-center mt-4">
          <span className="bg-amber-100 text-amber-800 text-xs px-3 py-1 rounded-full">{livre.genre}</span>
          <span className="text-gray-400 text-xs">{livre.annee}</span>
        </div>
        <div className="mt-3">
          <span className={`text-xs font-semibold px-2 py-1 rounded-full ${
            livre.stock > 2 ? "bg-green-50 text-green-600"
            : livre.stock > 0 ? "bg-orange-50 text-orange-600"
            : "bg-red-50 text-red-600"
          }`}>
            📦 {livre.stock} exemplaire{livre.stock > 1 ? "s" : ""}
          </span>
        </div>
      </div>
    </div>
  )
}