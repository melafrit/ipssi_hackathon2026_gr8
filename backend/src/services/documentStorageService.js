const fs = require("fs");
const path = require("path");

const { backendRootPath, datalakeBronzePath } = require("../config/paths");

const MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024;

function formatTimestamp(date) {
  const pad = (value, size = 2) => String(value).padStart(size, "0");

  return `${date.getFullYear()}${pad(date.getMonth() + 1)}${pad(
    date.getDate()
  )}-${pad(date.getHours())}${pad(date.getMinutes())}${pad(
    date.getSeconds()
  )}${pad(date.getMilliseconds(), 3)}`;
}

function sanitizeFileName(fileName) {
  return path.basename(fileName).replace(/[^a-zA-Z0-9._-]/g, "_");
}

function ensureBronzeDirectory() {
  fs.mkdirSync(datalakeBronzePath, { recursive: true });
  return datalakeBronzePath;
}

function buildStoredFileName(originalName) {
  const bronzeDirectoryPath = ensureBronzeDirectory();
  const safeName = sanitizeFileName(originalName);
  const timestamp = formatTimestamp(new Date());

  let storedFileName = `${timestamp}-${safeName}`;
  let duplicateIndex = 1;

  while (fs.existsSync(path.join(bronzeDirectoryPath, storedFileName))) {
    storedFileName = `${timestamp}-${duplicateIndex}-${safeName}`;
    duplicateIndex += 1;
  }

  return storedFileName;
}

function buildUploadedDocumentPayload(file) {
  return {
    originalName: file.originalname,
    storedName: file.filename,
    mimeType: file.mimetype,
    size: file.size,
    layer: "bronze",
    uploadedAt: new Date().toISOString(),
    relativePath: path
      .relative(backendRootPath, file.path)
      .split(path.sep)
      .join("/"),
  };
}

module.exports = {
  buildStoredFileName,
  buildUploadedDocumentPayload,
  ensureBronzeDirectory,
  MAX_FILE_SIZE_BYTES,
};