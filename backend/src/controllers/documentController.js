const {
  buildUploadedDocumentPayload,
} = require("../services/documentStorageService");
const {
  processUploadedDocumentsWithAirflow,
} = require("../services/airflowService");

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
  processDocuments,
};