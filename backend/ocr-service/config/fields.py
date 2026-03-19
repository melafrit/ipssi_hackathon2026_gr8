from .patterns import *

FIELD_PATTERNS = {
    "date": DATE_PATTERN,
    "siren": SIREN_PATTERN,
    "siret": SIRET_PATTERN,
    "iban": IBAN_PATTERN,
    "total_ht": TOTAL_HT_PATTERN,
    "total_ttc": TOTAL_TTC_PATTERN,
    "valid_until": VALID_UNTIL_PATTERN,
    "quote_date": QUOTE_DATE_PATTERN,
    "city": CITY_LABEL_PATTERN,
    "sender_city": ISSUED_CITY_LABEL_PATTERN,
    "sender": ISSUER_PATTERN,
    "receiver": ATTENTION_PATTERN,
    "client": CLIENT_HEADER_PATTERN,
    "company": COMPANY_PATTERN,
}

# champs communs à TOUS les documents
COMMON_FIELDS = [
    "date",
    "siren",
    "siret",
    "city",
]

# champs spécifiques
DOCUMENT_FIELDS = {
    "facture": [
        "total_ht",
        "total_ttc",
        "company",
        "client",
    ],
    "devis": [
        "total_ht",
        "total_ttc",
        "company",
        "iban",
        "valid_until",
        "quote_date",
        "client",
    ],
    "attestation": [
        "valid_until",
        "sender",
        "sender_city",
        "receiver",
    ],
}