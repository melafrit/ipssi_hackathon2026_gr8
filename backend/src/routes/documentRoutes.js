const express = require("express");

const {
  createExtractedDocument,
  processDocuments,
} = require("../controllers/documentController");
const {
  uploadDocumentsMiddleware,
} = require("../middleware/uploadMiddleware");

const router = express.Router();

router.post("/extracted", createExtractedDocument);
router.post("/process", uploadDocumentsMiddleware, processDocuments);

module.exports = router;