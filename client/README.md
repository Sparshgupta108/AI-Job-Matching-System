# TalentIQ React client

React 18 + TypeScript + Vite client with Redux Toolkit / RTK Query, React Router, React Hook Form and Zod.

## Run locally

```bash
cd client
npm install
cp .env.example .env
npm run dev
```

Vite runs at http://localhost:5173. Set `VITE_API_URL` to the Express API base, e.g. `http://localhost:4000/api/v1`.

## Current screens

- Responsive landing page with dark/light theme toggle.
- Login and candidate/recruiter registration with Zod validation.
- Refresh-cookie session bootstrap; short-lived access tokens stay in Redux memory.
- Candidate workspace with job search, PDF/DOCX resume extraction and explainable TF-IDF baseline matching.
- Application submission for recruiter-owned jobs; demo listings are marked sample-only.

## Limitations

Recruiter job management UI, candidate application tracker, resume editor, skill-gap roadmap, mock interview, notifications, admin console and full accessibility/e2e coverage are not yet complete. This client is an early target-architecture foundation, not a replacement for the preserved legacy app.
