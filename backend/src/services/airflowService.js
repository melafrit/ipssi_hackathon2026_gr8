const fs = require("fs/promises");
const path = require("path");

const { datalakeAirflowPath } = require("../config/paths");

const AIRFLOW_API_URL =
  process.env.AIRFLOW_API_URL || "http://localhost:8080/api/v1";
const AIRFLOW_DAG_ID = process.env.AIRFLOW_DAG_ID || "document_pipeline";
const AIRFLOW_USERNAME = process.env.AIRFLOW_USERNAME || "airflow";
const AIRFLOW_PASSWORD = process.env.AIRFLOW_PASSWORD || "airflow";
const AIRFLOW_POLL_INTERVAL_MS =
  Number(process.env.AIRFLOW_POLL_INTERVAL_MS) || 2000;
const AIRFLOW_TIMEOUT_MS = Number(process.env.AIRFLOW_TIMEOUT_MS) || 300000;
let airflowQueue = Promise.resolve();

function buildHttpError(message, statusCode, details) {
  const error = new Error(message);
  error.statusCode = statusCode;
  error.details = details;
  return error;
}

function buildAirflowAuthHeader() {
  return `Basic ${Buffer.from(
    `${AIRFLOW_USERNAME}:${AIRFLOW_PASSWORD}`
  ).toString("base64")}`;
}

async function parseJsonResponse(response) {
  const rawBody = await response.text();

  if (!rawBody) {
    return null;
  }

  try {
    return JSON.parse(rawBody);
  } catch (_error) {
    return rawBody;
  }
}

async function airflowRequest(resource, init = {}) {
  let response;

  try {
    response = await fetch(`${AIRFLOW_API_URL}${resource}`, {
      ...init,
      headers: {
        Accept: "application/json",
        Authorization: buildAirflowAuthHeader(),
        ...(init.body ? { "Content-Type": "application/json" } : {}),
        ...(init.headers || {}),
      },
    });
  } catch (error) {
    throw buildHttpError(
      "Le service Airflow est indisponible",
      502,
      error.message
    );
  }

  const payload = await parseJsonResponse(response);

  if (!response.ok) {
    const detail =
      (payload && typeof payload === "object" && payload.detail) ||
      (payload && typeof payload === "object" && payload.title) ||
      response.statusText ||
      "Erreur Airflow";

    throw buildHttpError(
      `Airflow a renvoye une erreur: ${detail}`,
      response.status,
      payload
    );
  }

  return payload;
}

function buildDagRunId() {
  return `frontend-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function sleep(durationMs) {
  return new Promise((resolve) => {
    setTimeout(resolve, durationMs);
  });
}

async function runSequentially(task) {
  const nextTask = airflowQueue.then(task, task);

  airflowQueue = nextTask.catch(() => undefined);

  return nextTask;
}

async function triggerDagRun() {
  const dagRunId = buildDagRunId();

  await airflowRequest(`/dags/${AIRFLOW_DAG_ID}/dagRuns`, {
    method: "POST",
    body: JSON.stringify({
      dag_run_id: dagRunId,
    }),
  });

  return dagRunId;
}

async function waitForDagRun(dagRunId) {
  const startedAt = Date.now();

  while (Date.now() - startedAt < AIRFLOW_TIMEOUT_MS) {
    const dagRun = await airflowRequest(
      `/dags/${AIRFLOW_DAG_ID}/dagRuns/${encodeURIComponent(dagRunId)}`
    );
    const state = String(dagRun?.state || "").toLowerCase();

    if (state === "success") {
      return dagRun;
    }

    if (["failed", "upstream_failed"].includes(state)) {
      throw buildHttpError("Le traitement Airflow a echoue", 502, dagRun);
    }

    await sleep(AIRFLOW_POLL_INTERVAL_MS);
  }

  throw buildHttpError(
    "Le traitement Airflow a depasse le delai d'attente",
    504,
    { dagRunId }
  );
}

async function readJsonFile(filePath) {
  try {
    const content = await fs.readFile(filePath, "utf8");
    return JSON.parse(content);
  } catch (error) {
    throw buildHttpError(
      `Impossible de lire le fichier de resultat ${path.basename(filePath)}`,
      500,
      error.message
    );
  }
}

async function readDagArtifacts() {
  const [ocrResults, pipelineResults] = await Promise.all([
    readJsonFile(path.join(datalakeAirflowPath, "ocr_results.json")),
    readJsonFile(path.join(datalakeAirflowPath, "pipeline_results.json")),
  ]);

  return {
    ocrResults: Array.isArray(ocrResults) ? ocrResults : [ocrResults],
    pipelineResults: Array.isArray(pipelineResults)
      ? pipelineResults
      : [pipelineResults],
  };
}

function buildProcessedDocuments(uploadedDocuments, artifacts, dagRunId) {
  const ocrByDocument = new Map(
    artifacts.ocrResults.map((item) => [item.document, item])
  );
  const pipelineByDocument = new Map(
    artifacts.pipelineResults.map((item) => [item.document, item])
  );

  return uploadedDocuments.map((document) => {
    const ocrResult = ocrByDocument.get(document.storedName) || null;
    const pipelineResult = pipelineByDocument.get(document.storedName) || null;

    if (!ocrResult) {
      return {
        ...document,
        status: "error",
        error: "Resultat OCR introuvable",
        result: null,
      };
    }

    if (ocrResult.error) {
      return {
        ...document,
        status: "error",
        error: ocrResult.error,
        result: null,
      };
    }

    if (!pipelineResult) {
      return {
        ...document,
        status: "error",
        error: "Resultat pipeline introuvable",
        result: null,
      };
    }

    return {
      ...document,
      status: "success",
      error: null,
      result: {
        document: document.originalName,
        storedName: document.storedName,
        content_type: ocrResult.content_type || document.mimeType,
        pages: ocrResult.pages ?? null,
        text: ocrResult.text ?? "",
        sorted_result:
          ocrResult.sorted_result || pipelineResult.goldPayload?.data || {},
        goldPayload: pipelineResult.goldPayload || null,
        bronze: pipelineResult.bronze || null,
        silver: pipelineResult.silver || null,
        gold: pipelineResult.gold || null,
        dagRunId,
      },
    };
  });
}

async function processUploadedDocumentsWithAirflow(uploadedDocuments) {
  return runSequentially(async () => {
    const dagRunId = await triggerDagRun();

    await waitForDagRun(dagRunId);

    const artifacts = await readDagArtifacts();

    return {
      dagRunId,
      documents: buildProcessedDocuments(uploadedDocuments, artifacts, dagRunId),
    };
  });
}

module.exports = {
  processUploadedDocumentsWithAirflow,
};