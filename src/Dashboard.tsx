import { useState, useEffect } from "react"
import api from "./api"
import { type Livre } from "./data"
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend
} from "recharts"

const COLORS     = ["#3b82f6", "#6366f1", "#8b5cf6", "#ec4899", "#f59e0b", "#10b981"]
const COLORS_PIE = ["#10b981", "#ef4444"]

type Meteo = {
  ville: string
  temperature: number
  description: string
  humidite: number
  icone: string
  vent: number
}

type Stats = {
  totalLivres: number
  livresDisponibles: number
  livresEmpruntes: number
  totalEmprunts: number
  totalUsers: number
}

function CarteStat({ icon, label, valeur, bg }: {
  icon: string; label: string; valeur: number; bg: string
}) {
  return (
    <div className={`${bg} rounded-2xl p-6 text-white shadow-lg`}>
      <div className="flex items-center justify-between mb-3">
        <span className="text-4xl">{icon}</span>
        <span className="text-xs px-3 py-1 rounded-full bg-white/20">Total</span>
      </div>
      <div className="text-4xl font-black mb-1">{valeur}</div>
      <div className="text-sm opacity-80 font-medium">{label}</div>
    </div>
  )
}

export default function Dashboard() {
  const [livres,  setLivres]  = useState<Livre[]>([])
  const [stats,   setStats]   = useState<Stats | null>(null)
  const [meteo,   setMeteo]   = useState<Meteo | null>(null)
  const [loading, setLoading] = useState(true)

  const user = JSON.parse(localStorage.getItem("user") || "{}")
  const isAdmin = user?.role === "admin"

  useEffect(() => {
    // Charger les livres
    api.get("/livres").then(res => setLivres(res.data)).catch(console.error)

    // Charger la météo
    api.get("/meteo/dakar").then(res => setMeteo(res.data)).catch(console.error)

    // Charger les stats si admin
    if (isAdmin) {
      api.get("/admin/stats").then(res => setStats(res.data)).catch(console.error)
    }

    setLoading(false)
  }, [])

  const statParGenre = Object.entries(
    livres.reduce((acc, l) => {
      acc[l.genre] = (acc[l.genre] || 0) + 1
      return acc
    }, {} as Record<string, number>)
  ).map(([genre, count]) => ({ genre, count }))

  const statDispo = [
    { name: "Disponibles", value: livres.filter(l => l.disponible).length },
    { name: "Empruntés",   value: livres.filter(l => !l.disponible).length },
  ]

  const livresRecents = [...livres].slice(0, 3)

  if (loading) return (
    <div className="flex items-center justify-center py-20 text-gray-400">
      Chargement...
    </div>
  )

  return (
    <div className="max-w-6xl mx-auto px-6 py-8">

      {/* Titre */}
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-black text-gray-800">
            📚 Tableau de bord SENBibliothèque
          </h2>
          <p className="text-gray-500 mt-1">Vue d'ensemble de la bibliothèque</p>
        </div>

        {/* Météo Dakar */}
        {meteo && (
          <div className="bg-white rounded-2xl shadow p-4 border border-blue-100 flex items-center gap-3">
            <img src={meteo.icone} alt={meteo.description} className="w-12 h-12" />
            <div>
              <p className="font-bold text-gray-800">{meteo.ville} 🇸🇳</p>
              <p className="text-2xl font-black text-blue-600">{Math.round(meteo.temperature)}°C</p>
              <p className="text-xs text-gray-500 capitalize">{meteo.description}</p>
            </div>
          </div>
        )}
      </div>

      {/* Cartes stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-8">
        <CarteStat icon="📚" label="Total des livres"
          valeur={isAdmin ? (stats?.totalLivres ?? livres.length) : livres.length}
          bg="bg-gradient-to-br from-blue-500 to-blue-700" />
        <CarteStat icon="✅" label="Livres disponibles"
          valeur={isAdmin ? (stats?.livresDisponibles ?? 0) : livres.filter(l => l.disponible).length}
          bg="bg-gradient-to-br from-emerald-400 to-emerald-600" />
        <CarteStat icon="🔖" label="Livres empruntés"
          valeur={isAdmin ? (stats?.livresEmpruntes ?? 0) : livres.filter(l => !l.disponible).length}
          bg="bg-gradient-to-br from-rose-400 to-rose-600" />
      </div>

      {/* Stats admin supplémentaires */}
      {isAdmin && stats && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-8">
          <CarteStat icon="👥" label="Utilisateurs inscrits"
            valeur={stats.totalUsers}
            bg="bg-gradient-to-br from-indigo-500 to-indigo-700" />
          <CarteStat icon="📋" label="Total emprunts"
            valeur={stats.totalEmprunts}
            bg="bg-gradient-to-br from-amber-400 to-amber-600" />
        </div>
      )}

      {/* Graphiques */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        <div className="bg-white rounded-2xl shadow p-6 border border-gray-100">
          <h3 className="text-lg font-bold text-gray-800 mb-4">📊 Livres par genre</h3>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={statParGenre}>
              <XAxis dataKey="genre" tick={{ fontSize: 11 }} />
              <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
              <Tooltip contentStyle={{ borderRadius: "12px", border: "none", boxShadow: "0 4px 20px rgba(0,0,0,0.1)" }} />
              <Bar dataKey="count" radius={[8, 8, 0, 0]}>
                {statParGenre.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-white rounded-2xl shadow p-6 border border-gray-100">
          <h3 className="text-lg font-bold text-gray-800 mb-4">🥧 Disponibilité</h3>
          <ResponsiveContainer width="100%" height={220}>
            <PieChart>
              <Pie data={statDispo} cx="50%" cy="50%"
                innerRadius={55} outerRadius={85} paddingAngle={5} dataKey="value">
                {statDispo.map((_, i) => <Cell key={i} fill={COLORS_PIE[i]} />)}
              </Pie>
              <Tooltip contentStyle={{ borderRadius: "12px", border: "none" }} />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Livres récents */}
      <div className="bg-white rounded-2xl shadow p-6 border border-gray-100">
        <h3 className="text-lg font-bold text-gray-800 mb-4">🆕 Livres récents</h3>
        {livresRecents.length === 0 ? (
          <p className="text-gray-400 text-center py-8">Aucun livre dans la bibliothèque.</p>
        ) : (
          <div className="space-y-3">
            {livresRecents.map((livre) => (
              <div key={livre.id}
                className="flex items-center justify-between p-4 bg-gray-50 rounded-xl hover:bg-blue-50 transition-all">
                <div className="flex items-center gap-4">
                  <img src={livre.image} alt={livre.titre}
                    className="w-12 h-14 object-cover rounded-lg shadow" />
                  <div>
                    <p className="font-semibold text-gray-800">{livre.titre}</p>
                    <p className="text-gray-500 text-sm">{livre.auteur} · {livre.annee}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-xs bg-indigo-100 text-indigo-700 px-3 py-1 rounded-full font-medium">
                    {livre.genre}
                  </span>
                  <span className="text-xs bg-blue-50 text-blue-600 px-3 py-1 rounded-full font-medium">
                    Stock : {livre.stock}
                  </span>
                  <span className={`text-xs px-3 py-1 rounded-full font-semibold ${
                    livre.disponible ? "bg-green-100 text-green-700" : "bg-red-100 text-red-600"
                  }`}>
                    {livre.disponible ? "Disponible" : "Épuisé"}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}