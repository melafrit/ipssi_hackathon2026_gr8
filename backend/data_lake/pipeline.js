const fs = require("fs");
const path = require("path");

const dataLakeRoot = __dirname;
const bronzeDir = path.join(dataLakeRoot, "bronze");
const silverDir = path.join(dataLakeRoot, "silver");
const goldDir = path.join(dataLakeRoot, "gold");
const processedDir = path.join(dataLakeRoot, "processed");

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

  console.log("Source archivee :", archivedPath);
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

function buildSilverPayload(ocrData) {
  return {
    layer: "silver",
    document: ocrData.document,
    extracted_data: ocrData.sorted_result ?? {},
    processed_at: new Date().toISOString(),
  };
}

function buildGoldPayload(ocrData) {
  return {
    layer: "gold",
    document: ocrData.document,
    data: removeEmptyValues(ocrData.sorted_result ?? {}),
    processed_at: new Date().toISOString(),
  };
}

function bronze(ocrData) {
  const payload = buildBronzePayload(ocrData);
  const filePath = buildJsonPath(bronzeDir, ocrData.document);

  writeJson(filePath, payload);
  console.log("Bronze cree :", filePath);

  return {
    filePath,
    payload,
  };
}

function silver(ocrData) {
  const payload = buildSilverPayload(ocrData);
  const filePath = buildJsonPath(silverDir, ocrData.document);

  writeJson(filePath, payload);
  console.log("Silver cree :", filePath);

  return {
    filePath,
    payload,
  };
}

function gold(ocrData) {
  const payload = buildGoldPayload(ocrData);
  const filePath = buildJsonPath(goldDir, ocrData.document);

  writeJson(filePath, payload);
  console.log("Gold cree :", filePath);

  return {
    filePath,
    payload,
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

function runPipelineForDocument(ocrData) {
  validateOcrData(ocrData);

  const bronzeResult = bronze(ocrData);
  const silverResult = silver(ocrData);
  const goldResult = gold(ocrData);
  const archivedSourcePath = archiveSourceDocument(ocrData.document);

  return {
    document: ocrData.document,
    bronze: bronzeResult.filePath,
    silver: silverResult.filePath,
    gold: goldResult.filePath,
    archivedSource: archivedSourcePath,
    goldPayload: goldResult.payload,
  };
}

function runPipeline(input) {
  const results = normalizeOcrResults(input).map(runPipelineForDocument);
  return Array.isArray(input) ? results : results[0];
}

module.exports = {
  bronze,
  silver,
  gold,
  runPipeline,
  removeEmptyValues,
  archiveSourceDocument,
};
