// normalise les anomalies pour éviter les problèmes d'affichage
function normalizeString(value) {
  if (typeof value !== "string") {
    return "";
  }

  return value.trim();
}

function normalizeDocsImpliques(value) {
  if (!Array.isArray(value)) {
    return [];
  }

  return value
    .map((documentName) => normalizeString(documentName))
    .filter(Boolean);
}

export function normalizeAnomalies(anomalies) {
  if (!Array.isArray(anomalies)) {
    return [];
  }

  return anomalies
    .map((anomaly) => ({
      type: normalizeString(anomaly?.type) || "ANOMALIE",
      message: normalizeString(anomaly?.message) || "Anomalie detectee",
      docsImpliques: normalizeDocsImpliques(anomaly?.docsImpliques),
    }))
    .filter((anomaly) => anomaly.type || anomaly.message || anomaly.docsImpliques.length > 0);
}

export function hasAnomaly(anomalies) {
  return normalizeAnomalies(anomalies).length > 0;
}