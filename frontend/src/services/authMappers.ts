/**
 * authMappers — translates raw backend DTOs into frontend domain types.
 *
 * This is the single place where Java field names are mapped to TypeScript
 * field names, and where type conversions (Long→string, seconds→ISO-8601)
 * are performed. No other file should contain this logic.
 *
 * When the real backend is connected, import these functions in authService.ts
 * and call them on the raw fetch() response before returning to the caller.
 */

import type { AuthUser, AuthTokens } from '../types';

// ---------------------------------------------------------------------------
// Raw DTO shapes — mirror the Java classes exactly (field names and types).
// These are NOT exported as part of the app's domain; they exist only as
// input types for the mapping functions below.
// ---------------------------------------------------------------------------

/**
 * Raw shape of POST /api/auth/login and POST /api/auth/register responses.
 * Mirrors com.sichrplace.backend.dto.UserAuthDto.
 */
interface UserAuthDto {
  id: number;          // Java Long — serialised as JSON number
  email: string;
  firstName: string;
  lastName: string;
  role: string;        // 'APPLICANT' | 'LANDLORD' | 'ADMIN' | 'VIEWER'
  accessToken: string;
  refreshToken: string;
  expiresIn: number;   // seconds until accessToken expiry
}

/**
 * Raw shape of POST /api/auth/refresh 200 response.
 * Backend returns only the new token pair, not the full user profile.
 */
interface RefreshTokenDto {
  accessToken: string;
  refreshToken: string;
  expiresIn: number;   // seconds
}

// ---------------------------------------------------------------------------
// Mapping functions
// ---------------------------------------------------------------------------

/**
 * Build an AuthUser from a login/register response DTO.
 *
 * ID is normalised to string — all frontend code treats IDs as opaque strings.
 * name is the legacy combined field kept for backward compatibility with
 * existing UI components; migrate individual components to firstName/lastName
 * over time.
 * emailVerified defaults to false because UserAuthDto does not carry that
 * field. Rehydrate the real value from GET /api/auth/me once that endpoint
 * is live.
 */
export function mapUserAuthDtoToAuthUser(dto: UserAuthDto): AuthUser {
  const name = `${dto.firstName} ${dto.lastName}`.trim();
  // Compatibility shim: backend issued 'APPLICANT' before TENANT was canonical.
  // Remove this shim after one release cycle (all sessions expired).
  const role = (dto.role === 'APPLICANT' ? 'TENANT' : dto.role) as AuthUser['role'];
  return {
    id: String(dto.id),
    email: dto.email,
    firstName: dto.firstName,
    lastName: dto.lastName,
    name,
    role,
    emailVerified: false, // Not in UserAuthDto; populated by mapMeDtoToAuthUser.
  };
}

/**
 * Build an AuthTokens from a login/register response DTO.
 *
 * expiresIn (duration in seconds) is converted to expiresAt (absolute
 * ISO-8601 timestamp) so the rest of the app never has to do that maths.
 */
export function mapUserAuthDtoToAuthTokens(dto: UserAuthDto): AuthTokens {
  const expiresAt = new Date(Date.now() + dto.expiresIn * 1000).toISOString();
  return {
    accessToken: dto.accessToken,
    refreshToken: dto.refreshToken,
    expiresAt,
  };
}

/**
 * Build an AuthTokens from a silent-refresh response DTO.
 * Identical conversion to the login mapper; kept separate so caller intent
 * is explicit and the two paths can diverge independently if needed.
 */
export function mapRefreshDtoToAuthTokens(dto: RefreshTokenDto): AuthTokens {
  const expiresAt = new Date(Date.now() + dto.expiresIn * 1000).toISOString();
  return {
    accessToken: dto.accessToken,
    refreshToken: dto.refreshToken,
    expiresAt,
  };
}

/**
 * Raw shape of GET /api/auth/me response.
 * Mirrors com.sichrplace.backend.dto.MeDto.
 */
interface MeDto {
  id: number;
  email: string;
  firstName: string;
  lastName: string;
  role: string;
  emailVerified: boolean;
}

/**
 * Build an AuthUser from the GET /api/auth/me response.
 * This is the authoritative source for the user profile after session restore;
 * unlike mapUserAuthDtoToAuthUser, emailVerified is correctly populated here.
 */
export function mapMeDtoToAuthUser(dto: MeDto): AuthUser {
  const name = `${dto.firstName} ${dto.lastName}`.trim();
  // Compatibility shim: remove after one release cycle.
  const role = (dto.role === 'APPLICANT' ? 'TENANT' : dto.role) as AuthUser['role'];
  return {
    id: String(dto.id),
    email: dto.email,
    firstName: dto.firstName,
    lastName: dto.lastName,
    name,
    role,
    emailVerified: dto.emailVerified,
  };
}
