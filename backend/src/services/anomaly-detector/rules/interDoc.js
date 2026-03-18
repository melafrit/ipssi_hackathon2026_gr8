function checkInterDoc(documents) {
  const anomalies = [];
  const factures = documents.filter((doc) => doc.type === "Facture");
  const attestations = documents.filter(
    (doc) => doc.type === "Attestation_URSSAF",
  );

  for (const facture of factures) {
    for (const attestation of attestations) {
      // SIRET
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
      // Raison sociale
      if (
        facture.company &&
        attestation.company &&
        facture.company.trim().toLowerCase() !==
          attestation.company.trim().toLowerCase()
      ) {
        anomalies.push({
          type: "COMPANY_MISMATCH",
          message: `Raison sociale différente entre ${facture.id || "facture"} et ${attestation.id || "attestation"}`,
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
