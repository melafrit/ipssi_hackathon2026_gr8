import React, { useState, useCallback } from "react";
import {
  UploadCloud,
  Send,
  Trash2,
  CheckCircle2,
  AlertCircle,
  FileStack,
} from "lucide-react";
import DropZone from "../components/DropZone";
import FileItem from "../components/FileItem";

// card stats
function StatCard({ label, value, color }) {
  const colourMap = {
    blue:   "text-primary-600 bg-primary-50",
    green:  "text-success-600 bg-success-50",
    red:    "text-danger-600  bg-danger-50",
    slate:  "text-surface-500 bg-surface-100",
  };
  return (
    <div className="card px-4 py-3 flex items-center gap-3">
      <span className={`text-2xl font-bold tabular-nums ${colourMap[color]?.split(" ")[0]}`}>
        {value}
      </span>
      <span className="text-xs text-surface-500">{label}</span>
    </div>
  );
}

// Aucun doc upload
function EmptyState() {
  return (
    <div className="flex flex-col items-center justify-center py-12 text-center animate-fade-in">
      <FileStack size={36} className="text-surface-300 mb-3" />
      <p className="text-sm font-medium text-surface-500">Aucun fichier sélectionné</p>
      <p className="text-xs text-surface-400 mt-1">
        Glissez des documents ci-dessus ou cliquez pour parcourir
      </p>
    </div>
  );
}

// Page principale 
export default function UploadPage() {
  const [isDragging, setIsDragging] = useState(false);
  const [files, setFiles] = useState([]);
  const [submitted, setSubmitted] = useState(false);

  /// TEST | Validation fichier
  const addFiles = useCallback((rawFiles) => {
    const items = Array.from(rawFiles).map((f) => ({
      id: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
      file: f, name: f.name, size: f.size, type: f.type, status: "idle", error: null,
    }));
    setFiles((prev) => [...prev, ...items]);
    setSubmitted(false);
  }, []);

  const removeFile = useCallback((id) => setFiles((prev) => prev.filter((f) => f.id !== id)), []);
  const clearAll   = useCallback(() => { setFiles([]); setSubmitted(false); }, []);
  const uploadAll  = useCallback(() => { if (files.length) setSubmitted(true); }, [files]);

  const isUploading = false;
  const stats = { total: files.length, idle: submitted ? 0 : files.length, uploading: 0, success: submitted ? files.length : 0, error: 0 };

  const hasFiles = files.length > 0;
  const allDone  = submitted && hasFiles;
  const hasIdle  = hasFiles && !submitted;
  /// FIN TEST

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-6 sm:py-10 animate-fade-in">

      {/* en-tête */}
      <div className="mb-8">
        <div className="flex items-center gap-2 text-primary-600 mb-2">
          <UploadCloud size={18} />
          <span className="text-xs font-semibold uppercase tracking-wider">
            Dépôt de documents
          </span>
        </div>
        <h1 className="text-xl sm:text-2xl font-bold text-surface-900 leading-tight">
          Validation automatique
        </h1>
        <p className="text-sm text-surface-500 mt-1">
          Déposez vos documents administratifs (factures, Kbis, URSSAF…) pour
          les analyser via notre moteur IA.
        </p>
      </div>

      {/* drop zone */}
      <DropZone
        onFiles={addFiles}
        isDragging={isDragging}
        setIsDragging={setIsDragging}
      />

      {/* liste fichiers */}
      <div className="mt-6 card overflow-hidden">
        {/* toolbar */}
        <div className="flex items-center justify-between px-4 py-3 border-b border-surface-100">
          <p className="text-sm font-semibold text-surface-700">
            {hasFiles ? `${files.length} document${files.length > 1 ? "s" : ""} sélectionné${files.length > 1 ? "s" : ""}` : "File d'attente"}
          </p>
          {hasFiles && (
            <button
              onClick={clearAll}
              disabled={isUploading}
              className="btn-ghost text-xs gap-1.5 text-surface-400 hover:text-danger-500"
            >
              <Trash2 size={13} />
              Tout effacer
            </button>
          )}
        </div>

        {/* fichier */}
        <div className="divide-y divide-surface-50">
          {!hasFiles && <EmptyState />}
          {files.map((item) => (
            <div key={item.id} className="px-3 py-1.5">
              <FileItem item={item} onRemove={removeFile} />
            </div>
          ))}
        </div>
      </div>

      {/* stats */}
      {hasFiles && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-4 animate-slide-up">
          <StatCard label="Total"    value={stats.total}    color="slate" />
          <StatCard label="En attente" value={stats.idle}   color="blue"  />
          <StatCard label="Validés"  value={stats.success}  color="green" />
          <StatCard label="Erreurs"  value={stats.error}    color="red"   />
        </div>
      )}

      {/* bannière succès */}
      {allDone && stats.error === 0 && (
        <div className="mt-4 flex items-center gap-3 p-4 rounded-xl bg-success-50 border border-success-500/20 animate-slide-up">
          <CheckCircle2 size={18} className="text-success-600 flex-shrink-0" />
          <div>
            <p className="text-sm font-semibold text-success-700">
              Analyse terminée avec succès
            </p>
            <p className="text-xs text-success-600 mt-0.5">
              Consultez le Dashboard pour voir les résultats de validation.
            </p>
          </div>
        </div>
      )}

      {allDone && stats.error > 0 && (
        <div className="mt-4 flex items-center gap-3 p-4 rounded-xl bg-warning-50 border border-warning-500/20 animate-slide-up">
          <AlertCircle size={18} className="text-warning-600 flex-shrink-0" />
          <p className="text-sm text-warning-600">
            {stats.error} fichier{stats.error > 1 ? "s" : ""} en erreur. Vérifiez les détails ci-dessus.
          </p>
        </div>
      )}

      {/* CTA */}
      <div className="mt-6 flex flex-col-reverse sm:flex-row items-stretch sm:items-center sm:justify-end gap-3">
        <button
          onClick={clearAll}
          disabled={!hasFiles || isUploading}
          className="btn-secondary w-full sm:w-auto justify-center"
        >
          Annuler
        </button>
        <button
          onClick={uploadAll}
          disabled={!hasIdle || isUploading}
          className="btn-primary w-full sm:w-auto min-w-[160px] justify-center"
        >
          {isUploading ? (
            <>
              <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z"/>
              </svg>
              Analyse en cours…
            </>
          ) : (
            <>
              <Send size={15} />
              Lancer l'analyse
            </>
          )}
        </button>
      </div>

      {/* types de documents */}
      <div className="mt-8 pt-6 border-t border-surface-100">
        <p className="text-xs font-semibold text-surface-400 uppercase tracking-wider mb-3">
          Types de documents supportés
        </p>
        <div className="flex flex-wrap gap-2">
          {["Facture", "Kbis", "URSSAF", "Bilan comptable", "Liasse fiscale", "RIB"].map(
            (doc) => (
              <span key={doc} className="badge-neutral text-xs">
                {doc}
              </span>
            )
          )}
        </div>
      </div>
    </div>
  );
}
