import { useState } from "react"
import { NavLink } from "react-router-dom"
import {
  LayoutDashboard, BookOpen, Bookmark, User,
  Shield, LogOut, ChevronLeft, ChevronRight,
  Bell, Library
} from "lucide-react"

type Props = {
  utilisateur: any
  onDeconnexion: () => void
  notifications?: number
}

export default function Navbar({ utilisateur, onDeconnexion, notifications = 0 }: Props) {
  const [collapsed, setCollapsed] = useState(false)
  const isAdmin = utilisateur?.role === "admin"

  const navItems = [
    { to: "/dashboard",    icon: LayoutDashboard, label: "Dashboard"    },
    { to: "/livres",       icon: BookOpen,         label: "Livres"       },
    ...(!isAdmin ? [
      { to: "/mes-emprunts", icon: Bookmark, label: "Mes emprunts", badge: notifications },
      { to: "/profil",       icon: User,     label: "Mon profil"   },
    ] : [
      { to: "/admin", icon: Shield, label: "Administration" },
    ]),
  ]

  return (
    <aside className={`fixed top-0 left-0 h-full bg-[#0D0F1C] border-r border-white/[0.06] flex flex-col transition-all duration-300 z-50 ${
      collapsed ? "w-[68px]" : "w-[220px]"
    }`}>

      {/* Logo */}
      <div className={`flex items-center gap-3 px-4 py-5 border-b border-white/[0.06] ${collapsed ? "justify-center" : ""}`}>
        <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-500 to-amber-400 flex items-center justify-center flex-shrink-0 shadow-lg shadow-indigo-500/30">
          <Library size={18} color="white" strokeWidth={2.5} />
        </div>
        {!collapsed && (
          <div>
            <h1 className="text-white font-black text-sm leading-none">SENBiblio</h1>
            <p className="text-white/25 text-[10px] mt-0.5 font-medium">keur xam-xam</p>
          </div>
        )}
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 py-5 space-y-1 overflow-y-auto">
        {navItems.map(({ to, icon: Icon, label, badge }: any) => (
          <NavLink key={to} to={to} title={label}
            className={({ isActive }) =>
              `sidebar-link ${isActive ? "active" : ""} ${collapsed ? "justify-center" : ""} relative`
            }>
            <Icon size={18} strokeWidth={2} className="flex-shrink-0" />
            {!collapsed && <span className="flex-1">{label}</span>}
            {badge > 0 && (
              <span className={`bg-amber-400 text-[#0D0F1C] text-[10px] font-black rounded-full flex items-center justify-center flex-shrink-0 ${
                collapsed ? "absolute -top-1 -right-1 w-4 h-4" : "w-5 h-5"
              }`}>
                {badge}
              </span>
            )}
          </NavLink>
        ))}
      </nav>

      {/* Notifications rapides */}
      {!isAdmin && notifications > 0 && !collapsed && (
        <div className="mx-3 mb-3 bg-amber-400/10 border border-amber-400/20 rounded-xl p-3">
          <div className="flex items-center gap-2 text-amber-400">
            <Bell size={14} />
            <p className="text-xs font-bold">{notifications} livre{notifications > 1 ? "s" : ""} en retard</p>
          </div>
        </div>
      )}

      {/* User */}
      <div className="p-3 border-t border-white/[0.06]">
        {!collapsed && (
          <div className="flex items-center gap-3 px-3 py-2.5 mb-1 bg-white/[0.03] rounded-xl">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-500 to-amber-400 flex items-center justify-center font-black text-white text-sm flex-shrink-0">
              {utilisateur?.nom?.charAt(0).toUpperCase()}
            </div>
            <div className="overflow-hidden flex-1 min-w-0">
              <p className="text-white font-semibold text-xs truncate">{utilisateur?.nom}</p>
              <p className={`text-[10px] font-medium ${isAdmin ? "text-amber-400" : "text-indigo-400"}`}>
                {isAdmin ? "Administrateur" : "Utilisateur"}
              </p>
            </div>
          </div>
        )}

        <button onClick={onDeconnexion}
          className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-red-400/80 hover:text-red-400 hover:bg-red-500/10 transition text-sm font-semibold ${
            collapsed ? "justify-center" : ""
          }`}>
          <LogOut size={16} strokeWidth={2} className="flex-shrink-0" />
          {!collapsed && <span>Déconnexion</span>}
        </button>

        {/* Toggle */}
        <button onClick={() => setCollapsed(v => !v)}
          className="w-full flex items-center justify-center gap-2 mt-1 py-2 rounded-xl text-white/20 hover:text-white/50 hover:bg-white/5 transition text-xs">
          {collapsed ? <ChevronRight size={14} /> : <><ChevronLeft size={14} /><span>Réduire</span></>}
        </button>
      </div>
    </aside>
  )
}