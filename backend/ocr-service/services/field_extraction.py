import re
from typing import Any, Dict, Optional

from config.fields import COMMON_FIELDS, DOCUMENT_FIELDS, FIELD_PATTERNS


def _clean_ocr_text(text: str) -> str:
    text = text.replace("\n", " ")

    # enlever caractères bizarres
    text = re.sub(r"[|_]", " ", text)

    # normaliser espaces
    text = re.sub(r"\s+", " ", text)

    return text.strip()


def _first_match(pattern: str, text: str) -> Optional[str]:
    m = re.search(pattern, text, re.IGNORECASE)
    if not m:
        return None
    return m.group(1).strip() if m.lastindex else m.group(0).strip()


def _only_digits(s: Optional[str]) -> Optional[str]:
    return re.sub(r"[^0-9]", "", s) if s else None


def _normalize_iban(s: Optional[str]) -> Optional[str]:
    return re.sub(r"[^A-Z0-9]", "", s.upper()) if s else None


def extract_fields(text: str, fields: list[str]) -> Dict[str, Any]:
    clean_text = _clean_ocr_text(text)

    result: Dict[str, Any] = {}

    for field in fields:
        pattern = FIELD_PATTERNS.get(field)

        if not pattern:
            result[field] = None
            continue

        value = _first_match(pattern, clean_text)

        # normalisation
        if field in ["siren", "siret"]:
            value = _only_digits(value)

        if field == "iban":
            value = _normalize_iban(value)

        if field == "company" and value:
            # Si l'OCR renvoie un nom multi-mots en MAJUSCULES, on le remet en "Title Case".
            # On évite de toucher aux acronymes courts (ex: ENF).
            compact = re.sub(r"\s+", " ", value).strip()
            if " " in compact and compact == compact.upper():
                value = compact.title()
            else:
                value = compact

        result[field] = value

    return result


def extract_document_fields(text: str, doc_type: str) -> Dict[str, Any]:
    doc_type = (doc_type or "").lower()

    fields = COMMON_FIELDS + DOCUMENT_FIELDS.get(doc_type, [])

    data = extract_fields(text, fields)

    # règles spécifiques
    if doc_type == "devis":
        if data.get("quote_date"):
            data["date"] = data["quote_date"]

    return data

