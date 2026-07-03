import { NavLink } from "react-router-dom"
import { type Utilisateur } from "./data"

type NavbarProps = {
  utilisateur: Utilisateur
  onDeconnexion: () => void
}

export default function Navbar({ utilisateur, onDeconnexion }: NavbarProps) {
  const isAdmin = utilisateur.role === "admin"

  const linkClass = ({ isActive }: { isActive: boolean }) =>
    `flex items-center gap-2 px-4 py-2 rounded-xl font-semibold text-sm transition-all ${
      isActive ? "bg-white text-blue-600 shadow" : "text-white hover:bg-white/20"
    }`

  return (
    <header className={`text-white px-6 py-4 shadow-lg ${
      isAdmin
        ? "bg-gradient-to-r from-slate-700 to-slate-900"
        : "bg-gradient-to-r from-blue-600 to-indigo-600"
    }`}>
      <div className="max-w-6xl mx-auto flex items-center justify-between">

        {/* Logo */}
        <div className="flex items-center gap-3">
          <span className="text-3xl">📚</span>
          <div>
            <h1 className="text-xl font-bold tracking-tight">SENBibliothèque</h1>
            <p className={`text-xs ${isAdmin ? "text-slate-300" : "text-blue-200"}`}>
              keur xam-xam
            </p>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex items-center gap-2">
          <NavLink to="/dashboard" className={linkClass}>
            🏠 Dashboard
          </NavLink>
          <NavLink to="/livres" className={linkClass}>
            📖 Livres
          </NavLink>
          {!isAdmin && (
            <NavLink to="/mes-emprunts" className={linkClass}>
              🔖 Mes emprunts
            </NavLink>
          )}
        </nav>

        {/* Utilisateur */}
        <div className="flex items-center gap-3">
          <div className="text-right hidden md:block">
            <p className="text-sm font-semibold">{utilisateur.nom}</p>
            <p className={`text-xs ${isAdmin ? "text-amber-400 font-bold" : "text-blue-200"}`}>
              {isAdmin ? "👑 Administrateur" : "👤 Utilisateur"}
            </p>
          </div>
          <div className={`w-9 h-9 rounded-full font-bold flex items-center justify-center text-sm ${
            isAdmin ? "bg-amber-400 text-slate-900" : "bg-white text-blue-600"
          }`}>
            {utilisateur.nom?.charAt(0).toUpperCase()}
          </div>
          <button onClick={onDeconnexion}
            className="bg-red-500 hover:bg-red-600 text-white text-xs px-3 py-2 rounded-xl transition-all font-semibold">
            Déconnexion
          </button>
        </div>

      </div>
    </header>
  )
}