# SichrPlace React Frontend — Comprehensive Architectural Audit

**Audit Date:** March 24, 2026  
**Location:** `/Users/omeruckale/sichrplace-backend/react-frontend`  
**Status:** ⚠️ **Partial Implementation** — Core auth/UI only; most features mocked/incomplete

---

## Executive Summary

The React frontend is a **lightweight, partially-implemented SPA** serving as a modern replacement for the legacy vanilla HTML/JavaScript frontend. It implements:
- ✅ Authentication (UI layer only — mocked API calls)
- ✅ Routing structure (15 pages)
- ✅ Dashboard layouts (Admin, Applicant, Landlord)
- ⚠️ **Mock data only** — NO real API integration yet
- ❌ Missing entirely: Apartments search, booking, messaging, reviews, viewing requests, payments

---

## 1. React Architecture

### Framework Setup
| Component | Details |
|-----------|---------|
| **React Version** | 18.3.1 |
| **Build Tool** | Vite 5.2.0 |
| **TypeScript** | 5.4.5 (strict mode enabled) |
| **Package Manager** | npm |
| **Module Resolution** | ES2020 |
| **JSX** | React 18 new JSX transform (no `React` import needed) |

### Build Configuration
```bash
npm run dev      # Vite dev server (hot reload)
npm run build    # TypeScript check + Vite build → dist/
npm run preview  # Preview production build locally
npm run lint     # tsc --noEmit (type checking only)
```

**⚠️ No test runner configured** — no Jest, Vitest, or similar.

### Directory Structure (131 files total)
```
src/
├── pages/          (15 page components — thin wrappers)
├── components/     (58 component files)
│   ├── auth/       (10 files — auth forms)
│   ├── admin-dashboard/  (10 files)
│   ├── applicant-dashboard/  (7 files)
│   ├── landlord-dashboard/   (8 files)
│   ├── settings/   (1 file)
│   ├── static/     (6 files — informational pages)
│   └── header/footer/common (16 files)
├── hooks/          (19 custom hooks)
├── services/       (5 files — auth only)
├── contexts/       (1 file — AuthContext)
├── data/           (28 mock data files)
├── types/          (index.ts + domain.ts)
├── styles/         (index.css only)
└── [App.tsx, index.tsx]
```

---

## 2. Component Structure

### Page Components (15 total)

| Page | Purpose | Status |
|------|---------|--------|
| `LoginPage` | Authentication | ✅ Implemented |
| `RegisterPage` | User registration | ✅ Implemented |
| `ForgotPasswordPage` | Password reset flow | ✅ Implemented |
| `ResetPasswordPage` | Set new password | ✅ Implemented |
| `VerifyEmailPage` | Email verification UI | ✅ Implemented |
| `ApplicantDashboardPage` | Tenant dashboard | ⚠️ Layout only |
| `LandlordDashboardPage` | Property owner dashboard | ⚠️ Layout only |
| `AdminDashboardPage` | Admin overview | ⚠️ Layout only |
| `PrivacySettingsPage` | User privacy controls | ⚠️ Layout only |
| `AboutPage` | About SichrPlace | ✅ Implemented |
| `FaqPage` | FAQ content | ✅ Implemented |
| `CustomerServicePage` | Support page | ✅ Implemented |
| `PrivacyPolicyPage` | Privacy policy | ✅ Implemented |
| `TermsOfServicePage` | Terms of service | ✅ Implemented |
| `ScamStoriesPage` | Scam awareness | ✅ Implemented |

### Component Breakdown (58 total)

**Authorization & Auth Flows (10 files)**
- `LoginForm.tsx` — Email/password login with validation
- `RegisterForm.tsx` — Registration form
- `ForgotPasswordForm.tsx` — Request reset token
- `ResetPasswordForm.tsx` — Set new password
- `VerifyEmailLayout.tsx` — Email verification UI
- `*Layout.tsx` variants (5) — Layout wrappers with header/footer
- `ProtectedRoute.tsx` — Route guard component

**Dashboard Components (25 files)**
- **Admin (10 files):**
  - `AdminDashboardLayout.tsx` — Two-column layout
  - `AdminSidebar.tsx` — Navigation menu
  - `AdminAnalyticsSection.tsx` — Analytics placeholder
  - `AdminEmailManagementSection.tsx` — Email campaign UI
  - `AdminGdprSection.tsx` — GDPR request tracker
  - `AdminStatsCards.tsx` — KPI cards
  - `AdminPaymentsSection.tsx` — Revenue/transactions
  - `AdminPerformanceSection.tsx` — System metrics
  - `AdminTrustSafetySection.tsx` — Moderation/reports
  - `AdminOverviewHeader.tsx` — Top summary bar

- **Applicant (7 files):**
  - `ApplicantDashboardLayout.tsx`, `ApplicantSidebar.tsx`
  - `ApplicantApplicationsTable.tsx` — Viewing applications list
  - `ApplicantProfileSection.tsx` — User profile
  - `ApplicantStatsCards.tsx` — Stats display
  - `ApplicantTasksWidget.tsx` — To-do list
  - `ApplicantMessagesWidget.tsx` — Unread messages count

- **Landlord (8 files):**
  - `LandlordDashboardLayout.tsx`, `LandlordSidebar.tsx`
  - `LandlordListingsTable.tsx` — Properties list
  - `LandlordApplicationsWidget.tsx` — Applications received
  - `LandlordProfileSection.tsx` — Profile info
  - `LandlordStatsCards.tsx` — Key metrics
  - `LandlordTasksWidget.tsx` — Tasks
  - `LandlordMessagesWidget.tsx` — Conversations

**Static & Promotional (16 files)**
- `Header.tsx` — Navigation bar
- `Footer.tsx` — Footer with links
- `Hero.tsx`, `HowItWorks.tsx`, `Features.tsx` — Landing page sections
- `Slider.tsx`, `SlideMarketplace.tsx`, `SlideScamStories.tsx`, etc. — Carousel components
- `Testimonials.tsx`, `Feedback.tsx`, `QuickTips.tsx` — Social proof widgets
- `CustomerServiceFaq.tsx` — FAQ inline component
- `PrivacySettingsLayout.tsx` — Privacy controls

**⚠️ All dashboard tables/widgets render mock data only** — no real API calls.

---

## 3. Routing

### React Router DOM (v7.13.1)

**Routing Setup (App.tsx):**
```typescript
<BrowserRouter>
  <AuthProvider>
    <Routes>
      <Route path="/" element={<LandingPage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      { /* ... auth pages ... */ }
      <Route
        path="/applicant/dashboard"
        element={<ProtectedRoute><ApplicantDashboardPage /></ProtectedRoute>}
      />
      <Route
        path="/landlord/dashboard"
        element={<ProtectedRoute><LandlordDashboardPage /></ProtectedRoute>}
      />
      <Route
        path="/admin/dashboard"
        element={<ProtectedRoute><AdminDashboardPage /></ProtectedRoute>}
      />
      { /* ... static pages ... */ }
    </Routes>
  </AuthProvider>
</BrowserRouter>
```

**Routes Implemented (18 total):**
| Path | Component |
|------|-----------|
| `/` | Landing page (Hero, How It Works, etc.) |
| `/login` | Login form |
| `/register` | Registration form |
| `/forgot-password` | Password reset request |
| `/reset-password` | Password reset with token |
| `/verify-email` | Email verification |
| `/applicant/dashboard` | Tenant dashboard (protected) |
| `/landlord/dashboard` | Landlord dashboard (protected) |
| `/admin/dashboard` | Admin dashboard (protected) |
| `/privacy-settings` | Privacy controls |
| `/about` | About page |
| `/faq` | FAQ page |
| `/customer-service` | Support page |
| `/privacy-policy` | Privacy policy |
| `/terms-of-service` | Terms of service |
| `/scam-stories` | Scam awareness |

**Route Protection:**
- `ProtectedRoute` component wraps authenticated pages
- Redirects unauthenticated users to `/login`
- Checks `useAuth()` hook for `user !== null && status === 'authenticated'`

**⚠️ No role-based route guards** — any authenticated user can access `/admin/dashboard`

---

## 4. Feature Coverage

### Implemented Features (UI Only)

| Feature | Scope | Status | Notes |
|---------|-------|--------|-------|
| **Authentication** | Login, Register, Password Reset | ✅ UI complete | All API calls mocked |
| **Landing Page** | Hero, Features, How It Works | ✅ Complete | No dynamic content |
| **Dashboard Layouts** | 3 role-specific dashboards | ✅ Layouts done | Mock data only |
| **Navigation** | React Router setup, protected routes | ✅ Complete | No role guards |
| **Static Pages** | About, FAQ, Privacy, Terms | ✅ Complete | Content embedded |
| **Email Verification** | Flow UI | ✅ UI done | No backend call |

### Missing / Not Implemented (66 endpoints available but not integrated)

| Feature | Legacy Pages | Status | Gap Description |
|---------|--------------|--------|-----------------|
| **Apartment Search & Browse** | `apartments-listing.html` | ❌ Missing | No search UI, no filters, no listing components |
| **Apartment Detail** | `apartment-detail.html` | ❌ Missing | No detail page, no images gallery |
| **Post Apartment** | `add-property.html` | ❌ Missing | No form to upload properties |
| **Favorites** | Inline in search | ❌ Missing | No favorites page/widget |
| **Viewing Requests** | `viewing-request*.html` (3 files) | ❌ Missing | No request creation, confirmation, or tracking UI |
| **Messaging** | `chat.html`, `chat-new.html` | ❌ Missing | No conversation list, no message UI |
| **Tenant Screening** | `tenant-screening-*.html` (5 files) | ❌ Missing | No employment, financial, SCHUFA, reference, or document upload UIs |
| **Payments** | `paypal-*.html` (3 files) | ❌ Missing | No payment form, no PayPal integration |
| **Reviews** | `reviews-template.html` | ❌ Missing | No review submission or display |
| **Admin Features** | `admin*.html` (3 files) | ⚠️ Layout only | Dashboards exist but lack real data/moderation tools |
| **Marketplace** | `marketplace.html` | ❌ Missing | No secondary marketplace |
| **Viewing Request Feedback** | `viewing-request-feedback.html` | ❌ Missing | No post-viewing survey |
| **Email Management** | `email-management.html` | ❌ Missing | Campaign tools not in React |

### Feature Completion by Category

```
Authentication:        100% (UI) | 0% (Backend Integration)
Dashboard Structure:   100% (Layouts) | 0% (Real Data)
Static Content:        100%
Core Search Flow:      0%
Booking/Viewing:       0%
Messaging:             0%
Payments:              0%
Tenant Screening:      0%
Admin Tools:           40% (Layout) | 0% (Functionality)
─────────────────────────────────────
OVERALL COMPLETION:    ~20-25% (UI Shells Only)
```

---

## 5. API Integration

### Current State: **0% Backend Integration**

All API calls in `services/authService.ts` are **MOCKED**. The file explicitly states:
```typescript
/**
 * authService — client-side abstraction over backend auth endpoints.
 *
 * All methods are MOCKED. Replace each mock body with a real fetch() call
 * once the backend is ready.
 */
```

### Endpoint Documentation Available
The Java backend provides **66 documented endpoints** but react frontend calls **NONE of them** (except stubs).

**Available Endpoints by Category:**

| Controller | Endpoints | Count | React Status |
|------------|-----------|-------|--------------|
| `UserController` | Login, Register, Password Reset, Profile | 13 | ⚠️ Stubs only |
| `ApartmentController` | Search, List, Create, Details, Favorites | 8 | ❌ Not called |
| `ListingController` | Landlord listings management | 6 | ❌ Not called |
| `ConversationController` | Messages, Conversations | 7 | ❌ Not called |
| `FavoriteController` | Favorite/Unfavorite apartment | 4 | ❌ Not called |
| `ReviewController` | Submit, Approve, List reviews | 8 | ❌ Not called |
| `ViewingRequestController` | Create, Confirm, Decline, Complete | 9 | ❌ Not called |
| `NotificationController` | Get, Mark read | 5 | ❌ Not called |
| `SavedSearchController` | Create, List, Execute saved searches | 6 | ❌ Not called |
| `AdminController` | Analytics, User management, Reports | 6 | ❌ Not called |

**Documented Base Path:** `http://localhost:8080/api`

### Authenticated Fetch Helper

**File:** [src/services/authService.ts](src/services/authService.ts#L117)

```typescript
export async function authFetch(input: RequestInfo, init: RequestInit = {}): Promise<Response> {
  const accessToken = getAccessToken();
  const headers = new Headers(init.headers);
  if (accessToken) headers.set('Authorization', `Bearer ${accessToken}`);

  const response = await fetch(input, { ...init, headers, credentials: 'include' });

  // If 401 → silent refresh attempt → retry once
  if (response.status !== 401) return response;
  
  const newTokens = await refreshTokens(session.refreshToken);
  saveTokens(newTokens, persist);
  headers.set('Authorization', `Bearer ${newTokens.accessToken}`);
  return fetch(input, { ...init, headers, credentials: 'include' });
}
```

**Features:**
- ✅ Automatic token injection
- ✅ Silent token refresh on 401
- ✅ CORS credentials included
- ❌ No CSRF token support (ready for HTTP-only cookies migration)

### Environment Configuration

**Files:**
- `.env.development` → `VITE_API_URL=` (empty — uses same origin proxy)
- `.env.production` → `VITE_API_URL=` (empty — assumes reverse proxy)

**Vite Proxy Config:** `vite.config.ts` (no proxy shown — needs configuration)

---

## 6. State Management

### Architecture: **React Context Only** (Minimal)

| Layer | Tool | Scope | Status |
|-------|------|-------|--------|
| **Global Auth** | React Context (`AuthContext.tsx`) | User, token, login/logout | ✅ Complete |
| **Form State** | useState hooks | Form validation, submission | ✅ In use |
| **Server Data** | Mock data JSON | Dashboards, static lists | ⚠️ Hardcoded |
| **Cache** | None | — | ❌ Missing |

### AuthContext Implementation

**File:** [src/contexts/AuthContext.tsx](src/contexts/AuthContext.tsx)

**Features:**
```typescript
export interface AuthContextValue {
  user: AuthUser | null;           // User profile
  status: 'idle' | 'submitting' | 'authenticated' | 'unauthenticated';
  error: string | null;             // Error message
  isDarkLaunched: boolean;          // Feature flag
  login: (credentials) => Promise<void>;
  logout: () => Promise<void>;
  clearError: () => void;
}
```

**Mount Behavior:**
1. Check for stored session
2. If valid access token → GET `/api/auth/me` to rehydrate user
3. If expired → POST `/api/auth/refresh` then retry `/api/auth/me`
4. If all fail → clear tokens → unauthenticated

**Proactive Refresh:**
- Timer fires **2 minutes before** access token expires
- Silent refresh while user is active
- Transparent to components

### Token Storage

**File:** [src/services/tokenStorage.ts](src/services/tokenStorage.ts)

**Strategy:**
- **Access Token:** localStorage (short-lived JWT, 15 min)
- **Refresh Token:** localStorage (long-lived, ~7 days)
- **Session Flag:** localStorage (`persist_session` boolean)

**⚠️ Not HttpOnly Cookies** — localStorage approach is acceptable for public platforms but less secure than HttpOnly + CSRF.

### Data Management

All dashboard data is **mocked in JSON files** (28 files in `/src/data`):
- `adminStats.ts`, `adminAnalytics.ts`, `adminPayments.ts`, etc.
- `applicantApplications.ts`, `applicantMessages.ts`, etc.
- `landlordListings.ts`, `landlordApplications.ts`, etc.

**No cache layer, no fetch deduplication, no offline support.**

---

## 7. Authentication

### Login Flow (Partially Implemented)

**UI (LoginForm.tsx):**
1. User enters email + password
2. Client-side validation (email format)
3. `useAuth()` calls `login()` → AuthContext
4. AuthContext → `authService.login()` → **MOCKED**

**Mocked Response:**
```typescript
// authService.ts line ~170
export async function login(credentials: LoginCredentials): Promise<LoginResponse> {
  // MOCK — all responses are hardcoded
  return {
    accessToken: 'mock_access_jwt_token_...',
    refreshToken: 'mock_refresh_jwt_token_...',
    user: { id: '1', email: credentials.email, role: 'tenant' }
  };
}
```

### Token Lifecycle

| Event | Action | Code |
|-------|--------|------|
| **login()** | Save tokens + rehydrate user | `authService.ts:170` |
| **Mount with valid token** | GET `/api/auth/me` (mocked) | `AuthContext.tsx:90` |
| **Mount with expired token** | POST `/api/auth/refresh` → retry `/api/auth/me` | `AuthContext.tsx:120` |
| **Access token expiring** | Silent refresh 2 min before expiry | `AuthContext.tsx:150` |
| **401 response** | authFetch() → refresh → retry once | `authService.ts:125` |
| **logout()** | POST `/api/auth/logout`, clear tokens | `authService.ts:200` |

### Protected Routes

**Component: ProtectedRoute.tsx**
```typescript
<ProtectedRoute>
  <AdminDashboardPage />
</ProtectedRoute>
```

**Logic:**
- If `user === null` → redirect to `/login`
- If `status === 'authenticated'` → render children
- Otherwise → show loading or redirect

**⚠️ Gap:** No route guards by role. Any authenticated user can access `/admin/dashboard`.

### Security Considerations

| Aspect | Implementation | Status | Notes |
|--------|----------------|--------|-------|
| **CORS** | Credentials included | ✅ | `credentials: 'include'` in fetch |
| **CSRF** | Not implemented | ⚠️ | Ready for HttpOnly cookie migration |
| **Password Storage** | Client → Backend | ✅ | Never logged client-side |
| **JWT Validation** | Server-side only | ✅ | Tokens not validated client-side |
| **Token Expiry** | 15 min access, ~7 days refresh | ✅ | (Mocked values) |
| **Secure Transport** | TLS assumed | ✅ | (Production only) |
| **HttpOnly Cookies** | Not implemented | ⚠️ | Currently localStorage |

---

## 8. Forms

### Form Handling Strategy

**Pattern: React Hooks + Native HTML Validation**

**Example (LoginForm.tsx):**
```typescript
const [email, setEmail] = useState('');
const [password, setPassword] = useState('');
const [fieldError, setFieldError] = useState<string | null>(null);

async function handleSubmit(e: FormEvent) {
  e.preventDefault();
  
  // Client-side validation
  if (!email.trim() || !password) {
    setFieldError('Please fill in all fields.');
    return;
  }
  if (!validateEmail(email)) {
    setFieldError('Please enter a valid email address.');
    return;
  }
  
  await login({ email: email.trim().toLowerCase(), password, rememberMe });
}
```

### Form Components (10 files)

| Form | Purpose | Status | Validation |
|------|---------|--------|-----------|
| `LoginForm.tsx` | Email + password | ✅ Complete | Email format, required fields |
| `RegisterForm.tsx` | Registration | ✅ Complete | Email, password strength, terms checkbox |
| `ForgotPasswordForm.tsx` | Request reset | ✅ Complete | Email format |
| `ResetPasswordForm.tsx` | New password | ✅ Complete | Token, new password match |
| `VerifyEmailForm` (implied) | Email verification | ✅ Layout only | — |
| `PrivacySettingsLayout.tsx` | Privacy preferences | ⚠️ Layout only | No backend integration |

### Validation Approach

**Client-Side (Pre-Submit):**
```typescript
function validateEmail(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}
```

**Server-Side (Required):**
Has to be implemented in backend — frontend shows form errors from 422/400 responses.

**Error Display:**
- Field-level: Inline error under input
- Server-level: Alert banner below form heading
- Real-time: Not implemented (no onChange feedback)

### Form Submission Pattern

1. **onChange** → update state
2. **onSubmit** → validate fields, clear errors
3. **Call auth service** → receive response
4. **On error** → display in alert banner
5. **On success** → redirect (via context effect in App.tsx)

**⚠️ No server-side validation shown** — backend contracts documented but not integrated.

---

## 9. UI Framework & Styling

### Styling Approach: **CSS-in-CSS (Legacy Migrated)**

**Framework:** None (vanilla CSS)

**Files:**
- [src/styles/index.css](src/styles/index.css) — Single global stylesheet (1000+ lines)
- HTML classes used directly in components: `form-control`, `btn`, `alert`, etc.

**Design System:**

| Token | Value | Usage |
|-------|-------|-------|
| `--primary` | `#2563EB` (Blue) | Buttons, links, accents |
| `--secondary` | `#F9FAFB` (Off-white) | Backgrounds |
| `--accent` | `#40E0D0` (Teal) | Highlights |
| `--text` | `#222` | Body text |
| `--muted` | `#6b7280` | Secondary text |
| `--heading-font` | Poppins | Headers |
| `--body-font` | Roboto | Body text |
| `--radius` | 18px | Border radius |
| `--shadow` | 0 2px 12px rgba(0,0,0,0.06) | Card shadows |

**Component Classes:**
```css
.form-control { padding: 12px; border: 1px solid #ddd; border-radius: var(--radius); }
.btn { background: var(--primary); color: white; padding: 10px 20px; border-radius: var(--radius); }
.alert { padding: 16px; border-radius: var(--radius); margin-bottom: 16px; }
.alert-success { background: #d1f2eb; color: #065f46; }
.alert-error { background: #fee2e2; color: #991b1b; }
```

### Google Fonts
- **Poppins** (Headings) — serif, modern
- **Roboto** (Body) — clean, readable

### Responsive Design
- **Mobile-first approach** (inferred from CSS)
- **No Tailwind or styled-components** — all BEM-like classes
- **No CSS modules** — single global file relies on naming conventions

### Icon System
- **Font Awesome 6** (imported via CDN in index.html)
- Usage: `<i className="fa fa-search"></i>`
- Examples in components: `fa-handshake`, `fa-filter`, `fa-clock`, `fa-euro-sign`

### Dark Mode
- No dark mode implementation visible
- CSS variables defined but no media query for `prefers-color-scheme`

### Accessibility
- `htmlFor` attributes on labels
- `role` attributes on alerts/alerts/status regions
- `noValidate` on forms (delegating to JS validation)
- No ARIA landmarks or screen reader testing mentioned

---

## 10. Testing

### Test Setup: **❌ Not Configured**

| Aspect | Status | Details |
|--------|--------|---------|
| **Test Framework** | ❌ None | No Jest, Vitest, or Testing Library |
| **Unit Tests** | ❌ Zero | No .test.ts or .test.tsx files |
| **Integration Tests** | ❌ Zero | — |
| **E2E Tests** | ❌ Zero | No Cypress, Playwright, or Selenium |
| **CI Pipeline** | ❌ Unknown | No GitHub Actions workflows shown |

### Testing Gaps

1. **Component Testing** — LoginForm, RegisterForm, ProtectedRoute not tested
2. **Authentication Flow** — Login, token refresh, logout not validated
3. **Error Handling** — Form validation, API errors not tested
4. **State Management** — AuthContext behavior not tested
5. **Routing** — Protected routes, redirects not tested
6. **Accessibility** — No a11y testing

### Recommended Testing Strategy

```bash
npm install --save-dev vitest @testing-library/react @testing-library/jest-dom msw

# Test structure
src/
├── __tests__/
│   ├── contexts/AuthContext.test.tsx
│   ├── components/auth/LoginForm.test.tsx
│   ├── services/authService.test.ts
│   └── hooks/useAuth.test.ts
```

---

## 11. Gap Analysis: React vs Legacy Frontend

### Feature Parity Matrix

| Feature | Legacy Frontend | React Frontend | Status | Notes |
|---------|-----------------|----------------|--------|-------|
| **Authentication** | 3 pages (login, register, reset) | 5 pages | ✅ Ported | React has more detail |
| **Apartment Search** | 1 page (apartments-listing.html) | ❌ Missing | ❌ Gap | No search UI in React |
| **Apartment Detail** | 1 page | ❌ Missing | ❌ Gap | No detail view |
| **Post Apartment** | 1 page (add-property.html) | ❌ Missing | ❌ Gap | Landlord feature not started |
| **Viewing Requests** | 3 pages (request, confirm, feedback) | ❌ Missing | ❌ Gap | Critical user flow missing |
| **Messaging** | 2 pages (chat, chat-new) | ❌ Missing | ❌ Gap | Conversation UI not implemented |
| **Tenant Screening** | 5 pages (employment, financial, SCHUFA, references, docs) | ❌ Missing | ❌ Gap | Not started for React |
| **Payments** | 3 pages (PayPal checkout, testing) | ❌ Missing | ❌ Gap | Payment flow not ported |
| **Reviews** | 1 page (reviews-template) | ❌ Missing | ❌ Gap | No review submission UI |
| **Admin Dashboard** | 3 pages (main, email, payments) | 1 page (layout only) | ⚠️ Partial | Layouts exist, no functionality |
| **Marketplace** | 1 page | ❌ Missing | ❌ Gap | Secondary feature, deprioritized |
| **Viewing Feedback** | 1 page | ❌ Missing | ❌ Gap | Post-viewing survey missing |
| **Email Management** | 1 page (admin tool) | ❌ Missing | ❌ Gap | Admin feature not ported |
| **Static Pages** | 5 pages (about, FAQ, terms, privacy, contact) | 5 pages | ✅ Ported | Identical content |
| **Landing Page** | 1 page (index.html) | Hero section + extras | ✅ Ported | Expanded in React |

### File Count Comparison

```
Legacy Frontend:  62 files (HTML + JS)
  ├── 46 HTML pages
  ├── 13 JS modules
  └── 3 assets (favicon, etc.)

React Frontend:   131 TypeScript/TSX files
  ├── 15 Page components
  ├── 58 UI/Container components
  ├── 19 Custom hooks
  ├── 28 Data mock files
  ├── 5 Services
  ├── 2 Context providers
  ├── 4 Config files
  └── Plus build artifacts
```

### Critical Features NOT Ported

| Feature | Importance | Complexity | ETA |
|---------|-----------|-----------|-----|
| **Apartment Search & Filter** | 🔴 Critical | High | 2–3 weeks |
| **Viewing Request Flow** | 🔴 Critical | High | 2–3 weeks |
| **Messaging System** | 🔴 Critical | High | 2–3 weeks |
| **Payment Integration** | 🔴 Critical | Very High | 3–4 weeks |
| **Tenant Screening** | 🟠 High | Very High | 4–5 weeks |
| **Reviews/Ratings** | 🟠 High | Medium | 1–2 weeks |
| **Landlord Listings** | 🟠 High | Medium | 1–2 weeks |
| **Admin Moderation Tools** | 🟡 Medium | Medium | 2–3 weeks |

---

## 12. API Integration Roadmap

### Current Mocks to Replace (authService.ts)

```typescript
// Line 170 — login()
export async function login(credentials: LoginCredentials): Promise<LoginResponse> {
  // TODO: Replace this with real fetch() call
  // POST /api/auth/login
  
  // MOCK
  return { accessToken: 'mock_...', refreshToken: 'mock_...', user: {...} };
}

// Similarly for: register(), logout(), me(), refreshTokens(), forgotPassword(), resetPassword()
```

### Missing Service Layers (To Create)

| Service | Endpoints Called | Priority |
|---------|------------------|----------|
| `apartmentService.ts` | GET /api/apartments, POST, etc. | 🔴 Critical |
| `viewingRequestService.ts` | POST /api/viewing-requests, etc. | 🔴 Critical |
| `conversationService.ts` | GET/POST /api/conversations, /messages | 🔴 Critical |
| `paymentService.ts` | TBD (PayPal SDK integration) | 🔴 Critical |
| `screeningService.ts` | POST screening endpoints | 🟠 High |
| `reviewService.ts` | GET/POST /api/reviews | 🟠 High |
| `favoriteService.ts` | POST/DELETE /api/favorites | 🟠 High |

### Missing Hooks (To Create)

```typescript
// Data-fetching hooks
useApartments(filters)          // [Apartment[], loading, error]
useApartmentDetail(id)          // [Apartment, loading, error]
useViewingRequests()            // [ViewingRequest[], loading, error]
useConversations()              // [Conversation[], loading, error]
useMessages(conversationId)     // [Message[], loading, error]
usePayments()                   // [Payment[], loading, error]
useReviews(apartmentId)         // [Review[], loading, error]
```

### Missing Pages/Components (To Create)

```
Pages (8–10 new):
  ├── ApartmentSearchPage.tsx
  ├── ApartmentDetailPage.tsx
  ├── BookingPage / ViewingRequestPage.tsx
  ├── MessagePage / ConversationPage.tsx
  ├── PaymentPage.tsx
  ├── ScreeningPage.tsx
  ├── ReviewsPage.tsx
  ├── UserProfilePage.tsx
  └── SettingsPage.tsx

Components (30–40 new):
  ├── ApartmentCard.tsx
  ├── ApartmentSearch.tsx (with filters)
  ├── ViewingRequestForm.tsx
  ├── MessageBox.tsx
  ├── ConversationList.tsx
  ├── PaymentForm.tsx (PayPal integration)
  ├── ScreeningForm.tsx (Employment, Financial, SCHUFA, References)
  ├── ReviewForm.tsx
  ├── ReviewCard.tsx
  ├── Pagination.tsx
  ├── Filters.tsx
  └── Modals (confirmation, error, success)
```

---

## 13. Deployment & Build

### Build Process

```bash
# Build
npm run build
  → tsc (type check)
  → vite build
  → outputs to dist/

# Development
npm run dev
  → vite dev server (HMR enabled)
  → localhost:5173 (configurable)
  → Proxy to backend for /api calls
```

### Integration with Java Backend

**File:** [build.gradle](../build.gradle) (inferred from README)

```gradle
task copyFrontendToBackend {
  // npm install
  // npm run build
  // Copies dist/ → src/main/resources/static/
}

build {
  dependsOn copyFrontendToBackend
}
```

**Production:** Spring Boot serves React from `/` — all non-API routes redirect to `index.html` for SPA routing.

### Environment Variables

| Variable | Dev | Prod | Purpose |
|----------|-----|------|---------|
| `VITE_API_URL` | `` (empty) | `` (empty) | API base URL (empty uses proxy) |
| `VITE_AUTH_DARK_LAUNCH` | `false` (implied) | ? | Feature flag for auth disable |

### Docker Integration

**Dockerfile** (inferred from workspace):
```dockerfile
FROM node:18 AS frontend
WORKDIR /app
COPY react-frontend .
RUN npm install && npm run build

FROM openjdk:21
COPY --from=frontend /app/dist /app/static
COPY src/main/resources /app/resources
RUN ./gradlew build
RUN java -jar build/libs/sichrplace.jar
```

---

## 14. Dependencies & Security

### Direct Dependencies (package.json)

```json
{
  "react": "^18.3.1",
  "react-dom": "^18.3.1",
  "react-router-dom": "^7.13.1"
}
```

**Total:** 3 dependencies (minimal)

### Dev Dependencies

```json
{
  "@vitejs/plugin-react": "^4.2.1",
  "typescript": "^5.4.5",
  "vite": "^5.2.0",
  "@types/react": "^18.3.1",
  "@types/react-dom": "^18.3.1",
  "@types/react-router-dom": "^5.3.3"
}
```

### Security Audit

**Known Vulnerabilities:** (None reported in package.json — requires `npm audit`)

**Risky Patterns:**
- ❌ localStorage for sensitive tokens (use HttpOnly cookies)
- ❌ No CSRF token (ready for migration)
- ❌ No rate-limit indication in UI
- ⚠️ Mock credentials hardcoded in authService.ts (remove before production)

---

## 15. Summary & Recommendations

### Overall Status

| Aspect | Score | Notes |
|--------|-------|-------|
| **Framework Setup** | 95% | Vite, TypeScript, React 18 — all modern |
| **Component Architecture** | 70% | Good structure, but layouts only (no real data) |
| **Routing** | 80% | React Router configured, but missing role guards |
| **State Mgmt** | 60% | Only AuthContext; no data cache or hydration |
| **API Integration** | 5% | All endpoints mocked, zero real calls |
| **Forms** | 80% | Validation implemented, but no server feedback |
| **Styling** | 70% | Clean CSS, but no CSS-in-JS or utility framework |
| **Testing** | 0% | No test framework configured |
| **Documentation** | 60% | Backend docs excellent, frontend docs minimal |
| **Feature Completeness** | 20% | Auth + UI shells; 6 major modules missing |

### Production Readiness: 🔴 **Not Ready**

### Immediate Priorities

**Phase 1 (Week 1–2):** Foundation
- [ ] Integrate real `authService.ts` (POST /api/auth/login, etc.)
- [ ] Test auth flow end-to-end
- [ ] Add role-based route protection
- [ ] Configure Vite proxy for `/api` calls

**Phase 2 (Week 2–4):** Core Search & Browse
- [ ] Create `ApartmentSearchPage.tsx`
- [ ] Create `apartmentService.ts` + `useApartments()` hook
- [ ] Implement search/filter UI
- [ ] Create `ApartmentCard` and `ApartmentDetailPage`

**Phase 3 (Week 4–6):** Critical User Flows
- [ ] Viewing Requests (create, confirm, track)
- [ ] Messaging system UI + integration
- [ ] Favorites management
- [ ] Reviews submission & display

**Phase 4 (Week 6–8):** Advanced Features
- [ ] Payment integration (PayPal SDK)
- [ ] Tenant screening forms
- [ ] Admin moderation tools
- [ ] Notifications system

**Phase 5 (Week 8+):** Quality & Testing
- [ ] Unit tests (Vitest + Testing Library)
- [ ] Integration tests
- [ ] E2E tests (Cypress/Playwright)
- [ ] Performance optimization (code splitting, lazy loading)
- [ ] Accessibility audit (WCAG 2.1 AA)

### Architecture Improvements

1. **Add Data Fetching Library**
   - Consider: React Query (TanStack Query), SWR, or Fetch + custom hooks
   - For: Caching, deduplication, background sync

2. **Implement CSS-in-JS or Atomic CSS**
   - Current: BEM-like global classes (brittle)
   - Better: Tailwind CSS or CSS Modules

3. **Add State Management for Server Data**
   - Current: Mock JSON files (not scalable)
   - Better: Zustand or Jotai for global state + React Query for server state

4. **Error Boundary**
   - Catch React component crashes
   - Show user-friendly fallback UI

5. **Logger & Monitoring**
   - Add Sentry or similar for production errors
   - Log API failures for debugging

6. **Performance**
   - Code splitting by route (Vite supports this automatically)
   - Image optimization (use WebP, lazy loading)
   - Bundle size analysis (`npm install --save-dev vite-plugin-visualizer`)

### Code Quality Checklist

- [ ] Remove all mock data (authService hardcoded responses)
- [ ] Remove console.log() statements
- [ ] Add error boundaries
- [ ] Implement 404 page
- [ ] Add loading skeletons/spinners
- [ ] Implement retry logic for failed API calls
- [ ] Add cookie consent banner
- [ ] Add analytics (Mixpanel, Amplitude, GA4)
- [ ] Configure rate-limit error messages
- [ ] Add offline detection + message

---

## Appendix A: File Structure Reference

```
/Users/omeruckale/sichrplace-backend/react-frontend/
├── public/
│   ├── img/                          # Images (logo, placeholder)
│   └── index.html                    # HTML entry point
├── src/
│   ├── pages/                        # (15 page components)
│   ├── components/
│   │   ├── auth/                     # (10 auth form components)
│   │   ├── admin-dashboard/          # (10 admin UI components)
│   │   ├── applicant-dashboard/      # (7 applicant components)
│   │   ├── landlord-dashboard/       # (8 landlord components)
│   │   ├── settings/                 # (1 settings component)
│   │   ├── static/                   # (6 informational components)
│   │   ├── Header.tsx, Footer.tsx, etc.
│   │   └── ProtectedRoute.tsx        # Route protection wrapper
│   ├── hooks/                        # (19 custom hooks)
│   ├── services/
│   │   ├── authService.ts            # Auth endpoints (MOCKED)
│   │   ├── authErrors.ts             # Error types
│   │   ├── authMappers.ts            # DTO mappers
│   │   ├── authMappers.ts            # Token persistence
│   │   └── paymentMappers.ts         # Payment DTO mappers
│   ├── contexts/
│   │   └── AuthContext.tsx           # Global auth state
│   ├── data/                         # (28 mock data JSON files)
│   ├── types/
│   │   ├── index.ts                  # Type exports
│   │   └── domain.ts                 # Domain models
│   ├── styles/
│   │   └── index.css                 # Global stylesheet
│   ├── App.tsx                       # Root component (routing)
│   ├── index.tsx                     # React entry point
│   └── vite-env.d.ts                 # Vite type definitions
├── vite.config.ts                    # Vite build config
├── tsconfig.json                     # TypeScript config
├── package.json                      # Dependencies
├── package-lock.json
├── .env.development
├── .env.production
└── .gitignore
```

---

## Appendix B: Missing Backend Integration Points

All endpoints documented in [../docs/API_ENDPOINTS_BACKEND.md](../docs/API_ENDPOINTS_BACKEND.md) but zero are called from React:

```typescript
// POST /api/auth/login          → authService.login()          [MOCKED]
// POST /api/auth/register       → authService.register()       [MOCKED]
// POST /api/auth/refresh        → authService.refreshTokens()  [MOCKED]
// POST /api/auth/logout         → authService.logout()         [MOCKED]
// GET  /api/auth/me             → authService.getMe()          [MOCKED]
// POST /api/auth/forgot-password → authService.forgotPassword() [MOCKED]
// POST /api/auth/reset-password  → authService.resetPassword()  [MOCKED]

// GET  /api/apartments                         [NOT CALLED]
// POST /api/apartments                         [NOT CALLED]
// GET  /api/apartments/{id}                    [NOT CALLED]
// GET  /api/apartments?search=...&filters...  [NOT CALLED]
// POST /api/favorites/{apartmentId}           [NOT CALLED]
// DELETE /api/favorites/{apartmentId}         [NOT CALLED]
// GET  /api/reviews/apartment/{id}            [NOT CALLED]
// POST /api/reviews/apartment/{id}            [NOT CALLED]
// POST /api/viewing-requests                  [NOT CALLED]
// GET  /api/viewing-requests/my               [NOT CALLED]
// PUT  /api/viewing-requests/{id}/confirm    [NOT CALLED]
// GET  /api/conversations                     [NOT CALLED]
// POST /api/conversations/{id}/messages      [NOT CALLED]
// GET  /api/admin/dashboard                   [NOT CALLED]
// ... and 40+ more endpoints
```

---

**End of Audit Report**

Generated: March 24, 2026
