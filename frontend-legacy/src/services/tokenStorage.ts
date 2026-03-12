/**
 * tokenStorage — centralised token management.
 *
 * Access-token strategy (defence-in-depth):
 *   Access tokens are held in a module-level variable ONLY — they are NEVER
 *   written to localStorage or sessionStorage. An injected XSS script
 *   cannot read a named Storage key; it would need to call this module's
 *   exported function, which is significantly harder in a bundled app.
 *   A page reload clears the in-memory token; useAuth's mount effect
 *   silently restores it via the refresh-token flow.
 *
 * Refresh-token strategy:
 *   rememberMe=true  → localStorage  (survives tab close)
 *   rememberMe=false → sessionStorage (cleared on tab close)
 *   expiresAt (ISO-8601, access-token expiry) is stored alongside the
 *   refresh token so a proactive refresh can be scheduled without
 *   decoding the JWT client-side.
 *
 * If the backend switches to HTTP-only cookies (ideal path):
 *   1. Set-Cookie: access_token=...; HttpOnly; Secure; SameSite=Strict
 *   2. Set-Cookie: refresh_token=...; HttpOnly; Secure; SameSite=Strict; Path=/api/auth/refresh
 *   3. Add CSRF protection (synchronizer-token pattern or SameSite=Strict).
 *   4. Add credentials: 'include' to all fetch calls.
 *   5. Delete this file — the browser manages cookies transparently.
 */

import type { AuthTokens } from '../types';

// ---------------------------------------------------------------------------
// In-memory access-token store (never persisted)
// ---------------------------------------------------------------------------

let _accessToken: string | null = null;

// ---------------------------------------------------------------------------
// Storage keys
// ---------------------------------------------------------------------------

const REFRESH_KEY = 'sp_rt';
const EXPIRES_KEY = 'sp_exp'; // ISO-8601 access-token expiry
const PERSIST_KEY = 'sp_persist';

// ---------------------------------------------------------------------------
// Internal helpers
// ---------------------------------------------------------------------------

function getRefreshStore(): Storage {
  return isPersistEnabled() ? localStorage : sessionStorage;
}

// ---------------------------------------------------------------------------
// Public API
// ---------------------------------------------------------------------------

/**
 * Persist tokens after a successful login or silent token refresh.
 * Access token → memory only.
 * Refresh token + expiresAt → sessionStorage (or localStorage when persist=true).
 */
export function saveTokens(tokens: AuthTokens, persist = false): void {
  _accessToken = tokens.accessToken;
  const store = persist ? localStorage : sessionStorage;
  store.setItem(REFRESH_KEY, tokens.refreshToken);
  store.setItem(EXPIRES_KEY, tokens.expiresAt);
  if (persist) {
    localStorage.setItem(PERSIST_KEY, '1');
  } else {
    localStorage.removeItem(PERSIST_KEY);
  }
}

/**
 * Returns the in-memory access token, or null after a page reload.
 * Callers should check isAccessTokenValid() before using this value.
 */
export function getAccessToken(): string | null {
  return _accessToken;
}

/**
 * Overwrite the in-memory access token.
 * Called internally after a successful silent refresh.
 */
export function setAccessToken(token: string): void {
  _accessToken = token;
}

/**
 * Load the refresh token and access-token expiry from storage.
 * Returns null if no session exists (no prior login or storage cleared).
 * After a page reload, _accessToken is null but this may still return a
 * value — useAuth uses that to trigger a silent refresh.
 */
export function loadStoredSession(): { refreshToken: string; expiresAt: string } | null {
  const store = getRefreshStore();
  const refreshToken = store.getItem(REFRESH_KEY);
  const expiresAt = store.getItem(EXPIRES_KEY);
  if (!refreshToken || !expiresAt) return null;
  return { refreshToken, expiresAt };
}

/**
 * Returns true if a refresh token is present in storage.
 * Use in useAuth's mount effect to decide whether to attempt a silent
 * refresh before declaring the user unauthenticated.
 */
export function hasStoredSession(): boolean {
  return loadStoredSession() !== null;
}

/**
 * Remove all token data from memory and both storage locations.
 * Call on logout or when a refresh attempt returns 401/403.
 */
export function clearTokens(): void {
  _accessToken = null;
  [localStorage, sessionStorage].forEach((store) => {
    store.removeItem(REFRESH_KEY);
    store.removeItem(EXPIRES_KEY);
  });
  localStorage.removeItem(PERSIST_KEY);
}

/**
 * Returns true if the in-memory access token exists and has not expired.
 * Uses the stored expiresAt with a 60-second buffer for clock skew.
 * Returns false after a page reload (access token is lost from memory).
 */
export function isAccessTokenValid(): boolean {
  if (!_accessToken) return false;
  const session = loadStoredSession();
  if (!session) return false;
  return Date.now() < new Date(session.expiresAt).getTime() - 60_000;
}

/**
 * Returns true if the user chose "remember me" and the session should
 * survive tab/browser close.
 * This is the only public path to read the sp_persist flag; no other
 * module should call localStorage.getItem('sp_persist') directly.
 */
export function isPersistEnabled(): boolean {
  if (typeof window === 'undefined') return false;
  return window.localStorage.getItem(PERSIST_KEY) === '1';
}

/**
 * Write or clear the sp_persist flag.
 * Called by saveTokens; exposed here so a future settings page can let
 * the user change the preference without a full re-login.
 */
export function setPersistEnabled(enabled: boolean): void {
  if (typeof window === 'undefined') return;
  if (enabled) {
    window.localStorage.setItem(PERSIST_KEY, '1');
  } else {
    window.localStorage.removeItem(PERSIST_KEY);
  }
}
