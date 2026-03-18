import logging
from typing import List

from fastapi import FastAPI, UploadFile, File
from services.document_type import detect_document_type
from services.ai_enricher import enrich_invoice_fields
from services.ocr_engine import extract_text_from_pdf, extract_text_from_image
from services.field_extraction import extract_document_fields

app = FastAPI()
if not logging.getLogger().handlers:
    logging.basicConfig(
        level=logging.INFO,
        format="%(asctime)s | %(levelname)s | %(name)s | %(message)s",
    )
logger = logging.getLogger("ocr-service")
logger.setLevel(logging.INFO)


def _truncate_text(text: str, limit: int = 2000) -> str:
    if text is None:
        return ""
    if len(text) <= limit:
        return text
    return f"{text[:limit]}... [truncated {len(text) - limit} chars]"

"""
On récupère les fichiers (PDF ou images) uploadés et on extrait le texte de chaque page / image.
On retourne un json avec : le nom du document, le texte extrait et le nombre de pages/images traitées.
{
    "document": "nom_du_document.pdf",
    "text": "texte_extrait",
    "pages": 10,
    "type": "facture" | "devis" | "attestation" | "inconnu",
    "sorted_result": {
        (voir les fields dans le fichier config/fields.py car chaque type de document a des champs spécifiques)
    }
}
"""
@app.post("/ocr")
async def run_ocr(files: List[UploadFile] = File(...)):
    results = []

    for file in files:
        content = await file.read()
        content_type = file.content_type or ""

        # PDF
        if content_type == "application/pdf":
            text, pages = extract_text_from_pdf(content)
            logger.info("OCR raw_text (len=%s) %s", len(text or ""), _truncate_text(text))
            doc_type = detect_document_type(text)
            sorted_result = extract_document_fields(text, doc_type)
            logger.info("OCR sorted_result (pre-IA) %s", sorted_result)
            sorted_result = enrich_invoice_fields(text, sorted_result)
            logger.info("OCR sorted_result (post-IA) %s", sorted_result)
            results.append(
                {
                    "document": file.filename,
                    "text": text,
                    "pages": pages,
                    "content_type": content_type,
                    "type": doc_type,
                    "sorted_result": sorted_result,
                }
            )
        # Images (png, jpeg, etc.)
        elif content_type.startswith("image/"):
            text, pages = extract_text_from_image(content)
            logger.info("OCR raw_text (len=%s) %s", len(text or ""), _truncate_text(text))
            doc_type = detect_document_type(text)
            sorted_result = extract_document_fields(text, doc_type)
            logger.info("OCR sorted_result (pre-IA) %s", sorted_result)
            sorted_result = enrich_invoice_fields(text, sorted_result)
            logger.info("OCR sorted_result (post-IA) %s", sorted_result)
            results.append(
                {
                    "document": file.filename,
                    "text": text,
                    "pages": pages,
                    "content_type": content_type,
                    "type": doc_type,
                    "sorted_result": sorted_result,
                }
            )
        # Type non supporté
        else:
            results.append({
                "document": file.filename,
                "error": "Type de fichier non supporté",
                "content_type": content_type,
            })

    return results