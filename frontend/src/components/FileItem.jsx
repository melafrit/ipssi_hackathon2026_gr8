import React from "react";
import {
  CheckCircle,
  AlertTriangle,
  Clock,
  Loader2,
  X,
  FileText,
  Image,
} from "lucide-react";
import OcrResultCard from "./OcrResultCard";

const statusConfig = {
  idle: {
    badge: "badge-neutral",
    icon: <Clock size={12} />,
    label: "En attente",
  },
  uploading: {
    badge: "badge-info",
    icon: <Loader2 size={12} className="animate-spin" />,
    label: "Envoi…",
  },
  processing: {
    badge: "badge-info",
    icon: <Loader2 size={12} className="animate-spin" />,
    label: "Airflow…",
  },
  success: {
    badge: "badge-success",
    icon: <CheckCircle size={12} />,
    label: "Traité",
  },
  error: {
    badge: "badge-danger",
    icon: <AlertTriangle size={12} />,
    label: "Erreur",
  },
};

function formatBytes(bytes) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1048576) return `${(bytes / 1024).toFixed(1)} Ko`;
  return `${(bytes / 1048576).toFixed(1)} Mo`;
}

function FileIcon({ type }) {
  if (type?.startsWith("image/"))
    return <Image size={20} className="text-primary-400" />;
  return <FileText size={20} className="text-primary-400" />;
}

export default function FileItem({ item, onRemove }) {
  const cfg = statusConfig[item.status] || statusConfig.idle;

  return (
    <div className="px-4 py-3 bg-surface-50 rounded-lg border border-surface-100 group animate-slide-up">
      <div className="flex items-center gap-3">
      {/* Icon */}
        <div className="flex-shrink-0 w-9 h-9 rounded-lg bg-primary-50 flex items-center justify-center">
          <FileIcon type={item.type} />
        </div>
      {/* Info */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between gap-2">
            <p className="text-sm font-medium text-surface-800 truncate">{item.name}</p>
            <div className={`flex-shrink-0 ${cfg.badge}`}>
              {cfg.icon}
              <span>{cfg.label}</span>
            </div>
          </div>

          <div className="flex items-center gap-3 mt-1">
            <span className="text-xs text-surface-400">{formatBytes(item.size)}</span>

            {/* barre progression */}
            {["uploading", "processing"].includes(item.status) && (
              <div className="flex-1 h-1 bg-surface-200 rounded-full overflow-hidden">
                <div
                  className="h-full bg-primary-500 rounded-full transition-all duration-300"
                  style={{ width: `${item.status === "processing" ? 100 : item.progress}%` }}
                />
              </div>
            )}

            {/* message erreur */}
            {item.status === "error" && (
              <span className="text-xs text-danger-600 truncate">{item.error}</span>
            )}
          </div>
        </div>

        {/* bouton supprimer */}
        {!["uploading", "processing"].includes(item.status) && (
          <button
            onClick={() => onRemove(item.id)}
            className="flex-shrink-0 p-1 rounded-md text-surface-400 hover:text-danger-500 hover:bg-danger-50 opacity-0 group-hover:opacity-100 transition-all duration-150"
            title="Supprimer"
          >
            <X size={14} />
          </button>
        )}
      </div>

      {item.status === "success" && item.result && <OcrResultCard result={item.result} />}
    </div>
  );
}
