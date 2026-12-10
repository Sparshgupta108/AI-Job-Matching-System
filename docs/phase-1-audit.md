# Phase 1 — Repository audit and setup plan

## Existing repository
Repository: `Sparshgupta108/AI-Job-Matching-System`

The default branch contains the original Python/Streamlit MVP. The feature branch `feat/talentiq-platform` contains the newer TalentIQ application. At audit time, the feature branch is 60 commits ahead of `main` and has no commits behind it. All migration work stays on the feature branch until explicitly approved.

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

The current `talentiq/` implementation remains available during migration. It will not be removed until the replacement service has equivalent tested functionality. The root Streamlit MVP will be moved into `prototype/` only after its exact tracked files and references are verified and the move can be made without data loss.

## Phase 1 completion criteria
- [x] Inspect root README and current TalentIQ README.
- [x] Inspect frontend package manifest and key backend modules.
- [x] Compare feature branch with main.
- [x] Document current architecture and target service boundaries.
- [x] Document gaps and migration sequence.
- [ ] Add repeatable local development and container configuration.
- [x] Verify the original root Streamlit files on `main` and preserve an exact copy under `/prototype` on the feature branch. The earlier `AI_Job_Matching_MVP/` folder is retained for compatibility.
- [x] Run the existing CI workflow successfully (backend tests and frontend production build passed on the audited application commit).

## Engineering decisions
1. Keep the current app operational during migration rather than replacing its API and database in one risky change.
2. Treat sample jobs as fictional demo records. No fake live feed or fabricated employer data.
3. Build a provider-neutral ingestion interface; free providers can be enabled without requiring paid API credentials.
4. Do not create evaluation scores until a labelled relevance dataset is supplied.
5. Do not add paid hosting, API plans, vector databases or file-storage subscriptions without approval.
