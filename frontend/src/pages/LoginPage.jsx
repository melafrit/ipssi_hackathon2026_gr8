import React, { useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import AuthFormCard from "../components/AuthFormCard";
import { useAuth } from "../context/AuthContext";
import PublicNavbar from "../components/PublicNavbar";

export default function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { login, isAuthenticated, loading } = useAuth();

  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  if (!loading && isAuthenticated) {
    return <Navigate to="/upload" replace />;
  }

  const redirectTo = location.state?.from || "/upload";

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      await login(formData.email.trim(), formData.password);
      navigate(redirectTo, { replace: true });
    } catch (submitError) {
      setError(submitError.message || "Impossible de se connecter");
    } finally {
      setSubmitting(false);
    }
  };

    return (
    <div className="min-h-screen bg-surface-950 text-white relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_15%_20%,rgba(59,130,246,0.18),transparent_40%),radial-gradient(circle_at_80%_0%,rgba(34,197,94,0.12),transparent_40%)]" />
        <PublicNavbar variant="dark" />

        <div className="relative flex items-start justify-center gap-16 lg:gap-20 px-8 sm:px-10 pt-28 pb-16 max-w-5xl mx-auto">

        <aside className="w-52 flex-shrink-0 pt-1 hidden md:block">
            <p className="text-[10px] tracking-[0.14em] uppercase text-white/30 mb-5">ValidIA</p>
            <h1 className="text-[26px] font-bold text-white leading-[1.1] tracking-tight">
            Connexion
            </h1>
            <p className="mt-3 text-[13px] font-light text-white/40 leading-relaxed">
            Accédez à votre espace de vérification documentaire.
            </p>
            <div className="mt-7 h-px bg-white/8" />
            <p className="mt-6 text-xs text-white/30 leading-relaxed">
            Pas encore de compte ?<br />
            <Link to="/register" className="text-white border-b border-white/40 pb-px">
                Créer un accès
            </Link>
            </p>
        </aside>

        <form onSubmit={handleSubmit} className="flex-1 max-w-sm pt-1">
            <div className="mb-5">
            <label htmlFor="email" className="block text-[11px] tracking-[0.08em] uppercase text-white/35 mb-1.5">
                Adresse email
            </label>
            <input
                id="email" name="email" type="email"
                value={formData.email} onChange={handleChange}
                autoComplete="email" required
                className="w-full h-10 px-3 bg-white/5 border border-white/12 text-[13px] text-white placeholder:text-white/18 outline-none focus:border-white/40 transition-colors"
            />
            </div>

            <div className="mb-5">
            <label htmlFor="password" className="block text-[11px] tracking-[0.08em] uppercase text-white/35 mb-1.5">
                Mot de passe
            </label>
            <input
                id="password" name="password" type="password"
                value={formData.password} onChange={handleChange}
                autoComplete="current-password" required
                className="w-full h-10 px-3 bg-white/5 border border-white/12 text-[13px] text-white placeholder:text-white/18 outline-none focus:border-white/40 transition-colors"
            />
            </div>

            {error && (
            <p className="mb-4 text-[12px] text-danger-300 bg-danger-500/10 border border-danger-500/20 px-3 py-2">
                {error}
            </p>
            )}

            <button
            type="submit" disabled={submitting}
            className="w-full h-10 mt-1 bg-white text-surface-950 text-xs tracking-[0.06em] uppercase font-normal hover:bg-white/90 transition-colors disabled:opacity-40"
            >
            {submitting ? "Connexion en cours…" : "Se connecter"}
            </button>

            <p className="md:hidden mt-6 text-xs text-white/30 text-center">
            Pas encore de compte ?{" "}
            <Link to="/register" className="text-white border-b border-white/40 pb-px">Créer un accès</Link>
            </p>
        </form>
        </div>
    </div>
    );
}
