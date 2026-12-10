# Run TalentIQ with Docker Compose

This local development setup runs both the preserved legacy React + FastAPI app (ports 5173/8000) and the new target React + TypeScript, Express + MongoDB, and separate FastAPI AI services (ports 5174/4000/internal 8100). The target services are early scaffolds and are not yet feature-complete or production-ready.

## Requirements
- Docker Desktop with Docker Compose v2 enabled.
- Ports 5173 and 8000 available.

## Start
From the repository root:

```powershell
cd talentiq
docker compose up --build
```

Open:
- Frontend: http://localhost:5173
- Legacy API health: http://localhost:8000/health
- Target client: http://localhost:5174
- Target API health: http://localhost:4000/health
- Target API docs are not yet published (Express service).
- Interactive API docs: http://localhost:8000/docs

The legacy API stores SQLite data in a named Docker volume. MongoDB stores target-platform data in a separate named volume. The frontend source is bind-mounted for hot reload. The API health check gates frontend startup.

## Stop and reset
Stop containers while keeping database data:

```powershell
docker compose down
```

Delete the local database volume as well (this permanently removes Docker-stored TalentIQ accounts, jobs and applications):

```powershell
docker compose down -v
```

## Optional AI providers
The compose file defaults to Ollama on the host at `http://host.docker.internal:11434`. Install and start Ollama on the host and pull the configured model if you want local AI features.

To use a hosted provider, set environment variables in your shell before starting Compose. Never commit API keys or paste them into source files. Example PowerShell session:

```powershell
$env:AI_PROVIDER = "gemini"
$env:GEMINI_API_KEY = "your-key-in-your-local-shell"
docker compose up --build
```

For OpenAI, set `AI_PROVIDER=openai` and `OPENAI_API_KEY`. API usage may incur separate charges.

## Important security boundary
The compose defaults are for local development only. Do not expose this configuration publicly or reuse its local secrets in production. Production requires unique secret values, a managed database, HTTPS, restricted CORS, hardened authentication, migrations, backups, monitoring and a privacy/security review. The existing platform still uses starter bearer-token authentication and SQLite by default.
