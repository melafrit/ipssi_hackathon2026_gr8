const express = require("express");

const {
  createExtractedDocument,
  getExtractedDocuments,
  processDocuments,
} = require("../controllers/documentController");
const {
  uploadDocumentsMiddleware,
} = require("../middleware/uploadMiddleware");
const { authMiddleware } = require("../middleware/authMiddleware");

const router = express.Router();

router.get("/extracted", authMiddleware, getExtractedDocuments); 
router.post("/extracted", createExtractedDocument);

router.post(
  "/process",
  authMiddleware,
  uploadDocumentsMiddleware,
  processDocuments
);

module.exports = router;
