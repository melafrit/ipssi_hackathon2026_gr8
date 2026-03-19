const fs = require("fs");
const path = require("path");

const dataLakeRoot = __dirname;
const bronzeDir = path.join(dataLakeRoot, "bronze");
const silverDir = path.join(dataLakeRoot, "silver");
const goldDir = path.join(dataLakeRoot, "gold");
const processedDir = path.join(dataLakeRoot, "processed");
const VALIDATION_API_URL =
  process.env.VALIDATION_API_URL ||
  "http://host.docker.internal:5000/validation/validate";
const EXTRACTED_DOCUMENT_API_URL =
  process.env.EXTRACTED_DOCUMENT_API_URL ||
  "http://host.docker.internal:5000/documents/extracted";

function ensureDirectory(dirPath) {
  fs.mkdirSync(dirPath, { recursive: true });
  return dirPath;
}

function getFileName(documentName = "document") {
  return path.basename(documentName).replace(/\.[^/.]+$/, "");
}

function buildJsonPath(layerDir, documentName) {
  ensureDirectory(layerDir);
  return path.join(layerDir, `${getFileName(documentName)}.json`);
}

function writeJson(filePath, data) {
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2), "utf8");
  return filePath;
}

function buildArchivedSourcePath(documentName) {
  ensureDirectory(processedDir);

  const sourceExtension = path.extname(documentName);
  const baseName = getFileName(documentName);
  let archivedFilePath = path.join(processedDir, `${baseName}${sourceExtension}`);
  let duplicateIndex = 1;

  while (fs.existsSync(archivedFilePath)) {
    archivedFilePath = path.join(
      processedDir,
      `${baseName}-${duplicateIndex}${sourceExtension}`
    );
    duplicateIndex += 1;
  }

  return archivedFilePath;
}

function archiveSourceDocument(documentName) {
  const sourcePath = path.join(bronzeDir, path.basename(documentName));

  if (!fs.existsSync(sourcePath)) {
    console.warn("Source introuvable, archivage ignore :", sourcePath);
    return null;
  }

  const archivedPath = buildArchivedSourcePath(documentName);
  fs.renameSync(sourcePath, archivedPath);

  return archivedPath;
}

function removeEmptyValues(value) {
  if (Array.isArray(value)) {
    const cleanedArray = value
      .map(removeEmptyValues)
      .filter(
        (item) =>
          item !== null &&
          item !== undefined &&
          item !== "" &&
          !(typeof item === "object" && !Array.isArray(item) && Object.keys(item).length === 0)
      );

    return cleanedArray;
  }

  if (value && typeof value === "object") {
    return Object.entries(value).reduce((acc, [key, currentValue]) => {
      const cleanedValue = removeEmptyValues(currentValue);

      const shouldKeep =
        cleanedValue !== null &&
        cleanedValue !== undefined &&
        cleanedValue !== "" &&
        !(typeof cleanedValue === "object" &&
          !Array.isArray(cleanedValue) &&
          Object.keys(cleanedValue).length === 0);

      if (shouldKeep) {
        acc[key] = cleanedValue;
      }

      return acc;
    }, {});
  }

  return value;
}

function normalizeDocumentType(rawType) {
  const normalizedType = String(rawType || "")
    .trim()
    .toLowerCase();

  if (["facture", "invoice"].includes(normalizedType)) {
    return "Facture";
  }

  if (["devis", "quote"].includes(normalizedType)) {
    return "Devis";
  }

  if (
    ["attestation", "attestation_urssaf", "urssaf", "attestation urssaf"].includes(
      normalizedType
    )
  ) {
    return "Attestation_URSSAF";
  }

  if (["inconnu", "unknown", ""].includes(normalizedType)) {
    return "Inconnu";
  }

  return rawType || "Inconnu";
}

async function fetchBatchAnomalies(documentsData) {
  const payload = {
    batchId: `gold-batch-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    documents: documentsData.map((documentData) => ({
      id: documentData.document,
      ...documentData,
    })),
  };

  try {
    const response = await fetch(VALIDATION_API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify(payload),
    });

    const rawBody = await response.text();
    const parsedBody = rawBody ? JSON.parse(rawBody) : null;

    if (!response.ok) {
      console.warn(
        "Validation indisponible, anomalies vides :",
        parsedBody?.message || response.statusText
      );
      return {};
    }

    const anomalies = Array.isArray(parsedBody?.anomalies) ? parsedBody.anomalies : [];

    return documentsData.reduce((accumulator, documentData) => {
      accumulator[documentData.document] = anomalies.filter((anomaly) => {
        if (!Array.isArray(anomaly?.docsImpliques) || !anomaly.docsImpliques.length) {
          return false;
        }

        return anomaly.docsImpliques.includes(documentData.document);
      });

      return accumulator;
    }, {});
  } catch (error) {
    console.warn(
      "Impossible d'appeler la validation, anomalies vides :",
      error.message
    );
    return {};
  }
}

async function pushExtractedDocument(documentData) {
  try {
    const response = await fetch(EXTRACTED_DOCUMENT_API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify(documentData),
    });

    const rawBody = await response.text();
    const parsedBody = rawBody ? JSON.parse(rawBody) : null;

    if (!response.ok) {
      console.warn(
        "Push extracted document indisponible :",
        parsedBody?.message || response.statusText
      );
      return null;
    }

    return parsedBody?.document || null;
  } catch (error) {
    console.warn(
      "Impossible d'appeler la route extracted, push ignore :",
      error.message
    );
    return null;
  }
}

function buildEnrichedDocumentData(ocrData, options = {}) {
  return removeEmptyValues({
    userId: options.userId || null,
    document: ocrData.document,
    type: normalizeDocumentType(ocrData.type),
    ...(ocrData.sorted_result ?? {}),
  });
}

function buildBronzePayload(ocrData) {
  return {
    layer: "bronze",
    document: ocrData.document,
    content_type: ocrData.content_type ?? null,
    pages: ocrData.pages ?? null,
    text: ocrData.text ?? null,
    sorted_result: ocrData.sorted_result ?? null,
    processed_at: new Date().toISOString(),
  };
}

function buildSilverPayload(ocrData, options = {}) {
  return {
    layer: "silver",
    document: ocrData.document,
    extracted_data: buildEnrichedDocumentData(ocrData, options),
    processed_at: new Date().toISOString(),
  };
}

function buildGoldPayload(ocrData, options = {}) {
  const normalizedData = buildEnrichedDocumentData(ocrData, options);
  const anomaliesByDocument = options.anomaliesByDocument || {};
  const anomalies = Array.isArray(anomaliesByDocument[ocrData.document])
    ? anomaliesByDocument[ocrData.document]
    : [];

  return {
    layer: "gold",
    document: ocrData.document,
    data: {
      ...normalizedData,
      anomalies,
    },
    processed_at: new Date().toISOString(),
  };
}

function bronze(ocrData) {
  const payload = buildBronzePayload(ocrData);
  const filePath = buildJsonPath(bronzeDir, ocrData.document);

  writeJson(filePath, payload);

  return {
    filePath,
    payload,
  };
}

function silver(ocrData, options = {}) {
  const payload = buildSilverPayload(ocrData, options);
  const filePath = buildJsonPath(silverDir, ocrData.document);

  writeJson(filePath, payload);

  return {
    filePath,
    payload,
  };
}

async function gold(ocrData, options = {}) {
  const payload = buildGoldPayload(ocrData, options);
  const filePath = buildJsonPath(goldDir, ocrData.document);

  writeJson(filePath, payload);
  const savedDocument = await pushExtractedDocument(payload.data);

  return {
    filePath,
    payload,
    savedDocument,
  };
}

function normalizeOcrResults(input) {
  if (Array.isArray(input)) {
    return input;
  }

  if (input && typeof input === "object") {
    return [input];
  }

  throw new Error("Le pipeline attend un objet OCR ou un tableau d'objets OCR.");
}

function validateOcrData(ocrData) {
  if (!ocrData || typeof ocrData !== "object") {
    throw new Error("Resultat OCR invalide.");
  }

  if (!ocrData.document) {
    throw new Error("Le resultat OCR doit contenir 'document'.");
  }

  if (ocrData.error) {
    throw new Error(
      `OCR en erreur pour '${ocrData.document}': ${ocrData.error}`
    );
  }
}

async function runPipelineForDocument(ocrData, options = {}) {
  validateOcrData(ocrData);

  const bronzeResult = bronze(ocrData);
  const silverResult = silver(ocrData, options);
  const goldResult = await gold(ocrData, options);
  const archivedSourcePath = archiveSourceDocument(ocrData.document);

  return {
    document: ocrData.document,
    bronze: bronzeResult.filePath,
    silver: silverResult.filePath,
    gold: goldResult.filePath,
    archivedSource: archivedSourcePath,
    goldPayload: goldResult.payload,
    savedDocument: goldResult.savedDocument,
  };
}

async function runPipeline(input, options = {}) {
  const ocrResults = normalizeOcrResults(input);

  ocrResults.forEach(validateOcrData);

  const documentsData = ocrResults.map((ocrData) =>
    buildEnrichedDocumentData(ocrData, options)
  );
  const anomaliesByDocument = await fetchBatchAnomalies(documentsData);

  const results = await Promise.all(
    ocrResults.map((ocrData) =>
      runPipelineForDocument(ocrData, {
        ...options,
        anomaliesByDocument,
      })
    )
  );
  return Array.isArray(input) ? results : results[0];
}

module.exports = {
  bronze,
  silver,
  gold,
  runPipeline,
  removeEmptyValues,
  archiveSourceDocument,
  normalizeDocumentType,
  pushExtractedDocument,
  fetchBatchAnomalies,
};
