const ExtractedDocument = require("../models/ExtractedDocument");

const {
  buildUploadedDocumentPayload,
} = require("../services/documentStorageService");
const {
  processUploadedDocumentsWithAirflow,
} = require("../services/airflowService");

const EXTRACTED_DOCUMENT_FIELDS = [
  "userId",
  "document",
  "type",
  "date",
  "siren",
  "siret",
  "company",
  "city",
  "client",
  "total_ht",
  "total_ttc",
  "iban",
  "valid_until",
  "quote_date",
  "sender_city",
  "sender",
  "receiver",
];

function pickExtractedDocumentPayload(body) {
  const payload = EXTRACTED_DOCUMENT_FIELDS.reduce((accumulator, key) => {
    accumulator[key] = normalizeRecordValue(body[key]);
    return accumulator;
  }, {});

  payload.anomalies = normalizeAnomalies(body.anomalies);

  return payload;
}

function normalizeAnomalies(value) {
  if (!Array.isArray(value)) {
    return [];
  }

  return value
    .map((anomaly) => ({
      type: normalizeRecordValue(anomaly?.type),
      message: normalizeRecordValue(anomaly?.message),
      docsImpliques: Array.isArray(anomaly?.docsImpliques)
        ? anomaly.docsImpliques
            .map((documentName) => normalizeRecordValue(documentName))
            .filter(Boolean)
        : [],
    }))
    .filter((anomaly) => anomaly.type || anomaly.message || anomaly.docsImpliques.length > 0);
}

function normalizeRecordValue(value) {
  if (value === undefined || value === null) {
    return null;
  }

  const normalizedValue = String(value).trim();

  if (!normalizedValue) {
    return null;
  }

  if (["null", "none", "undefined"].includes(normalizedValue.toLowerCase())) {
    return null;
  }

  return normalizedValue;
}

async function createExtractedDocument(req, res, next) {
  try {
    // recup userid depuis body ou middleware auth
    const userId = req.userId || normalizeRecordValue(req.body?.userId);

    if (!userId) {
      return res.status(400).json({
        message: "userId manquant",
      });
    }

    const payload = pickExtractedDocumentPayload(req.body || {});
    payload.userId = userId;

    const extractedDocument = await ExtractedDocument.create(payload);

    return res.status(201).json({
      message: "Document enregistre en base",
      document: extractedDocument,
    });
  } catch (error) {
    return next(error);
  }
}

async function getExtractedDocuments(req, res, next) {
  try {
    // userid depûis middlew auth
    const userId = req.userId;

    if (!userId) {
      return res.status(401).json({
        message: "Utilisateur non authentifié",
      });
    }

    // Filtre les documents par userId
    const rawDocuments = await ExtractedDocument.find({ userId })
      .sort({ createdAt: -1 })
      .lean();

    const documents = rawDocuments.map((document) => ({
      ...document,
      date_creation:
        normalizeRecordValue(document.date_creation) ||
        (document.createdAt ? new Date(document.createdAt).toISOString() : null),
    }));

    return res.status(200).json({ 
      message: "Documents récupérés",
      documents,
    });
  } catch (error) {
    return next(error);
  }
}

async function processDocuments(req, res, next) {
  if (!req.files?.length) {
    return res.status(400).json({ message: "Aucun fichier recu" });
  }

  try {
    const userId =
      normalizeRecordValue(req.userId) ||
      normalizeRecordValue(req.body?.userId) ||
      normalizeRecordValue(req.headers["x-user-id"]);
    const uploadedDocuments = req.files.map(buildUploadedDocumentPayload);
    const processingResults = await processUploadedDocumentsWithAirflow(
      uploadedDocuments,
      userId
    );

    return res.status(200).json({
      message: "Traitement Airflow termine",
      ...processingResults,
    });
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  createExtractedDocument,
  getExtractedDocuments,
  processDocuments,
};
