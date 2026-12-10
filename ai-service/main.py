import os
import re
import secrets
from io import BytesIO
from typing import Literal
import fitz
from docx import Document
from fastapi import FastAPI, File, Header, HTTPException, UploadFile
from pydantic import BaseModel, Field
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity

app = FastAPI(title="TalentIQ AI Service", version="0.1.0", description="Resume extraction and explainable job matching baseline")

def authorize(provided: str | None):
    expected = os.getenv("AI_SERVICE_API_KEY", "")
    if expected and (not provided or not secrets.compare_digest(provided, expected)):
        raise HTTPException(status_code=401, detail="Invalid service credential")

@app.get("/health")
def health():
    return {"status": "ok", "service": "talentiq-ai-service", "matching": "tfidf-baseline"}

class MatchRequest(BaseModel):
    resume_text: str = Field(min_length=20, max_length=30000)
    jobs: list[dict] = Field(min_length=1, max_length=100)
    top_k: int = Field(default=10, ge=1, le=50)
    location_preference: str = ""

@app.post("/api/v1/resume/extract")
async def extract_resume(file: UploadFile = File(...), x_ai_service_key: str | None = Header(default=None)):
    authorize(x_ai_service_key)
    content = await file.read(int(os.getenv("MAX_RESUME_BYTES", "8388608")) + 1)
    if len(content) > int(os.getenv("MAX_RESUME_BYTES", "8388608")):
        raise HTTPException(status_code=413, detail="Resume exceeds the 8 MB limit")
    name = (file.filename or "").lower()
    try:
        if name.endswith(".pdf"):
            with fitz.open(stream=content, filetype="pdf") as pdf:
                text = "\n".join(page.get_text() for page in pdf)
        elif name.endswith(".docx"):
            doc = Document(BytesIO(content))
            text = "\n".join(p.text for p in doc.paragraphs)
        else:
            raise HTTPException(status_code=415, detail="Only PDF and DOCX files are supported")
    except HTTPException:
        raise
    except Exception:
        raise HTTPException(status_code=422, detail="Could not read this resume file")
    text = re.sub(r"\s+", " ", text).strip()
    if not text:
        raise HTTPException(status_code=422, detail="No extractable text found; scanned PDFs need OCR support")
    return {"text": text, "characters": len(text), "parser": "pymupdf" if name.endswith(".pdf") else "python-docx"}

@app.post("/api/v1/matching/rank")
def rank_jobs(data: MatchRequest, x_ai_service_key: str | None = Header(default=None)):
    authorize(x_ai_service_key)
    documents = [data.resume_text] + [
        " ".join(str(job.get(key, "")) for key in ("title", "description", "company", "skills", "location"))
        for job in data.jobs
    ]
    try:
        matrix = TfidfVectorizer(stop_words="english", ngram_range=(1, 2), max_features=12000).fit_transform(documents)
        semantic = cosine_similarity(matrix[0:1], matrix[1:]).flatten()
    except ValueError:
        semantic = [0.0] * len(data.jobs)
    resume_words = set(re.findall(r"[a-zA-Z][a-zA-Z0-9+#.]{1,}", data.resume_text.lower()))
    ranked = []
    for index, job in enumerate(data.jobs):
        raw_skills = job.get("skills", [])
        skills = [str(s).strip() for s in raw_skills] if isinstance(raw_skills, list) else []
        normalized = [s.lower() for s in skills]
        matched = [skills[i] for i, skill in enumerate(normalized) if skill and skill in resume_words]
        missing = [skills[i] for i, skill in enumerate(normalized) if skill and skill not in resume_words]
        skill_score = len(matched) / max(1, len(skills))
        location_score = 1.0 if not data.location_preference or data.location_preference.lower() in str(job.get("location", "")).lower() else 0.0
        semantic_score = float(semantic[index])
        total = 0.7 * semantic_score + 0.2 * skill_score + 0.1 * location_score
        ranked.append({"job": job, "score": round(total, 4), "components": {"tfidf_similarity": round(semantic_score, 4), "skill_overlap": round(skill_score, 4), "location_fit": location_score}, "matched_skills": matched, "missing_skills": missing, "method": "tfidf_hybrid_baseline"})
    ranked.sort(key=lambda item: item["score"], reverse=True)
    return {"results": ranked[:data.top_k], "notice": "Baseline TF-IDF similarity and skill overlap; not a trained semantic embedding model or validated hiring score."}
