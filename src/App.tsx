import { useState, useEffect } from "react"
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom"
import AuthPage    from "./authentification"
import Navbar      from "./Navbar"
import Dashboard   from "./Dashboard"
import Livres      from "./Livres"
import MesEmprunts from "./MesEmprunts"
import Profil      from "./profil"
import AdminPage   from "./AdminPage"
import api         from "./api"

export default function App() {
  const [utilisateur,   setUtilisateur]   = useState<any>(
    JSON.parse(localStorage.getItem("user") || "null")
  )
  const [notifications, setNotifications] = useState(0)

  useEffect(() => {
    if (!utilisateur || utilisateur.role === "admin") return
    api.get("/emprunts/mes-emprunts")
      .then(r => setNotifications(r.data.filter((e: any) => e.statut === "en_retard").length))
      .catch(() => {})
  }, [utilisateur])

  const handleConnexion = (user: any, token: string) => {
    localStorage.setItem("token", token)
    localStorage.setItem("user", JSON.stringify(user))
    setUtilisateur(user)
  }

  const handleDeconnexion = () => {
    localStorage.removeItem("token")
    localStorage.removeItem("user")
    setUtilisateur(null)
  }

  if (!utilisateur) return <AuthPage onConnexion={handleConnexion} />

  const isAdmin = utilisateur.role === "admin"

  return (
    <BrowserRouter basename="/Bibliotheque/">
      <div className="min-h-screen bg-[#0F0A1E] flex">

        {/* Sidebar */}
        <Navbar
          utilisateur={utilisateur}
          onDeconnexion={handleDeconnexion}
          notifications={notifications}
        />

        {/* Contenu principal — décalé à droite */}
        <main className="flex-1 ml-56 min-h-screen overflow-auto transition-all duration-300">
          <Routes>
            <Route path="/"             element={<Navigate to="/dashboard" replace />} />
            <Route path="/dashboard"    element={<Dashboard />} />
            <Route path="/livres"       element={<Livres />} />
            {!isAdmin && <Route path="/mes-emprunts" element={<MesEmprunts />} />}
            {!isAdmin && <Route path="/profil"       element={<Profil />} />}
            {isAdmin  && <Route path="/admin"        element={<AdminPage />} />}
            <Route path="*" element={<Navigate to="/dashboard" replace />} />
          </Routes>
        </main>

      </div>
    </BrowserRouter>
  )
}