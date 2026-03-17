function checkIntraDoc(doc) {
  const anomalies = [];
  const siret = doc.data?.siret;

  // Vérifie que le SIRET est présent et a 14 chiffres
  if (doc.docType === "facture" && (!siret || !/^\d{14}$/.test(siret))) {
    anomalies.push({
      type: "SIRET_FORMAT_INVALIDE",
      message: `SIRET invalide ou absent dans ${doc.id} (facture)`,
      docsImpliques: [doc.id],
    });
  }

  if (doc.docType === "facture") {
    const ht = doc.data?.montantHT;
    const ttc = doc.data?.montantTTC;
    const taux = doc.data?.tauxTVA;
    if (
      typeof ht === "number" &&
      typeof ttc === "number" &&
      typeof taux === "number"
    ) {
      const attendu = +(ht * (1 + taux / 100)).toFixed(2);
      if (Math.abs(ttc - attendu) > 0.01) {
        anomalies.push({
          type: "TVA_INCOHERENTE",
          message: `Montant TTC incohérent dans ${doc.id} (attendu ${attendu}, trouvé ${ttc})`,
          docsImpliques: [doc.id],
        });
      }
    }
  }

  return anomalies;
}

module.exports = { checkIntraDoc };
