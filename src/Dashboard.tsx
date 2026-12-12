import { useState, useEffect } from "react"
import { Link } from "react-router-dom"
import {
  BookOpen, BookMarked, BookX, Users, ClipboardList,
  AlertTriangle, TrendingUp, Wind, Droplets, Cloud, ArrowRight, MapPin
} from "lucide-react"
import api from "./api"
import { type Livre } from "./data"
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend
} from "recharts"

type Meteo = { ville: string; temperature: number; description: string; icone: string; humidite: number; vent: number }
type Stats  = { totalLivres: number; livresDisponibles: number; livresEmpruntes: number; totalEmprunts: number; totalUsers: number; empruntsEnRetard: number }

const COLORS = ["#2b4c70", "#c39b54", "#6f8eae", "#d9b675", "#9ab6d8", "#ead2a3"]

function StatCard({ icon: Icon, label, value, color, sub }: {
  icon: any; label: string; value: number; color: string; sub?: string
}) {
  return (
    <div className="glass-card rounded-2xl p-5 card-hover">
      <div className="flex items-start justify-between mb-4">
        <div className={`stat-icon w-11 h-11 rounded-xl flex items-center justify-center ${color}`}>
          <Icon size={20} strokeWidth={2} color="white" />
        </div>
        <span className="text-white/20 text-xs font-medium bg-white/5 px-2 py-1 rounded-full">Total</span>
      </div>
      <p className="text-3xl font-black text-white mb-1">{value}</p>
      <p className="text-white/45 text-sm">{label}</p>
      {sub && <p className="text-white/25 text-xs mt-1">{sub}</p>}
    </div>
  )
}

export default function Dashboard() {
  const [livres, setLivres]   = useState<Livre[]>([])
  const [stats,  setStats]    = useState<Stats | null>(null)
  const [meteo,  setMeteo]    = useState<Meteo | null>(null)
  const user    = JSON.parse(localStorage.getItem("user") || "{}")
  const isAdmin = user?.role === "admin"

  useEffect(() => {
    api.get("/livres").then(r => setLivres(r.data)).catch(console.error)
    api.get("/meteo/dakar").then(r => setMeteo(r.data)).catch(console.error)
    if (isAdmin) api.get("/admin/stats").then(r => setStats(r.data)).catch(console.error)
  }, [])

  const statParGenre = Object.entries(
    livres.reduce((acc, l) => { acc[l.genre] = (acc[l.genre] || 0) + 1; return acc }, {} as Record<string, number>)
  ).map(([genre, count]) => ({ genre, count }))

  const statDispo = [
    { name: "Disponibles", value: livres.filter(l => l.disponible).length },
    { name: "Empruntés",   value: livres.filter(l => !l.disponible).length },
  ]

  const heure = new Date().getHours()
  const salutation = heure < 12 ? "Bonjour" : heure < 18 ? "Bon après-midi" : "Bonsoir"

  return (
    <div className="page-content min-h-screen bg-[#0D0F1C] text-white p-6">

      {/* Editorial welcome panel keeps the dashboard's main action easy to find. */}
      <div className="dashboard-heading flex flex-col lg:flex-row lg:items-center justify-between gap-5">
        <div>
          <p className="page-eyebrow mb-2">SENBibliothèque · Votre espace de lecture</p>
          <h2 className="text-3xl md:text-4xl font-black gradient-text">{salutation}, {user?.nom || "lecteur"}.</h2>
          <p className="text-white/30 text-sm mt-2">
            {new Date().toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long", year: "numeric" })}
          </p>
        </div>
        <div className="dashboard-editorial-art" role="group" aria-label="Quelques livres de la collection">
          <img
            className="dashboard-cover dashboard-cover--one"
            src={`${import.meta.env.BASE_URL}images/les_bouts_de_bois_de_dieu.jpg`}
            alt="Couverture de Les Bouts de bois de Dieu"
          />
          <img
            className="dashboard-cover dashboard-cover--two"
            src={`${import.meta.env.BASE_URL}images/laventure_ambigue.jpg`}
            alt="Couverture de L'Aventure ambiguë"
          />
          <img
            className="dashboard-cover dashboard-cover--three"
            src={`${import.meta.env.BASE_URL}images/une_si_longue_lettre.png`}
            alt="Couverture de Une si longue lettre"
          />
          <div className="dashboard-art-note">
            <span>À découvrir</span>
            <strong>Des voix, des histoires, un Sénégal</strong>
          </div>
        </div>
        <div className="flex flex-col items-start gap-3 lg:items-end">
          <Link to="/livres" className="gradient-btn inline-flex items-center gap-2 rounded-xl px-5 py-3 text-sm font-bold text-white">
            Explorer le catalogue <ArrowRight size={16} />
          </Link>

          {/* Weather stays secondary so the catalogue remains the primary action. */}
          {meteo && (
            <div className="glass-card rounded-2xl px-5 py-4 flex items-center gap-4 min-w-[220px]">
              <img src={meteo.icone} alt={meteo.description} className="w-14 h-14 flex-shrink-0" />
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <p className="text-white font-bold text-sm">Dakar</p>
                  <span className="inline-flex items-center gap-1 text-xs bg-indigo-500/20 text-indigo-300 px-2 py-0.5 rounded-full">
                    <MapPin size={11} /> Sénégal
                  </span>
                </div>
                <p className="text-3xl font-black gradient-text">{Math.round(meteo.temperature)}°C</p>
                <p className="text-white/35 text-xs capitalize mt-0.5">{meteo.description}</p>
                <div className="flex gap-3 mt-2">
                  <span className="flex items-center gap-1 text-white/30 text-xs">
                    <Droplets size={10} /> {meteo.humidite}%
                  </span>
                  <span className="flex items-center gap-1 text-white/30 text-xs">
                    <Wind size={10} /> {meteo.vent}m/s
                  </span>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <StatCard icon={BookOpen}   label="Total des livres"
          value={isAdmin ? (stats?.totalLivres ?? livres.length) : livres.length}
          color="bg-gradient-to-br from-blue-700 to-blue-900" />
        <StatCard icon={BookMarked} label="Livres disponibles"
          value={isAdmin ? (stats?.livresDisponibles ?? 0) : livres.filter(l => l.disponible).length}
          color="bg-gradient-to-br from-blue-500 to-blue-700" />
        <StatCard icon={BookX}      label="Livres empruntés"
          value={isAdmin ? (stats?.livresEmpruntes ?? 0) : livres.filter(l => !l.disponible).length}
          color="bg-gradient-to-br from-amber-500 to-orange-600" />
      </div>

      {isAdmin && stats && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <StatCard icon={Users}         label="Utilisateurs inscrits"    value={stats.totalUsers}       color="bg-gradient-to-br from-blue-500 to-blue-700" />
          <StatCard icon={ClipboardList} label="Total des emprunts"       value={stats.totalEmprunts}    color="bg-gradient-to-br from-purple-500 to-purple-700" />
          <StatCard icon={AlertTriangle} label="Emprunts en retard"       value={stats.empruntsEnRetard} color="bg-gradient-to-br from-rose-500 to-red-700" />
        </div>
      )}

      {/* Graphiques */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-6">
        <div className="glass-card rounded-2xl p-5">
          <div className="flex items-center gap-2 mb-4">
            <TrendingUp size={16} className="text-indigo-400" />
            <h3 className="text-white font-bold text-sm">Livres par genre</h3>
          </div>
          <ResponsiveContainer width="100%" height={190}>
            <BarChart data={statParGenre}>
              <XAxis dataKey="genre" tick={{ fill: "var(--text-muted)", fontSize: 10 }} axisLine={false} tickLine={false} />
              <YAxis allowDecimals={false} tick={{ fill: "var(--text-muted)", fontSize: 10 }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ background: "var(--surface)", border: "1px solid var(--border-color)", borderRadius: "12px", color: "var(--text-primary)", fontSize: "12px" }} />
              <Bar dataKey="count" radius={[6, 6, 0, 0]}>
                {statParGenre.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="glass-card rounded-2xl p-5">
          <div className="flex items-center gap-2 mb-4">
            <Cloud size={16} className="text-amber-400" />
            <h3 className="text-white font-bold text-sm">Disponibilité</h3>
          </div>
          <ResponsiveContainer width="100%" height={190}>
            <PieChart>
              <Pie data={statDispo} cx="50%" cy="50%" innerRadius={50} outerRadius={75} paddingAngle={4} dataKey="value">
                <Cell fill="#2b4c70" />
                <Cell fill="#c39b54" />
              </Pie>
              <Tooltip contentStyle={{ background: "#12162A", border: "1px solid rgba(255,255,255,0.08)", borderRadius: "12px", color: "white", fontSize: "12px" }} />
              <Legend formatter={v => <span style={{ color: "var(--text-muted)", fontSize: "12px" }}>{v}</span>} />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Livres récents */}
      <div className="glass-card rounded-2xl p-5">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <BookOpen size={16} className="text-indigo-400" />
            <h3 className="text-white font-bold text-sm">Ajouts récents</h3>
          </div>
          <Link to="/livres" className="text-indigo-400 hover:text-amber-400 transition text-xs font-semibold">
            Voir tout →
          </Link>
        </div>
        <div className="space-y-2">
          {livres.slice(0, 5).map(livre => (
            <div key={livre.id} className="flex items-center gap-4 p-3 rounded-xl hover:bg-white/[0.04] transition group">
              {livre.image?.startsWith("http") ? (
                <img src={livre.image} alt={livre.titre} className="w-9 h-12 object-cover rounded-lg flex-shrink-0" />
              ) : (
                <div className="w-9 h-12 rounded-lg bg-gradient-to-br from-indigo-500 to-amber-400 flex items-center justify-center flex-shrink-0">
                  <BookOpen size={14} color="white" />
                </div>
              )}
              <div className="flex-1 min-w-0">
                <p className="font-semibold text-white text-sm truncate">{livre.titre}</p>
                <p className="text-white/35 text-xs">{livre.auteur} · {livre.annee}</p>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-xs bg-indigo-500/15 text-indigo-300 px-2 py-0.5 rounded-full hidden md:block">{livre.genre}</span>
                <span className="text-xs bg-white/5 text-white/30 px-2 py-0.5 rounded-full">
                  {livre.stock} ex.
                </span>
                <span className={`text-xs px-2 py-0.5 rounded-full font-semibold ${
                  livre.disponible ? "bg-emerald-500/15 text-emerald-400" : "bg-red-500/15 text-red-400"
                }`}>
                  {livre.disponible ? "Dispo" : "Épuisé"}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}