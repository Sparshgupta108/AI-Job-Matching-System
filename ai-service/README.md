# TalentIQ AI service (initial baseline)

Independent FastAPI service for resume text extraction and explainable job-ranking baseline.

## Local run
```bash
python -m venv .venv
pip install -r requirements.txt
uvicorn main:app --reload --port 8100
```

Health: `GET /health`. OpenAPI: `/docs`.

Set `AI_SERVICE_API_KEY` to require the `X-AI-Service-Key` header on extraction and ranking endpoints. Keep the key server-side; never expose it as a Vite `VITE_*` variable.

## Current limitations
- Ranking is TF-IDF lexical similarity plus explicit skill overlap and location fit, not embeddings.
- It is a transparent baseline and not a hiring recommendation or validated ATS score.
- Scanned PDFs require OCR, which is not included.
- This service does not yet call a generative model or retain resume files.
