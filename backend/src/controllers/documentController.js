const {
  buildUploadedDocumentPayload,
} = require("../services/documentStorageService");
const {
  analyzeDocumentWithOcrService,
} = require("../services/documentAnalysisService");
const {
  processUploadedDocumentsWithAirflow,
} = require("../services/airflowService");

function uploadDocumentToBronze(req, res) {
  if (!req.file) {
    return res.status(400).json({ message: "Aucun fichier recu" });
  }

  return res.status(201).json({
    message: "Fichier stocke en couche bronze",
    document: buildUploadedDocumentPayload(req.file),
  });
}

async function analyzeDocument(req, res, next) {
  if (!req.file) {
    return res.status(400).json({ message: "Aucun fichier recu" });
  }

  try {
    const analysisResults = await analyzeDocumentWithOcrService(req.file);

    return res.status(200).json(analysisResults);
  } catch (error) {
    return next(error);
  }
}

async function processDocuments(req, res, next) {
  if (!req.files?.length) {
    return res.status(400).json({ message: "Aucun fichier recu" });
  }

  try {
    const uploadedDocuments = req.files.map(buildUploadedDocumentPayload);
    const processingResults = await processUploadedDocumentsWithAirflow(
      uploadedDocuments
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
  analyzeDocument,
  processDocuments,
  uploadDocumentToBronze,
};