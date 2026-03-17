function checkInterDoc(documents) {
  const anomalies = [];

  // On récupère tous les SIRET par type de document
  const factures = documents.filter((doc) => doc.docType === "facture");
  const attestations = documents.filter(
    (doc) => doc.docType === "attestation_urssaf",
  );

  for (const facture of factures) {
    for (const attestation of attestations) {
      const siretFacture = facture.data?.siret;
      const siretAttestation = attestation.data?.siret;

      if (
        siretFacture &&
        siretAttestation &&
        siretFacture !== siretAttestation
      ) {
        anomalies.push({
          type: "SIRET_MISMATCH",
          message: `SIRET différent entre ${facture.id} (facture) et ${attestation.id} (attestation_urssaf)`,
          docsImpliques: [facture.id, attestation.id],
        });
      }
    }
  }

  return anomalies;
}

module.exports = { checkInterDoc };
