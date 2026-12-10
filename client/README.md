# TalentIQ client (target architecture)

This is the first isolated React 18 + TypeScript + Vite client foundation. It is intentionally added alongside the working legacy UI in `talentiq/frontend`; the legacy app is not replaced until feature parity and migration tests exist.

## Run
```bash
npm install
npm run dev
```

The starter includes React Router, Redux Toolkit + RTK Query, typed store exports, React Hook Form/Zod dependencies, responsive layouts and persistent dark/light theme. The current landing page is a visual foundation; authenticated pages and API contracts are added incrementally.

Set `VITE_API_URL` to the versioned API base URL when the target server is available. Never put private API keys in Vite environment variables.
