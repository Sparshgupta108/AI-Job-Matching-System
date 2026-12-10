# TalentIQ — AI Career & Recruitment Platform

TalentIQ is an evolving candidate-first career marketplace inspired by modern job portals and competition platforms. This branch adds a React interface, skill-ranked opportunity discovery, an ATS-style resume analyzer, a printable resume builder, and a Python FastAPI assistant.

## Stack
- Frontend: React, Vite, Redux Toolkit, Framer Motion, Lucide React
- Backend: Python, FastAPI, Pydantic, HTTPX
- Resume parsing: PyMuPDF (PDF) and python-docx (DOCX)
- AI: local Ollama by default, optional Gemini API
- Matching: explainable skill overlap ranking

## Run backend
From talentiq/backend:
1. Create a virtual environment: python -m venv .venv
2. Activate it (Windows: .venv\\Scripts\\activate; macOS/Linux: source .venv/bin/activate).
3. Install: pip install -r requirements.txt
4. Copy .env.example to .env and configure AI provider if needed.
5. Run: uvicorn main:app --reload --port 8000

## Run frontend
From talentiq/frontend: npm install, then npm run dev. Open http://localhost:5173. Set VITE_API_URL if the backend is hosted elsewhere.

## Implemented in this branch
- Dashboard with Redux-managed saved opportunities and navigation
- Animated React UI with Framer Motion
- 15 sample job/internship records and top-15 skill-based recommendations
- Explainable match results: matched/missing skills, scores, role and location filters
- PDF/DOCX resume text extraction
- ATS-style heuristic analysis against a pasted job description
- Editable resume builder with browser print / Save as PDF
- AI career copilot with Ollama and Gemini provider options

## Important limitations
- The 15 opportunities are sample records, not verified live vacancies. Production needs trusted employer feeds, application URLs, deduplication, expiry checks and moderation.
- ATS results are estimated resume-readiness heuristics, not scores from Naukri, Greenhouse, Workday or a specific ATS vendor.
- Resume builder currently uses an editable template and browser PDF export. AI bullet rewriting, multiple templates, DOCX export and profile autofill remain future work.
- Matching is a relevance aid, not a prediction of hiring success or a sole basis for employment decisions. Avoid protected characteristics in ranking.
- MongoDB persistence, authentication, recruiter portal, verified competitions/hackathons, application tracking, RAG and full interview simulation remain planned.

## Free-first AI
Install Ollama and run: ollama pull llama3.2:3b. Keep Ollama running and set AI_PROVIDER=ollama. Local inference has no API charge but uses your own hardware. Gemini may offer limited free quotas subject to current model, region, policy and rate limits. OpenAI API is optional and billed separately from ChatGPT subscriptions. Never commit secrets or upload candidate resumes to an AI provider without consent and an appropriate privacy policy.