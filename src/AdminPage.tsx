import { useState, useEffect } from "react"
import {
  BookOpen, Users, ClipboardList, Trash2, Plus,
  Package, CheckCircle, XCircle, Clock, AlertTriangle,Shield 
} from "lucide-react"
import api from "./api"


type User    = { id: number; nom: string; email: string; role: string; createdAt: string }
type Livre   = { id: number; titre: string; auteur: string; genre: string; annee: number; stock: number; disponible: boolean; image: string }
type Emprunt = { id: number; user: User; livre: Livre; dateEmprunt: string; dateRetourPrevue: string; statut: string }
type Onglet  = "livres" | "users" | "emprunts"

const FORM_VIDE = { titre: "", auteur: "", genre: "", annee: "", stock: "3", image: "" }

export default function AdminPage() {
  const [onglet,   setOnglet]   = useState<Onglet>("livres")
  const [livres,   setLivres]   = useState<Livre[]>([])
  const [users,    setUsers]    = useState<User[]>([])
  const [emprunts, setEmprunts] = useState<Emprunt[]>([])
  const [loading,  setLoading]  = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [form,     setForm]     = useState(FORM_VIDE)

  useEffect(() => {
    Promise.all([api.get("/livres"), api.get("/admin/users"), api.get("/admin/emprunts")])
      .then(([l, u, e]) => { setLivres(l.data); setUsers(u.data); setEmprunts(e.data) })
      .catch(console.error).finally(() => setLoading(false))
  }, [])

  const supprimerLivre = async (id: number) => {
    if (!confirm("Supprimer ce livre ?")) return
    await api.delete(`/livres/${id}`)
    setLivres(prev => prev.filter(l => l.id !== id))
  }

  const supprimerUser = async (id: number) => {
    if (!confirm("Supprimer cet utilisateur ?")) return
    await api.delete(`/admin/users/${id}`)
    setUsers(prev => prev.filter(u => u.id !== id))
  }

  const ajouterLivre = async () => {
    try {
      const { data } = await api.post("/livres", { ...form, annee: +form.annee, stock: +form.stock })
      setLivres(prev => [...prev, data])
      setForm(FORM_VIDE); setShowForm(false)
    } catch (e: any) { alert(e.response?.data?.message || "Erreur") }
  }

  const tabs = [
    { key: "livres"   as Onglet, icon: BookOpen,      label: "Livres",         count: livres.length   },
    { key: "users"    as Onglet, icon: Users,          label: "Utilisateurs",   count: users.length    },
    { key: "emprunts" as Onglet, icon: ClipboardList,  label: "Emprunts",       count: emprunts.length },
  ]

  const statutEmprunt = (s: string) => ({
    retourne:  { icon: CheckCircle,   cls: "bg-emerald-500/15 text-emerald-400", label: "Retourné"  },
    en_retard: { icon: AlertTriangle, cls: "bg-red-500/15 text-red-400",         label: "En retard" },
    en_cours:  { icon: Clock,         cls: "bg-blue-500/15 text-blue-400",       label: "En cours"  },
  }[s] || { icon: Clock, cls: "bg-white/10 text-white/40", label: s })

  const inputCls = "w-full bg-[#12162A] border border-white/[0.08] text-white/80 placeholder-white/20 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-indigo-500/50 transition"

  if (loading) return (
    <div className="min-h-screen bg-[#0D0F1C] flex items-center justify-center">
      <BookOpen size={32} className="text-white/20 animate-pulse" />
    </div>
  )

  return (
    <div className="min-h-screen bg-[#0D0F1C] text-white p-6">

      <div className="mb-6">
        <h2 className="text-3xl font-black gradient-text">Administration</h2>
        <p className="text-white/30 text-sm mt-1">Gestion complète de la bibliothèque</p>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 mb-6">
        {tabs.map(t => (
          <button key={t.key} onClick={() => setOnglet(t.key)}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-xl font-semibold text-sm transition-all ${
              onglet === t.key ? "gradient-btn text-white shadow-lg" : "bg-white/[0.05] text-white/35 hover:text-white hover:bg-white/[0.08]"
            }`}>
            <t.icon size={15} />
            {t.label}
            <span className={`text-xs px-2 py-0.5 rounded-full font-bold ${onglet === t.key ? "bg-white/20" : "bg-white/10 text-white/30"}`}>
              {t.count}
            </span>
          </button>
        ))}
      </div>

      {/* LIVRES */}
      {onglet === "livres" && (
        <div>
          <div className="flex justify-between items-center mb-4">
            <p className="text-white/40 text-sm">{livres.length} livres au total</p>
            <button onClick={() => setShowForm(v => !v)}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl font-semibold text-sm transition ${
                showForm ? "bg-white/10 text-white/60" : "gradient-btn text-white shadow-lg"
              }`}>
              <Plus size={15} />
              {showForm ? "Annuler" : "Nouveau livre"}
            </button>
          </div>

          {showForm && (
            <div className="glass-card rounded-2xl p-6 mb-5 border border-white/[0.07]">
              <h4 className="font-bold text-white mb-4 text-sm">Ajouter un nouveau livre</h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {[
                  { key: "titre",  label: "Titre",       type: "text",   placeholder: "Titre du livre"    },
                  { key: "auteur", label: "Auteur",      type: "text",   placeholder: "Nom de l'auteur"   },
                  { key: "genre",  label: "Genre",       type: "text",   placeholder: "Roman, Philosophie..."},
                  { key: "annee",  label: "Année",       type: "number", placeholder: "1990"              },
                  { key: "stock",  label: "Stock",       type: "number", placeholder: "3"                 },
                  { key: "image",  label: "URL de l'image", type: "text", placeholder: "https://..."     },
                ].map(f => (
                  <div key={f.key}>
                    <label className="text-white/30 text-xs mb-1 block">{f.label}</label>
                    <input type={f.type} placeholder={f.placeholder}
                      value={(form as any)[f.key]}
                      onChange={e => setForm(prev => ({ ...prev, [f.key]: e.target.value }))}
                      className={inputCls} />
                  </div>
                ))}
              </div>
              <button onClick={ajouterLivre}
                className="gradient-btn text-white px-6 py-2.5 rounded-xl font-bold text-sm mt-4 flex items-center gap-2">
                <Plus size={15} /> Créer le livre
              </button>
            </div>
          )}

          <div className="glass-card rounded-2xl overflow-hidden border border-white/[0.06]">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-white/[0.06]">
                    {["Livre", "Genre", "Année", "Stock", "Statut", ""].map(h => (
                      <th key={h} className="text-left text-white/25 text-xs font-semibold px-4 py-3 uppercase tracking-wider">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/[0.04]">
                  {livres.map(l => (
                    <tr key={l.id} className="hover:bg-white/[0.03] transition">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          {l.image?.startsWith("http") ? (
                            <img src={l.image} alt={l.titre} className="w-8 h-11 object-cover rounded-lg flex-shrink-0" />
                          ) : (
                            <div className="w-8 h-11 rounded-lg bg-gradient-to-br from-indigo-600 to-amber-400 flex items-center justify-center flex-shrink-0">
                              <BookOpen size={12} color="white" />
                            </div>
                          )}
                          <div>
                            <p className="text-white font-semibold text-sm">{l.titre}</p>
                            <p className="text-white/30 text-xs">{l.auteur}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <span className="text-xs bg-indigo-500/15 text-indigo-300 px-2 py-1 rounded-full">{l.genre}</span>
                      </td>
                      <td className="px-4 py-3 text-white/40 text-sm">{l.annee}</td>
                      <td className="px-4 py-3">
                        <span className={`flex items-center gap-1 text-xs font-bold px-2 py-1 rounded-full w-fit ${
                          l.stock > 2 ? "bg-emerald-500/15 text-emerald-400"
                          : l.stock > 0 ? "bg-amber-500/15 text-amber-400"
                          : "bg-red-500/15 text-red-400"
                        }`}>
                          <Package size={10} /> {l.stock}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <span className={`flex items-center gap-1 text-xs px-2 py-1 rounded-full ${
                          l.disponible ? "bg-emerald-500/15 text-emerald-400" : "bg-red-500/15 text-red-400"
                        }`}>
                          {l.disponible ? <CheckCircle size={11} /> : <XCircle size={11} />}
                          {l.disponible ? "Disponible" : "Épuisé"}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <button onClick={() => supprimerLivre(l.id)}
                          className="p-2 rounded-lg text-white/20 hover:text-red-400 hover:bg-red-500/10 transition">
                          <Trash2 size={14} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* USERS */}
      {onglet === "users" && (
        <div className="glass-card rounded-2xl overflow-hidden border border-white/[0.06]">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-white/[0.06]">
                  {["Utilisateur", "Email", "Rôle", "Inscrit le", ""].map(h => (
                    <th key={h} className="text-left text-white/25 text-xs font-semibold px-4 py-3 uppercase tracking-wider">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.04]">
                {users.map(u => (
                  <tr key={u.id} className="hover:bg-white/[0.03] transition">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-500 to-amber-400 flex items-center justify-center font-black text-white text-sm flex-shrink-0">
                          {u.nom?.charAt(0).toUpperCase()}
                        </div>
                        <span className="text-white font-semibold text-sm">{u.nom}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-white/40 text-sm">{u.email}</td>
                    <td className="px-4 py-3">
                      <span className={`flex items-center gap-1.5 text-xs font-bold px-2.5 py-1 rounded-full w-fit ${
                        u.role === "admin" ? "bg-amber-500/15 text-amber-400" : "bg-indigo-500/15 text-indigo-300"
                      }`}>
                        <Shield size={10} />
                        {u.role === "admin" ? "Admin" : "Utilisateur"}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-white/30 text-xs">
                      {new Date(u.createdAt).toLocaleDateString("fr-FR")}
                    </td>
                    <td className="px-4 py-3">
                      {u.role !== "admin" && (
                        <button onClick={() => supprimerUser(u.id)}
                          className="p-2 rounded-lg text-white/20 hover:text-red-400 hover:bg-red-500/10 transition">
                          <Trash2 size={14} />
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* EMPRUNTS */}
      {onglet === "emprunts" && (
        <div className="glass-card rounded-2xl overflow-hidden border border-white/[0.06]">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-white/[0.06]">
                  {["Livre", "Utilisateur", "Emprunté le", "Retour prévu", "Statut"].map(h => (
                    <th key={h} className="text-left text-white/25 text-xs font-semibold px-4 py-3 uppercase tracking-wider">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.04]">
                {emprunts.map(e => {
                  const s = statutEmprunt(e.statut)
                  const Icon = s.icon
                  return (
                    <tr key={e.id} className="hover:bg-white/[0.03] transition">
                      <td className="px-4 py-3">
                        <p className="text-white font-semibold text-sm">{e.livre?.titre}</p>
                        <p className="text-white/30 text-xs">{e.livre?.auteur}</p>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-indigo-500 to-amber-400 flex items-center justify-center font-black text-white text-xs flex-shrink-0">
                            {e.user?.nom?.charAt(0).toUpperCase()}
                          </div>
                          <div>
                            <p className="text-white text-sm font-medium">{e.user?.nom}</p>
                            <p className="text-white/25 text-xs">{e.user?.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-white/40 text-xs">
                        {new Date(e.dateEmprunt).toLocaleDateString("fr-FR")}
                      </td>
                      <td className="px-4 py-3 text-white/40 text-xs">
                        {new Date(e.dateRetourPrevue).toLocaleDateString("fr-FR")}
                      </td>
                      <td className="px-4 py-3">
                        <span className={`flex items-center gap-1.5 text-xs font-bold px-2.5 py-1 rounded-full w-fit ${s.cls}`}>
                          <Icon size={11} /> {s.label}
                        </span>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}