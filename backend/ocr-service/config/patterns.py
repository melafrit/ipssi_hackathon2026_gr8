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
IBAN_PATTERN = r"\bIBAN\s*[:\-]?\s*([A-Z]{2}[0-9A-Z ]{13,34})\b"

MONEY_UNIT_PATTERN = r"(?:€|eur(?:os?)?|EURO?S?)"
TOTAL_HT_PATTERN = rf"(?:Total\s*(?:HT|H\.T\.|hors\s+taxe?s?)|Montant\s+HT|Montant\s+hors\s+taxe?s?)\s*[:=]?\s*([0-9][0-9\s\.,]*)\s*(?:{MONEY_UNIT_PATTERN})?"
TOTAL_TTC_PATTERN = rf"(?:Total\s*(?:TTC|T\.T\.C\.)?|Montant\s+TTC|Net\s+à\s+payer\s*TTC?|Net\s+à\s+payer|À\s+payer\s*TTC?|A\s+payer\s*TTC?)\s*[:=]?\s*([0-9][0-9\s\.,]*)\s*(?:{MONEY_UNIT_PATTERN})?"

CLIENT_HEADER_PATTERN = r"\b(Client|Clients|Client(e)?|CLIENT|Factur[ée]?\s+à|Facture\s+à|Bill\s+to|Billed\s+to|Customer|Destinataire)\b"

CITY_WORD_PATTERN = r"(?:[A-ZÀ-ÖØ-Ý][a-zà-öø-ÿ]{2,}|[A-ZÀ-ÖØ-Ý]{2,})"
CITY_NAME_CORE_PATTERN = rf"(?:{CITY_WORD_PATTERN}|(?:Le|La|Les|Saint|Sainte|San|Santa|New))(?:[-\s](?:{CITY_WORD_PATTERN}))*"
CITY_LABEL_PATTERN = rf"\b(?:Ville|ville|Ville\s+de|ville\s+de)\s*:?\s*({CITY_NAME_CORE_PATTERN})(?=\s*(?:\bDate\b|\bValide\b|[,.;\n]|$))"

ISSUED_CITY_LABEL_PATTERN = rf"\b(?:Fait\s+à|Fait\s+au)\s*:?\s*({CITY_NAME_CORE_PATTERN})(?=\s*(?:Je\s+vous|[,.;\n]|$))"
VALID_UNTIL_PATTERN = rf"\b(?:valide\s+jusqu['’]?(?:à|au)|jusqu['’]?(?:à|au)|validit[eé]\s*[:\-]?)\s*({DATE_PATTERN})\b"
QUOTE_DATE_PATTERN = rf"\b(?:Date\s*(?:du\s*)?devis|Devis\s*(?:n°|no)?\s*.*?date)\s*[:\-]?\s*({DATE_PATTERN})\b"
ATTENTION_PATTERN = r"\b(?:à|a)\s+l['’]attention\s+de\s*[:\-]?\s*(.+)"
ISSUER_PATTERN = (
    r"\b(?:Émetteur|Emetteur|Organisme|Établi\s+par|Etabli\s+par)\s*[:\-]?\s*"
    r"(.+?)"
    r"(?=\s*(?:À\s+l['’]attention\s+de|SIREN\s*:|SIRET\s*:|Date\s*:|Ville\s*:|Fait\s+à|Valide\s+jusqu['’]?)|\s*$)"
)

COMPANY_PATTERN = (
    r"\b(?:DEVIS|FACTURE)\b\s+"
    r"(.+?)"
    r"(?="
    r"\s+(?:SIREN|SIRET|IBAN|N[°ºo]\s*Facture|N[°ºo]|Ville|Date|Factur[ée]?\s+à|Facture\s+à|Bill\s+to|Billed\s+to|Customer|Destinataire)\b"
    r"|$"
    r")"
)