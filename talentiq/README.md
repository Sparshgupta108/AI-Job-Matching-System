# TalentIQ — AI Career & Recruitment Platform

TalentIQ is a candidate-first career marketplace prototype with a recruiter workspace, resume intelligence, AI career support and application tracking.

## Stack
- Frontend: React, Vite, Redux Toolkit, Framer Motion, Lucide React
- Backend: Python, FastAPI, SQLAlchemy, Pydantic, HTTPX
- Database: SQLite for local development; set DATABASE_URL for a supported production SQLAlchemy database
- Resume parsing: PyMuPDF (PDF) and python-docx (DOCX)
- AI: local Ollama by default, optional Gemini or OpenAI GPT API

## Run backend
From talentiq/backend:
1. Create a virtual environment: python -m venv .venv
2. Activate it (Windows: .venv\\Scripts\\activate; macOS/Linux: source .venv/bin/activate).
3. Install: pip install -r requirements.txt
4. Copy .env.example to .env. Set unique JWT_SECRET and AUTH_PEPPER values before deployment.
5. Run: uvicorn main:app --reload --port 8000
6. Run backend checks: pytest -q

## Run frontend
From talentiq/frontend:
1. npm install
2. npm run dev
3. Open http://localhost:5173.
Set VITE_API_URL in a frontend .env file if the API is hosted elsewhere. A template is in .env.example.

## Optional local AI (no API charge)
Install Ollama and run ollama pull llama3.2:3b. Keep Ollama running and set AI_PROVIDER=ollama. Local inference uses your own computer resources. Gemini may have limited free quotas depending on current model, region, policy and rate limits. Set AI_PROVIDER=openai and add OPENAI_API_KEY to use GPT models; OpenAI API is billed separately from ChatGPT subscriptions and is not a zero-cost option.

## Implemented
- Responsive candidate dashboard, Redux-managed saved cards and Framer Motion interactions
- Persistent dark and light themes with semantic design tokens, keyboard focus states and mobile navigation layout
- Top-15 skill-overlap job recommendations with role/location filters and match explanations
- Sample recommendations seeded into the local database so the application tracker can demonstrate a complete flow
- PDF/DOCX resume parsing and heuristic ATS-style analysis against a pasted job description
- Editable resume builder, browser PDF export and AI-generated professional summary
- Candidate/recruiter registration and login with signed expiring bearer tokens
- Recruiter job and event publishing
- Candidate job applications and recruiter applicant status updates
- Application tracker for candidates and recruiter applicant pipeline
- AI career coach and AI mock interview question/evaluation flows (Ollama, Gemini or OpenAI)
- Role-based skill-gap checklist with saved candidate skills

## Demo vs production
- The 15 bundled opportunities are fictional sample records, not live or verified vacancies. Real job discovery requires trusted employer integrations, verified feeds, application URLs, expiry/deduplication checks and moderation.
- Events are organizer-submitted. No external Unstop feed is connected.
- ATS results are illustrative resume-readiness heuristics, not scores from Naukri, Greenhouse, Workday or any vendor ATS.
- AI output must be reviewed. Do not invent achievements or submit generated claims without verification.
- SQLite is for local development. Before production, use managed PostgreSQL, HTTPS, strong secrets, rate limiting, email verification, password reset, audit logs, backups, file scanning, retention/deletion controls and privacy/consent workflows.
- Current auth is a starter implementation; arrange a security review before handling real candidate data. Use a managed identity provider for production.
- Matching is a relevance aid, not a prediction of hiring success and never the sole basis for employment decisions. Do not rank on protected characteristics.
- Multi-template DOCX/PDF resume export, real event/job feeds, notifications, recruiter analytics, advanced semantic embeddings/RAG and production-grade admin moderation remain future milestones.

## API overview
- GET /health
- GET /api/jobs/recommend
- POST /api/resume/analyze
- POST /api/platform/auth/register and /login
- GET /api/platform/me
- GET/POST /api/platform/jobs
- POST/GET /api/platform/events
- POST/GET/PATCH /api/platform/applications
- POST /api/platform/career/coach
- POST /api/platform/resume/generate
- POST /api/platform/interview/question and /evaluate

For OpenAI-powered resume generation, mock interviews and career coaching, set `AI_PROVIDER=openai` and configure `OPENAI_API_KEY` plus `OPENAI_MODEL`. The OpenAI API is billed separately. For Gemini, set `AI_PROVIDER=gemini` and `GEMINI_API_KEY`.

Never commit .env files or API keys. Do not upload resumes to third-party AI providers without candidate consent and an appropriate privacy policy.
