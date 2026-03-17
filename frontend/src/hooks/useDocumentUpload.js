import { useState, useCallback } from "react";
import { processDocuments } from "../services/apiService";

const TYPE_ACCEPTES = [
  "application/pdf",
  "image/jpeg",
  "image/png",
  "image/webp",
];

const TAILLE_MAX = 10;

function buildFileItem(file) {
  return {
    id: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
    file,
    name: file.name,
    size: file.size,
    type: file.type,
    status: "idle", 
    progress: 0,
    result: null,
    error: null,
  };
}

export function useDocumentUpload() {
  const [files, setFiles] = useState([]);
  const [isUploading, setIsUploading] = useState(false);

  const addFiles = useCallback((newFiles) => {
    const validated = Array.from(newFiles)
      .filter((f) => {
        if (!TYPE_ACCEPTES.includes(f.type)) {
          console.warn(`Type non supporté: ${f.name}`);
          return false;
        }
        if (f.size > TAILLE_MAX * 1024 * 1024) {
          console.warn(`Fichier trop lourd (>${TAILLE_MAX}Mo): ${f.name}`);
          return false;
        }
        return true;
      })
      .map(buildFileItem);

    setFiles((prev) => [...prev, ...validated]);
  }, []);

  const removeFile = useCallback((id) => {
    setFiles((prev) => prev.filter((f) => f.id !== id));
  }, []);

  const updateFile = useCallback((id, patch) => {
    setFiles((prev) =>
      prev.map((f) => (f.id === id ? { ...f, ...patch } : f))
    );
  }, []);

  const uploadAll = useCallback(async () => {
    if (isUploading) return;

    const pending = files.filter((f) => f.status === "idle");
    if (!pending.length) return;

    setIsUploading(true);

    pending.forEach((item) => {
      updateFile(item.id, {
        status: "uploading",
        progress: 0,
        error: null,
      });
    });

    const formData = new FormData();
    pending.forEach((item) => {
      formData.append("documents", item.file);
    });

    try {
      const response = await processDocuments(formData, (pct) => {
        pending.forEach((item) => {
          updateFile(item.id, {
            status: pct >= 100 ? "processing" : "uploading",
            progress: pct,
          });
        });
      });

      const processedDocuments = Array.isArray(response?.documents)
        ? response.documents
        : [];

      pending.forEach((item, index) => {
        const processedDocument = processedDocuments[index];

        if (processedDocument?.status === "success") {
          updateFile(item.id, {
            status: "success",
            progress: 100,
            result: processedDocument.result,
            error: null,
          });
          return;
        }

        updateFile(item.id, {
          status: "error",
          progress: 100,
          result: null,
          error:
            processedDocument?.error ||
            "Le traitement Airflow n'a pas retourne de resultat",
        });
      });
    } catch (err) {
      pending.forEach((item) => {
        updateFile(item.id, {
          status: "error",
          error: err.message,
        });
      });
    }

    setIsUploading(false);
  }, [files, isUploading, updateFile]);

  const clearAll = useCallback(() => {
    setFiles([]);
  }, []);

  const stats = {
    total: files.length,
    idle: files.filter((f) => f.status === "idle").length,
    uploading: files.filter((f) => f.status === "uploading").length,
    processing: files.filter((f) => f.status === "processing").length,
    success: files.filter((f) => f.status === "success").length,
    error: files.filter((f) => f.status === "error").length,
  };

  return { files, stats, isUploading, addFiles, removeFile, uploadAll, clearAll };
}
