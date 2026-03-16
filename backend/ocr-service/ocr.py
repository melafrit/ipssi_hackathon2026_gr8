import pytesseract
from pdf2image import convert_from_bytes
from io import BytesIO
from PIL import Image


def extract_text_from_pdf(file_bytes):
    pages = convert_from_bytes(file_bytes)

    text = ""

    for page in pages:
        text += pytesseract.image_to_string(page, lang="fra")

    return text, len(pages)


def extract_text_from_image(file_bytes):
    image = Image.open(BytesIO(file_bytes))
    text = pytesseract.image_to_string(image, lang="fra")
    return text, 1