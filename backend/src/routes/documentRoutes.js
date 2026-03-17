const express = require("express");

const {
  uploadDocumentToBronze,
} = require("../controllers/documentController");
const { uploadDocumentMiddleware } = require("../middleware/uploadMiddleware");

const router = express.Router();

router.post("/upload", uploadDocumentMiddleware, uploadDocumentToBronze);

module.exports = router;