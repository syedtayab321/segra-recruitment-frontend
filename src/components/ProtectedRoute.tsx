import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { toast } from 'sonner';
import { useAuth } from '../context/AuthContext';
import { Button, FullPageLoader } from './ui';

function WorkspaceLoadError() {
  const { membershipError, refreshMemberships } = useAuth();
  const retry = async () => {
    try {
      await refreshMemberships();
      toast.success('Workspace access refreshed.');
    } catch {
      toast.error('Could not load your workspaces. Please try again.');
    }
  };

  return (
    <div className="simple-auth-page">
      <div className="company-select-card">
        <div className="auth-icon">!</div>
        <h2>Unable to load workspace</h2>
        <p>{membershipError || 'We could not verify your workspace membership. Check your connection and try again.'}</p>
        <Button onClick={retry}>Retry</Button>
      </div>
    </div>
  );
}

export function ProtectedRoute() {
  const { session, loading, activeCompanyId, memberships, membershipsStatus } = useAuth();
  const location = useLocation();

  if (loading || membershipsStatus === 'loading') return <FullPageLoader />;
  if (!session) return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  if (membershipsStatus === 'error') return <WorkspaceLoadError />;
  if (membershipsStatus !== 'loaded') return <FullPageLoader />;
  if (!memberships.length) return <Navigate to="/no-access" replace />;
  if (!activeCompanyId) return <Navigate to="/select-company" replace />;

  return <Outlet />;
}
