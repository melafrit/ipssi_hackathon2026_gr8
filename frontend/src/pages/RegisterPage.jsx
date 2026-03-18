import React, { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import AuthFormCard from "../components/AuthFormCard";
import { useAuth } from "../context/AuthContext";
import PublicNavbar from "../components/PublicNavbar";

const INITIAL_FORM = {
  nom: "",
  prenom: "",
  email: "",
  password: "",
  confirmPassword: "",
};

export default function RegisterPage() {
  const navigate = useNavigate();
  const { register, isAuthenticated, loading } = useAuth();

  const [formData, setFormData] = useState(INITIAL_FORM);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  if (!loading && isAuthenticated) {
    return <Navigate to="/upload" replace />;
  }

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");

    if (formData.password.length < 6) {
      setError("Le mot de passe doit contenir au moins 6 caractères");
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      setError("La confirmation du mot de passe ne correspond pas");
      return;
    }

    setSubmitting(true);

    try {
      await register(
        formData.nom.trim(),
        formData.prenom.trim(),
        formData.email.trim(),
        formData.password
      );
      navigate("/upload", { replace: true });
    } catch (submitError) {
      setError(submitError.message || "Impossible de créer le compte");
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
            Inscription
            </h1>
            <p className="mt-3 text-[13px] font-light text-white/40 leading-relaxed">
            Créez votre accès et démarrez l'analyse de vos documents.
            </p>
            <div className="mt-7 h-px bg-white/8" />
            <p className="mt-6 text-xs text-white/30 leading-relaxed">
            Déjà inscrit ?<br />
            <Link to="/login" className="text-white border-b border-white/40 pb-px">
                Se connecter
            </Link>
            </p>
        </aside>

        <form onSubmit={handleSubmit} className="flex-1 max-w-sm pt-1">
            <div className="grid grid-cols-2 gap-4 mb-5">
            <div>
                <label htmlFor="nom" className="block text-[11px] tracking-[0.08em] uppercase text-white/35 mb-1.5">Nom</label>
                <input
                id="nom" name="nom" type="text"
                value={formData.nom} onChange={handleChange}
                autoComplete="family-name" required
                className="w-full h-10 px-3 bg-white/5 border border-white/12 text-[13px] text-white placeholder:text-white/18 outline-none focus:border-white/40 transition-colors"
                />
            </div>
            <div>
                <label htmlFor="prenom" className="block text-[11px] tracking-[0.08em] uppercase text-white/35 mb-1.5">Prénom</label>
                <input
                id="prenom" name="prenom" type="text"
                value={formData.prenom} onChange={handleChange}
                autoComplete="given-name" required
                className="w-full h-10 px-3 bg-white/5 border border-white/12 text-[13px] text-white placeholder:text-white/18 outline-none focus:border-white/40 transition-colors"
                />
            </div>
            </div>

            <div className="mb-5">
            <label htmlFor="email" className="block text-[11px] tracking-[0.08em] uppercase text-white/35 mb-1.5">Adresse email</label>
            <input
                id="email" name="email" type="email"
                value={formData.email} onChange={handleChange}
                autoComplete="email" required
                className="w-full h-10 px-3 bg-white/5 border border-white/12 text-[13px] text-white placeholder:text-white/18 outline-none focus:border-white/40 transition-colors"
            />
            </div>

            <div className="mb-5">
            <label htmlFor="password" className="block text-[11px] tracking-[0.08em] uppercase text-white/35 mb-1.5">Mot de passe</label>
            <input
                id="password" name="password" type="password"
                value={formData.password} onChange={handleChange}
                autoComplete="new-password" required
                className="w-full h-10 px-3 bg-white/5 border border-white/12 text-[13px] text-white placeholder:text-white/18 outline-none focus:border-white/40 transition-colors"
            />
            </div>

            <div className="mb-5">
            <label htmlFor="confirmPassword" className="block text-[11px] tracking-[0.08em] uppercase text-white/35 mb-1.5">Confirmer le mot de passe</label>
            <input
                id="confirmPassword" name="confirmPassword" type="password"
                value={formData.confirmPassword} onChange={handleChange}
                autoComplete="new-password" required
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
            {submitting ? "Création du compte…" : "Créer mon compte"}
            </button>

            <p className="md:hidden mt-6 text-xs text-white/30 text-center">
            Déjà inscrit ?{" "}
            <Link to="/login" className="text-white border-b border-white/40 pb-px">Se connecter</Link>
            </p>
        </form>
        </div>
    </div>
    );
}
