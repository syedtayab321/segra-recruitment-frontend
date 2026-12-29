# Frontend Architecture

## Overview

The application is a React 19 + TypeScript + Vite single-page application. It uses React Router for navigation, Supabase Auth for HR identity, Axios for the Express API, and a shared React context for the active company workspace.

```text
Browser
  |
  +-- Public route: /apply/:token
  |      +-- GET /public/jobs/:token
  |      +-- POST /public/jobs/:token/apply (multipart/form-data)
  |
  +-- Authenticated HR routes
         +-- Supabase Auth session
         +-- AuthContext
         |      +-- GET /auth/companies
         |      +-- GET /auth/me (after active company selection)
         +-- Axios API client
                +-- Authorization: Bearer <Supabase access token>
                +-- x-company-id: <active company UUID>
                +-- Express REST API
                       +-- Supabase PostgreSQL
                       +-- Private Supabase Storage
                       +-- AI screening / mock Segra integrations
```

## Directory layout

- `src/context/AuthContext.tsx`: session lifecycle, membership loading, company selection and profile.
- `src/lib/supabase.ts`: browser Supabase client. It uses only the public/publishable key.
- `src/lib/api.ts`: Axios client, auth/company headers, response unwrapping and normalized API errors.
- `src/components/`: application shell, route protection, reusable controls and dynamic screening question builder.
- `src/pages/`: dashboard, jobs, applications, candidates, preboarding, integrations and public apply flow.
- `src/types/`: frontend domain and API response types.

## Authentication and tenant selection

1. HR signs in with Supabase email/password authentication.
2. `AuthContext` reads the current Supabase session.
3. The frontend calls `GET /auth/companies` using the access token.
4. HR chooses one of the active company memberships.
5. The selected company UUID is stored in browser local storage as a convenience and sent as `x-company-id` for HR API requests.
6. The Express API verifies that the authenticated user is an active member of the requested company. The browser header is never treated as proof of access.
7. `GET /auth/me` loads the selected company and role.

The service-role key is never included in this frontend. Privileged database/storage operations stay on the Express server.

## API response and error conventions

The backend uses a success envelope:

```json
{ "success": true, "data": {} }
```

The API client unwraps `data` so page components consume domain data directly. Errors are normalized to `ApiError` with `message`, `code`, `status` and optional `details`. Pages show loading, empty, retryable error and success-toast states.

## API usage by feature

| Feature | Requests |
|---|---|
| Session and company | Supabase Auth, `GET /auth/companies`, `GET /auth/me` |
| Dashboard | `GET /applications/summary`, `GET /applications`, `GET /jobs` |
| Job listing/detail | `GET /jobs`, `GET /jobs/:jobId` |
| Job creation | `POST /jobs` |
| Draft editing | `PATCH /jobs/:jobId`, `PUT /jobs/:jobId/configuration` |
| Job lifecycle | `POST /jobs/:jobId/publish`, `POST /jobs/:jobId/close`, `POST /jobs/:jobId/archive` |
| AI job description | `POST /screening/jobs/generate-description` |
| Candidate application | `GET /public/jobs/:token`, `POST /public/jobs/:token/apply` |
| Application review | `GET /applications`, `GET /applications/:id`, `GET /applications/:id/history` |
| CV preview | `GET /applications/:id/cv-url` (short-lived signed URL) |
| Screening | `POST /screening/applications/:id/run` |
| Status workflow | `PATCH /applications/:id/status` |
| Candidate directory | `GET /candidates`, `GET /candidates/:id` |
| Preboarding | `GET /preboarding`, `GET /preboarding/:id`, `PATCH /preboarding/:id/status` |
| Integration monitoring | `GET /integrations/health`, `POST /integrations/applications/:id/selected`, `GET /integrations/applications/:id/events`, `POST /integrations/events/:id/retry` |

## Candidate application and document security

The candidate form is public and does not create a candidate auth account. It posts personal details, JSON-encoded screening answers and the CV as multipart form data. The Express API validates the upload and screening answers, extracts CV text, writes the file to a private Supabase bucket and persists the candidate/application using the database transaction. The frontend never accesses the service role key or a public CV bucket. HR previews CVs through short-lived signed URLs returned by the backend.

## Recruitment workflow

The frontend presents only the next statuses allowed by the current application status. The backend database transition function remains the authoritative guard. When status becomes `selected`, the backend creates the preboarding record transactionally. The HR user can then initiate the mock SegraHR and SegraLMS sync. The same candidate code is displayed in application, candidate, preboarding and integration views.

Screening results are displayed as advisory evidence. The frontend explicitly tells HR that human review is required and never automatically rejects a candidate.

## Deployment contract

- Frontend environment: `VITE_API_URL`, `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`.
- Backend environment: `CLIENT_URL` must exactly match the deployed frontend origin for CORS.
- Supabase Auth: configure Site URL and allowed redirect URLs for local and production origins.
- Vercel: `vercel.json` rewrites app routes to `index.html` so direct navigation/refresh on `/apply/:token` works.
- Never configure `SUPABASE_SERVICE_ROLE_KEY` as a `VITE_*` variable.
