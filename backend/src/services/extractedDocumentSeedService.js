const ExtractedDocument = require("../models/ExtractedDocument");

const EXAMPLE_EXTRACTED_DOCUMENTS = [
  {
    document: "20260124-091500001-attestation_CMR.pdf",
    type: "Attestation",
    date: "2026-01-24",
    siren: "432637932",
    siret: "43263793200018",
    company: "C.M.R",
    city: "PARIS",
    client: "Alves Aubert S.A.",
    total_ht: null,
    total_ttc: null,
    createdAt: new Date("2026-01-24T09:15:00.001Z"),
    iban: null,
    valid_until: "2026-07-24",
    quote_date: null,
    sender_city: "PARIS",
    sender: "C.M.R",
    receiver: "Alves Aubert S.A.",
    anomalies: [],
  },
  {
    document: "20260205-101045120-facture_lumiere_conseil.pdf",
    type: "Facture",
    date: "2026-02-05",
    siren: "552100554",
    siret: "55210055400027",
    company: "LUMIERE CONSEIL",
    city: "LYON",
    client: "Martin Duval SARL",
    total_ht: "1840.00",
    total_ttc: "2208.00",
    createdAt: new Date("2026-02-05T10:10:45.120Z"),
    iban: null,
    valid_until: null,
    quote_date: null,
    sender_city: null,
    sender: null,
    receiver: null,
    anomalies: [],
  },
  {
    document: "20260310-154210334-devis_atelier_nova.pdf",
    type: "Devis",
    date: "2026-03-10",
    siren: "812345678",
    siret: "81234567800031",
    company: "ATELIER NOVA",
    city: "MARSEILLE",
    client: "Boreal Industrie",
    total_ht: "999.90",
    total_ttc: "1199.88",
    iban: "FR76 3000 1007 9412 3456 7890 123",
    valid_until: "2026-07-24",
    quote_date: "2026-03-10",
    sender_city: null,
    sender: null,
    receiver: null,
    createdAt: new Date("2026-03-10T15:42:10.334Z"),
    anomalies: [],
  },
  {
    document: "20260312-101500778-facture_anomalie_omega.pdf",
    type: "Facture",
    date: "2026-03-12",
    siren: "915002741",
    siret: "91500274100019",
    company: "OMEGA BTP",
    city: "NANTES",
    client: "Client Test Anomalie",
    total_ht: "1000.00",
    total_ttc: "900.00",
    createdAt: new Date("2026-03-12T10:15:00.778Z"),
    iban: null,
    valid_until: null,
    quote_date: null,
    sender_city: null,
    sender: null,
    receiver: null,
    anomalies: [
      {
        type: "TVA_INCOHERENTE",
        message:
          "TTC incoherent dans 20260312-101500778-facture_anomalie_omega.pdf",
        docsImpliques: ["20260312-101500778-facture_anomalie_omega.pdf"],
      },
    ],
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

  const result = await ExtractedDocument.collection.bulkWrite(operations, {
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