# Auth: Abuse Resistance + Integration Spec

This document is the planning spec for hardening the authentication system
against abuse, aligning roles end-to-end, and ensuring business flows
(viewing, booking, payments) honour the new auth guarantees.

Each item is labelled by section number; all code changes should reference
the section number in their commit message or PR description.

---

## Part 1 — Abuse Resistance & Monitoring

### 1.1 Login abuse protection

**What to add**

Entity: `LoginAttempt`
- Table: `login_attempts`
- Fields:
  - `Long id` (auto-increment PK)
  - `String emailOrUserId` — email OR stringified userId, never both; avoids
    storing PII that allows correlation
  - `String ipHash` — SHA-256 of the raw IP with a fixed per-instance salt
    (prevents reversing IPs, satisfies GDPR minimisation)
  - `Instant createdAt`
  - `boolean success`

Service interface additions:

```
void recordLoginAttempt(String emailOrUserId, String ipHash, boolean success);
boolean isLocked(String emailOrUserId, String ipHash);
```

Config properties (`application.yml` under `app.security.login`):

```yaml
app:
  security:
    login:
      max-failures-per-email: 10
      max-failures-per-ip: 30
      window-minutes: 15
```

Endpoint change — `POST /api/auth/login`:
1. Hash the client IP with the per-instance salt.
2. Call `isLocked(email, ipHash)` before any password comparison.
   If locked: return `429 Too Many Requests` with generic body
   `{ "code": "RATE_LIMITED", "message": "Too many attempts. Please wait." }`.
   Never reveal which threshold was hit.
3. After the password comparison (success or failure): call
   `recordLoginAttempt(email, ipHash, success)`.

**Where it lives**
- `model/LoginAttempt.java`
- `repository/LoginAttemptRepository.java` — custom query:
  `countByEmailOrUserIdAndIpHashAndSuccessIsFalseAndCreatedAtAfter(String, String, Instant)`
- `service/LoginAttemptService.java` + `LoginAttemptServiceImpl.java`
- `UserServiceImpl.java` — wires the above into the `login()` method
- `application.yml` / `application-local.yml`

**How it is exercised**
- Every `POST /api/auth/login` call (successful or not)
- UI: the existing `LoginLayout` already surfaces `RATE_LIMITED` errors via
  `AuthError` — no frontend changes needed

---

### 1.2 Refresh abuse detection

**What to add**

Entity: `AuthIncident`
- Table: `auth_incidents`
- Fields:
  - `Long id`
  - `Long userId` (nullable — may be unknown if JWT is unparseable)
  - `String ipHash`
  - `String reason` (length 50): e.g. `INVALID_SIGNATURE`, `EXPIRED`, `REVOKED`,
    `WRONG_TYPE`, `UNKNOWN_TOKEN`
  - `Instant occurredAt`

Service interface additions (add to `RefreshTokenService`):

```
void recordIncident(Long userId, String ipHash, String reason);
```

`RefreshTokenServiceImpl` changes:
- In `rotate()`, on each failure path, call `recordIncident` before throwing.
- `JwtTokenProvider.validateToken()` already catches exceptions silently;
  add an overload `validateToken(String token, String ipHash)` that internally
  calls `recordIncident` on signature failures, logging `sessionId` (jti) if
  extractable, never the raw token.

Metric exposure (Micrometer — already on Spring Boot classpath):
- In `RefreshTokenServiceImpl`, inject `MeterRegistry` and increment:

```java
meterRegistry.counter("auth.refresh.failures", "reason", reason).increment();
```

- Counter names must use tag `reason` matching the values above.
- No Prometheus scrape configuration is required now; the counter is
  automatically exposed on `/actuator/metrics/auth.refresh.failures`
  and picked up by any Micrometer registry bound at runtime.

**Where it lives**
- `model/AuthIncident.java`
- `repository/AuthIncidentRepository.java`
- `service/RefreshTokenService.java` (interface addition)
- `service/RefreshTokenServiceImpl.java` (implementation)
- `security/JwtTokenProvider.java` (optional overload)

**How it is exercised**
- Every `POST /api/auth/refresh` failure path

---

### 1.3 Password reset abuse protection

**What to add**

Config property:

```yaml
app:
  security:
    password-reset:
      max-active-tokens-per-user: 3
```

In `UserServiceImpl.forgotPassword()`:
1. Before creating a new `PasswordResetToken`, query:
   `passwordResetTokenRepository.countByUserAndUsedAtIsNullAndExpiresAtAfter(userId, now)`
2. If count >= `max-active-tokens-per-user`, do not create a new token;
   return the same success message silently (prevents token flooding).
3. Record the request via `LoginAttemptService.recordLoginAttempt(email, ipHash, true)`
   so reset requests are visible in the same monitoring table as login attempts.

**Where it lives**
- `UserServiceImpl.java` — `forgotPassword()` method
- `PasswordResetTokenRepository.java` — count query
- `application.yml`

**How it is exercised**
- Every `POST /api/auth/forgot-password` call

---

## Part 2 — Role & Authorization Alignment

### 2.1 Canonical roles

**Backend**
- `User.UserRole` enum is canonical: `{ ADMIN, LANDLORD, TENANT }`.
- `APPLICANT` never existed in the Java enum and must not be added.
- No Java changes required.

**Frontend**
- `AuthUser['role']` must be changed to `'ADMIN' | 'LANDLORD' | 'TENANT'`.
- `APPLICANT` is removed from the type union.
- `VIEWER` is also removed (no backend equivalent; was speculative).
- Deprecation map for any existing stored sessions:
  - On `mapMeDtoToAuthUser`, if `dto.role === 'APPLICANT'` (legacy session
    before migration), silently map to `'TENANT'`. Remove after one release.
- `RegisterPayload.role` changes to `'TENANT' | 'LANDLORD'`.
- Mock users: replace `role: 'APPLICANT'` with `role: 'TENANT'`
  and add a `// @deprecated` comment; remove mock users once real auth is
  100% wired.

**Files changed**
- `src/types/domain.ts` — `AuthUser.role`, `RegisterPayload.role`
- `src/services/authMappers.ts` — legacy APPLICANT → TENANT shim
- `src/services/authService.ts` — mock user records
- `src/pages/LoginPage.tsx` — `destinations` map key
- `src/App.tsx` — `requiredRole="TENANT"` on `/dashboard/applicant`

---

### 2.2 Route → role matrix

| Frontend route           | requiredRole  | Backend resource prefix       | @PreAuthorize / SecurityConfig |
|--------------------------|---------------|-------------------------------|-------------------------------|
| `/dashboard/applicant`   | `TENANT`      | `/api/viewings/**` (own)      | `hasRole('TENANT')`           |
|                          |               | `/api/bookings/**` (own)      | `hasRole('TENANT')`           |
| `/dashboard/landlord`    | `LANDLORD`    | `/api/listings/**` (own)      | `hasRole('LANDLORD')`         |
|                          |               | `/api/viewings/listing/**`    | `hasRole('LANDLORD')`         |
| `/dashboard/admin`       | `ADMIN`       | `/api/admin/**`               | `hasRole('ADMIN')`            |
| `/privacy-settings`      | (authenticated)| `/api/gdpr/**`               | `authenticated()`             |
| any other protected page | (authenticated)| varies                       | `authenticated()`             |

**Current gap**: `SecurityConfig` already has `.requestMatchers("/api/admin/**").hasRole("ADMIN")`.
Tenant and landlord paths do not yet exist as dedicated prefixes — they will be
added as 3.1 and 3.2 are implemented.

---

## Part 3 — Viewing / Booking / Payments + Auth

### 3.1 Viewing requests

**Contract**
- Only `TENANT` may create a viewing request.
- Only the `LANDLORD` who owns the listing (or `ADMIN`) may read and respond.
- Tenant ID is derived from the JWT `sub` claim, never from the request body.

**Backend endpoint signatures**

```java
// POST /api/viewings
// Body: { apartmentId: Long, proposedDateTime: Instant, message: String }
// Auth: TENANT (derives tenantId from JWT sub)
@PostMapping
@PreAuthorize("hasRole('TENANT')")
ResponseEntity<ViewingRequestDto> createViewing(
    @Valid @RequestBody CreateViewingRequest body,
    Authentication auth);

// GET /api/viewings/my-requests
// Auth: TENANT
@GetMapping("/my-requests")
@PreAuthorize("hasRole('TENANT')")
ResponseEntity<List<ViewingRequestDto>> getMyRequests(Authentication auth);

// GET /api/viewings/listing/{apartmentId}
// Auth: LANDLORD who owns the listing, OR ADMIN
@GetMapping("/listing/{apartmentId}")
@PreAuthorize("hasRole('LANDLORD') or hasRole('ADMIN')")
ResponseEntity<List<ViewingRequestDto>> getListingRequests(
    @PathVariable Long apartmentId,
    Authentication auth);
// Service must verify LANDLORD owns apartmentId; ADMIN is unrestricted.
```

**Frontend**
- `useViewingRequestsTenant()` — calls `GET /api/viewings/my-requests` via
  `authFetch`. Never accepts a tenantId prop; derives identity from context.
- `useViewingRequestsLandlord(apartmentId)` — calls
  `GET /api/viewings/listing/{apartmentId}` via `authFetch`.
- Neither hook has a `userId` or `tenantId` parameter in its public API.

**Files**
- `controller/ViewingRequestController.java` (new or existing)
- `service/ViewingRequestService.java`
- `src/hooks/useViewingRequestsTenant.ts` (new)
- `src/hooks/useViewingRequestsLandlord.ts` (new)

---

### 3.2 Booking applications

**Contract**
- Identical pattern to 3.1: `TENANT` submits, `LANDLORD`/`ADMIN` reviews.
- `applicantId` field in `BookingRequest` (domain.ts) is populated by the
  backend from JWT, never accepted from the client request body.

**Backend**
- All booking controller methods that currently accept an explicit `userId`
  or `tenantId` in the request body must be changed to extract it from
  `Authentication.getPrincipal()`.
- `BookingRequest.applicantId` in the request DTO must be removed (or
  `@JsonIgnore`-d) so clients cannot impersonate other tenants.

**Frontend**
- `AuthContext` (via `useAuth().user`) is the only source of tenant identity.
- No component may pass `user.id` or any userId manually into a service call
  that reaches the backend; identity is carried by the JWT in the
  `Authorization` header.

**Files**
- `controller/BookingController.java`
- `dto/CreateBookingRequest.java` — remove explicit userId field
- Components calling booking services — audit for any `userId` prop pass-through

---

### 3.3 Payment authorization matrix

| Actor    | Can access                                              | Backend enforcement                        |
|----------|---------------------------------------------------------|--------------------------------------------|
| ADMIN    | All payments (`GET /api/admin/payments`)                | `hasRole('ADMIN')` in SecurityConfig       |
| TENANT   | Own payments only (`GET /api/payments?userId=JWT.sub`)  | Service filters by JWT sub, ignores param  |
| LANDLORD | Payments for own listings only (`GET /api/payments/landlord`) | Service joins listing ownership       |

**Rules**
- `GET /api/admin/payments` must never accept a `userId` query param for
  filtering; it returns all payments. Filtering is a presentation concern.
- `GET /api/payments` (tenant): backend ignores any `userId` param and always
  uses JWT `sub`. The frontend must not pass a userId query param.
- `GET /api/payments/landlord`: backend derives landlordId from JWT `sub` and
  returns only payments linked to listings owned by that landlord.

---

## Part 4 — Operational Checks

### 4.1 Health & readiness

**What to add**

Spring Boot health indicator `AuthHealthIndicator` (`component/health/`):
- Checks:
  1. `app.jwtSecret` is present and length >= 32 bytes.
  2. `RefreshTokenRepository` is reachable (lightweight `count()` query).
- Reports `UP` / `DOWN` under component name `"auth"` in
  `/actuator/health/auth`.

Config to enable the component:

```yaml
management:
  health:
    components:
      auth:
        enabled: true
```

**Where it lives**
- `config/health/AuthHealthIndicator.java`

---

### 4.2 Logging & PII policy

**Policy (enforced by code review)**

These values must never appear in any log line at any log level:
- Raw JWT access or refresh tokens (any string matching `eyJ...`)
- Password reset tokens
- Passwords or password hashes
- Full email addresses in WARN/ERROR unless the log level is explicitly
  approved and the log destination is access-controlled

**Permitted logging for auth events**

```
// OK
log.info("Login successful userId={}, role={}", userId, role);
log.warn("Token rotation failed sessionId={} reason={}", sessionId, reason);
log.info("Session revoked id={} reason={}", sessionId, reason);

// NOT OK
log.info("Reset token: {}", plainToken);           // exposes reset token
log.warn("JWT: {}", token);                        // exposes raw JWT
log.info("Password: {}", plainPassword);           // obvious
```

**Implementation checklist**
- `JwtTokenProvider.validateToken()` — log only jti (sessionId) on failure,
  never the token string.
- `RefreshTokenServiceImpl.rotate()` — already logs sessionId; ensure no
  path logs the raw token.
- `UserServiceImpl.forgotPassword()` — already patched (Phase 6); re-confirm
  on each future change.

---

### 4.3 Runbook

**RB-01: Refresh token theft suspected**

1. Call `POST /api/admin/sessions/{userId}/revoke-all` (ADMIN endpoint,
   to be added under `/api/admin/`).
   Backend: `refreshTokenService.revokeAllForUser(userId, "FORCED_LOGOUT")`.
2. This immediately invalidates all active sessions for the user on the
   next refresh attempt (existing access tokens live for up to 15 min — the AT TTL).
3. Optionally force a password reset:
   Call `POST /api/admin/users/{userId}/force-password-reset`.
   Backend sends a reset email and calls `revokeAllByUserId(userId, "PASSWORD_RESET")`.
4. Monitor `auth_incidents` table for further refresh failures from the
   same `ipHash` range.

**RB-02: Disable login temporarily**

Option A — feature flag in config (preferred):

```yaml
app:
  security:
    login:
      enabled: false   # returns 503 immediately before any DB call
```

`UserServiceImpl.login()` reads this flag from `@Value`; if false, throws
a typed exception that produces `503 Service Unavailable` with body
`{ "code": "AUTH_DISABLED", "message": "Login is temporarily unavailable." }`.

Option B — Spring Security permit blackout:
Redeploy with `SecurityConfig` changed to `.anyRequest().denyAll()` on
`/api/auth/login`. Higher blast radius; use only in emergency.

**RB-03: Elevated refresh failure rate**

1. Query `/actuator/metrics/auth.refresh.failures` for current counter values
   by `reason` tag.
2. If `REVOKED` spikes: token theft or reuse attack in progress.
   Identify affected `userId`s from `auth_incidents` and execute RB-01.
3. If `EXPIRED` spikes: likely a client-side bug not refreshing in time.
   Check frontend proactive-refresh timer (2 min before expiry).
4. If `INVALID_SIGNATURE` spikes: possible JWT secret rotation issue or
   active forgery attempt. Rotate the secret and invalidate all sessions via
   a bulk `revokeAllByUserId` sweep.

---

## Migration: APPLICANT → TENANT

This is a one-release migration, not a deprecation cycle.

| Layer          | Before                  | After                  |
|----------------|-------------------------|------------------------|
| Java enum      | `UserRole.TENANT`       | no change (already correct) |
| TS `AuthUser`  | `'APPLICANT'`           | `'TENANT'`             |
| TS `RegisterPayload` | `'APPLICANT'`     | `'TENANT'`             |
| `App.tsx` route guard | `requiredRole="APPLICANT"` | `requiredRole="TENANT"` |
| `LoginPage.tsx` redirect map | `APPLICANT:` | `TENANT:`         |
| Mock users     | `role: 'APPLICANT'`     | `role: 'TENANT'` (legacy key removed) |
| `authMappers.ts` shim | — | map `dto.role === 'APPLICANT'` → `'TENANT'` (remove after one release) |

URL `/dashboard/applicant` is intentionally preserved. Only the role string changes.
