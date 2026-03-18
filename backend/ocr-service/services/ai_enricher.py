import json
import logging
import os
from typing import Any, Dict

_GROQ_API_URL = "https://api.groq.com/openai/v1/chat/completions"
_DEFAULT_MODEL = "llama-3.1-8b-instant"
_MAX_TEXT_CHARS = 12000
logger = logging.getLogger("ocr-service")
_API_KEY_MISSING_LOGGED = False


def enrich_invoice_fields(text: str, extracted: Dict[str, Any]) -> Dict[str, Any]:
    """
    Complète les champs manquants via Groq (LLM) en se basant sur le texte brut.
    Si la clé API n'est pas définie ou si l'IA échoue, on renvoie les champs initiaux.
    """

    global _API_KEY_MISSING_LOGGED
    api_key = os.getenv("GROQ_API_KEY")
    if not api_key:
        if not _API_KEY_MISSING_LOGGED:
            logger.warning("IA not called: GROQ_API_KEY missing")
            _API_KEY_MISSING_LOGGED = True
        return extracted

    missing_fields = [
        key
        for key, value in extracted.items()
        if value is None or (isinstance(value, str) and not value.strip())
    ]
    if not missing_fields:
        logger.info("IA not called: no missing fields")
        return extracted

    clean_text = (text or "").replace("\u00a0", " ").replace("\u202f", " ")
    if len(clean_text) > _MAX_TEXT_CHARS:
        clean_text = clean_text[:_MAX_TEXT_CHARS]

    model = os.getenv("GROQ_MODEL", _DEFAULT_MODEL)

    system_prompt = (
        "Tu es un extracteur de données de documents (facture, devis, attestation). "
        "Tu DOIS répondre uniquement avec un JSON valide (objet), sans texte autour. "
        "Ne modifie un champ existant que si tu es sûr qu'il est incorrect. "
        "Si le champ existant est correct, renvoie exactement la même valeur. "
        "Si tu ne trouves pas la valeur, renvoie null."
    )
    fields_to_review = list(extracted.keys())
    user_prompt = {
        "texte_ocr": clean_text,
        "champs_existants": extracted,
        "champs_a_completer": fields_to_review,
        "format_attendu": {key: "string|null" for key in extracted.keys()},
    }

    payload = {
        "model": model,
        "messages": [
            {"role": "system", "content": system_prompt},
            {"role": "user", "content": json.dumps(user_prompt, ensure_ascii=True)},
        ],
        "temperature": 0.2,
        "response_format": {"type": "json_object"},
    }

    headers = {
        "Authorization": f"Bearer {api_key}",
        "Content-Type": "application/json",
    }

    try:
        import requests

        logger.info(
            "IA call start (Groq) model=%s fields=%s text_len=%s",
            model,
            fields_to_review,
            len(clean_text),
        )
        logger.info("IA payload (Groq) %s", payload)
        response = requests.post(
            _GROQ_API_URL,
            headers=headers,
            json=payload,
            timeout=20,
        )
        response.raise_for_status()
        content = response.json()["choices"][0]["message"]["content"]
        ai_data = json.loads(content)
        if not isinstance(ai_data, dict):
            logger.warning("IA response invalid: not a JSON object")
            return extracted
    except Exception:
        logger.exception("IA error while calling Groq")
        return extracted

    logger.info("IA response OK")

    merged = dict(extracted)
    for key in extracted.keys():
        current_value = merged.get(key)
        new_value = ai_data.get(key)
        if isinstance(new_value, str):
            new_value = new_value.strip() or None
        if current_value is None or (isinstance(current_value, str) and not current_value.strip()):
            merged[key] = new_value if new_value is not None else current_value
        elif new_value is not None:
            merged[key] = new_value

    return merged

