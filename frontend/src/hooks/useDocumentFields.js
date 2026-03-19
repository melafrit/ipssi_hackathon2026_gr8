import { useCallback, useMemo } from "react";
import { getFieldsForDocumentType } from "../config/documentFields";

/**
 * Hook pour gérer les champs dynamiques d'un document
 * @param {string} documentType - Type du document (facture, devis, attestation)
 * retourne objet avec méthodes et données pour gérer les champs
 */
export function useDocumentFields(documentType = "") {
  // get les champs pour le type de document
  const fields = useMemo(() => {
    return getFieldsForDocumentType(documentType);
  }, [documentType]);

  const fieldKeys = useMemo(() => {
    return fields.map((field) => field.key);
  }, [fields]);

  const createEmptyFormData = useCallback(() => {
    return fieldKeys.reduce((acc, key) => {
      acc[key] = null;
      return acc;
    }, {});
  }, [fieldKeys]);

  const sanitizeDocumentData = useCallback((data) => {
    if (!data || typeof data !== "object") {
      return createEmptyFormData();
    }

    const sanitized = {};
    fieldKeys.forEach((key) => {
      const value = data[key];
      
      if (value === null || value === undefined || String(value).trim() === "") {
        sanitized[key] = null;
      } else {
        sanitized[key] = String(value).trim();
      }
    });

    return sanitized;
  }, [fieldKeys, createEmptyFormData]);

// valide si tous les champs requis sont remplis
  const validateFormData = useCallback((formData) => {
    if (!formData || typeof formData !== "object") {
      return { isValid: false, errors: { general: "Données invalides" } };
    }

    const errors = {};
    
    fieldKeys.forEach((key) => {
      const value = formData[key];
      
      if (value === null || value === undefined || String(value).trim() === "") {
        errors[key] = "Ce champ est requis";
      }
    });

    return {
      isValid: Object.keys(errors).length === 0,
      errors,
    };
  }, [fieldKeys]);

  return {
    fields,
    fieldKeys,
    createEmptyFormData,
    sanitizeDocumentData,
    validateFormData,
  };
}
