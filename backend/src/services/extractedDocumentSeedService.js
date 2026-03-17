const ExtractedDocument = require("../models/ExtractedDocument");

const EXAMPLE_EXTRACTED_DOCUMENTS = [
  {
    type: "Attestation",
    date: "2026-01-24",
    siren: "432637932",
    siret: "43263793200018",
    company: "C.M.R",
    city: "PARIS",
    client: "Alves Aubert S.A.",
    total_ht: "5171.22",
    total_ttc: "6205.46",
  },
  {
    type: "Facture",
    date: "2026-02-05",
    siren: "552100554",
    siret: "55210055400027",
    company: "LUMIERE CONSEIL",
    city: "LYON",
    client: "Martin Duval SARL",
    total_ht: "1840.00",
    total_ttc: "2208.00",
  },
  {
    type: "Devis",
    date: null,
    siren: "812345678",
    siret: "81234567800031",
    company: "ATELIER NOVA",
    city: "MARSEILLE",
    client: "Boreal Industrie",
    total_ht: "999.90",
    total_ttc: null,
  },
];

function buildSeedFilter(document) {
  return {
    type: document.type,
    siren: document.siren,
    siret: document.siret,
    client: document.client,
  };
}

async function seedExtractedDocuments() {
  if (process.env.SEED_EXTRACTED_DOCUMENTS === "false") {
    console.log("Insertion d'exemples désactivée");
    return;
  }

  const operations = EXAMPLE_EXTRACTED_DOCUMENTS.map((document) => ({
    updateOne: {
      filter: buildSeedFilter(document),
      update: {
        $setOnInsert: document,
      },
      upsert: true,
    },
  }));

  const result = await ExtractedDocument.bulkWrite(operations, {
    ordered: false,
  });

  if (result.upsertedCount > 0) {
    console.log(`${result.upsertedCount} document(s) d'exemple inséré(s)`);
    return;
  }

  console.log("Aucun nouvel exemple à insérer");
}

module.exports = {
  seedExtractedDocuments,
};