import { useState } from "react"
import { useSearchParams, useNavigate } from "react-router-dom"
import { Lock, Eye, EyeOff, CheckCircle, AlertTriangle, Library } from "lucide-react"
import api from "./api"
import ThemeToggle from "./ThemeToggle"

type Props = {
  isLightMode: boolean
  onToggleTheme: () => void
}

export default function ResetPassword({ isLightMode, onToggleTheme }: Props) {
  const [searchParams]  = useSearchParams()
  const navigate        = useNavigate()
 const token = decodeURIComponent(searchParams.get("token") || "")

  const [password,  setPassword]  = useState("")
  const [confirm,   setConfirm]   = useState("")
  const [showP,     setShowP]     = useState(false)
  const [showC,     setShowC]     = useState(false)
  const [loading,   setLoading]   = useState(false)
  const [erreur,    setErreur]    = useState("")
  const [success,   setSuccess]   = useState(false)

  const valider = (p: string) => ({
    longueur:  p.length >= 6,
    majuscule: /[A-Z]/.test(p),
    minuscule: /[a-z]/.test(p),
    chiffre:   /[0-9]/.test(p),
    special:   /[!@#$%^&*(),.?":{}|<>]/.test(p),
  })

  const v     = valider(password)
  const force = Object.values(v).filter(Boolean).length

  const forceCfg = [
    { color: "bg-white/10",    width: "w-0",    text: "text-white/30",    label: ""            },
    { color: "bg-red-500",     width: "w-1/5",  text: "text-red-400",     label: "Très faible" },
    { color: "bg-orange-400",  width: "w-2/5",  text: "text-orange-400",  label: "Faible"      },
    { color: "bg-yellow-400",  width: "w-3/5",  text: "text-yellow-400",  label: "Moyen"       },
    { color: "bg-emerald-400", width: "w-4/5",  text: "text-emerald-400", label: "Fort"        },
    { color: "bg-emerald-500", width: "w-full", text: "text-emerald-400", label: "Très fort"   },
  ][force]

  const handleReset = async () => {
    if (!password) return setErreur("Veuillez entrer un mot de passe.")
    if (password !== confirm) return setErreur("Les mots de passe ne correspondent pas.")
    if (force < 3) return setErreur("Le mot de passe est trop faible.")
    if (!token) return setErreur("Lien invalide ou expiré.")

    try {
      setLoading(true)
      await api.post("/auth/reset-password", { token, newPassword: password })
      setSuccess(true)
      setTimeout(() => navigate("/login"), 3000)
    } catch (e: any) {
      setErreur(e.response?.data?.message || "Lien expiré ou invalide.")
    } finally { setLoading(false) }
  }

  const inputBase = "w-full bg-white/[0.06] border border-white/10 text-white placeholder-white/25 rounded-xl px-4 py-3 pr-11 text-sm focus:outline-none focus:border-indigo-500/60 focus:ring-1 focus:ring-indigo-500/30 transition"

  return (
    <div className="min-h-screen animated-bg flex items-center justify-center p-6">
      <ThemeToggle
        isLightMode={isLightMode}
        onToggle={onToggleTheme}
        className="fixed right-5 top-5 z-50"
      />
      <div className="w-full max-w-[400px]">

        {/* Logo */}
        <div className="text-center mb-8">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-indigo-500 to-amber-400 flex items-center justify-center mx-auto mb-3 shadow-xl shadow-indigo-500/30">
            <Library size={26} color="white" strokeWidth={2.5} />
          </div>
          <h1 className="text-white font-black text-xl">SENBibliothèque</h1>
          <p className="text-white/30 text-sm">keur xam-xam</p>
        </div>

        <div className="glass-card rounded-2xl p-7 border border-white/[0.07]">

          {success ? (
            /* ── Succès ── */
            <div className="text-center py-2">
              <div className="w-16 h-16 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center mx-auto mb-4">
                <CheckCircle size={28} className="text-emerald-400" />
              </div>
              <h3 className="text-white font-black text-lg mb-2">Mot de passe modifié !</h3>
              <p className="text-white/40 text-sm mb-1">Votre mot de passe a été réinitialisé avec succès.</p>
              <p className="text-white/25 text-xs mb-4">Redirection vers la connexion dans 3 secondes...</p>
              <button onClick={() => navigate("/login")}
                className="gradient-btn text-white px-6 py-2.5 rounded-xl font-bold text-sm">
                Se connecter →
              </button>
            </div>
          ) : (
            /* ── Formulaire ── */
            <>
              <div className="text-center mb-6">
                <div className="w-12 h-12 rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center mx-auto mb-3">
                  <Lock size={20} className="text-indigo-400" />
                </div>
                <h2 className="text-white font-black text-lg">Nouveau mot de passe</h2>
                <p className="text-white/35 text-xs mt-1">Choisissez un mot de passe sécurisé</p>
              </div>

              {erreur && (
                <div className="bg-red-500/10 border border-red-500/20 text-red-400 text-xs rounded-xl px-4 py-3 mb-5 flex items-center gap-2">
                  <AlertTriangle size={14} className="flex-shrink-0" />
                  {erreur}
                </div>
              )}

              <div className="space-y-4">
                {/* Nouveau mot de passe */}
                <div>
                  <label className="text-white/40 text-xs font-medium mb-1.5 block">Nouveau mot de passe</label>
                  <div className="relative">
                    <input type={showP ? "text" : "password"} placeholder="Choisissez un mot de passe"
                      value={password} onChange={e => { setPassword(e.target.value); setErreur("") }}
                      className={inputBase} />
                    <button type="button" onClick={() => setShowP(v => !v)}
                      className="absolute right-4 top-1/2 -translate-y-1/2 text-white/25 hover:text-white/60 transition">
                      {showP ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>

                  {/* Barre de force */}
                  {password.length > 0 && (
                    <div className="mt-2">
                      <div className="h-1 w-full bg-white/10 rounded-full overflow-hidden">
                        <div className={`h-full rounded-full transition-all duration-300 ${forceCfg.color} ${forceCfg.width}`} />
                      </div>
                      <p className={`text-xs mt-1 font-medium ${forceCfg.text}`}>{forceCfg.label}</p>
                    </div>
                  )}

                  {/* Conditions */}
                  {password.length > 0 && (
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

                {/* Confirmer */}
                <div>
                  <label className="text-white/40 text-xs font-medium mb-1.5 block">Confirmer le mot de passe</label>
                  <div className="relative">
                    <input type={showC ? "text" : "password"} placeholder="Répétez le mot de passe"
                      value={confirm} onChange={e => { setConfirm(e.target.value); setErreur("") }}
                      className={`${inputBase} ${
                        confirm.length > 0
                          ? confirm === password ? "border-emerald-500/50" : "border-red-500/50"
                          : ""
                      }`} />
                    <button type="button" onClick={() => setShowC(v => !v)}
                      className="absolute right-4 top-1/2 -translate-y-1/2 text-white/25 hover:text-white/60 transition">
                      {showC ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                  {confirm.length > 0 && confirm !== password && (
                    <p className="text-red-400 text-xs mt-1">Les mots de passe ne correspondent pas.</p>
                  )}
                  {confirm.length > 0 && confirm === password && (
                    <p className="text-emerald-400 text-xs mt-1">✓ Les mots de passe correspondent.</p>
                  )}
                </div>

                <button onClick={handleReset} disabled={loading}
                  className="gradient-btn w-full text-white py-3 rounded-xl font-bold text-sm disabled:opacity-50 mt-2">
                  {loading ? "Réinitialisation..." : "Enregistrer le nouveau mot de passe"}
                </button>

                <p onClick={() => navigate("/login")}
                  className="text-center text-xs text-white/30 hover:text-indigo-400 cursor-pointer transition">
                  ← Retour à la connexion
                </p>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  )
}