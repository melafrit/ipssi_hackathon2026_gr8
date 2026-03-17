import pytesseract
from pdf2image import convert_from_bytes
from io import BytesIO
from PIL import Image
import re
from typing import Any, Dict, Optional


DATE_PATTERN = (
    r"\b(?:le\s*)?(?:\d{1,2}(?:er|st|nd|rd|th)?)\s*(?:\/|-|\.|\s)\s*"
    r"(?:\d{1,2}|janv(?:ier)?|févr?(?:ier)?|fevr?(?:ier)?|mars|avr(?:il)?|mai|juin|juil(?:let)?|ao[uû]t|"
    r"sept(?:embre)?|oct(?:obre)?|nov(?:embre)?|d[eé]c(?:embre)?|jan|feb|mar|apr|may|jun|jul|aug|sep|sept|oct|nov|dec)"
    r"\s*(?:\/|-|\.|\s)?\s*\d{2,4}?\b"
    r"|"
    r"\b(?:janv(?:ier)?|févr?(?:ier)?|fevr?(?:ier)?|mars|avr(?:il)?|mai|juin|juil(?:let)?|ao[uû]t|"
    r"sept(?:embre)?|oct(?:obre)?|nov(?:embre)?|d[eé]c(?:embre)?|jan|feb|mar|apr|may|jun|jul|aug|sep|sept|oct|nov|dec)"
    r"\s+\d{1,2}(?:er|st|nd|rd|th)?(?:,?\s*\d{4})?\b"
    r"|"
    r"\b\d{1,4}[\/\-\.]\d{1,2}[\/\-\.]\d{1,4}\b"
)

SIREN_PATTERN = r"\bSIREN\s*:\s*([0-9][0-9 \-]{7,})\b"
SIRET_PATTERN = r"\b(?:SIRET\s*[:\-]?\s*)?(\d{3}[ -]?\d{3}[ -]?\d{3}[ -]?\d{5})\b"

MONEY_UNIT_PATTERN = r"(?:€|eur(?:os?)?|EURO?S?)"
TOTAL_HT_PATTERN = rf"(?:Total\s*(?:HT|H\.T\.|hors\s+taxe?s?)|Montant\s+HT|Montant\s+hors\s+taxe?s?)\s*[:=]?\s*([0-9][0-9\s\.,]*)\s*(?:{MONEY_UNIT_PATTERN})?"
TOTAL_TTC_PATTERN = rf"(?:Total\s*(?:TTC|T\.T\.C\.)?|Montant\s+TTC|Net\s+à\s+payer\s*TTC?|Net\s+à\s+payer|À\s+payer\s*TTC?|A\s+payer\s*TTC?)\s*[:=]?\s*([0-9][0-9\s\.,]*)\s*(?:{MONEY_UNIT_PATTERN})?"

CLIENT_HEADER_PATTERN = r"\b(Client|Clients|Client(e)?|CLIENT|Factur[ée]?\s+à|Facture\s+à|Bill\s+to|Billed\s+to|Customer|Destinataire)\b"

CITY_WORD_PATTERN = r"(?:[A-ZÀ-ÖØ-Ý][a-zà-öø-ÿ]{2,}|[A-ZÀ-ÖØ-Ý]{2,})"
CITY_NAME_CORE_PATTERN = rf"(?:{CITY_WORD_PATTERN}|(?:Le|La|Les|Saint|Sainte|San|Santa|New))(?:[-\s](?:{CITY_WORD_PATTERN}))*"
CITY_LABEL_PATTERN = rf"\b(?:Ville|ville|Fait\s+[àa]|fait\s+[àa]|Ville\s+de|ville\s+de)\s*:?\s*({CITY_NAME_CORE_PATTERN})\b"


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


def extract_invoice_fields(text: str) -> Dict[str, Any]:
    """
    Extraction KISS de champs "facture" depuis le texte OCR.

    Objectif: simple à lire/modifier (tu peux changer les regex facilement).
    Retour: dict JSON-ready (valeurs None si non trouvées).
    """

    clean_text = (text or "").replace("\u00a0", " ").replace("\u202f", " ")

    def first_match(pattern: str, *, flags: int = re.IGNORECASE) -> Optional[str]:
        """
        Retourne soit le 1er groupe capturé, soit le match complet si le pattern
        n'a pas de groupe (pratique pour les gros patterns avec (?:...) ).
        """
        m = re.search(pattern, clean_text, flags)
        if not m:
            return None
        if m.lastindex:  # au moins un groupe capturé
            return m.group(1).strip()
        return m.group(0).strip()

    def only_digits(s: Optional[str]) -> Optional[str]:
        if not s:
            return None
        return re.sub(r"[^0-9]", "", s)

    lines = [ln.strip() for ln in clean_text.splitlines() if ln.strip()]

    # Exemples de dates reconnues :
    # 12/03/2024
    # 2024-03-12
    # 12 mars 2024
    # 12 mars
    # 1er janvier 2024
    # 12 Mar 2024
    # 12th March 2024
    # March 12, 2024
    # Mar 12
    # Feb 5 2023
    invoice_date = first_match(DATE_PATTERN)
    siren = only_digits(first_match(SIREN_PATTERN))

    # Exemples de SIRET possibles :
    # SIRET : 73282932000074
    # SIRET 732 829 320 00074
    # 73282932000074
    siret = only_digits(
        first_match(SIRET_PATTERN)
    )

    # Montants HT / TTC : on reste large sur la forme du texte.
    # On gère par exemple :
    # - Total HT : 1 234,56 €
    # - Total H.T. 1234.56 EUR
    # - Montant hors taxe 999,99 euros
    # - Total TTC : 1 480,00 €
    # - Net à payer TTC 1480,00
    total_ht = first_match(TOTAL_HT_PATTERN)
    total_ttc = first_match(TOTAL_TTC_PATTERN)

    # Entreprise: on prend la première ligne juste après "FACTURE".
    # Si on ne trouve pas, on laisse à None.
    company = None

    def looks_like_company_upper(line: str) -> bool:
        if not line:
            return False
        # On tolère chiffres, espaces et ponctuation, mais on veut une ligne "principalement" en majuscules.
        letters = [c for c in line if c.isalpha()]
        if not letters:
            return False
        upper_letters = [c for c in letters if c.isupper()]
        return (len(upper_letters) / len(letters)) >= 0.8

    try:
        i_facture = next(i for i, ln in enumerate(lines) if re.fullmatch(r"FACTURE", ln, re.IGNORECASE))
        for j in range(i_facture + 1, min(i_facture + 6, len(lines))):
            if looks_like_company_upper(lines[j]) and not re.search(r"\bFACTURE\b", lines[j], re.IGNORECASE):
                company = lines[j]
                break
    except StopIteration:
        pass

    #address = lines[1] if len(lines) >= 2 else None
    city = None

    # Exemples : Paris, Lyon, Le Mans, La Rochelle, Saint-Étienne,
    # Aix-en-Provence, New York, San Francisco, Los Angeles.
    #
    # Si on a un label ("Ville :", "Fait à", etc.), on veut récupérer le mot APRÈS le label.
    city_label_pattern = re.compile(CITY_LABEL_PATTERN)
    if city is None:
        for ln in lines[:10]:
            m_city = city_label_pattern.search(ln)
            if m_city:
                city = m_city.group(1).strip()
                break

    # Client: bloc après un mot-clé (on reste volontairement large).
    # On cherche des lignes du type :
    # "Client :", "CLIENT :", "Client", "Facturé à", "Bill to", "Customer", etc.
    client = None
    #client_address = None
    #client_city = None

    client_header_pattern = re.compile(CLIENT_HEADER_PATTERN, re.IGNORECASE)

    for idx, ln in enumerate(lines):
        if client_header_pattern.search(ln):
            # On prend volontairement le nom du client sur la ligne suivante (tant qu'on utilise toujours le meme template de facture)
            addr_start = idx + 1
            while addr_start < len(lines) and not lines[addr_start].strip():
                addr_start += 1
            client = lines[addr_start].strip() if addr_start < len(lines) else None
            addr_start += 1

            # 2) Adresse du client (à mettre plus tard)
            # if addr_start < len(lines):
            #     client_address = lines[addr_start].strip()

            # 3) Ville du client (à mettre plus tard)
            # if addr_start + 1 < len(lines):
            #     line_cp_city = lines[addr_start + 1]
            #     m = re.match(r"^(\d{5})\s+(.+)$", line_cp_city)
            #     if m:
            #         client_city = m.group(2).strip()
            #     else:
            #         m_city = city_pattern.search(line_cp_city)
            #         if m_city:
            #             client_city = m_city.group(0).strip()

            break

    return {
        "date": invoice_date,
        "siren": siren,
        "siret": siret,
        "company": company,
        # "address": address,
        "city": city,
        "client": client,
        # "client_address": client_address,
        # "client_city": client_city,
        "total_ht": total_ht,
        "total_ttc": total_ttc,
    }