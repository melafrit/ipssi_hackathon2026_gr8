function checkIntraDoc(doc) {
  const anomalies = [];

  if (doc.type === "Facture" && !/^\d{14}$/.test(doc.siret)) {
    anomalies.push({
      type: "SIRET_FORMAT_INVALIDE",
      message: `SIRET invalide dans ${doc.id || "doc inconnu"} (facture)`,
      docsImpliques: [doc.id || "doc inconnu"],
    });
  }

  if (doc.type === "Facture") {
    const ht = parseFloat(doc.total_ht);
    const ttc = parseFloat(doc.total_ttc);
    const taux = 20;
    const attendu = +(ht * (1 + taux / 100)).toFixed(2);
    if (Math.abs(ttc - attendu) > 0.01) {
      anomalies.push({
        type: "TVA_INCOHERENTE",
        message: `Montant TTC incohérent dans ${doc.id || "doc inconnu"} (attendu ${attendu}, trouvé ${ttc})`,
        docsImpliques: [doc.id || "doc inconnu"],
      });
    }
  }

  return anomalies;
}

module.exports = { checkIntraDoc };
