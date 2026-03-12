/**
 * useAuth — thin compatibility wrapper over AuthContext.
 *
 * All authentication state and logic live in AuthProvider (AuthContext.tsx).
 * This hook exists so existing call sites (`const { user } = useAuth()`) keep
 * working without any changes. New code should import useAuthContext directly.
 *
 * The component tree must be wrapped in <AuthProvider> (done in App.tsx) for
 * this hook to work.
 */

import { useAuthContext } from '../contexts/AuthContext';
export type { AuthStatus, AuthContextValue as UseAuthReturn } from '../contexts/AuthContext';

export function useAuth() {
  return useAuthContext();
}
