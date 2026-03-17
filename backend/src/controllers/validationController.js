const { detectAnomalies } = require("../services/anomaly-detector/index");

function validateBatch(req, res) {
  const batch = req.body;

  if (!batch || !Array.isArray(batch.documents)) {
    return res
      .status(400)
      .json({ message: "Payload invalide : 'documents' requis" });
  }

  const result = detectAnomalies(batch);
  return res.status(200).json(result);
}

module.exports = { validateBatch };
