import pytesseract
from pdf2image import convert_from_bytes

def extract_text_from_pdf(file_bytes):

    pages = convert_from_bytes(file_bytes)

    text = ""

    for page in pages:
        text += pytesseract.image_to_string(page, lang="fra")

    return text, len(pages)