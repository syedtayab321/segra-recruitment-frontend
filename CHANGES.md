# Frontend delivery manifest

This delivery adds a complete standalone React frontend. Extract `segra-recruitment-frontend.zip` and place the resulting `segra-recruitment-frontend/` folder alongside your existing `segra-recruitment-backend/` folder.

## New files

- `index.html`
- `package.json`
- `tsconfig.json`
- `vite.config.ts`
- `.env.example`
- `.gitignore`
- `vercel.json`
- `README.md`
- `CHANGES.md`
- `docs/frontend-architecture.md`
- `src/App.tsx`
- `src/main.tsx`
- `src/styles.css`
- `src/vite-env.d.ts`
- `src/types/index.ts`
- `src/lib/api.ts`
- `src/lib/constants.ts`
- `src/lib/format.ts`
- `src/lib/supabase.ts`
- `src/context/AuthContext.tsx`
- `src/components/AppLayout.tsx`
- `src/components/ProtectedRoute.tsx`
- `src/components/QuestionBuilder.tsx`
- `src/components/ui.tsx`
- `src/pages/AuthPages.tsx`
- `src/pages/DashboardPage.tsx`
- `src/pages/JobsPages.tsx`
- `src/pages/ApplicationsPages.tsx`
- `src/pages/PeoplePages.tsx`
- `src/pages/IntegrationsPage.tsx`
- `src/pages/PublicApplyPage.tsx`

## Existing backend files changed

None. This frontend is a separate project and integrates with the existing backend API at `VITE_API_URL`.
