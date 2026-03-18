import React from "react";
import { Link, Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import PublicNavbar from "../components/PublicNavbar";

const features = [
  {
    num: "01",
    title: "Validation automatique",
    text: "Détectez rapidement les incohérences administratives et sécurisez vos processus sans intervention manuelle.",
  },
  {
    num: "02",
    title: "Extraction OCR structurée",
    text: "Transformez vos documents PDF et images en données exploitables en quelques secondes, prêtes à l'analyse.",
  }
];

export default function HomePage() {
  const { isAuthenticated, loading } = useAuth();

  if (!loading && isAuthenticated) {
    return <Navigate to="/upload" replace />;
  }

  return (
    <div className="min-h-screen bg-surface-950 text-white relative overflow-hidden">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_15%_20%,rgba(59,130,246,0.18),transparent_40%),radial-gradient(circle_at_80%_0%,rgba(34,197,94,0.12),transparent_40%)]" />
      <PublicNavbar variant="dark" />

      <div className="relative max-w-5xl mx-auto px-8 sm:px-10 pt-20 pb-0">
        {/* principal field */}
        <section className="max-w-2xl pt-12 pb-14 animate-slide-up">
          <p className="inline-block text-[10px] font-normal tracking-[0.14em] uppercase text-white/40 border border-white/15 px-3 py-1 mb-7">
            Hackathon 2026
          </p>
          <h1 className="text-[clamp(28px,5vw,50px)] font-bold leading-[1.1] tracking-tight">
            Vérification documentaire pour vos équipes
          </h1>
          <p className="mt-5 text-sm font-light text-white/45 max-w-md leading-relaxed">
            Déposez vos documents, lancez le pipeline OCR et suivez les anomalies détectées via une interface dédiée.
          </p>
          <div className="mt-9 flex flex-wrap gap-3">
            <Link
              to="/register"
              className="text-[13px] tracking-wide px-6 py-[11px] bg-white text-surface-950 font-normal hover:bg-white/90 transition-colors"
            >
              Créer un compte
            </Link>
            <Link
              to="/login"
              className="text-[13px] tracking-wide px-6 py-[11px] border border-white/20 text-white/55 font-normal hover:bg-white/5 transition-colors"
            >
              J'ai déjà un compte
            </Link>
          </div>
        </section>

        {/* features */}
        <section className="border-t border-white/8 animate-fade-in">
          {features.map(({ num, title, text }) => (
            <article
              key={num}
              className="grid grid-cols-[52px_1fr_2fr] gap-6 items-start px-0 py-8 border-b border-white/8 hover:bg-white/[0.02] transition-colors"
            >
              <span className="text-[11px] font-bold tracking-[0.12em] text-white/20 pt-0.5 font-mono">
                {num}
              </span>
              <h2 className="text-sm font-bold text-white tracking-tight pt-0.5">
                {title}
              </h2>
              <p className="text-[13px] font-light text-white/45 leading-relaxed">
                {text}
              </p>
            </article>
          ))}
        </section>
      </div>
    </div>
  );
}