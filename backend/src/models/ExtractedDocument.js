const mongoose = require("mongoose");

function buildOptionalStringField() {
  return {
    type: String,
    required: false,
    trim: true,
    default: null,
  };
}

const anomalySchema = new mongoose.Schema(
  {
    type: buildOptionalStringField(),
    message: buildOptionalStringField(),
    docsImpliques: {
      type: [String],
      default: [],
    },
  },
  {
    _id: false,
  }
);

const extractedDocumentSchema = new mongoose.Schema(
  {
    userId: buildOptionalStringField(),
    document: buildOptionalStringField(),
    type: buildOptionalStringField(),
    date: buildOptionalStringField(),
    siren: buildOptionalStringField(),
    siret: buildOptionalStringField(),
    company: buildOptionalStringField(),
    city: buildOptionalStringField(),
    client: buildOptionalStringField(),
    total_ht: buildOptionalStringField(),
    total_ttc: buildOptionalStringField(),
    iban: buildOptionalStringField(),
    valid_until: buildOptionalStringField(),
    quote_date: buildOptionalStringField(),
    sender_city: buildOptionalStringField(),
    sender: buildOptionalStringField(),
    receiver: buildOptionalStringField(),
    anomalies: {
      type: [anomalySchema],
      default: [],
    },
  },
  {
    collection: "extracted_documents",
    timestamps: true,
  }
);

module.exports = mongoose.model("ExtractedDocument", extractedDocumentSchema);
