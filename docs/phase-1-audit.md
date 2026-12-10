# Phase 1 — Repository audit and setup plan

## Existing repository
Repository: `Sparshgupta108/AI-Job-Matching-System`

The default branch contains the original Python/Streamlit MVP. It also accidentally tracks a local `.venv/` directory (18,665 paths at audit time); this is environment-specific and must not be part of a distributable source repository. The feature branch `feat/talentiq-platform` contains the newer TalentIQ application. At the latest verification (2026-12-11), the feature branch is 80 commits ahead of `main` and 1 commit behind it. The PR remains open and draft; do not merge until the large environment cleanup diff and migration scope have been reviewed. All migration work stays on the feature branch until explicitly approved.

### Existing MVP (root)
- Resume PDF extraction.
- Dictionary-based skill detection.
- TF-IDF + cosine-similarity recommendations.
- Recruiter candidate ranking.
- Sample job data.
- Streamlit local run instructions.

### Current TalentIQ baseline (`talentiq/`)
- `frontend/`: React 18 + Vite JavaScript, Redux Toolkit, Framer Motion, Lucide React and Recharts.
- `backend/`: FastAPI, SQLAlchemy, SQLite by default, PDF/DOCX parsing and optional Ollama/Gemini/OpenAI integration.
- Candidate/recruiter registration and login, profile skills, recruiter job/event publishing, application tracking, resume analysis and career assistant endpoints.
- GitHub Actions workflow for Python checks/tests and frontend production build.

## Known gaps against the target brief
| Target requirement | Current status |
|---|---|
| React + TypeScript client | React + JavaScript currently; migration required |
| Express + TypeScript server | Not implemented; current platform API is FastAPI |
| MongoDB + Mongoose | Not implemented; current persistence is SQLAlchemy |
| Separate FastAPI AI service | AI endpoints currently share the FastAPI platform backend |
| Real job source adapters | Not implemented; 15 fictional demo records exist |
| Semantic embeddings + hybrid matching | Not implemented; current recommender is skill-overlap based |
| TF-IDF evaluation report | Evaluation harness not implemented |
| CareerCopilot tool-calling + stored memory | Basic request/response career assistant only |
| Streaming chat | Not implemented |
| Refresh-token httpOnly cookies | Current starter auth returns a bearer token |
| Docker Compose | Not yet implemented |
| Automated frontend/backend tests | Small backend auth test suite and CI build checks exist; broader coverage required |

## Proposed target structure
```text
AI-Job-Matching-System/
├── prototype/              # Original Streamlit MVP, preserved
├── client/                 # React + TypeScript + Vite
├── server/                 # Express + TypeScript + Mongoose
├── ai-service/             # FastAPI parsing, matching, evaluation
├── docs/                   # Architecture, API, ML methodology, reports
├── infra/                  # Docker and deployment configuration
├── .github/workflows/      # CI checks
└── README.md
```

The current `talentiq/` implementation remains available during migration. It will not be removed until the replacement service has equivalent tested functionality. The original root Streamlit `app.py`, `requirements.txt` and README have been copied into `/prototype` on the feature branch; the original root files remain in place for backward compatibility. `AI_Job_Matching_MVP/` is also retained.

## Phase 1 completion criteria
- [x] Inspect root README and current TalentIQ README.
- [x] Inspect frontend package manifest and key backend modules.
- [x] Compare feature branch with main.
- [x] Document current architecture and target service boundaries.
- [x] Document gaps and migration sequence.
- [ ] Add repeatable local development and container configuration (Docker Compose is still missing).
- [x] Verify the original root Streamlit files on `main` and preserve an exact copy under `/prototype` on the feature branch. The earlier `AI_Job_Matching_MVP/` folder is retained for compatibility.
- [x] Run the existing CI workflow successfully: latest verified PR run #70 passed both backend (compile + pytest) and frontend (`npm run build`) jobs.
- [x] Remove the tracked `.venv/` tree from the feature branch and add ignore rules; the PR therefore includes a large deletion because `main` still tracks this local environment.

## Engineering decisions
1. Keep the current app operational during migration rather than replacing its API and database in one risky change.
2. Treat sample jobs as fictional demo records. No fake live feed or fabricated employer data.
3. Build a provider-neutral ingestion interface; free providers can be enabled without requiring paid API credentials.
4. Do not create evaluation scores until a labelled relevance dataset is supplied.
5. Do not add paid hosting, API plans, vector databases or file-storage subscriptions without approval.
