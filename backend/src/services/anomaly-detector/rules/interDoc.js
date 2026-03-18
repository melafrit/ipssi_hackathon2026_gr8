function checkInterDoc(documents) {
  const anomalies = [];

  // On récupère tous les SIRET par type de document
  const factures = documents.filter((doc) => doc.type === "Facture");
  const attestations = documents.filter(
    (doc) => doc.type === "Attestation_URSSAF",
  );

  for (const facture of factures) {
    for (const attestation of attestations) {
      if (
        facture.siret &&
        attestation.siret &&
        facture.siret !== attestation.siret
      ) {
        anomalies.push({
          type: "SIRET_MISMATCH",
          message: `SIRET différent entre ${facture.id || "facture"} et ${attestation.id || "attestation"}`,
          docsImpliques: [
            facture.id || "facture",
            attestation.id || "attestation",
          ],
        });
      }
    }
  }

  return anomalies;
}

module.exports = { checkInterDoc };
