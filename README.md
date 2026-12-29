# Segra Recruitment Frontend

React + TypeScript + Vite frontend for the Segra recruitment workflow. It integrates with the companion Node.js/Express API and Supabase Auth.

## Features

- Supabase email/password authentication and multi-company workspace selection.
- Role-aware, authenticated HR workspace with dashboard and recruitment pipeline.
- Job creation, AI-assisted description generation, configurable screening questions, draft editing, publishing, closing and archiving.
- Public candidate application page with no candidate account, dynamic screening questions and PDF/DOCX upload.
- Candidate and application management, CV signed-link preview, screening, status transitions and history.
- Preboarding tracking and mock SegraHR / SegraLMS handoff with integration event retries.
- Centralized API client, normalized error handling, loading/empty/error states, responsive layout and toast notifications.

## Requirements

- Node.js 20 or newer.
- A running Segra Recruitment Express API.
- A Supabase project configured with the backend migrations.

## 1. Install

```bash
npm install
```

## 2. Configure environment

Copy `.env.example` to `.env.local`:

```env
VITE_API_URL=http://localhost:5000/api
VITE_SUPABASE_URL=https://YOUR_PROJECT_REF.supabase.co
VITE_SUPABASE_ANON_KEY=YOUR_SUPABASE_PUBLISHABLE_OR_ANON_KEY
```

`VITE_SUPABASE_ANON_KEY` is the public/publishable key. Never place the Supabase `service_role` / secret key in frontend environment variables. It belongs only on the backend.

## 3. Configure Supabase Auth

1. In Supabase Dashboard, open Authentication → Providers → Email and enable Email.
2. Create the HR user in Authentication → Users (or invite the user).
3. Ensure the user's UUID has an active row in `public.company_memberships` for the intended company.
4. For local development, set the Supabase Auth Site URL to `http://localhost:5173` and add that URL to the allowed redirect URLs if your project requires it.
5. Use the same Supabase project as the backend.

The frontend calls `GET /api/auth/companies` after sign-in, lets a user select one of their active company memberships, then sends that company ID as `x-company-id` on HR API requests. The backend must validate membership on every request. Do not treat the header as trusted identity.

## 4. Run locally

Start the backend first (default `http://localhost:5000`), then:

```bash
npm run dev
```

Open `http://localhost:5173`.

## 5. Build and typecheck

```bash
npm run typecheck
npm run build
npm run preview
```

## API integration map

| Frontend area | API endpoints |
|---|---|
| Session / workspace | `GET /auth/companies`, `GET /auth/me` (Supabase Auth handles sign-in/out) |
| Dashboard | `GET /applications/summary`, `GET /applications`, `GET /jobs` |
| Job list / detail | `GET /jobs`, `GET /jobs/:jobId` |
| Create / edit job | `POST /jobs`, `PATCH /jobs/:jobId`, `PUT /jobs/:jobId/configuration` |
| Job lifecycle | `POST /jobs/:jobId/publish`, `/close`, `/archive` |
| AI job description | `POST /screening/jobs/generate-description` |
| Public application | `GET /public/jobs/:token`, `POST /public/jobs/:token/apply` |
| Application review | `GET /applications`, `/summary`, `/:applicationId`, `/:applicationId/history` |
| Candidate screening | `POST /screening/applications/:applicationId/run` |
| CV access | `GET /applications/:applicationId/cv-url` |
| Status workflow | `PATCH /applications/:applicationId/status` |
| Candidates | `GET /candidates`, `GET /candidates/:candidateId` |
| Preboarding | `GET /preboarding`, `GET /preboarding/:preboardingId`, `PATCH /preboarding/:preboardingId/status` |
| Mock integrations | `GET /integrations/health`, `POST /integrations/applications/:applicationId/selected`, `GET /integrations/applications/:applicationId/events`, `POST /integrations/events/:eventId/retry` |

## Important implementation notes

- The public application page intentionally does not require an authenticated candidate session.
- Candidate uploads are sent as `multipart/form-data` to Express. The backend validates file type/signature and stores the document in a private Supabase Storage bucket.
- CV links are short-lived signed URLs returned by the API. The frontend does not make the storage bucket public.
- The browser only receives the Supabase publishable/anon key. All privileged database and storage operations stay in Express.
- Screening is advisory only. The UI clearly communicates that HR must make the hiring decision.
- A selected application creates preboarding through the backend workflow; the HR user can then initiate the mock SegraHR/SegraLMS event sync.
- Public job routes use the token returned by the backend. Vercel rewrites are included so `/apply/:token` works on a direct page refresh.

## Deployment

### Render backend

Set the backend `CLIENT_URL` to the deployed Vercel origin (for example `https://segra-recruitment.vercel.app`) and deploy/restart the backend. The API CORS configuration allows the configured client origin.

### Vercel frontend

Import the frontend directory as the Vercel project root and add:

```env
VITE_API_URL=https://YOUR-API.onrender.com/api
VITE_SUPABASE_URL=https://YOUR_PROJECT_REF.supabase.co
VITE_SUPABASE_ANON_KEY=YOUR_SUPABASE_PUBLISHABLE_OR_ANON_KEY
```

Deploy after setting the variables. Redeploy whenever frontend environment variables change.

## Project structure

```text
src/
  components/       Shared layout, route guards, reusable UI and question builder
  context/          Supabase authentication and active company context
  lib/              API client, Supabase client, formatting and constants
  pages/            Dashboard, jobs, applications, candidates, preboarding, integrations, public apply
  types/            Shared API/domain types
  App.tsx           Route configuration
  main.tsx          React entry point
  styles.css        Responsive design system
```
