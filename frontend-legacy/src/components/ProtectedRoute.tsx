import { Navigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import type { AuthUser } from '../types';

interface Props {
  requiredRole?: AuthUser['role'];
  children: React.ReactNode;
}

/**
 * Route guard that redirects unauthenticated users to /login.
 * If requiredRole is specified, redirects users whose role does not match.
 * Returns null while auth status is still loading to prevent flash of content.
 */
export default function ProtectedRoute({ requiredRole, children }: Props) {
  const { user, status } = useAuth();

  if (status === 'idle') return null;

  if (status !== 'authenticated' || user === null) {
    return <Navigate to="/login" replace />;
  }

  if (requiredRole && user.role !== requiredRole) {
    return <Navigate to="/login" replace />;
  }

  return <>{children}</>;
}
