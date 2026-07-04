import { useState, useEffect } from "react"
import { User, Mail, Shield, BookOpen, Clock, CheckCircle, AlertTriangle } from "lucide-react"
import api from "./api"

type Emprunt = {
  id: number; livre: { titre: string; auteur: string; image: string }
  dateEmprunt: string; statut: "en_cours" | "en_retard" | "retourne"
}

export default function Profil() {
  const user     = JSON.parse(localStorage.getItem("user") || "{}")
  const [emprunts, setEmprunts] = useState<Emprunt[]>([])
  const [loading,  setLoading]  = useState(true)

  useEffect(() => {
    api.get("/emprunts/mes-emprunts").then(r => setEmprunts(r.data)).catch(console.error).finally(() => setLoading(false))
  }, [])

  const enCours   = emprunts.filter(e => e.statut !== "retourne").length
  const enRetard  = emprunts.filter(e => e.statut === "en_retard").length
  const retournes = emprunts.filter(e => e.statut === "retourne").length

  const statuts = {
    en_cours:  { icon: Clock,         cls: "bg-blue-500/15 text-blue-400",     label: "En cours"  },
    en_retard: { icon: AlertTriangle, cls: "bg-red-500/15 text-red-400",       label: "En retard" },
    retourne:  { icon: CheckCircle,   cls: "bg-emerald-500/15 text-emerald-400", label: "Retourné"},
  }

  return (
    <div className="min-h-screen bg-[#0D0F1C] text-white p-6">
      <div className="max-w-2xl mx-auto">

        <h2 className="text-3xl font-black gradient-text mb-6">Mon profil</h2>

        {/* Card principale */}
        <div className="glass-card rounded-3xl p-7 mb-5 border border-white/[0.07]">
          {/* Avatar + infos */}
          <div className="flex items-center gap-5 mb-7">
            <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-indigo-500 to-amber-400 flex items-center justify-center text-3xl font-black text-white shadow-xl shadow-indigo-500/20 flex-shrink-0">
              {user?.nom?.charAt(0).toUpperCase()}
            </div>
            <div>
              <h3 className="text-2xl font-black text-white">{user?.nom}</h3>
              <p className="text-white/40 text-sm mt-0.5">{user?.email}</p>
              <span className={`inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1 rounded-full mt-2 ${
                user?.role === "admin" ? "bg-amber-500/15 text-amber-400" : "bg-indigo-500/15 text-indigo-400"
              }`}>
                <Shield size={11} />
                {user?.role === "admin" ? "Administrateur" : "Utilisateur"}
              </span>
            </div>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-3 gap-3 mb-7">
            {[
              { label: "En cours",  value: enCours,   color: "text-indigo-400" },
              { label: "En retard", value: enRetard,  color: "text-amber-400"  },
              { label: "Retournés", value: retournes, color: "text-emerald-400"},
            ].map(s => (
              <div key={s.label} className="bg-white/[0.04] rounded-2xl p-4 text-center border border-white/[0.06]">
                <p className={`text-3xl font-black ${s.color}`}>{s.value}</p>
                <p className="text-white/30 text-xs mt-1">{s.label}</p>
              </div>
            ))}
          </div>

          {/* Infos */}
          <div className="space-y-2">
            {[
              { icon: User,   label: "Nom complet", value: user?.nom   },
              { icon: Mail,   label: "Email",        value: user?.email },
              { icon: Shield, label: "Rôle",         value: user?.role === "admin" ? "Administrateur" : "Utilisateur" },
            ].map(info => (
              <div key={info.label} className="flex items-center justify-between px-4 py-3 bg-white/[0.03] rounded-xl border border-white/[0.05]">
                <div className="flex items-center gap-2 text-white/35">
                  <info.icon size={14} />
                  <span className="text-xs">{info.label}</span>
                </div>
                <span className="text-white font-medium text-sm">{info.value}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Historique */}
        <div className="glass-card rounded-2xl p-6 border border-white/[0.07]">
          <div className="flex items-center gap-2 mb-4">
            <BookOpen size={15} className="text-indigo-400" />
            <h3 className="font-bold text-white text-sm">Historique récent</h3>
          </div>
          {loading ? (
            <p className="text-white/25 text-center py-8 text-sm">Chargement...</p>
          ) : emprunts.length === 0 ? (
            <p className="text-white/25 text-center py-8 text-sm">Aucun emprunt pour l'instant.</p>
          ) : (
            <div className="space-y-2">
              {emprunts.slice(0, 6).map(e => {
                const s = statuts[e.statut]
                const Icon = s.icon
                return (
                  <div key={e.id} className="flex items-center gap-3 p-3 bg-white/[0.03] rounded-xl">
                    {e.livre.image?.startsWith("http") ? (
                      <img src={e.livre.image} alt={e.livre.titre} className="w-8 h-10 object-cover rounded-lg flex-shrink-0" />
                    ) : (
                      <div className="w-8 h-10 rounded-lg bg-gradient-to-br from-indigo-600 to-amber-400 flex items-center justify-center flex-shrink-0">
                        <BookOpen size={12} color="white" />
                      </div>
                    )}
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-white text-xs truncate">{e.livre.titre}</p>
                      <p className="text-white/30 text-xs">{e.livre.auteur}</p>
                    </div>
                    <span className={`flex items-center gap-1 text-xs font-bold px-2.5 py-1 rounded-full ${s.cls}`}>
                      <Icon size={10} /> {s.label}
                    </span>
                  </div>
                )
              })}
            </div>
          )}
        </div>

      </div>
    </div>
  )
}