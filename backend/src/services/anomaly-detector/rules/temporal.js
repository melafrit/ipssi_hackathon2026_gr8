function checkTemporal(doc) {
  const anomalies = [];
  if (doc.docType === "attestation_urssaf") {
    const dateExpiration = doc.data?.dateExpiration;
    if (dateExpiration) {
      const now = new Date();
      const exp = new Date(dateExpiration);
      if (exp < now) {
        anomalies.push({
          type: "ATTESTATION_EXPIREE",
          message: `L'attestation URSSAF ${doc.id} a expiré le ${dateExpiration}`,
          docsImpliques: [doc.id],
        });
      }
    }
  }
  return anomalies;
}

module.exports = { checkTemporal };
