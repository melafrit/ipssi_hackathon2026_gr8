from io import BytesIO
from typing import Union

import cv2
import numpy as np
import pytesseract
from pdf2image import convert_from_bytes
from PIL import Image


def _preprocess_for_ocr(image: Image.Image) -> list[Image.Image]:
    """Génère plusieurs variantes d'image (normalisation + seuillage) pour améliorer l'OCR."""

    rgb = image.convert("RGB")
    img = cv2.cvtColor(np.array(rgb), cv2.COLOR_RGB2BGR)
    gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)

    variants: list[np.ndarray] = []
    variants.append(gray)
    norm = cv2.normalize(gray, None, 0, 255, cv2.NORM_MINMAX)
    variants.append(norm)
    _, th = cv2.threshold(gray, 160, 255, cv2.THRESH_BINARY)
    variants.append(th)

    return [Image.fromarray(v) for v in variants]


def _tesseract_config() -> str:
    return "--oem 3 --psm 4"


def extract_text_from_pdf(file_bytes: Union[bytes, bytearray, memoryview]):
    pages = convert_from_bytes(file_bytes)
    text = ""

    for page in pages:
        best_text = ""
        best_score = 0

        for variant in _preprocess_for_ocr(page):
            t = pytesseract.image_to_string(
                variant,
                lang="fra",
                config=_tesseract_config(),
            )

            score = len(t.strip())
            if score > best_score:
                best_text = t
                best_score = score

        text += best_text

    return text, len(pages)


def extract_text_from_image(file_bytes: Union[bytes, bytearray, memoryview]):
    image = Image.open(BytesIO(file_bytes))

    best_text = ""
    best_score = 0
    for variant in _preprocess_for_ocr(image):
        text = pytesseract.image_to_string(
            variant,
            lang="fra",
            config=_tesseract_config(),
        )

        score = len(text.strip())
        if score > best_score:
            best_text = text
            best_score = score

    return best_text, 1

