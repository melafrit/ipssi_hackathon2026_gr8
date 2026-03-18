import re


_DOC_TYPE_PATTERNS: list[tuple[str, re.Pattern[str]]] = [
    ("facture", re.compile(r"\bfacture(?:s)?\b", flags=re.IGNORECASE)),
    ("devis", re.compile(r"\bdevis\b", flags=re.IGNORECASE)),
    ("attestation", re.compile(r"\battestation(?:s)?\b", flags=re.IGNORECASE)),
]


def detect_document_type(raw_text: str) -> str:
    """Détecte le type de document à partir du texte OCR brut."""

    text = raw_text or ""
    best_type: str | None = None
    best_count = 0

    for doc_type, pattern in _DOC_TYPE_PATTERNS:
        count = len(pattern.findall(text))
        if count > best_count:
            best_count = count
            best_type = doc_type

    if best_type is not None and best_count > 0:
        return best_type
    return "inconnu"

