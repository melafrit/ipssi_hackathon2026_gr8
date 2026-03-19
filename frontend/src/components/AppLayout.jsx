import React, { useState, useEffect, useCallback } from "react";
import { NavLink, useLocation, useNavigate } from "react-router-dom";
import { UploadCloud, Menu, X, History, LogOut, UserRound } from "lucide-react";
import { useAuth } from "../context/AuthContext";

const validiaLogo = `${process.env.PUBLIC_URL}/ValidIA.png`;

const navItems = [
  { to: "/upload", icon: UploadCloud, label: "Déposer des docs" },
  { to: "/history", icon: History  , label: "Historique" },
];

//  Sidebar 
function SidebarContent({ onNavClick, user, onLogout }) {
  const fullName = `${user?.prenom || ""} ${user?.nom || ""}`.trim();
  const displayName = fullName || user?.email || "Utilisateur";

  return (
    <>
      {/* Logo */}
      <div className="flex items-center gap-3 px-5 py-4 border-b border-surface-700">
        <img
          src={validiaLogo}
          alt="ValidIA"
          className="h-8 w-8 rounded-lg object-contain bg-white p-0.5 flex-shrink-0"
        />
        <div>
          <p className="text-sm font-bold text-white leading-tight">ValidIA</p>
          <p className="text-[10px] text-surface-500 leading-tight">Conformité & CRM</p>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        <p className="px-3 mb-2 text-[10px] font-semibold text-surface-600 uppercase tracking-wider">
          Menu principal
        </p>
        {navItems.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            onClick={onNavClick}
            className={({ isActive }) => isActive ? "nav-item-active" : "nav-item"}
          >
            <Icon size={16} />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>

      <div className="p-3 border-t border-surface-700">
        <div className="flex items-center gap-2 rounded-lg bg-surface-800 px-3 py-2">
          <div className="h-8 w-8 rounded-full bg-primary-600/20 text-primary-300 flex items-center justify-center">
            <UserRound size={14} />
          </div>
          <div className="min-w-0">
            <p className="text-xs font-semibold text-white truncate">{displayName}</p>
            <p className="text-[11px] text-surface-400 truncate">Session active</p>
          </div>
        </div>

        <button
          onClick={onLogout}
          className="mt-2 w-full btn-ghost justify-center text-surface-300 hover:text-white hover:bg-surface-700"
        >
          <LogOut size={14} />
          Déconnexion
        </button>
      </div>
    </>
  );
}

// Main layout 
export default function AppLayout({ children }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  // Fermer le sidebar 
  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  // Fermer sur Escape
  useEffect(() => {
    const handler = (e) => { if (e.key === "Escape") setMobileOpen(false); };
    document.addEventListener("keydown", handler);
    return () => document.removeEventListener("keydown", handler);
  }, []);

  const open  = useCallback(() => setMobileOpen(true),  []);
  const close = useCallback(() => setMobileOpen(false), []);
  const handleLogout = useCallback(() => {
    logout();
    setMobileOpen(false);
    navigate("/");
  }, [logout, navigate]);

  return (
    <div className="flex h-screen overflow-hidden bg-surface-50">

      {/* sidebar desktop */}
      <aside className="hidden lg:flex w-60 flex-shrink-0 bg-surface-900 flex-col">
        <SidebarContent user={user} onLogout={handleLogout} />
      </aside>

      {/* sidebar mobile  */}
      {/* Backdrop */}
      <div
        aria-hidden="true"
        onClick={close}
        className={`
          lg:hidden fixed inset-0 z-40 bg-black/50 backdrop-blur-sm
          transition-opacity duration-300
          ${mobileOpen ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"}
        `}
      />

      {/* Panel */}
      <aside
        className={`
          lg:hidden fixed inset-y-0 left-0 z-50 w-72 bg-surface-900 flex flex-col
          shadow-2xl transition-transform duration-300 ease-in-out
          ${mobileOpen ? "translate-x-0" : "-translate-x-full"}
        `}
      >
        {/* bouton fermer */}
        <button
          onClick={close}
          aria-label="Fermer le menu"
          className="absolute top-4 right-4 p-1.5 rounded-lg text-surface-400 hover:text-white hover:bg-surface-700 transition-colors"
        >
          <X size={18} />
        </button>
        <SidebarContent onNavClick={close} user={user} onLogout={handleLogout} />
      </aside>

      {/* menu main */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">

        {/* V - Mobile */}
        <header className="lg:hidden flex items-center gap-3 px-4 py-3 bg-surface-900 border-b border-surface-700 flex-shrink-0">
          <button
            onClick={open}
            aria-label="Ouvrir le menu"
            className="p-1.5 rounded-lg text-surface-400 hover:text-white hover:bg-surface-700 transition-colors"
          >
            <Menu size={20} />
          </button>
          <img
            src={validiaLogo}
            alt="ValidIA"
            className="h-7 w-7 rounded-md object-contain bg-white p-0.5"
          />
          <span className="text-sm font-bold text-white">ValidIA</span>
        </header>

        {/* Contenu page */}
        <main className="flex-1 overflow-y-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
