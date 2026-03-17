const {
  buildUploadedDocumentPayload,
} = require("../services/documentStorageService");
const {
  analyzeDocumentWithOcrService,
} = require("../services/documentAnalysisService");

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

module.exports = {
  analyzeDocument,
  uploadDocumentToBronze,
};