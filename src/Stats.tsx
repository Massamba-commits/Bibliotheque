import { useEffect, useState } from "react"
import api from "./api"
import type { Livre as LivreType } from "./data"

export default function Livre() {
  const [livres, setLivres] = useState<LivreType[]>([])

  useEffect(() => {
    api.get("/livres").then(r => setLivres(r.data)).catch(console.error)
  }, [])

  return (
    <div className="grid grid-cols-3 gap-4 mb-10">
      {[
        { label: "Total livres", valeur: livres.length},
        { label: "Disponibles", valeur: livres.filter(l => l.disponible).length},
        { label: "Empruntés", valeur: livres.filter(l => !l.disponible).length },
      ].map((s) => (
        <div key={s.label} className="bg-white rounded-4xl shadow-sm p-5 text-center border border-blue-300">
          <div className="text-3xl mb-1"></div>
          <div className="text-3xl font-bold text-green-500">{s.valeur}</div>
          <div className="text-xl text-gray-500">{s.label}</div>
        </div>
      ))}
    </div>
  )
}