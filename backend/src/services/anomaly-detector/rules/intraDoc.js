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

  return anomalies;
}

module.exports = { checkIntraDoc };
