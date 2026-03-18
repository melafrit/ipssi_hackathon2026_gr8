function isValidSiret(siret) {
  if (!/^\d{14}$/.test(siret)) return false;
  let sum = 0;
  for (let i = 0; i < 14; i++) {
    let tmp = Number(siret[i]);
    if (i % 2 === 0) tmp = tmp * 2;
    if (tmp > 9) tmp = tmp - 9;
    sum += tmp;
  }
  return sum % 10 === 0;
}

function checkIntraDoc(doc) {
  const anomalies = [];

  // Vérifie SIRET
  if (doc.type === "Facture" && !isValidSiret(doc.siret)) {
    anomalies.push({
      type: "SIRET_FORMAT_INVALIDE",
      message: `SIRET invalide dans ${doc.id || "doc inconnu"} (facture)`,
      docsImpliques: [doc.id || "doc inconnu"],
    });
  }

  // Vérifie date pas dans le futur
  if (doc.type === "Facture" && doc.date) {
    const now = new Date();
    const factureDate = new Date(doc.date);
    if (factureDate > now) {
      anomalies.push({
        type: "DATE_FUTURE",
        message: `Date de facture dans le futur pour ${doc.id || "doc inconnu"}`,
        docsImpliques: [doc.id || "doc inconnu"],
      });
    }
  }

  // Vérifie montants positifs
  if (doc.type === "Facture") {
    const ht = parseFloat(doc.total_ht);
    const ttc = parseFloat(doc.total_ttc);
    if (ht <= 0 || ttc <= 0) {
      anomalies.push({
        type: "MONTANT_NEGATIF",
        message: `Montant HT ou TTC négatif ou nul dans ${doc.id || "doc inconnu"}`,
        docsImpliques: [doc.id || "doc inconnu"],
      });
    }

    // Vérifie cohérence TVA (taux fixé à 20%)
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
