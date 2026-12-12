import { useState } from "react"
import { Eye, EyeOff, BookOpen, Mail, Lock, User, Library, BookMarked, AlertTriangle, CheckCircle } from "lucide-react"
import api from "./api"
import ThemeToggle from "./ThemeToggle"

type PageAuth = "login" | "inscription" | "reset"

type Props = {
  onConnexion: (user: any, token: string) => void
  isLightMode: boolean
  onToggleTheme: () => void
  toast?: {
    success: (t: string, m?: string) => void
    error:   (t: string, m?: string) => void
    info:    (t: string, m?: string) => void
  }
}

const emailValide = (e: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e)

const validerMdp = (p: string) => ({
  longueur:  p.length >= 6,
  majuscule: /[A-Z]/.test(p),
  minuscule: /[a-z]/.test(p),
  chiffre:   /[0-9]/.test(p),
  special:   /[!@#$%^&*(),.?":{}|<>]/.test(p),
})

function getForce(p: string) {
  const score = Object.values(validerMdp(p)).filter(Boolean).length
  const cfg = [
    { label: "",            color: "bg-white/10",    width: "w-0",    text: "text-white/30"   },
    { label: "Très faible", color: "bg-red-500",     width: "w-1/5",  text: "text-red-400"    },
    { label: "Faible",      color: "bg-orange-400",  width: "w-2/5",  text: "text-orange-400" },
    { label: "Moyen",       color: "bg-yellow-400",  width: "w-3/5",  text: "text-yellow-400" },
    { label: "Fort",        color: "bg-emerald-400", width: "w-4/5",  text: "text-emerald-400"},
    { label: "Très fort",   color: "bg-emerald-500", width: "w-full", text: "text-emerald-400"},
  ]
  return { score, ...cfg[score] }
}

function ChampMdp({ placeholder, value, onChange, visible, onToggle, showForce, showConds, showCondsVisible }: {
  placeholder?: string; value: string; onChange: (v: string) => void
  visible: boolean; onToggle: () => void
  showForce?: boolean; showConds?: boolean; showCondsVisible?: boolean
}) {
  const force = getForce(value)
  const v     = validerMdp(value)
  return (
    <div>
      <div className="relative">
        <Lock size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-white/25" />
        <input
          type={visible ? "text" : "password"}
          placeholder={placeholder || "Mot de passe"}
          value={value}
          onChange={e => onChange(e.target.value)}
          className="w-full bg-white/[0.06] border border-white/10 text-white placeholder-white/25 rounded-xl pl-11 pr-11 py-3 text-sm focus:outline-none focus:border-indigo-500/60 focus:ring-1 focus:ring-indigo-500/30 transition"
        />
        <button type="button" onClick={onToggle}
          className="absolute right-4 top-1/2 -translate-y-1/2 text-white/25 hover:text-white/60 transition">
          {visible ? <EyeOff size={16} /> : <Eye size={16} />}
        </button>
      </div>
      {showForce && value.length > 0 && (
        <div className="mt-2">
          <div className="h-1 w-full bg-white/10 rounded-full overflow-hidden">
            <div className={`h-full rounded-full transition-all duration-300 ${force.color} ${force.width}`} />
          </div>
          <p className={`text-xs mt-1 font-medium ${force.text}`}>{force.label}</p>
        </div>
      )}
      {showConds && showCondsVisible && (
        <div className="bg-white/[0.04] border border-white/[0.07] rounded-xl p-3 mt-2 space-y-1.5">
          {[
            { label: "6 caractères minimum", ok: v.longueur  },
            { label: "Une majuscule (A-Z)",   ok: v.majuscule },
            { label: "Une minuscule (a-z)",   ok: v.minuscule },
            { label: "Un chiffre (0-9)",      ok: v.chiffre   },
            { label: "Un caractère spécial",  ok: v.special   },
          ].map(r => (
            <div key={r.label} className={`flex items-center gap-2 text-xs ${r.ok ? "text-emerald-400" : "text-white/30"}`}>
              <div className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${r.ok ? "bg-emerald-400" : "bg-white/20"}`} />
              {r.label}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export default function Authentification({ onConnexion, isLightMode, onToggleTheme, toast }: Props) {
  const [page,      setPage]      = useState<PageAuth>("login")
  const [email,     setEmail]     = useState("")
  const [password,  setPassword]  = useState("")
  const [nom,       setNom]       = useState("")
  const [showConds, setShowConds] = useState(false)
  const [erreur,    setErreur]    = useState("")
  const [loading,   setLoading]   = useState(false)
  const [showPL,    setShowPL]    = useState(false)
  const [showPR,    setShowPR]    = useState(false)
  const [resetSent, setResetSent] = useState(false)

  const reset = () => {
    setEmail(""); setPassword(""); setNom(""); setErreur("")
    setShowConds(false); setShowPL(false); setShowPR(false); setResetSent(false)
  }
  const goTo = (p: PageAuth) => { reset(); setPage(p) }

  // ── Login ──
  const handleLogin = async () => {
    if (!email || !password) return setErreur("Veuillez remplir tous les champs.")
    if (!emailValide(email)) return setErreur("Adresse email invalide.")
    try {
      setLoading(true)
      const { data } = await api.post("/auth/login", { email, password })
      localStorage.setItem("token", data.access_token)
      localStorage.setItem("user", JSON.stringify(data.user))
      onConnexion(data.user, data.access_token)
    } catch (e: any) {
      setErreur(e.response?.data?.message || "Identifiants incorrects.")
    } finally { setLoading(false) }
  }

  // ── Inscription + connexion auto ──
  const handleRegister = async () => {
    if (!nom || !email || !password) return setErreur("Veuillez remplir tous les champs.")
    if (!emailValide(email)) return setErreur("Adresse email invalide.")
    try {
      setLoading(true)
      await api.post("/auth/register", { nom, email, password })
      const { data } = await api.post("/auth/login", { email, password })
      localStorage.setItem("token", data.access_token)
      localStorage.setItem("user", JSON.stringify(data.user))
      toast?.success("Compte créé !", "Bienvenue sur SENBibliothèque 🎉")
      onConnexion(data.user, data.access_token)
    } catch (e: any) {
      setErreur(e.response?.data?.message || "Erreur lors de l'inscription.")
    } finally { setLoading(false) }
  }

  // ── Reset mot de passe ──
  const handleReset = async () => {
    if (!email) return setErreur("Veuillez entrer votre adresse email.")
    if (!emailValide(email)) return setErreur("Adresse email invalide.")
    try {
      setLoading(true)
      await api.post("/auth/forgot-password", { email })
      setErreur("")
      setResetSent(true)
    } catch (e: any) {
      setErreur(e.response?.data?.message || "Erreur lors de l'envoi.")
    } finally { setLoading(false) }
  }

  const inputBase = "w-full bg-white/[0.06] border border-white/10 text-white placeholder-white/25 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-indigo-500/60 focus:ring-1 focus:ring-indigo-500/30 transition"

  return (
    <div className="min-h-screen animated-bg flex">
      <ThemeToggle
        isLightMode={isLightMode}
        onToggle={onToggleTheme}
        className="fixed right-5 top-5 z-50"
      />

      {/* ── Gauche branding ── */}
      <div className="hidden lg:flex flex-col justify-between w-[42%] p-12 relative overflow-hidden">
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-20 left-10 w-72 h-72 bg-indigo-600/10 rounded-full blur-3xl" />
          <div className="absolute bottom-20 right-10 w-56 h-56 bg-amber-400/10 rounded-full blur-3xl" />
        </div>

        <div className="relative z-10 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 to-amber-400 flex items-center justify-center shadow-lg">
            <Library size={20} color="white" strokeWidth={2.5} />
          </div>
          <div>
            <h1 className="text-white font-black text-lg">SENBibliothèque</h1>
            <p className="text-white/30 text-xs">keur xam-xam</p>
          </div>
        </div>

        <div className="relative z-10">
          <h2 className="text-5xl font-black text-white leading-tight mb-4">
            Votre espace<br />
            <span className="gradient-text">de lecture</span><br />
            et découverte
          </h2>
          <p className="text-white/40 text-base leading-relaxed mb-8">
            Gérez vos emprunts, explorez le catalogue et suivez vos lectures en toute simplicité.
          </p>
          <div className="grid grid-cols-3 gap-3">
            {[
              { icon: BookOpen,   label: "Catalogue", sub: "riche"      },
              { icon: BookMarked, label: "Emprunts",  sub: "simplifiés" },
              { icon: User,       label: "Profil",    sub: "personnel"  },
            ].map(({ icon: Icon, label, sub }) => (
              <div key={label} className="glass-card rounded-xl p-3 text-center">
                <div className="w-8 h-8 rounded-lg bg-indigo-500/20 flex items-center justify-center mx-auto mb-2">
                  <Icon size={16} className="text-indigo-400" />
                </div>
                <p className="text-white text-xs font-semibold">{label}</p>
                <p className="text-white/30 text-[10px]">{sub}</p>
              </div>
            ))}
          </div>
        </div>

        <p className="relative z-10 text-white/20 text-xs">© 2026 SENBibliothèque — Tous droits réservés</p>
      </div>

      {/* ── Droite formulaire ── */}
      <div className="flex-1 flex items-center justify-center p-6">
        <div className="w-full max-w-[400px]">

          {/* Logo mobile */}
          <div className="lg:hidden text-center mb-8">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-indigo-500 to-amber-400 flex items-center justify-center mx-auto mb-3 shadow-xl shadow-indigo-500/30">
              <Library size={26} color="white" strokeWidth={2.5} />
            </div>
            <h1 className="text-white font-black text-xl">SENBibliothèque</h1>
            <p className="text-white/30 text-sm">keur xam-xam</p>
          </div>

          {/* Tabs */}
          <div className="flex gap-1 bg-white/[0.05] rounded-2xl p-1 mb-6">
            {(["login", "inscription", "reset"] as PageAuth[]).map(p => (
              <button key={p} onClick={() => goTo(p)}
                className={`flex-1 py-2.5 rounded-xl text-xs font-bold transition-all ${
                  page === p ? "gradient-btn text-white shadow" : "text-white/35 hover:text-white/60"
                }`}>
                {p === "login" ? "Connexion" : p === "inscription" ? "Inscription" : "Mot de passe"}
              </button>
            ))}
          </div>

          <div className="glass-card rounded-2xl p-7 border border-white/[0.07]">

            {/* Erreur globale */}
            {erreur && (
              <div className="bg-red-500/10 border border-red-500/20 text-red-400 text-xs rounded-xl px-4 py-3 mb-5 flex items-center gap-2">
                <AlertTriangle size={14} className="flex-shrink-0" />
                {erreur}
              </div>
            )}

            {/* ── LOGIN ── */}
            {page === "login" && (
              <div className="space-y-4">
                <div>
                  <label className="text-white/40 text-xs font-medium mb-1.5 block">Adresse email</label>
                  <div className="relative">
                    <Mail size={15} className="absolute left-4 top-1/2 -translate-y-1/2 text-white/25" />
                    <input type="email" placeholder="vous@exemple.com" value={email}
                      onChange={e => { setEmail(e.target.value); setErreur("") }}
                      className={`${inputBase} pl-11`} />
                  </div>
                </div>
                <div>
                  <label className="text-white/40 text-xs font-medium mb-1.5 block">Mot de passe</label>
                  <ChampMdp value={password} onChange={v => { setPassword(v); setErreur("") }}
                    visible={showPL} onToggle={() => setShowPL(v => !v)} />
                </div>
                <button onClick={handleLogin} disabled={loading}
                  className="gradient-btn w-full text-white py-3 rounded-xl font-bold text-sm disabled:opacity-50 mt-2">
                  {loading ? "Connexion en cours..." : "Se connecter"}
                </button>
                <p onClick={() => goTo("reset")}
                  className="text-center text-xs text-white/30 hover:text-amber-400 cursor-pointer transition">
                  Mot de passe oublié ?
                </p>
              </div>
            )}

            {/* ── INSCRIPTION ── */}
            {page === "inscription" && (
              <div className="space-y-4">
                <div>
                  <label className="text-white/40 text-xs font-medium mb-1.5 block">Nom complet</label>
                  <div className="relative">
                    <User size={15} className="absolute left-4 top-1/2 -translate-y-1/2 text-white/25" />
                    <input type="text" placeholder="Votre nom" value={nom}
                      onChange={e => { setNom(e.target.value); setErreur("") }}
                      className={`${inputBase} pl-11`} />
                  </div>
                </div>
                <div>
                  <label className="text-white/40 text-xs font-medium mb-1.5 block">Adresse email</label>
                  <div className="relative">
                    <Mail size={15} className="absolute left-4 top-1/2 -translate-y-1/2 text-white/25" />
                    <input type="email" placeholder="vous@exemple.com" value={email}
                      onChange={e => { setEmail(e.target.value); setErreur("") }}
                      className={`${inputBase} pl-11`} />
                  </div>
                </div>
                <div>
                  <label className="text-white/40 text-xs font-medium mb-1.5 block">Mot de passe</label>
                  <ChampMdp placeholder="Choisissez un mot de passe" value={password}
                    onChange={v => { setPassword(v); setErreur(""); setShowConds(true) }}
                    visible={showPR} onToggle={() => setShowPR(v => !v)}
                    showForce showConds showCondsVisible={showConds} />
                </div>
                <button onClick={handleRegister} disabled={loading}
                  className="gradient-btn w-full text-white py-3 rounded-xl font-bold text-sm disabled:opacity-50 mt-2">
                  {loading ? "Création en cours..." : "Créer mon compte"}
                </button>
              </div>
            )}

            {/* ── RESET ── */}
            {page === "reset" && (
              <div className="space-y-4">
                {resetSent ? (
                  /* ── Confirmation envoi email ── */
                  <div className="text-center py-2">
                    <div className="w-16 h-16 rounded-2xl bg-indigo-500/15 border border-indigo-500/30 flex items-center justify-center mx-auto mb-4">
                      <CheckCircle size={28} className="text-indigo-400" />
                    </div>
                    <h3 className="text-white font-black text-lg mb-2">Email envoyé !</h3>
                    <p className="text-white/40 text-sm leading-relaxed mb-1">
                      Un lien de réinitialisation a été envoyé à
                    </p>
                    <p className="text-amber-400 font-bold text-sm mb-4">{email}</p>
                    <p className="text-white/25 text-xs mb-6">
                      Vérifiez votre boîte de réception.<br />
                      Le lien expire dans <strong className="text-white/40">15 minutes</strong>.
                    </p>
                    <button onClick={() => { setResetSent(false); setEmail("") }}
                      className="text-indigo-400 hover:text-white text-xs font-semibold transition">
                      ← Envoyer à un autre email
                    </button>
                  </div>
                ) : (
                  /* ── Formulaire reset ── */
                  <>
                    <div className="text-center mb-2">
                      <div className="w-12 h-12 rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center mx-auto mb-3">
                        <Mail size={20} className="text-indigo-400" />
                      </div>
                      <p className="text-white/40 text-xs leading-relaxed">
                        Entrez votre email pour recevoir un lien de réinitialisation.
                      </p>
                    </div>
                    <div className="relative">
                      <Mail size={15} className="absolute left-4 top-1/2 -translate-y-1/2 text-white/25" />
                      <input type="email" placeholder="vous@exemple.com" value={email}
                        onChange={e => { setEmail(e.target.value); setErreur("") }}
                        className={`${inputBase} pl-11`} />
                    </div>
                    <button onClick={handleReset} disabled={loading}
                      className="gradient-btn w-full text-white py-3 rounded-xl font-bold text-sm disabled:opacity-50">
                      {loading ? "Envoi en cours..." : "Envoyer le lien"}
                    </button>
                    <p onClick={() => goTo("login")}
                      className="text-center text-xs text-white/30 hover:text-indigo-400 cursor-pointer transition">
                      ← Retour à la connexion
                    </p>
                  </>
                )}
              </div>
            )}

          </div>
        </div>
      </div>
    </div>
  )
}