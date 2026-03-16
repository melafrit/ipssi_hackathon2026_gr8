const multer = require("multer");

const {
  buildStoredFileName,
  ensureBronzeDirectory,
  MAX_FILE_SIZE_BYTES,
} = require("../services/documentStorageService");

const storage = multer.diskStorage({
  destination: (_req, _file, callback) => {
    callback(null, ensureBronzeDirectory());
  },
  filename: (_req, file, callback) => {
    callback(null, buildStoredFileName(file.originalname));
  },
});

const uploadDocumentMiddleware = multer({
  storage,
  limits: {
    fileSize: MAX_FILE_SIZE_BYTES,
  },
}).single("document");

module.exports = {
  uploadDocumentMiddleware,
};