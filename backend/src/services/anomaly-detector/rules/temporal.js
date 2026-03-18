function checkTemporal(doc) {
  const anomalies = [];
  if (doc.type === "Attestation_URSSAF" && doc.dateExpiration) {
    const now = new Date();
    const exp = new Date(doc.dateExpiration);
    if (exp < now) {
      anomalies.push({
        type: "ATTESTATION_EXPIREE",
        message: `L'attestation URSSAF ${doc.id || "doc"} a expiré le ${doc.dateExpiration}`,
        docsImpliques: [doc.id || "doc"],
      });
    }
  }
  return anomalies;
}

module.exports = { checkTemporal };
