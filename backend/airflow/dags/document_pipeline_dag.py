from __future__ import annotations

import json
import logging
import mimetypes
import os
import subprocess
from datetime import datetime
from pathlib import Path
from urllib import error, request

from airflow import DAG
from airflow.operators.python import PythonOperator


PROJECT_ROOT = Path(os.getenv("PROJECT_ROOT", "/opt/project"))
DATA_LAKE_DIR = PROJECT_ROOT / "backend" / "data_lake"
INPUT_DIR = Path(
    os.getenv("AIRFLOW_PIPELINE_INPUT_DIR", str(DATA_LAKE_DIR / "incoming"))
)
WORK_DIR = Path(
    os.getenv("AIRFLOW_PIPELINE_WORK_DIR", str(DATA_LAKE_DIR / "_airflow"))
)
OCR_RESULTS_PATH = WORK_DIR / "ocr_results.json"
PIPELINE_RESULTS_PATH = WORK_DIR / "pipeline_results.json"
OCR_URL = os.getenv("OCR_SERVICE_URL", "http://ocr-service:8000/ocr")


def ensure_directories():
    INPUT_DIR.mkdir(parents=True, exist_ok=True)
    WORK_DIR.mkdir(parents=True, exist_ok=True)


def get_documents_to_process() -> list[Path]:
    ensure_directories()

    supported_extensions = {".pdf", ".png", ".jpg", ".jpeg", ".webp"}
    documents = sorted(
        file_path
        for file_path in INPUT_DIR.iterdir()
        if file_path.is_file() and file_path.suffix.lower() in supported_extensions
    )

    if not documents:
        raise FileNotFoundError(
            f"Aucun document a traiter dans {INPUT_DIR}. "
            "Depose un PDF ou une image dans ce dossier."
        )

    return documents


def build_multipart_body(files: list[Path], boundary: str) -> bytes:
    body = bytearray()

    for file_path in files:
        content = file_path.read_bytes()
        mime_type = mimetypes.guess_type(file_path.name)[0] or "application/octet-stream"

        body.extend(f"--{boundary}\r\n".encode("utf-8"))
        body.extend(
            (
                f'Content-Disposition: form-data; name="files"; '
                f'filename="{file_path.name}"\r\n'
            ).encode("utf-8")
        )
        body.extend(f"Content-Type: {mime_type}\r\n\r\n".encode("utf-8"))
        body.extend(content)
        body.extend(b"\r\n")

    body.extend(f"--{boundary}--\r\n".encode("utf-8"))
    return bytes(body)


def call_ocr_service():
    documents = get_documents_to_process()
    boundary = f"airflow-boundary-{datetime.utcnow().timestamp()}"
    payload = build_multipart_body(documents, boundary)

    req = request.Request(
        OCR_URL,
        data=payload,
        headers={"Content-Type": f"multipart/form-data; boundary={boundary}"},
        method="POST",
    )

    try:
        with request.urlopen(req, timeout=300) as response:
            response_body = response.read().decode("utf-8")
    except error.URLError as exc:
        raise ConnectionError(
            f"Impossible d'appeler le service OCR sur {OCR_URL}: {exc}"
        ) from exc

    results = json.loads(response_body)
    ensure_directories()
    OCR_RESULTS_PATH.write_text(json.dumps(results, indent=2), encoding="utf-8")

    logging.info("OCR termine pour %s document(s)", len(documents))
    logging.info("Resultats OCR ecrits dans %s", OCR_RESULTS_PATH)

    return str(OCR_RESULTS_PATH)


def run_node_pipeline(**context):
    ensure_directories()
    dag_run = context.get("dag_run")
    dag_conf = dag_run.conf if dag_run and dag_run.conf else {}
    user_id = dag_conf.get("userId")

    command = [
        "node",
        str(PROJECT_ROOT / "backend" / "airflow" / "scripts" / "run_pipeline.js"),
        str(OCR_RESULTS_PATH),
        str(PIPELINE_RESULTS_PATH),
    ]

    if user_id:
        command.append(str(user_id))

    completed = subprocess.run(
        command,
        cwd=str(PROJECT_ROOT),
        capture_output=True,
        text=True,
        check=True,
    )

    if completed.stdout.strip():
        logging.info(completed.stdout.strip())

    if completed.stderr.strip():
        logging.warning(completed.stderr.strip())

    logging.info("Pipeline data lake terminee. Resultats ecrits dans %s", PIPELINE_RESULTS_PATH)

    return str(PIPELINE_RESULTS_PATH)


def simulate_push_gold():
    if not PIPELINE_RESULTS_PATH.exists():
        raise FileNotFoundError(
            f"Le fichier de sortie pipeline est introuvable: {PIPELINE_RESULTS_PATH}"
        )

    pipeline_results = json.loads(PIPELINE_RESULTS_PATH.read_text(encoding="utf-8"))

    for item in pipeline_results:
        logging.info(
            "Push Gold simule pour %s -> %s",
            item["document"],
            json.dumps(item["goldPayload"], ensure_ascii=False),
        )


with DAG(
    dag_id="document_pipeline",
    description="OCR puis distribution bronze/silver/gold",
    start_date=datetime(2026, 3, 17),
    schedule=None,
    catchup=False,
    tags=["documents", "ocr", "data-lake"],
) as dag:
    run_ocr_task = PythonOperator(
        task_id="run_ocr",
        python_callable=call_ocr_service,
    )

    run_pipeline_task = PythonOperator(
        task_id="run_pipeline",
        python_callable=run_node_pipeline,
    )

    simulate_push_task = PythonOperator(
        task_id="simulate_push_gold",
        python_callable=simulate_push_gold,
    )

    run_ocr_task >> run_pipeline_task >> simulate_push_task
