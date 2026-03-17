const multer = require("multer");

const {
  buildStoredFileName,
  ensureBronzeDirectory,
  MAX_FILE_SIZE_BYTES,
} = require("../services/documentStorageService");

const MAX_BATCH_FILES = 10;

const storage = multer.diskStorage({
  destination: (_req, _file, callback) => {
    callback(null, ensureBronzeDirectory());
  },
  filename: (_req, file, callback) => {
    callback(null, buildStoredFileName(file.originalname));
  },
});

const upload = multer({
  storage,
  limits: {
    fileSize: MAX_FILE_SIZE_BYTES,
  },
});

const uploadDocumentMiddleware = upload.single("document");
const uploadDocumentsMiddleware = upload.array("documents", MAX_BATCH_FILES);

module.exports = {
  uploadDocumentMiddleware,
  uploadDocumentsMiddleware,
};