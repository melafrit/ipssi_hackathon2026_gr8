from typing import List
from fastapi import FastAPI, UploadFile, File
from ocr import extract_text_from_pdf

app = FastAPI()

"""
On récupère les fichiers PDF uploadés et on extrait le texte de chaque page.
Et on retourne un json avec : le nom du document, le texte extrait et le nombre de pages.
{
    "document": "nom_du_document.pdf",
    "text": "texte_extrait",
    "pages": 10
}
"""
@app.post("/ocr")
async def run_ocr(files: List[UploadFile] = File(...)):
    results = []

    for file in files:
        content = await file.read()
        text, pages = extract_text_from_pdf(content)
        results.append({
            "document": file.filename,
            "text": text,
            "pages": pages
        })

    return results