const express = require("express");

const {
  analyzeDocument,
  uploadDocumentToBronze,
} = require("../controllers/documentController");
const { uploadDocumentMiddleware } = require("../middleware/uploadMiddleware");

const router = express.Router();

router.post("/analyze", uploadDocumentMiddleware, analyzeDocument);
router.post("/upload", uploadDocumentMiddleware, uploadDocumentToBronze);

module.exports = router;