import React, { useCallback, useRef } from "react";
import { UploadCloud } from "lucide-react";

const ext_accepte = ".pdf,.jpg,.jpeg,.png,.webp";

export default function DropZone({ onFiles, isDragging, setIsDragging }) {
  const inputRef = useRef(null);

  // drop
  const handleDrop = useCallback(
    (e) => {
      e.preventDefault();
      setIsDragging(false);
      const { files } = e.dataTransfer;
      if (files?.length) onFiles(files);
    },
    [onFiles, setIsDragging]
  );

  // drag 
  const handleDragOver = useCallback(
    (e) => {
      e.preventDefault();
      setIsDragging(true);
    },
    [setIsDragging]
  );

  // lacher
  const handleDragLeave = useCallback(
    (e) => {
      if (!e.currentTarget.contains(e.relatedTarget)) {
        setIsDragging(false);
      }
    },
    [setIsDragging]
  );

  const handleChange = (e) => {
    if (e.target.files?.length) onFiles(e.target.files);
    e.target.value = "";
  };

  return (
    <div
      onDrop={handleDrop}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onClick={() => inputRef.current?.click()}
      className={`
        relative flex flex-col items-center justify-center gap-4
        min-h-[220px] w-full rounded-2xl border-2 border-dashed
        cursor-pointer select-none transition-all duration-200
        ${
          isDragging
            ? "border-primary-500 bg-primary-50 shadow-upload-drop scale-[1.01]"
            : "border-surface-200 bg-surface-50 hover:border-primary-400 hover:bg-primary-50/40"
        }
      `}
    >
      {/* Input fichier caché */}
      <input
        ref={inputRef}
        type="file"
        multiple
        accept={ext_accepte}
        className="hidden"
        onChange={handleChange}
      />

      {/* icone */}
      <div
        className={`
          w-16 h-16 rounded-2xl flex items-center justify-center transition-all duration-200
          ${isDragging ? "bg-primary-100" : "bg-white shadow-card"}
        `}
      >
        <UploadCloud
          size={28}
          className={`transition-colors duration-200 ${
            isDragging ? "text-primary-600" : "text-primary-400"
          }`}
        />
      </div>

      {/* Text */}
      <div className="text-center pointer-events-none">
        <p className="text-sm font-semibold text-surface-700">
          {isDragging ? "Relâchez pour ajouter" : "Glissez vos documents ici"}
        </p>
        <p className="text-xs text-surface-400 mt-1">
          ou{" "}
          <span className="text-primary-600 font-medium pointer-events-auto underline underline-offset-2 cursor-pointer">
            parcourez vos fichiers
          </span>
        </p>
        <p className="text-xs text-surface-300 mt-2">
          PDF, JPG, PNG, WEBP · 10 Mo max par fichier
        </p>
      </div>
    </div>
  );
}
