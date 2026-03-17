import os
from typing import List

from fastapi import FastAPI, UploadFile, File
from ocr import extract_text_from_pdf, extract_text_from_image, extract_invoice_fields

app = FastAPI()

TEST_INVOICES_DIR = os.getenv("TEST_INVOICES_DIR", "test_invoices")

"""
On récupère les fichiers (PDF ou images) uploadés et on extrait le texte de chaque page / image.
On retourne un json avec : le nom du document, le texte extrait et le nombre de pages/images traitées.
{
    "document": "nom_du_document.pdf",
    "text": "texte_extrait",
    "pages": 10
    "sorted_result": {
        "date": "date_de_la_facture",
        "siren": "siren_de_la_facture",
        "siret": "siret_de_la_facture",
        "company": "nom_de_la_facture",
        "city": "ville_de_la_facture",
        "client": "nom_du_client",
        "total_ht": "total_ht_de_la_facture",
        "total_ttc": "total_ttc_de_la_facture",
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
            results.append(
                {
                    "document": file.filename,
                    "text": text,
                    "pages": pages,
                    "content_type": content_type,
                    "sorted_result": extract_invoice_fields(text),
                }
            )
        # Images (png, jpeg, etc.)
        elif content_type.startswith("image/"):
            text, pages = extract_text_from_image(content)
            results.append(
                {
                    "document": file.filename,
                    "text": text,
                    "pages": pages,
                    "content_type": content_type,
                    "sorted_result": extract_invoice_fields(text),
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