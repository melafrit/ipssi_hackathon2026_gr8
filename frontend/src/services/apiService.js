import axios from "axios";

const API_BASE_URL = process.env.REACT_APP_API_URL;

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 60000,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("validia_token");

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

// réponse (succès ou erreur)
api.interceptors.response.use(
  (response) => response.data,
  (error) => {
    const message =
      error.response?.data?.message ||
      error.message ||
      "Une erreur est survenue";
    return Promise.reject(new Error(message));
  }
);

/**
 * Envoie les documents au backend pour traitement (upload + pipeline Airflow)
 * @param {FormData} formData - doit inclure le champ "document"
 * @param {Function} onProgress - callback
 */
export const processDocuments = (formData, onProgress) =>
  api.post("/documents/process", formData, {
    headers: { "Content-Type": "multipart/form-data" },
    onUploadProgress: (evt) => {
      if (onProgress && evt.total) {
        const percent = Math.round((evt.loaded * 100) / evt.total);
        onProgress(percent);
      }
    },
  });

 /**
 * Recupère les données de mongodb dans la collection extracted_documents
 */
  export const getExtractedDocuments = () => api.get("/documents/extracted"); 

export default api;
