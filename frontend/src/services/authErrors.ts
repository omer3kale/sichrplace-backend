/**
 * Typed auth error codes.
 *
 * HTTP status → code mapping:
 *   401   → INVALID_CREDENTIALS   (wrong email/password or expired token)
 *   409   → DUPLICATE_EMAIL       (email already registered)
 *   422   → VALIDATION_ERROR      (backend rejected a field value)
 *   429   → RATE_LIMITED          (too many attempts — backend enforces)
 *   503+  → NETWORK_ERROR         (server unreachable / timeout)
 *   other → UNKNOWN
 *
 * Token-specific codes:
 *   TOKEN_EXPIRED  → access token expired; client should attempt a refresh
 *   TOKEN_REVOKED  → refresh token invalidated; client must re-authenticate
 *   INVALID_TOKEN  → email-verification or other one-use token is invalid/not found
 */
export type AuthErrorCode =
  | 'INVALID_CREDENTIALS'
  | 'DUPLICATE_EMAIL'
  | 'RATE_LIMITED'
  | 'TOKEN_EXPIRED'
  | 'TOKEN_REVOKED'
  | 'INVALID_TOKEN'
  | 'VALIDATION_ERROR'
  | 'NETWORK_ERROR'
  | 'UNKNOWN';

/**
 * AuthError — typed error thrown by authService functions.
 *
 * Usage in UI components:
 *   } catch (err) {
 *     if (err instanceof AuthError) {
 *       switch (err.code) {
 *         case 'DUPLICATE_EMAIL': ...
 *         case 'RATE_LIMITED':    ...
 *         default:                showGenericError(err.message);
 *       }
 *     } else {
 *       showGenericError('Something went wrong. Please try again.');
 *     }
 *   }
 *
 * The code field lets the UI show the right message without relying on
 * string matching against server error messages (which may change).
 */
export class AuthError extends Error {
  readonly code: AuthErrorCode;

  constructor(message: string, code: AuthErrorCode = 'UNKNOWN') {
    super(message);
    this.name = 'AuthError';
    this.code = code;
    // Restore prototype chain so instanceof works correctly after transpilation.
    Object.setPrototypeOf(this, AuthError.prototype);
  }
}
