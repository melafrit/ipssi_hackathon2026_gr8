const express = require("express");

const {
  analyzeDocument,
  processDocuments,
  uploadDocumentToBronze,
} = require("../controllers/documentController");
const {
  uploadDocumentMiddleware,
  uploadDocumentsMiddleware,
} = require("../middleware/uploadMiddleware");

const router = express.Router();

router.post("/analyze", uploadDocumentMiddleware, analyzeDocument);
router.post("/process", uploadDocumentsMiddleware, processDocuments);
router.post("/upload", uploadDocumentMiddleware, uploadDocumentToBronze);

module.exports = router;