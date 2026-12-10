# TalentIQ Express API

The new target API is a TypeScript + Express service backed by MongoDB/Mongoose.

## Local development

```bash
cd server
cp .env.example .env
npm install
npm run dev
```

Configure a local MongoDB instance in `.env`. The API listens on port 4000. Health check: `GET /health`.

## Implemented routes

| Method | Route | Access |
|---|---|---|
| POST | `/api/v1/auth/register` | Public; candidate or recruiter |
| POST | `/api/v1/auth/login` | Public |
| POST | `/api/v1/auth/refresh` | httpOnly refresh cookie |
| POST | `/api/v1/auth/logout` | Public; revokes presented refresh session |
| GET | `/api/v1/profile/me` | Authenticated |
| PUT | `/api/v1/profile/skills` | Candidate |
| GET | `/api/v1/jobs` | Public; paginated |
| POST | `/api/v1/jobs` | Recruiter |
| GET | `/api/v1/jobs/mine` | Recruiter |
| POST | `/api/v1/applications` | Candidate |
| GET | `/api/v1/applications` | Candidate or recruiter |
| PATCH | `/api/v1/applications/:id` | Owning recruiter |
| POST | `/api/v1/ai/resume/extract` | Candidate; PDF/DOCX, 8 MB max |
| POST | `/api/v1/ai/match` | Candidate; explainable TF-IDF baseline |
| GET | `/api/v1/admin/overview` | Admin |

## Security notes

- Passwords use bcrypt hashing (cost factor 12).
- Access JWTs are returned to the client and held in Redux memory; refresh JWTs are stored only as httpOnly, sameSite=strict cookies.
- Refresh tokens are SHA-256 hashed at rest, stored as individual sessions and rotated atomically. Logout revokes the presented session.
- Candidate/recruiter/admin roles are enforced by server middleware; public registration cannot create admins.
- Production startup requires separate access/refresh secrets, HTTPS cookies and a private AI service key.
- Use a real HTTPS origin, strong random secrets and a managed MongoDB deployment in production.

## Job ingestion

The scheduler imports public software-development jobs from Remotive at startup and every 12 hours. Records are deduplicated by provider ID and expire 45 days after publication. Provider listings remain attributed to Remotive. Adzuna and JSearch are not yet connected.

## Current limitations

This is an actively developed starter service, not a production-certified hiring system. Email verification, password reset, account lockout, full audit trails, file malware scanning, resume persistence, OCR, embedding-based semantic ranking, recruiter analytics and full integration/e2e tests remain future work. The current ranking is a transparent TF-IDF baseline, not a trained embedding model or validated hiring score.
