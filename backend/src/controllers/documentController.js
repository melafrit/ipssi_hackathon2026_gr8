const {
  buildUploadedDocumentPayload,
} = require("../services/documentStorageService");

function uploadDocumentToBronze(req, res) {
  if (!req.file) {
    return res.status(400).json({ message: "Aucun fichier recu" });
  }

  return res.status(201).json({
    message: "Fichier stocke en couche bronze",
    document: buildUploadedDocumentPayload(req.file),
  });
}

module.exports = {
  uploadDocumentToBronze,
};