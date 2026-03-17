import React, { useEffect, useState } from "react";
import { getExtractedDocuments } from "../services/apiService";

// Page historique 
export default function HistoryPage() {
  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let isMounted = true;

    async function loadDocuments() {
      try {
        const response = await getExtractedDocuments();
        if (!isMounted) return;

        setDocuments(Array.isArray(response?.documents) ? response.documents : []);
        setError(null);
      } catch (err) {
        if (!isMounted) return;
        setError(err.message || "Erreur lors du chargement de l'historique");
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }

    loadDocuments();

    return () => {
      isMounted = false;
    };
  }, []);

  function formatValue(value) {
    if (value === null || value === undefined || String(value).trim() === "") {
      return "Non renseigné";
    }

    return value;
  }


  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-6 sm:py-10 animate-fade-in">
      <div className="mb-6">
        <h1 className="text-xl sm:text-2xl font-bold text-surface-900">Historique</h1>
      </div>

      {loading && (
        <div className="card p-4 text-sm text-surface-500">Chargement en cours...</div>
      )}

      {!loading && error && (
        <div className="card p-4 text-sm text-danger-600">{error}</div>
      )}

      {!loading && !error && documents.length === 0 && (
        <div className="card p-4 text-sm text-surface-500">
          Aucun document disponible pour le moment.
        </div>
      )}

      {!loading && !error && documents.length > 0 && (
        <div className="space-y-3">
          {documents.map((document) => (
            <article key={document._id} className="card p-4">
              <div className="flex items-center justify-between gap-3">
                <h2 className="text-sm font-semibold text-surface-800">
                  {formatValue(document.type)}
                </h2>
                <span className="text-xs text-surface-400">
                  {document.createdAt
                    ? new Date(document.createdAt).toLocaleString("fr-FR")
                    : "Date inconnue"}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mt-3 text-sm">
                <p><span className="font-semibold">Date:</span> {formatValue(document.date)}</p>
                <p><span className="font-semibold">SIREN:</span> {formatValue(document.siren)}</p>
                <p><span className="font-semibold">SIRET:</span> {formatValue(document.siret)}</p>
                <p><span className="font-semibold">Entreprise:</span> {formatValue(document.company)}</p>
                <p><span className="font-semibold">Ville:</span> {formatValue(document.city)}</p>
                <p><span className="font-semibold">Client:</span> {formatValue(document.client)}</p>
                <p><span className="font-semibold">Total HT:</span> {formatValue(document.total_ht)}</p>
                <p><span className="font-semibold">Total TTC:</span> {formatValue(document.total_ttc)}</p>
              </div>
            </article>
          ))} 
        </div>
      )}

    </div>
  );
}
