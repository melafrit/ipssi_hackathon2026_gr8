import React from "react";
import { Link, useLocation } from "react-router-dom";

const validiaLogo = `${process.env.PUBLIC_URL}/ValidIA.png`;

export default function PublicNavbar({ variant = "light" }) {
  const location = useLocation();
  const dark = variant === "dark";

  const headerClass = dark
    ? "bg-surface-950/80 border-b border-white/8 backdrop-blur-xl"
    : "bg-white/90 border-b border-black/8 backdrop-blur-xl";

  const logoMarkClass = dark
    ? "border border-white/15 bg-white/8"
    : "border border-black/12 bg-black/6";

  const logoTextClass = dark ? "text-white" : "text-surface-900";
  const linkBaseClass = dark ? "text-white/35" : "text-surface-400";
  const linkActiveClass = dark
    ? "text-white border-b border-white/50"
    : "text-surface-900 border-b border-surface-900/50";

  const links = [
    { to: "/", label: "Accueil" },
    { to: "/login", label: "Connexion" },
    { to: "/register", label: "Inscription" },
  ];

  return (
    <header className={`fixed inset-x-0 top-0 z-50 ${headerClass}`}>
      <div className="max-w-5xl mx-auto px-8 sm:px-10">
        <div className="h-14 flex items-center justify-between">

          {/* Logo */}
          <Link to="/" className="flex items-center gap-2.5">
            <div className={`w-7 h-7 flex items-center justify-center ${logoMarkClass}`}>
              {/* image */}
              <img
                src={validiaLogo}
                alt=""
                className="w-full h-full object-contain"
                onError={(e) => { e.currentTarget.style.display = "none"; }}
              />
            </div>
            <span
              className={`text-[13px] font-bold tracking-[0.06em] uppercase ${logoTextClass}`}
              style={{ fontFamily: "var(--font-display, inherit)" }}
            >
              ValidIA
            </span>
          </Link>

          {/* Nav */}
          <nav className="flex items-center gap-8">
            {links.map(({ to, label }) => {
              const isActive = location.pathname === to;
              return (
                <Link
                  key={to}
                  to={to}
                  className={`text-xs tracking-[0.04em] font-normal transition-colors pb-px ${
                    isActive ? linkActiveClass : `${linkBaseClass} hover:text-current`
                  }`}
                >
                  {label}
                </Link>
              );
            })}
          </nav>

        </div>
      </div>
    </header>
  );
}