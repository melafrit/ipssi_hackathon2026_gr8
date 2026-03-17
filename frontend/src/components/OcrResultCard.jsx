import React from "react";

const champsExtraits = [
  { key: "date", label: "Date" },
  { key: "siren", label: "SIREN" },
  { key: "siret", label: "SIRET" },
  { key: "company", label: "Entreprise" },
  { key: "city", label: "Ville" },
  { key: "client", label: "Client" },
  { key: "total_ht", label: "Total HT" },
  { key: "total_ttc", label: "Total TTC" },
];

function buildPagesLabel(pages) {
  if (!pages) {
    return "Nombre de pages inconnu";
  }

  return `${pages} page${pages > 1 ? "s" : ""}`;
}

export default function OcrResultCard({ result }) {
  if (!result) {
    return null;
  }

  const sortedResult = result.sorted_result || result.goldPayload?.data || {};
  const extractedText = typeof result.text === "string" ? result.text.trim() : "";

  return (
    <div className="mt-3 rounded-xl border border-surface-200 bg-white overflow-hidden">
      <div className="flex flex-col gap-1 px-4 py-3 bg-surface-50 border-b border-surface-100 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm font-semibold text-surface-800">
            {result.document || "Document analysé"}
          </p>
          <p className="text-xs text-surface-500">
            {result.content_type || "Type non renseigné"} · {buildPagesLabel(result.pages)}
          </p>
        </div>
        <span className="badge-success self-start sm:self-auto">Traitement Airflow terminé</span>
      </div>

      <div className="grid grid-cols-1 gap-3 px-4 py-4 sm:grid-cols-2 xl:grid-cols-4">
        {champsExtraits.map(({ key, label }) => (
          <div key={key} className="rounded-lg border border-surface-100 bg-surface-50 px-3 py-2">
            <p className="text-[11px] font-semibold uppercase tracking-wide text-surface-400">
              {label}
            </p>
            <p className="mt-1 text-sm font-medium text-surface-800 break-words">
              {sortedResult[key] || "Non détecté"}
            </p>
          </div>
        ))}
      </div>
            {/* A retirer plus tard (pour test) */}
      <details className="border-t border-surface-100 px-4 py-3"> 
        <summary className="cursor-pointer text-sm font-medium text-primary-600">
          Voir le texte OCR brut
        </summary>
        <pre className="mt-3 max-h-72 overflow-auto whitespace-pre-wrap rounded-lg bg-surface-900 px-4 py-3 text-xs leading-6 text-surface-100">
          {extractedText || "Aucun texte extrait"}
        </pre>
      </details>
    </div>
  );
}