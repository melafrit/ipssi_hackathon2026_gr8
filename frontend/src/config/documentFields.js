/* champs extraits par type de document */
const COMMON_FIELDS = [
  { key: "date", label: "Date" },
  { key: "siren", label: "SIREN" },
  { key: "siret", label: "SIRET" },
  { key: "city", label: "Ville" },
];

const DOCUMENT_FIELDS = {
  facture: [
    { key: "total_ht", label: "Total HT" },
    { key: "total_ttc", label: "Total TTC" },
    { key: "company", label: "Entreprise" },
  ],
  devis: [
    { key: "total_ht", label: "Total HT" },
    { key: "total_ttc", label: "Total TTC" },
    { key: "iban", label: "IBAN" },
    { key: "valid_until", label: "Valide jusqu'au" },
    { key: "quote_date", label: "Date du devis" },
    { key: "company", label: "Entreprise" },
  ],
  attestation: [
    { key: "valid_until", label: "Valide jusqu'au" },
    { key: "sender", label: "Émetteur" },
    { key: "sender_city", label: "Ville de l'émetteur" },
    { key: "receiver", label: "Destinataire" },
  ],
};

const HISTORY_PAGE_EXTRA_FIELDS = [
  { key: "client", label: "Client" },
  { key: "iban", label: "IBAN" },
  { key: "valid_until", label: "Valide jusqu'au" },
  { key: "quote_date", label: "Date du devis" },
  { key: "sender", label: "Émetteur" },
  { key: "sender_city", label: "Ville de l'émetteur" },
  { key: "receiver", label: "Destinataire" },
];

/**
 * Récupère les champs à afficher pour un type de document
 * @param {string} documentType (facture, devis, attestation)
 * retourne listes champs avec key et label
 */
export function getFieldsForDocumentType(documentType) {
  const normalizedType = String(documentType || "").toLowerCase().trim();
  const specificFields = DOCUMENT_FIELDS[normalizedType] || [];
  
  return [...COMMON_FIELDS, ...specificFields];
}

/**
 * Récupère les champs affichés dans l'historique (tous types)
 * retourne listes champs avec key et label
 */
export function getHistoryPageFields() {
  return [...COMMON_FIELDS, ...HISTORY_PAGE_EXTRA_FIELDS];
}

export { COMMON_FIELDS, DOCUMENT_FIELDS, HISTORY_PAGE_EXTRA_FIELDS };
