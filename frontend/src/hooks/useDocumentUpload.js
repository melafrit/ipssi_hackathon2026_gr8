import { useState, useCallback } from "react";
import { analyzeDocument } from "../services/apiService";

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

    await Promise.allSettled(
      pending.map(async (item) => {
        updateFile(item.id, { status: "uploading", progress: 0 });

        const formData = new FormData();
        formData.append("document", item.file);

        try {
          const response = await analyzeDocument(formData, (pct) =>
            updateFile(item.id, { progress: pct })
          );
          const result = Array.isArray(response) ? response[0] || null : response;

          updateFile(item.id, { status: "success", progress: 100, result });
        } catch (err) {
          updateFile(item.id, { status: "error", error: err.message });
        }
      })
    );

    setIsUploading(false);
  }, [files, isUploading, updateFile]);

  const clearAll = useCallback(() => {
    setFiles([]);
  }, []);

  const stats = {
    total: files.length,
    idle: files.filter((f) => f.status === "idle").length,
    uploading: files.filter((f) => f.status === "uploading").length,
    success: files.filter((f) => f.status === "success").length,
    error: files.filter((f) => f.status === "error").length,
  };

  return { files, stats, isUploading, addFiles, removeFile, uploadAll, clearAll };
}
