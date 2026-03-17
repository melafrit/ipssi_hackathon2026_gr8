const mongoose = require("mongoose");

function buildOptionalStringField() {
  return {
    type: String,
    required: false,
    trim: true,
    default: null,
  };
}

const extractedDocumentSchema = new mongoose.Schema(
  {
    type: buildOptionalStringField(),
    date: buildOptionalStringField(),
    siren: buildOptionalStringField(),
    siret: buildOptionalStringField(),
    company: buildOptionalStringField(),
    city: buildOptionalStringField(),
    client: buildOptionalStringField(),
    total_ht: buildOptionalStringField(),
    total_ttc: buildOptionalStringField(),
  },
  {
    collection: "extracted_documents",
    timestamps: true,
  }
);

module.exports = mongoose.model("ExtractedDocument", extractedDocumentSchema);