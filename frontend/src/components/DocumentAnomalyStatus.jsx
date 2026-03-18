import React from "react";
import { AlertTriangle, ShieldCheck } from "lucide-react";
import { normalizeAnomalies } from "../utils/anomalyUtils";

export { normalizeAnomalies };

export default function DocumentAnomalyStatus({ anomalies, showDetails = false }) {
  const normalizedAnomalies = normalizeAnomalies(anomalies);
  const hasAnomaly = normalizedAnomalies.length > 0;

  return (
    <div className="space-y-2">
      {hasAnomaly ? (
        <span className="badge-danger">
          <AlertTriangle size={12} />
          {`${normalizedAnomalies.length} anomalie${normalizedAnomalies.length > 1 ? "s" : ""} detectee${normalizedAnomalies.length > 1 ? "s" : ""}`}
        </span>
      ) : (
        <span className="badge-success">
          <ShieldCheck size={12} />
          Document clean
        </span>
      )}

      {showDetails && hasAnomaly && (
        <div className="rounded-lg border border-danger-500/20 bg-danger-50 p-3">
          <ul className="space-y-2 text-sm text-danger-700">
            {normalizedAnomalies.map((anomaly, index) => (
              <li key={`${anomaly.type}-${index}`} className="space-y-1">
                <p className="font-semibold">{anomaly.type}</p>
                <p>{anomaly.message}</p>
                {anomaly.docsImpliques.length > 0 && (
                  <p className="text-xs text-danger-600">
                    Documents impliques : {anomaly.docsImpliques.join(", ")}
                  </p>
                )}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}