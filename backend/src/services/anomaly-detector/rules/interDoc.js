function checkInterDoc(documents) {
  const anomalies = [];

  const factures = documents.filter((d) => d.type === "Facture");
  const attestations = documents.filter((d) => d.type === "Attestation_URSSAF");
  const devis = documents.filter((d) => d.type === "Devis");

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

  for (const facture of factures) {
    if (!facture.devisId) continue;

    const devisLie = devis.find((d) => d.id === facture.devisId);
    if (!devisLie) {
      anomalies.push({
        type: "FACTURE_DEVIS_INTROUVABLE",
        message: `Aucun devis trouvé pour la facture ${facture.id || "facture"} (devisId=${facture.devisId})`,
        docsImpliques: [facture.id || "facture"],
      });
      continue;
    }

    if (facture.siret && devisLie.siret && facture.siret !== devisLie.siret) {
      anomalies.push({
        type: "FACTURE_DEVIS_SIRET_MISMATCH",
        message: `SIRET différent entre ${facture.id || "facture"} et ${devisLie.id || "devis"}`,
        docsImpliques: [facture.id || "facture", devisLie.id || "devis"],
      });
    }

    const ttcFacture = Number(facture.total_ttc);
    const ttcDevis = Number(devisLie.total_ttc);

    if (Number.isFinite(ttcFacture) && Number.isFinite(ttcDevis)) {
      const ecart = Math.abs(ttcFacture - ttcDevis);
      const tol = ttcDevis * 0.02;
      if (ecart > tol) {
        anomalies.push({
          type: "FACTURE_DEVIS_MONTANT_MISMATCH",
          message: `Montant TTC trop différent entre ${facture.id || "facture"} et ${devisLie.id || "devis"}`,
          docsImpliques: [facture.id || "facture", devisLie.id || "devis"],
        });
      }
    }
  }

  return anomalies;
}

module.exports = { checkInterDoc };
