import React, { useEffect, useState } from "react";
import { getExtractedDocuments } from "../services/apiService";
import DocumentAnomalyStatus from "../components/DocumentAnomalyStatus";
import { hasAnomaly } from "../utils/anomalyUtils";
import { getFieldsForDocumentType } from "../config/documentFields";
import { useAuth } from "../context/AuthContext";

function DocumentCard({ document, formatValue, formatDateCreationValue }) {
  const fieldsToDisplay = getFieldsForDocumentType(document.type);

  return (
    <article className="card p-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-2">
          <h2 className="text-sm font-semibold text-surface-800">
            {formatValue(document.type)}
          </h2>
          <DocumentAnomalyStatus anomalies={document.anomalies} />
        </div>

        <span className="text-xs text-surface-400">
          {document.createdAt
            ? new Date(document.createdAt).toLocaleString("fr-FR")
            : "Date inconnue"}
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mt-3 text-sm">
        {fieldsToDisplay.map(({ key, label }) => (
          <p key={key}>
            <span className="font-semibold">{label}:</span> {formatValue(document[key])}
          </p>
        ))}
      </div>

      <div className="mt-3">
        <DocumentAnomalyStatus anomalies={document.anomalies} showDetails />
      </div>
    </article>
  );
}

// Page historique 
export default function HistoryPage() {
  const { user } = useAuth();
  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [dateFilter, setDateFilter] = useState("all");
  const [anomalyFilter, setAnomalyFilter] = useState("all");
  const [typeFilter, setTypeFilter] = useState("all");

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

  function buildDateKey(value) {
    if (!value) {
      return "";
    }

    const normalizedValue = String(value).trim();

    if (!normalizedValue) {
      return "";
    }

    if (/^\d{4}-\d{2}-\d{2}/.test(normalizedValue)) {
      return normalizedValue.slice(0, 10);
    }

    const parsedDate = new Date(normalizedValue);

    if (Number.isNaN(parsedDate.getTime())) {
      return "";
    }

    return parsedDate.toISOString().slice(0, 10);
  }

  function formatDateCreationValue(value) {
    if (!value) {
      return "Non renseignée";
    }

    const normalizedValue = String(value).trim();

    if (!normalizedValue) {
      return "Non renseignée";
    }

    const parsedDate = new Date(normalizedValue);

    if (Number.isNaN(parsedDate.getTime())) {
      return normalizedValue;
    }

    return parsedDate.toLocaleString("fr-FR");
  }

  function formatDateFilterLabel(dateKey) {
    const parsedDate = new Date(`${dateKey}T00:00:00.000Z`);

    if (Number.isNaN(parsedDate.getTime())) {
      return dateKey;
    }

    return parsedDate.toLocaleDateString("fr-FR");
  }

  const dateOptions = Array.from(
    new Set(
      documents
        .map((document) => buildDateKey(document.createdAt))
        .filter(Boolean)
    )
  ).sort((left, right) => right.localeCompare(left));

  const typeOptions = Array.from(
    new Set(
      documents
        .map((document) => String(document.type || "").toLowerCase().trim())
        .filter(Boolean)
    )
  ).sort();

  const filteredDocuments = documents.filter((document) => {
    const dateMatches =
      dateFilter === "all" ||
      buildDateKey(document.createdAt) === dateFilter;

    if (!dateMatches) {
      return false;
    }

    const typeMatches =
      typeFilter === "all" ||
      String(document.type || "").toLowerCase().trim() === typeFilter;

    if (!typeMatches) {
      return false;
    }

    if (anomalyFilter === "with-anomaly") {
      return hasAnomaly(document?.anomalies);
    }

    if (anomalyFilter === "without-anomaly") {
      return !hasAnomaly(document?.anomalies);
    }

    return true;
  });

  const anomalousDocuments = filteredDocuments.filter((document) => hasAnomaly(document?.anomalies));
  const cleanDocuments = filteredDocuments.filter((document) => !hasAnomaly(document?.anomalies));
  const showAnomalousSection = anomalyFilter !== "without-anomaly";
  const showCleanSection = anomalyFilter !== "with-anomaly";


  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-6 sm:py-10 animate-fade-in">
      <div className="mb-6">
        <h1 className="text-xl sm:text-2xl font-bold text-surface-900">Historique</h1>
        {user && (
          <p className="text-xs text-surface-500 mt-2">Documents de {user.email}</p>
        )}
      </div>

      {!user && (
        <div className="card p-4 text-sm text-danger-600">
          Vous devez être connecté pour voir votre historique
        </div>
      )}

      {user && loading && (
        <div className="card p-4 text-sm text-surface-500">Chargement en cours</div>
      )}

      {user && !loading && error && (
        <div className="card p-4 text-sm text-danger-600">{error}</div>
      )}

      {user && !loading && !error && documents.length === 0 && (
        <div className="card p-4 text-sm text-surface-500">
          Aucun document disponible pour le moment.
        </div>
      )}

      {user && !loading && !error && documents.length > 0 && (
        <>
          {/* Filtres */}
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <label className="text-xs font-semibold uppercase tracking-wide text-surface-500" htmlFor="date-filter">
              Date
            </label>
            <select
              id="date-filter"
              className="rounded-lg border border-surface-200 bg-white px-3 py-2 text-sm text-surface-700 focus:outline-none focus:ring-2 focus:ring-primary-500"
              value={dateFilter}
              onChange={(event) => setDateFilter(event.target.value)}
            >
              <option value="all">Toutes les dates</option>
              {dateOptions.map((option) => (
                <option key={option} value={option}>
                  {formatDateFilterLabel(option)}
                </option>
              ))}
            </select>

            <label className="text-xs font-semibold uppercase tracking-wide text-surface-500" htmlFor="anomaly-filter">
              Anomalie
            </label>
            <label className="text-xs font-semibold uppercase tracking-wide text-surface-500" htmlFor="type-filter">
              Type
            </label>
            <select
              id="type-filter"
              className="rounded-lg border border-surface-200 bg-white px-3 py-2 text-sm text-surface-700 focus:outline-none focus:ring-2 focus:ring-primary-500"
              value={typeFilter}
              onChange={(event) => setTypeFilter(event.target.value)}
            >
              <option value="all">Tous les types</option>
              {typeOptions.map((option) => (
                <option key={option} value={option}>
                  {option.charAt(0).toUpperCase() + option.slice(1)}
                </option>
              ))}
            </select>

            <label className="text-xs font-semibold uppercase tracking-wide text-surface-500" htmlFor="anomaly-filter">
              Anomalie
            </label>
            <select
              id="anomaly-filter"
              className="rounded-lg border border-surface-200 bg-white px-3 py-2 text-sm text-surface-700 focus:outline-none focus:ring-2 focus:ring-primary-500"
              value={anomalyFilter}
              onChange={(event) => setAnomalyFilter(event.target.value)}
            >
              <option value="all">Tout</option>
              <option value="with-anomaly">Avec anomalie</option>
              <option value="without-anomaly">Sans anomalie</option>
            </select>

            <span className="text-xs text-surface-400">
              {filteredDocuments.length} document{filteredDocuments.length > 1 ? "s" : ""}
            </span>
          </div>

          {filteredDocuments.length === 0 && (
            <div className="card p-4 text-sm text-surface-500 mt-4">
              Aucun document ne correspond au filtre sélectionné.
            </div>
          )}

          {filteredDocuments.length > 0 && (
            <div className="space-y-6 mt-6">
              {showAnomalousSection && (
                <section className="space-y-3">
                  <div className="flex items-center justify-between">
                    <h2 className="text-sm font-semibold text-danger-600">Documents avec anomalies</h2>
                    <span className="badge-danger">{anomalousDocuments.length}</span>
                  </div>

                  {anomalousDocuments.length === 0 ? (
                    <div className="card p-4 text-sm text-surface-500">
                      Aucun document avec anomalie pour ce filtre.
                    </div>
                  ) : (
                    anomalousDocuments.map((document) => (
                      <DocumentCard
                        key={document._id}
                        document={document}
                        formatValue={formatValue}
                        formatDateCreationValue={formatDateCreationValue}
                      />
                    ))
                  )}
                </section>
              )}

              {showCleanSection && (
                <section className="space-y-3">
                  <div className="flex items-center justify-between">
                    <h2 className="text-sm font-semibold text-success-700">Documents clean</h2>
                    <span className="badge-success">{cleanDocuments.length}</span>
                  </div>

                  {cleanDocuments.length === 0 ? (
                    <div className="card p-4 text-sm text-surface-500">
                      Aucun document clean pour ce filtre.
                    </div>
                  ) : (
                    cleanDocuments.map((document) => (
                      <DocumentCard
                        key={document._id}
                        document={document}
                        formatValue={formatValue}
                        formatDateCreationValue={formatDateCreationValue}
                      />
                    ))
                  )}
                </section>
              )}
            </div>
          )}
        </>
      )}

    </div>
  );
}
