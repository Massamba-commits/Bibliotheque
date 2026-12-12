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
import {ToastContainer} from "./Toast"
import { useToast } from "./useToast" 
import ResetPassword from "./Resetpassword"




export default function App() {
  const { toasts, removeToast,success, error, warning, info } = useToast()


  const [utilisateur,   setUtilisateur]   = useState<any>(
    JSON.parse(localStorage.getItem("user") || "null")
  )
  const [notifications, setNotifications] = useState(0)
  // Conserve le thème choisi lors des prochaines visites.
  const [isLightMode, setIsLightMode] = useState(
    () => localStorage.getItem("bibliotheque-theme") === "light"
  )

  useEffect(() => {
    document.documentElement.dataset.theme = isLightMode ? "light" : "dark"
    localStorage.setItem("bibliotheque-theme", isLightMode ? "light" : "dark")
  }, [isLightMode])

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

  const isAdmin = utilisateur?.role === "admin"

  // ── Routes accessibles sans connexion ──
  const PublicLayout = ({ children }: { children: React.ReactNode }) => (
    <div className="min-h-screen bg-[#0D0F1C]">
      <Navbar
        utilisateur={utilisateur}
        onDeconnexion={handleDeconnexion}
        notifications={notifications}
        isLightMode={isLightMode}
        onToggleTheme={() => setIsLightMode(theme => !theme)}
        isPublic={!utilisateur}
      />
      <main className={utilisateur ? "ml-[220px]" : ""}>{children}</main>
    </div>
  )

  return (
    <BrowserRouter basename="/Bibliotheque/">
      <ToastContainer toasts={toasts} onRemove={removeToast} />
      <Routes>
      <Route path="/reset-password" element={
        <ResetPassword
          isLightMode={isLightMode}
          onToggleTheme={() => setIsLightMode(theme => !theme)}
        />
      } />
        {/* ── Page login/register (accessible si pas connecté) ── */}
        <Route path="/login" element={
          utilisateur
            ? <Navigate to="/dashboard" replace />
            : <AuthPage
                onConnexion={handleConnexion}
                isLightMode={isLightMode}
                onToggleTheme={() => setIsLightMode(theme => !theme)}
              />
        } />

        {/* ── Routes publiques (avec ou sans connexion) ── */}
        <Route path="/dashboard" element={
          <PublicLayout><Dashboard /></PublicLayout>
        } />
        <Route path="/livres" element={
          <PublicLayout>
            <Livres utilisateur={utilisateur} onLoginRequired={() => window.location.href = "/Bibliotheque/login"} />
          </PublicLayout>
        } />

        {/* ── Routes privées (connexion requise) ── */}
        <Route path="/mes-emprunts" element={
          utilisateur && !isAdmin
            ? <PublicLayout><MesEmprunts /></PublicLayout>
            : <Navigate to="/login" replace />
        } />
        <Route path="/profil" element={
          utilisateur && !isAdmin
            ? <PublicLayout><Profil /></PublicLayout>
            : <Navigate to="/login" replace />
        } />
        <Route path="/admin" element={
          isAdmin
            ? <PublicLayout><AdminPage /></PublicLayout>
            : <Navigate to="/login" replace />
        } />

        {/* ── Redirections ── */}
        <Route path="/"  element={<Navigate to="/dashboard" replace />} />
        <Route path="*"  element={<Navigate to="/dashboard" replace />} />

      </Routes>
    </BrowserRouter>
  )
}