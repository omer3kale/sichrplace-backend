/**
 * AuthContext — single source of truth for authentication state.
 *
 * AuthProvider wraps the app and owns all auth state. Any component can read
 * that state via useAuthContext() (or the legacy useAuth() wrapper in
 * hooks/useAuth.ts — both return the same object from the same provider).
 *
 * Mount behaviour:
 *   1. If no stored session exists → unauthenticated immediately.
 *   2. If an access token is still valid → attempt GET /api/auth/me to
 *      rehydrate the user object. On failure → unauthenticated.
 *   3. If the access token is gone (page reload / expired) → silent refresh
 *      via POST /api/auth/refresh → then GET /api/auth/me. On any failure
 *      → clear tokens → unauthenticated.
 *
 * Proactive refresh:
 *   A timer fires 2 minutes before the access token expires to silently
 *   refresh it while the user is still active.
 */

import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import type { AuthUser, LoginCredentials } from '../types';
import * as authService from '../services/authService';
import { AuthError } from '../services/authErrors';
import {
  clearTokens,
  hasStoredSession,
  isAccessTokenValid,
  isPersistEnabled,
  loadStoredSession,
  saveTokens,
} from '../services/tokenStorage';

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export type AuthStatus = 'idle' | 'submitting' | 'authenticated' | 'unauthenticated';

export interface AuthContextValue {
  user: AuthUser | null;
  status: AuthStatus;
  error: string | null;
  isDarkLaunched: boolean;
  login: (credentials: LoginCredentials) => Promise<void>;
  logout: () => Promise<void>;
  clearError: () => void;
}

const IS_DARK_LAUNCHED = import.meta.env.VITE_AUTH_DARK_LAUNCH === 'true';

// ---------------------------------------------------------------------------
// Context
// ---------------------------------------------------------------------------

const AuthContext = createContext<AuthContextValue | null>(null);

export function useAuthContext(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuthContext must be used inside <AuthProvider>');
  }
  return ctx;
}

// ---------------------------------------------------------------------------
// Provider
// ---------------------------------------------------------------------------

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [status, setStatus] = useState<AuthStatus>('idle');
  const [error, setError] = useState<string | null>(null);

  // -------------------------------------------------------------------------
  // Mount: silent session restore
  // -------------------------------------------------------------------------
  useEffect(() => {
    if (!hasStoredSession()) {
      setStatus('unauthenticated');
      return;
    }

    const persist = isPersistEnabled();

    if (isAccessTokenValid()) {
      // Access token is still live — just confirm identity with /me.
      authService
        .me()
        .then((u) => {
          setUser(u);
          setStatus('authenticated');
        })
        .catch(() => {
          // /me not yet live (mock mode) or server error — stay unauthenticated.
          setStatus('unauthenticated');
        });
      return;
    }

    // Access token missing/expired — attempt silent refresh first.
    const session = loadStoredSession()!;
    authService
      .refreshTokens(session.refreshToken)
      .then((newTokens) => {
        saveTokens(newTokens, persist);
        return authService.me();
      })
      .then((u) => {
        setUser(u);
        setStatus('authenticated');
      })
      .catch(() => {
        clearTokens();
        setStatus('unauthenticated');
      });
  }, []);

  // -------------------------------------------------------------------------
  // Proactive token refresh: fires 2 minutes before access-token expiry
  // -------------------------------------------------------------------------
  useEffect(() => {
    if (status !== 'authenticated' || !user) return;

    const session = loadStoredSession();
    if (!session) return;

    const expiresAt = new Date(session.expiresAt).getTime();
    const refreshAt = expiresAt - 2 * 60 * 1000;
    const delay = refreshAt - Date.now();
    if (delay <= 0) return;

    const timer = setTimeout(async () => {
      const currentSession = loadStoredSession();
      if (!currentSession) return;
      const persist = isPersistEnabled();
      try {
        const newTokens = await authService.refreshTokens(currentSession.refreshToken);
        saveTokens(newTokens, persist);
      } catch {
        clearTokens();
        setUser(null);
        setStatus('unauthenticated');
        setError('Your session has expired. Please sign in again.');
      }
    }, delay);

    return () => clearTimeout(timer);
  }, [status, user]);

  // -------------------------------------------------------------------------
  // login
  // -------------------------------------------------------------------------
  const login = useCallback(async (credentials: LoginCredentials): Promise<void> => {
    if (IS_DARK_LAUNCHED) {
      setError('Login will be enabled soon. Demo dashboards use test accounts only.');
      return;
    }

    setStatus('submitting');
    setError(null);

    try {
      const response = await authService.login(credentials);
      saveTokens(response.tokens, credentials.rememberMe);
      setUser(response.user);
      setStatus('authenticated');
    } catch (err) {
      setStatus('unauthenticated');
      if (err instanceof AuthError) {
        setError(err.message);
      } else {
        setError('Login failed. Please try again.');
      }
    }
  }, []);

  // -------------------------------------------------------------------------
  // logout
  // -------------------------------------------------------------------------
  const logout = useCallback(async (): Promise<void> => {
    const session = loadStoredSession();
    if (session) {
      try {
        await authService.logout(session.refreshToken);
      } catch {
        // Non-fatal: proceed with local cleanup even if the server is unreachable.
      }
    }

    clearTokens();
    setUser(null);
    setStatus('unauthenticated');
    setError(null);
  }, []);

  // -------------------------------------------------------------------------
  // clearError
  // -------------------------------------------------------------------------
  const clearError = useCallback(() => setError(null), []);

  const value: AuthContextValue = {
    user,
    status,
    error,
    isDarkLaunched: IS_DARK_LAUNCHED,
    login,
    logout,
    clearError,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
