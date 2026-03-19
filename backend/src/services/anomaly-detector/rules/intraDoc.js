function isValidSiret(siret) {
  if (!/^\d{14}$/.test(String(siret))) return false;

  let sum = 0;
  for (let i = 0; i < 14; i += 1) {
    let n = Number(String(siret)[i]);
    if (i % 2 === 0) n *= 2;
    if (n > 9) n -= 9;
    sum += n;
  }

  return sum % 10 === 0;
}

function parseAmount(value) {
  const s = String(value)
    .replace(/[€$£\s]/g, "")
    .replace(",", ".");

  return Number(s);
}

function checkIntraDoc(doc) {
  const anomalies = [];
  const docId = doc.id || "doc inconnu";

  if (doc.type === "Facture" && doc.siret && !isValidSiret(doc.siret)) {
    anomalies.push({
      type: "SIRET_FORMAT_INVALIDE",
      message: `SIRET invalide dans ${docId}`,
      docsImpliques: [docId],
    });
  }

  if ((doc.type === "Facture" || doc.type === "Devis") && doc.date) {
    const d = new Date(doc.date);
    if (!Number.isNaN(d.getTime()) && d > new Date()) {
      anomalies.push({
        type: "DATE_FUTURE",
        message: `Date dans le futur pour ${docId}`,
        docsImpliques: [docId],
      });
    }
  }

  if (doc.type === "Facture") {
    const ht = parseAmount(doc.total_ht);
    const ttc = parseAmount(doc.total_ttc);

    if (!Number.isFinite(ht) || !Number.isFinite(ttc) || ht <= 0 || ttc <= 0) {
      anomalies.push({
        type: "MONTANT_INVALIDE",
        message: `Montants invalides dans ${docId}`,
        docsImpliques: [docId],
      });
    } else {
      const ttcAttendu = +(ht * 1.2).toFixed(2);
      if (Math.abs(ttc - ttcAttendu) > 0.01) {
        anomalies.push({
          type: "TVA_INCOHERENTE",
          message: `TTC incohérent dans ${docId} (attendu ${ttcAttendu}, trouvé ${ttc})`,
          docsImpliques: [docId],
        });
      }
    }
  }

  if (doc.type === "Devis") {
    const ttc = parseAmount(doc.total_ttc);
    if (!Number.isFinite(ttc) || ttc <= 0) {
      anomalies.push({
        type: "MONTANT_DEVIS_INVALIDE",
        message: `Montant devis invalide dans ${docId}`,
        docsImpliques: [docId],
      });
    }
  }

  return anomalies;
}

module.exports = { checkIntraDoc };
