const { checkIntraDoc } = require("./rules/intraDoc");
const { checkInterDoc } = require("./rules/interDoc");
const { checkTemporal } = require("./rules/temporal");

function detectAnomalies(batch) {
  const anomalies = [];

  for (const doc of batch.documents) {
    anomalies.push(...checkIntraDoc(doc));
    anomalies.push(...checkTemporal(doc));
  }

  anomalies.push(...checkInterDoc(batch.documents));

  return {
    batchId: batch.batchId,
    verdict: anomalies.length > 0 ? "anomalie" : "ok",
    anomalies,
  };
}

module.exports = { detectAnomalies };
