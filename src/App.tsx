import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ProtectedRoute } from './components/ProtectedRoute';
import { AppLayout } from './components/AppLayout';
import { FullPageLoader } from './components/ui';
import { LoginPage, NoAccessPage, SelectCompanyPage } from './pages/AuthPages';
import { DashboardPage } from './pages/DashboardPage';
import { JobDetailPage, JobEditPage, JobFormPage, JobsPage } from './pages/JobsPages';
import { ApplicationDetailPage, ApplicationsPage } from './pages/ApplicationsPages';
import { CandidateDetailPage, CandidatesPage, PreboardingPage } from './pages/PeoplePages';
import { IntegrationsPage } from './pages/IntegrationsPage';
import { PublicApplyPage } from './pages/PublicApplyPage';

function RootRedirect() {
  const { session, loading, memberships, membershipsStatus } = useAuth();
  if (loading || membershipsStatus === 'loading') return <FullPageLoader />;
  if (!session) return <Navigate to="/login" replace />;
  if (membershipsStatus === 'error') return <Navigate to="/dashboard" replace />;
  return <Navigate to={memberships.length ? '/dashboard' : '/no-access'} replace />;
}

function AppRoutes() {
  const { session, loading, membershipsStatus } = useAuth();
  if (loading || (session && membershipsStatus === 'loading')) return <FullPageLoader />;

  return (
    <Routes>
      <Route path="/" element={<RootRedirect />} />
      <Route path="/login" element={session ? <Navigate to="/" replace /> : <LoginPage />} />
      <Route path="/select-company" element={session ? <SelectCompanyPage /> : <Navigate to="/login" replace />} />
      <Route path="/no-access" element={session ? <NoAccessPage /> : <Navigate to="/login" replace />} />
      <Route path="/apply/:token" element={<PublicApplyPage />} />
      <Route element={<ProtectedRoute />}>
        <Route element={<AppLayout />}>
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/jobs" element={<JobsPage />} />
          <Route path="/jobs/new" element={<JobFormPage />} />
          <Route path="/jobs/:jobId/edit" element={<JobEditPage />} />
          <Route path="/jobs/:jobId" element={<JobDetailPage />} />
          <Route path="/applications" element={<ApplicationsPage />} />
          <Route path="/applications/:applicationId" element={<ApplicationDetailPage />} />
          <Route path="/candidates" element={<CandidatesPage />} />
          <Route path="/candidates/:candidateId" element={<CandidateDetailPage />} />
          <Route path="/preboarding" element={<PreboardingPage />} />
          <Route path="/integrations" element={<IntegrationsPage />} />
        </Route>
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </BrowserRouter>
  );
}
