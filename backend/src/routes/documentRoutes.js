const express = require("express");

const {
  processDocuments,
} = require("../controllers/documentController");
const {
  uploadDocumentsMiddleware,
} = require("../middleware/uploadMiddleware");

const router = express.Router();

router.post("/process", uploadDocumentsMiddleware, processDocuments);

module.exports = router;