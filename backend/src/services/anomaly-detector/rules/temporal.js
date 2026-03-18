function checkTemporal(doc) {
  const anomalies = [];
  const docId = doc.id || "doc";

  if (doc.type === "Attestation_URSSAF" && doc.dateExpiration) {
    const exp = new Date(doc.dateExpiration);
    if (!Number.isNaN(exp.getTime()) && exp < new Date()) {
      anomalies.push({
        type: "ATTESTATION_EXPIREE",
        message: `Attestation expirée pour ${docId}`,
        docsImpliques: [docId],
      });
    }
  }

  if (doc.type === "Devis" && doc.dateExpiration) {
    const exp = new Date(doc.dateExpiration);
    if (!Number.isNaN(exp.getTime()) && exp < new Date()) {
      anomalies.push({
        type: "DEVIS_EXPIRE",
        message: `Devis expiré pour ${docId}`,
        docsImpliques: [docId],
      });
    }
  }

  return anomalies;
}

module.exports = { checkTemporal };
