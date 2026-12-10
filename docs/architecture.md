# TalentIQ Architecture

## Product goal
TalentIQ is a candidate-first job discovery and career-support platform with recruiter workflows. The system must distinguish verified external vacancies, recruiter-submitted opportunities, and fictional demo records in both API responses and the interface.

## Repository strategy
The repository currently contains a working Streamlit MVP at its root and a newer React + FastAPI TalentIQ application under `talentiq/`. Preserve both while the target architecture is introduced incrementally. Do not delete or silently relocate the original Streamlit project: project reports may refer to its existing paths.

## Target services
```mermaid
flowchart LR
  U[Candidate / Recruiter / Admin] --> WEB[client: React + TypeScript]
  WEB --> API[server: Express + TypeScript]
  API --> DB[(MongoDB Atlas)]
  API --> AI[ai-service: FastAPI]
  AI --> EMB[Embeddings + matching]
  AI --> LLM[Swappable LLM provider]
  API --> SOURCES[Job source adapters]
  SOURCES --> REM[Remotive]
  SOURCES --> ADZ[Adzuna - credentials required]
  SOURCES --> JSR[JSearch - credentials required]
```

### client
- React 18, Vite, TypeScript, Tailwind design tokens.
- Redux Toolkit + RTK Query for cached API state.
- React Router, Framer Motion, React Hook Form + Zod.
- Accessible dark/light theme and responsive layouts.
- Never stores provider API keys or privileged secrets.

### server
- Node.js, Express and TypeScript.
- MongoDB/Mongoose persistence and indexed search.
- Authentication with short-lived access tokens and refresh-token cookies.
- Candidate, recruiter and admin authorization enforced server-side.
- Job-source adapters, normalization, deduplication and scheduled refresh.
- Centralized validation, error handling, rate limits and structured logs.

### ai-service
- Python FastAPI for resume extraction and matching.
- PDF/DOCX parsing, skill normalization and structured extraction.
- TF-IDF baseline retained for comparison.
- Embedding and hybrid matching are separate strategies with configurable weights.
- LLM provider is selected through environment configuration; secrets remain server-side.
- Evaluation metrics are computed only from a supplied, human-labelled dataset.

## Current implementation (migration baseline)
The current `talentiq/frontend` is React + Vite JavaScript with Redux Toolkit and Framer Motion. The current `talentiq/backend` is FastAPI + SQLAlchemy and SQLite by default. It contains a working starter auth/application workflow and fictional sample job records. This is a migration baseline, not the final target stack.

## Data trust and provenance
Every job must carry a source identifier and provenance metadata. UI labels must distinguish:
- `demo`: fictional seed content, never presented as a live vacancy.
- `recruiter`: posted by a registered platform recruiter; still independently verifiable.
- `external`: imported from a named provider; retain the provider's apply URL and posted timestamp.

Never invent vacancies, salary data, employer details, source links, evaluation metrics or candidate achievements. Job feeds must respect each provider's terms and rate limits.

## Matching methodology
The planned configurable hybrid score is semantic similarity 50%, normalized skill overlap 30%, experience fit 10%, and location/work-mode fit 10%. Weights must be validated and normalized. Missing inputs must be reported rather than silently treated as a positive match. Explanations include matched skills, missing skills and factor contributions. Matching is decision support, not a hiring decision.

## Security and privacy boundaries
- Validate all request payloads and uploaded file types/sizes.
- Use secure, httpOnly, sameSite cookies for refresh sessions in the target server.
- Store only hashed refresh tokens; rotate and revoke them.
- Use strong environment secrets; fail closed outside local development.
- Apply rate limits to auth, upload and AI endpoints.
- Keep resume files private, minimize retention and obtain consent before sending content to an external AI provider.
- Do not use protected characteristics in candidate ranking. Blind-screening must remove identifying fields from the ranking input, not merely hide them visually.
- Use HTTPS, restricted CORS, backups, audit logs and a documented deletion process before production.

## Deployment topology
- client: Vercel
- server: Render or equivalent Node host
- ai-service: Render or Hugging Face Spaces, subject to resource limits
- database: MongoDB Atlas
- Optional paid services require explicit owner approval before adoption.

## Migration rule
Move one service boundary at a time. Keep the current app runnable until its replacement passes automated tests and a manual smoke test. Do not claim production readiness from a successful local build alone.
