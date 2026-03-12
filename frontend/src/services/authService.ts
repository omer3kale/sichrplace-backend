/**
 * authService — client-side abstraction over backend auth endpoints.
 *
 * All methods are MOCKED. Replace each mock body with a real fetch() call
 * once the backend is ready. Backend contracts are documented inline.
 *
 * ==========================================================================
 * Backend contracts (Spring Boot)
 * ==========================================================================
 *
 * POST /api/auth/login
 *   Body:  { email, password, rememberMe }
 *   200:   LoginResponse
 *   401:   { code: "INVALID_CREDENTIALS", message: "Incorrect email or password." }
 *          Generic — do NOT differentiate "email not found" vs "wrong password".
 *   429:   { code: "RATE_LIMITED", message: "Too many attempts. Please wait." }
 *          Backend must rate-limit per IP and per account (exponential backoff).
 *
 * POST /api/auth/refresh
 *   Body:  { refreshToken }
 *   200:   { tokens: AuthTokens }
 *   401:   { code: "TOKEN_REVOKED", message: "Session expired." }
 *          → client MUST clear tokens and redirect to /login
 *
 * POST /api/auth/logout
 *   Header: Authorization: Bearer <accessToken>
 *   Body:  { refreshToken }
 *   200:   {} — both tokens are blacklisted server-side immediately
 *   Backend stores refresh-token hash in DB with status=REVOKED.
 *   Backend optionally maintains a short-lived access-token denylist
 *   (e.g. Redis TTL = AT lifetime) for high-security operations.
 *
 * POST /api/auth/register
 *   Body:  RegisterPayload
 *   201:   RegisterResponse
 *   409:   { code: "DUPLICATE_EMAIL", message: "An account with this email already exists." }
 *          Backend: DB unique constraint on email + @Transactional on the
 *          insert — race conditions produce exactly one account.
 *          Passwords: hashed with Argon2id (or bcrypt cost ≥ 12) server-side.
 *          Plain-text password is never logged.
 *   422:   { code: "VALIDATION_ERROR", message: "..." }
 *          Backend validates all fields independently of client-side rules.
 *
 * POST /api/auth/forgot-password
 *   Body:  { email }
 *   200:   {} — ALWAYS (never reveals whether the email is registered)
 *          Backend: generates a one-time reset token (32-byte random, hashed
 *          in DB), e.g. 30-minute expiry. Sends link:
 *          https://app.domain.com/reset-password?token=<raw-token>
 *
 * POST /api/auth/reset-password
 *   Body:  { token, newPassword }
 *   200:   {} — password updated, token consumed, active refresh tokens revoked
 *   400:   { code: "TOKEN_EXPIRED" } or { code: "UNKNOWN" }
 *
 * ==========================================================================
 * JWT security notes
 * ==========================================================================
 *   - JWTs are SIGNED, not encrypted. Anyone with the token can read claims.
 *     Do not place sensitive data (PII, secrets) in the payload.
 *   - Claims: sub (user-id), email, role, exp, iat — nothing more.
 *   - Short access-token TTL (15 min) limits the damage window from theft.
 *   - Refresh tokens are revocable: backend stores hash + status in DB.
 *   - On logout the client always calls this service; never skip the server
 *     call or the refresh token remains valid until natural expiry.
 *
 * ==========================================================================
 * CSRF notes
 * ==========================================================================
 *   If the project migrates to HTTP-only cookies:
 *   - Implement CSRF protection (synchronizer-token pattern):
 *     Backend sends a CSRF token in a readable cookie (not HttpOnly).
 *     Client reads it and forwards it as a request header (X-CSRF-Token).
 *   - SameSite=Strict mitigates most CSRF scenarios but is not sufficient
 *     on its own (some edge cases exist with cross-site redirects).
 *
 * ==========================================================================
 * Context / shared state note
 * ==========================================================================
 *   useAuth is a plain hook, not a React context. Each component that calls
 *   useAuth() gets independent state. When the real backend is connected,
 *   wrap the app with an AuthProvider (React context) so authentication state
 *   is shared across the component tree without prop-drilling.
 */

import type { AuthUser, LoginCredentials, LoginResponse, AuthTokens, RegisterPayload, RegisterResponse } from '../types';
import { AuthError } from './authErrors';
import { getAccessToken, isPersistEnabled, loadStoredSession, saveTokens } from './tokenStorage';
import { mapMeDtoToAuthUser, mapUserAuthDtoToAuthUser, mapUserAuthDtoToAuthTokens, mapRefreshDtoToAuthTokens } from './authMappers';

const API_BASE = import.meta.env.VITE_API_URL ?? '';

// Re-export for convenience so callers only need to import from authService.
export { AuthError };
export type { AuthErrorCode } from './authErrors';

// ---------------------------------------------------------------------------
// Authenticated fetch helper
// ---------------------------------------------------------------------------

/**
 * authFetch — authenticated wrapper around fetch().
 *
 * Behaviour:
 *   1. Attaches the current access token as `Authorization: Bearer <token>`.
 *   2. If the response is 401, attempts a single silent token refresh.
 *   3. On successful refresh, retries the original request once.
 *   4. If refresh also fails (401), throws AuthError(TOKEN_REVOKED) so the
 *      caller can clear tokens and redirect to /login.
 *
 * CSRF (cookie mode):
 *   When the app migrates to HTTP-only cookies, pass credentials: 'include'
 *   and add the CSRF token header here (read from the csrf_token cookie).
 *
 * REAL: uncomment and adjust once the backend is live.
 */
export async function authFetch(input: RequestInfo, init: RequestInit = {}): Promise<Response> {
  const accessToken = getAccessToken();
  const headers = new Headers(init.headers);
  if (accessToken) headers.set('Authorization', `Bearer ${accessToken}`);

  const response = await fetch(input, { ...init, headers, credentials: 'include' });

  if (response.status !== 401) return response;

  // Access token rejected — attempt one silent refresh.
  const session = loadStoredSession();
  if (!session) throw new AuthError('Session expired. Please sign in again.', 'TOKEN_REVOKED');

  let newTokens: AuthTokens;
  try {
    newTokens = await refreshTokens(session.refreshToken);
  } catch {
    throw new AuthError('Session expired. Please sign in again.', 'TOKEN_REVOKED');
  }

  const persist = isPersistEnabled();
  saveTokens(newTokens, persist);

  // Retry original request with the fresh access token.
  headers.set('Authorization', `Bearer ${newTokens.accessToken}`);
  return fetch(input, { ...init, headers, credentials: 'include' });
}

// ---------------------------------------------------------------------------
// Public auth API
// ---------------------------------------------------------------------------

/**
 * Authenticate the user.
 *
 * 401 → generic invalid credentials (backend does not differentiate email vs password).
 * 429 → rate limited.
 * 422 → validation error on fields (backend returns { code, message }).
 */
export async function login(credentials: LoginCredentials): Promise<LoginResponse> {
  const res = await fetch(`${API_BASE}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      email: credentials.email,
      password: credentials.password,
    }),
    credentials: 'include',
  });

  if (res.status === 429) throw new AuthError('Too many attempts. Please wait.', 'RATE_LIMITED');
  if (res.status === 401 || res.status === 403)
    throw new AuthError('Incorrect email or password.', 'INVALID_CREDENTIALS');
  if (!res.ok) throw new AuthError('Login failed. Please try again.', 'UNKNOWN');

  const dto = await res.json();
  return {
    user: mapUserAuthDtoToAuthUser(dto),
    tokens: mapUserAuthDtoToAuthTokens(dto),
  };
}

/**
 * Exchange a refresh token for a new access/refresh pair (silent refresh).
 *
 * On AuthError(TOKEN_REVOKED): caller must clear tokens and redirect to /login.
 */
export async function refreshTokens(refreshToken: string): Promise<AuthTokens> {
  const res = await fetch(`${API_BASE}/api/auth/refresh`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ refreshToken }),
    credentials: 'include',
  });
  if (!res.ok) throw new AuthError('Session expired. Please sign in again.', 'TOKEN_REVOKED');
  const dto = await res.json();
  return mapRefreshDtoToAuthTokens(dto);
}

/**
 * Revoke the refresh token on the backend (single-device logout).
 * authFetch adds the access token automatically in the Authorization header.
 * Silently ignores server errors — caller still clears local storage.
 */
export async function logout(refreshToken: string): Promise<void> {
  try {
    await authFetch(`${API_BASE}/api/auth/logout`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ refreshToken }),
    });
  } catch {
    // Non-fatal — the refresh token expires naturally after 7 days.
  }
}

/**
 * Fetch the authenticated user's profile from GET /api/auth/me.
 * Used on mount to rehydrate user state after a silent token refresh.
 */
export async function me(): Promise<AuthUser> {
  const res = await authFetch(`${API_BASE}/api/auth/me`);
  if (!res.ok) throw new AuthError('Failed to load user profile.', 'UNKNOWN');
  const dto = await res.json() as {
    id: number; email: string; firstName: string; lastName: string;
    role: string; emailVerified: boolean;
  };
  return mapMeDtoToAuthUser(dto);
}

/**
 * Register a new user account.
 *
 * Backend enforces email uniqueness transactionally.
 * 409 → duplicate email.
 * 400/422 → validation error.
 */
export async function register(payload: RegisterPayload): Promise<RegisterResponse> {
  // Split the display name into firstName / lastName for the backend DTO.
  const [firstName = '', ...lastParts] = payload.name.trim().split(' ');
  const lastName = lastParts.join(' ') || firstName; // fallback: repeat first if single token

  const res = await fetch(`${API_BASE}/api/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      email: payload.email,
      password: payload.password,
      firstName,
      lastName,
      role: payload.role,
      termsAccepted: payload.termsAccepted,
    }),
    credentials: 'include',
  });

  if (res.status === 409)
    throw new AuthError('An account with this email already exists.', 'DUPLICATE_EMAIL');
  if (res.status === 400 || res.status === 422) {
    const body = await res.json().catch(() => ({}));
    throw new AuthError(body?.message ?? 'Registration failed. Please try again.', 'VALIDATION_ERROR');
  }
  if (!res.ok) throw new AuthError('Registration failed. Please try again.', 'UNKNOWN');

  const dto = await res.json();
  return {
    user: mapUserAuthDtoToAuthUser(dto),
    tokens: mapUserAuthDtoToAuthTokens(dto),
  };
}

/**
 * Request a password reset link for the given email address.
 *
 * Always shows the same success message regardless of backend response to
 * prevent email-enumeration attacks.
 */
export async function forgotPassword(email: string): Promise<void> {
  await fetch(`${API_BASE}/api/auth/forgot-password`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email }),
    credentials: 'include',
  });
  // Intentionally ignore response status — always show generic success message.
}

/**
 * Complete a password reset using the one-time token from the email link.
 *
 * 400 → token expired or already used.
 */
export async function resetPassword(token: string, newPassword: string): Promise<void> {
  const res = await fetch(`${API_BASE}/api/auth/reset-password`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ token, newPassword }),
    credentials: 'include',
  });
  if (res.status === 400)
    throw new AuthError('Reset link has expired or already been used.', 'TOKEN_EXPIRED');
  if (!res.ok)
    throw new AuthError('Password reset failed. Please try again.', 'UNKNOWN');
}

/**
 * Verify an email address using the token from the verification email link.
 *
 * Called automatically on mount when a ?token= param is present in the URL.
 * Security: never expose whether a token was found vs expired in the UI;
 * always show the same generic "invalid or expired" message.
 *
 * REAL: replace mock body with:
 *   const res = await fetch('/api/auth/verify-email', {
 *     method: 'POST',
 *     headers: { 'Content-Type': 'application/json' },
 *     body: JSON.stringify({ token }),
 *     credentials: 'include',
 *   });
 *   if (res.status === 400) {
 *     const { code } = await res.json().catch(() => ({}));
 *     if (code === 'TOKEN_EXPIRED') throw new AuthError('Verification link has expired.', 'TOKEN_EXPIRED');
 *     throw new AuthError('Verification link is invalid or has already been used.', 'INVALID_TOKEN');
 *   }
 *   if (!res.ok) throw new AuthError('Verification failed. Please try again.', 'UNKNOWN');
 */
export async function verifyEmail(_token: string): Promise<void> {
  await new Promise((r) => setTimeout(r, 700));
}

/**
 * Request a new verification email for the given address.
 *
 * Security: always responds without indicating whether the email is registered.
 * This prevents email-enumeration attacks.
 *
 * REAL: replace mock body with:
 *   const res = await fetch('/api/auth/resend-verification', {
 *     method: 'POST',
 *     headers: { 'Content-Type': 'application/json' },
 *     body: JSON.stringify({ email }),
 *     credentials: 'include',
 *   });
 *   if (res.status === 429) throw new AuthError('Too many attempts. Please wait.', 'RATE_LIMITED');
 *   // Ignore all other response codes — always show the generic success message.
 */
export async function resendVerification(_email: string): Promise<void> {
  await new Promise((r) => setTimeout(r, 700));
}
