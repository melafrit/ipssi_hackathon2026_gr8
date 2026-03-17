const express = require("express");

const {
  createExtractedDocument,
  getExtractedDocuments,
  processDocuments,
} = require("../controllers/documentController");
const {
  uploadDocumentsMiddleware,
} = require("../middleware/uploadMiddleware");

const router = express.Router();

router.get("/extracted", getExtractedDocuments); 
router.post("/extracted", createExtractedDocument);

router.post("/process", uploadDocumentsMiddleware, processDocuments);

module.exports = router;