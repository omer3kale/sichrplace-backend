# 17 Copilot Prompt Templates — SichrPlace Frontend Migration
> **Read before using.** This document answers the JSX vs TSX question, explains the
> AppleMontiCore context, and provides 17 copy-paste-ready prompts for systematic
> HTML → React migration against the Spring Boot + MSSQL backend.

---

## Pre-Flight: JSX vs TSX Decision

### What AppleMontiCore tells us

Your [AppleMontiCore](https://github.com/omer3kale/AppleMontiCore) repo uses:

- **MontiCore DSL** (`.mc4`, `.dsl`, `.ui`) as grammar definitions
- **FreeMarker templates** (`.ftl`) as the code generation layer
- **`ViewToJSXExporter.java` / `JSXExporter.java`** to emit plain **`.jsx`** files
- **`RouteExporter.java`** to emit `PageRouter.jsx` using React Router
- **CoCo rules** (`PageNameStartUpperCase`, `LinkTitleNotEmpty`, etc.) as the "open
  source type checking with Java" — these are MontiCore Context Conditions that
  validate the DSL AST *before* any code is generated

The `.ftl` files you will feed are **FreeMarker templates** that MontiCore's
`GeneratorEngine` runs to produce source files.

### Decision for this project

| Question | Answer | Reason |
|---|---|---|
| Should outputs be `.jsx`? | **No — use `.tsx`** | `sichrplace-backend/frontend/` already has `tsconfig.app.json` with `"jsx": "react-jsx"`, TypeScript strict mode, and 0 errors. Downgrading to JSX throws away that safety net. |
| Should outputs use `import React`? | **No** | Vite's react-jsx transform injects it. Named imports only (`import { useState } from "react"`). |
| Should CoCo rules apply? | **Yes — adapt them** | MontiCore-style CoCo rules map directly to TypeScript compiler checks + ESLint rules. The existing `coco_rules.yml` already expresses this pattern for the backend. |
| Are the 17 FTL files MontiCore templates? | **Yes** | Feed them into `GeneratorEngine` pointing at `frontend/src/pages/` as output directory. Output file extension in each template must be `.tsx`, not `.jsx`. |

### One-line rule

> **AppleMontiCore generates the skeleton; TypeScript is the CoCo layer that
> validates it. All generated files are `.tsx`, not `.jsx`.**

---

## Stack Reference (Exact, for All 17 Prompts)

```
Runtime:    Vite 8 + React 19 + TypeScript 5.9
Router:     react-router-dom v7  (BrowserRouter / Routes / Route)
Env var:    import.meta.env.VITE_API_BASE_URL
Auth:       credentials: "include" on all fetches (httpOnly cookie from Spring Boot)
Types:      frontend/src/types/backend.ts  (single source of truth)
Styles:     preserve existing CSS class names from legacy HTML
No:         "use client", import React, process.env.REACT_APP_*
Backend:    http://localhost:8080  (Spring Boot, MSSQL, JWT via cookie)
```

---

## Prompt 1 — Backend Contract → `backend.ts`

**File to create/update:** `frontend/src/types/backend.ts`

```
Scan every Java file matching src/main/java/**/*Dto.java and
src/main/java/**/*Controller.java in the sichrplace-backend repo.

For each DTO class, generate a TypeScript interface in
frontend/src/types/backend.ts using:
- The exact lowerCamelCase field names from the Java class (do not rename).
- string for LocalDateTime / Instant / ZonedDateTime fields.
- number for Long / Integer / BigDecimal.
- boolean for Boolean / boolean.
- string | null when the Java field is nullable (@Nullable or Optional<>).

For each Controller method that has a @RequestBody or @ResponseBody,
add a comment above the interface stating which endpoint uses it.

Do NOT invent types. Do NOT duplicate existing interfaces — update them in place.
Export every interface. No default exports in this file.

When done, list any DTO field that appears in Java but has no counterpart in
the existing TenantDashboard.tsx types, prefixed with [NEW FIELD].
```

---

## Prompt 2 — Legacy HTML → Section Outline

**Run once per HTML file before generating TSX.**

```
For the file SichrPlace/frontend/<PAGE>.html, output a plain-text outline only.
Do NOT generate any code.

For each visible section of the page output:
  SECTION: <name>
  CSS_CLASSES: <space-separated list of key class names>
  DATA_NEEDS: <what dynamic data this section requires, e.g. "list of apartments">
  FORM_INPUTS: <input names if any>
  AUTH_REQUIRED: yes | no

Then list the JavaScript functions already present in the HTML and what
endpoint or action each one calls (or "none" if it is static).

Keep the output as a plain list — no markdown tables, no code blocks.
```

---

## Prompt 3 — Data Needs ↔ Spring Boot Audit

**Run after Prompt 2 to find gaps before writing TSX.**

```
Given the section outline for <PAGE>.html and the Spring Boot API reference in
docs/API_ENDPOINTS_BACKEND.md, produce a gap report with exactly these labels:

[OK]              endpoint exists and field names match
[NAME DRIFT]      endpoint exists but a field is named differently in Java vs HTML
[MISSING ENDPOINT] the page needs data but no endpoint serves it
[MISSING FIELD]   endpoint exists but a required field is absent from the DTO
[AUTH GAP]        page needs authenticated data but no Bearer/cookie route exists

For each item, state:
- Page section
- Field or endpoint in question
- Java DTO field name (if relevant)
- HTML element or variable name (if relevant)

Output only the gap report. No prose.
```

---

## Prompt 4 — Page-Level TSX Generator (Read-Only Pages)

**Main generation prompt. Run after Prompts 2 and 3 are clean.**

```
Generate frontend/src/pages/<PageName>.tsx for the legacy page
SichrPlace/frontend/<PAGE>.html.

Hard requirements:
1. Reproduce CSS class names from the HTML exactly. No redesign.
2. All interfaces come from frontend/src/types/backend.ts — no inline types.
3. Fetch from Spring Boot only:
     const API = import.meta.env.VITE_API_BASE_URL ?? "";
     fetch(`${API}/api/...`, { credentials: "include" })
4. Use only endpoints confirmed [OK] in the Prompt 3 audit.
   For any [MISSING ENDPOINT] item, render a <!-- TODO: missing endpoint -->
   comment where the data would appear, not a fake fetch.
5. Add a loading boolean state and an error string | null state.
   Show <LoadingSpinner /> when loading and <ErrorBanner message={error} />
   when error is set. (Import from frontend/src/components/.)
6. Export a default React function component.
7. No "use client". No import React. Named hooks only.
8. The component must be usable as a React Router v7 <Route element={...} />.
```

---

## Prompt 5 — React Router Route Wiring

**Run whenever a new TSX page is added.**

```
Edit frontend/src/App.tsx.

For each TSX file that exists in frontend/src/pages/, add or update a <Route>
entry following this pattern:
  <Route path="<path>" element={<PageComponent />} />

Use the path mapping table below (update it as pages are added):
  /                       → Home (inline in App.tsx)
  /applicant-dashboard    → TenantDashboard
  /login                  → Login
  /register               → Register
  /apartments             → ApartmentsListing
  /apartments/:id         → ApartmentDetail
  /search                 → AdvancedSearch
  /viewing-request        → ViewingRequest
  /messages               → Messages
  /landlord-dashboard     → LandlordDashboard

Rules:
- BrowserRouter / Routes / Route from react-router-dom v7. No Switch.
- Wrap protected routes (anything except /, /login, /register, /apartments,
  /apartments/:id, /search) with <PrivateRoute /> from src/auth/AuthContext.tsx.
- Import each page component at the top of App.tsx.
- Do not change any existing route that already works.
```

---

## Prompt 6 — Responsive Layout Upgrade

**Run per page after TSX generation.**

```
For frontend/src/pages/<PageName>.tsx, refactor only the layout CSS:

1. Replace fixed-width containers with responsive flex or grid wrappers.
2. Add media queries in frontend/src/index.css (or the page's CSS module if one
   exists) for breakpoints 768px and 1024px.
3. Do NOT change any class name that exists in the legacy HTML — only add new
   wrapper classes or media-query overrides.
4. Do NOT touch fetches, state, or types.
5. Do NOT change colors, fonts, logos, or brand elements.

Output the modified TSX and the CSS additions separately.
```

---

## Prompt 7 — PWA Shell

**Run once for the whole app.**

```
Turn frontend/ into a PWA using vite-plugin-pwa:

1. Install: npm install -D vite-plugin-pwa
2. Update vite.config.ts to include VitePWA({ ... }) with:
   - name: "SichrPlace"
   - short_name: "SichrPlace"
   - theme_color: "<use the primary brand color from index.css>"
   - icons at 192x192 and 512x512 (place PNGs in frontend/public/icons/)
   - strategy: "generateSW"
   - workbox precaching for /assets/** and /index.html
3. Add a minimal offline.html to frontend/public/.
4. Register the service worker in src/main.tsx.
5. Do not break existing routes or fetches.

Show the exact diff for vite.config.ts and src/main.tsx.
```

---

## Prompt 8 — Auth Flow and Route Guard

**Run once before migrating protected pages.**

```
Create frontend/src/auth/AuthContext.tsx:

- AuthContext holds: user (User type from backend.ts) | null, isLoading boolean.
- On mount, call GET /api/auth/profile with credentials: "include".
  If 200, set user. If 401/403, set user to null.
- Export AuthProvider component that wraps children.
- Export useAuth() hook.
- Export PrivateRoute component:
    If isLoading, return <LoadingSpinner />.
    If !user, return <Navigate to="/login" replace />.
    Otherwise return <Outlet />.

Update src/main.tsx to wrap <App /> in <AuthProvider>.
Update src/App.tsx to nest protected routes inside a
  <Route element={<PrivateRoute />}> wrapper.

No JWT storage anywhere in JS. Auth state comes from the cookie only.
```

---

## Prompt 9 — Global Loading and Error Components

**Run once, before any page uses them.**

```
Create two shared components in frontend/src/components/:

frontend/src/components/LoadingSpinner.tsx
  - A centered spinner using only CSS (no external library).
  - Matches SichrPlace brand color from index.css.
  - Props: { message?: string }

frontend/src/components/ErrorBanner.tsx
  - A dismissable error bar.
  - Props: { message: string; onDismiss?: () => void }
  - Uses existing error/danger CSS color from index.css.

Then update TenantDashboard.tsx to import and use these components
instead of its current inline loading/error markup.

Do not add any new npm packages.
```

---

## Prompt 10 — Forms Migration (Generic Template)

**Customize <PAGE>, <FORM_ID>, and endpoint per page.**

```
For the form identified as <FORM_ID> in SichrPlace/frontend/<PAGE>.html,
generate a controlled React form in frontend/src/pages/<FormPage>.tsx:

1. One useState per input field, types from backend.ts.
2. On submit:
   a. Prevent default.
   b. Set isSubmitting = true.
   c. POST/PUT to the Spring Boot endpoint confirmed in the Prompt 3 audit,
      with credentials: "include" and Content-Type: application/json.
   d. On 200/201, navigate to the success destination.
   e. On error, set error state and show <ErrorBanner />.
   f. Finally, set isSubmitting = false.
3. Required-field validation before submit (no external lib).
4. Disable submit button while isSubmitting.
5. Preserve all class names from the legacy HTML form.
6. No "use client". No inline DTO types.
```

---

## Prompt 11 — Messages / Chat Page

```
Generate frontend/src/pages/Messages.tsx using:
- Conversation list (sidebar) from GET /api/conversations
  (type: ConversationDto[] from backend.ts, paged — use ?page=0&size=20).
- Message thread from GET /api/conversations/{id}/messages
  (paged — load page 0 initially).
- Send message via POST /api/conversations/{id}/messages
  body: { content: string, messageType: "TEXT" }.
- Edit a message via PATCH /api/conversations/messages/{id}
  (only within 24h — check createdAt before showing edit button).
- Mark conversation read via PATCH /api/conversations/{id}/read on open.

Layout rules:
- Reproduce the two-column layout (conversation list left, thread right)
  from SichrPlace/frontend/chat.html exactly.
- Preserve all CSS class names.

State:
- selectedConversationId: number | null
- conversations: ConversationDto[]
- messages: MessageDto[]
- newMessageText: string
- isLoadingMessages: boolean

Use <LoadingSpinner /> and <ErrorBanner /> from src/components/.
Wrap in PrivateRoute (imported via Router, not inside this file).
```

---

## Prompt 12 — Landlord Dashboard Page

```
Generate frontend/src/pages/LandlordDashboard.tsx.

Data sources (all require credentials: "include"):
- Own listings:    GET /api/apartments/owner/listings
- Incoming viewing requests per apartment:
                   GET /api/viewing-requests/apartment/{id}
- Unread messages: GET /api/conversations/unread/count

Layout: reproduce landlord-dashboard.html structure — cards, tables,
status pills — using the same CSS class names.

Feature requirements:
1. Confirm a viewing request: PUT /api/viewing-requests/{id}/confirm
2. Decline a viewing request: PUT /api/viewing-requests/{id}/decline
   body: { declineReason: string }
3. Each action updates the local state immediately (optimistic update),
   then re-fetches on error to revert.

Types: LandlordDashboardStats, ViewingRequestDto, ApartmentDto from backend.ts.
Use <LoadingSpinner /> and <ErrorBanner /> from src/components/.
Route must be protected by PrivateRoute.
```

---

## Prompt 13 — Apartments Listing Page

```
Generate frontend/src/pages/ApartmentsListing.tsx.

Data: GET /api/apartments with query params:
  city, minRent, maxRent, rooms, size, status
  (map these from the filter form fields in apartments-listing.html).

Layout: card/grid from apartments-listing.html. Same CSS class names.

Features:
1. Filter form at top — submits by updating URL search params
   (use useSearchParams from react-router-dom v7).
2. On URL search param change, re-fetch apartments.
3. Each card has a heart icon button that calls
   POST /api/favorites/{apartmentId} (toggle — check isFavorited from
   GET /api/favorites/{apartmentId}/check, requires auth).
   If user is not authenticated, show "Login to save" tooltip instead.
4. Click card → navigate to /apartments/:id.

Types: ApartmentDto from backend.ts.
Pagination: if backend returns paged response, show "Load more" button.
```

---

## Prompt 14 — Apartment Detail Page

```
Generate frontend/src/pages/ApartmentDetail.tsx.

Route param: id from useParams() → /apartments/:id
Data:  GET /api/apartments/{id}

Layout: reproduce the detail view from SichrPlace/frontend/offer.html
(or the closest detail HTML file). Same CSS class names, same section order.

Features:
1. Favorite toggle: POST/DELETE /api/favorites/{id}
   Check status first with GET /api/favorites/{id}/check.
   If not authenticated, navigate to /login.
2. "Request Viewing" button → navigate to /viewing-request?apartmentId={id}.
3. Reviews section: GET /api/reviews/apartment/{id}
   Show rating stats from GET /api/reviews/apartment/{id}/stats.
   If authenticated, show "Write a review" form inline
   (POST /api/reviews/apartment/{id}).
4. Owner info: GET /api/auth/users/{ownerId} (public endpoint, no auth needed).

Types: ApartmentDto, ReviewDto, UserDto, ReviewStatsDto from backend.ts.
```

---

## Prompt 15 — Advanced Search / Filters Page

```
Generate frontend/src/pages/AdvancedSearch.tsx.

Source layout: SichrPlace/frontend/advanced-search.html.
All filter controls (city, PLZ, kaltmiete range, warmmiete range, rooms,
size, furnishing, pets, parking, amenity checkboxes) must be preserved
with same CSS class names and same element IDs for potential CSS re-use.

Backend endpoint: GET /api/apartments with the query params that map to
each filter control. Use the ADVANCED_SEARCH_ALIGNMENT_REPORT.md in docs/
to verify which param names the backend actually accepts.

Implementation:
1. All filter state in URL search params (useSearchParams from react-router-dom v7).
2. onChange on each input updates the URL immediately.
3. A single useEffect watches the URL search params and fires the fetch.
4. Results in a responsive grid. Pagination via ?page=&size= params.
5. "Clear all filters" button resets URL to base path.

Types: ApartmentDto from backend.ts.
```

---

## Prompt 16 — Cross-Page Contract Checker

```
Scan all files in frontend/src/**/*.tsx and frontend/src/types/backend.ts.
Also scan src/main/java/**/*Dto.java.

Produce a report with exactly these labels per finding:

[NAME DRIFT]          a property used in TSX differs from the Java DTO field name
[UNDECLARED TS FIELD] a property used in TSX is not in backend.ts
[UNUSED DTO FIELD]    a field declared in backend.ts is never read in any TSX file
[DEAD FETCH]          a fetch URL in TSX does not match any endpoint in
                      docs/API_ENDPOINTS_BACKEND.md
[LEGACY URL]          a fetch URL contains "localhost:3001" or "supabase.co" —
                      must be replaced with import.meta.env.VITE_API_BASE_URL

For each finding, state:
- File and approximate line number
- The drifted / undeclared / unused name
- What it should be

Output only the report. No prose. No suggestions beyond the report.
```

---

## Prompt 17 — GitHub Pages Deployment

```
Configure frontend/ for GitHub Pages deployment:

1. In vite.config.ts, set base to the repo sub-path, e.g.:
     base: process.env.NODE_ENV === "production" ? "/sichrplace-backend/" : "/"
   (adjust the string to match the actual GitHub repo name).

2. Add a _redirects file (or 404.html SPA fallback) to frontend/public/ so
   client-side routes work on GitHub Pages.

3. Create .github/workflows/deploy-frontend.yml that:
   a. Triggers on push to main (path: frontend/**)
   b. cd frontend && npm ci && npm run build
   c. Deploys dist/ to gh-pages branch using actions/deploy-pages or
      peaceiris/actions-gh-pages.

4. Document the two environment variables needed in GitHub repo secrets:
     VITE_API_BASE_URL  (DigitalOcean Spring Boot URL)
   and how to add them to the Action.

5. Confirm that all api fetches use credentials: "include" and that the
   Spring Boot CORS config at the DigitalOcean origin allows:
   allowedOrigins: ["https://<github-user>.github.io"]
   allowCredentials: true

Show exact file contents for vite.config.ts changes and the GitHub Action YAML.
```

---

## FTL Integration Notes (AppleMontiCore Pipeline)

If you feed these 17 prompts as **FreeMarker `.ftl` templates** into the
MontiCore `GeneratorEngine` (as in `DSLPreviewApp.java`), update every template to:

1. Use `.tsx` as the output file extension, not `.jsx`
2. Remove `import React, { useState } from 'react'` header — use only named imports
3. Replace any generated `interface` with an import from `frontend/src/types/backend.ts`
4. Apply `ViewToTSXExporter.java` (a version of `ViewToJSXExporter.java` that adds TypeScript
   type annotations to `useState`, props, and return types)

The MontiCore CoCo rules (from `sle-lite_7.7.0-SNAPSHOT/website/cocos/`) map to:

| MontiCore CoCo | TSX equivalent |
|---|---|
| `PageNameStartUpperCase` | ESLint `react/display-name` + TypeScript component name check |
| `LinkTitleNotEmpty` | TypeScript: `title: string` (not optional) on nav props |
| `PageNameIsUnique` | No two `<Route path="...">` entries with same path |
| `ExactlyOneStartPage` | Exactly one `<Route path="/" ...>` in App.tsx |
| `NavigationItemPageExists` | TypeScript: every `<Link to="...">` path exists as a Route |

---

## Readiness Statement

This project is ready to receive the 17 FTL files.

**What happens when you feed them:**
1. Place each `.ftl` file in `sichrplace-backend/frontend/templates/`
2. Point `GeneratorEngine` output directory at `sichrplace-backend/frontend/src/pages/`
3. Ensure each template emits `.tsx` (not `.jsx`) and imports from `../types/backend`
4. Run `npm run build` in `frontend/` — TypeScript acts as the CoCo validation layer
5. 0 build errors = all CoCo rules pass

**Nothing in the existing working setup needs to change before the FTL files arrive.**
The `frontend/` scaffold, types, routes, and `.env` are already correct.
