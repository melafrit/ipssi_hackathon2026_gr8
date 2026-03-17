const fs = require("fs/promises");

const OCR_SERVICE_URL = process.env.OCR_SERVICE_URL;

function buildHttpError(message, statusCode, details) {
  const error = new Error(message);
  error.statusCode = statusCode;
  error.details = details;
  return error;
}

async function analyzeDocumentWithOcrService(file) {
  const fileBuffer = await fs.readFile(file.path);
  const formData = new FormData();

  formData.append(
    "files",
    new Blob([fileBuffer], { type: file.mimetype }),
    file.originalname
  );

  let response;

  try {
    response = await fetch(OCR_SERVICE_URL, {
      method: "POST",
      body: formData,
    });
  } catch (error) {
    throw buildHttpError(
      "Le service OCR Python est indisponible",
      502,
      error.message
    );
  }

  const rawBody = await response.text();
  let payload = null;

  if (rawBody) {
    try {
      payload = JSON.parse(rawBody);
    } catch (_error) {
      payload = rawBody;
    }
  }

  if (!response.ok) {
    const detail =
      (payload && typeof payload === "object" && payload.detail) ||
      (payload && typeof payload === "object" && payload.message) ||
      "Le service OCR Python a renvoye une erreur";

    throw buildHttpError(detail, 502, payload);
  }

  if (Array.isArray(payload)) {
    return payload;
  }

  return payload ? [payload] : [];
}

module.exports = {
  analyzeDocumentWithOcrService,
};