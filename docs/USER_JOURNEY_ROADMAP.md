# SichrPlace — End-to-End User Journey Roadmap

**Current state:** ~55% complete (backend APIs solid; most frontend screens use static mock data)  
**Target:** 100% end-to-end across all 4 journey lanes

---

## Journey Map: 4 Lanes

| Lane | User | Journey |
|---|---|---|
| **T** | Tenant | Register → Search → Apply → View apartment → Sign contract → Pay deposit |
| **L** | Landlord | Register → List apartment → Screen applicants → Accept → Generate contract → Receive payment |
| **A** | Admin | Verify users → Assign account manager → Confirm appointments → Generate contracts → Resolve disputes |
| **M** | Marketplace | Register / login → Browse listings → Buy or Sell items with escrow |

---

## Phase 0 — Immediate: Fix the 3 broken GDPR wires (1–2 days)

These items are **built but broken** — wrong API URLs or missing logic. Fix them first.

### 0-A: Terms checkbox in registration (T + L)
**What's missing:** `RegisterForm.tsx` has no checkbox. Backend already enforces `termsAccepted=true`.  
**Files to change:**
- `frontend/src/types/domain.ts` — add `termsAccepted: boolean` to `RegisterPayload`
- `frontend/src/services/authService.ts` — pass `termsAccepted: true` in register body
- `frontend/src/components/auth/RegisterForm.tsx` — add `termsAccepted` checkbox state, validate it before submit, render checkbox with links to `/terms-of-service` and `/privacy-policy`

### 0-B: Wire "Download my data" to real endpoint (T + L)
**What's broken:** `usePrivacySettings.downloadMyData()` calls `/api/gdpr/export` (doesn't exist). Real endpoint: `GET /api/auth/users/me/export`.  
Also: it shows a toast but doesn't download the file. Need to convert the JSON response into a downloadable `.json` file using a Blob URL.  
**Files to change:**
- `frontend/src/hooks/usePrivacySettings.ts` — change URL to `/api/auth/users/me/export`, parse JSON response, trigger `<a download>` Blob

### 0-C: Wire "Delete my account" to real endpoint + logout (T + L)
**What's broken:** `requestAccountDeletion()` calls `DELETE /api/gdpr/account` (doesn't exist). Real endpoint: `DELETE /api/auth/users/me`.  
Also: after deletion, the UI only shows a toast. It must clear all tokens and redirect to `/`.  
`window.prompt()` is also bad UX — replace with an in-page confirmation modal.  
**Files to change:**
- `frontend/src/hooks/usePrivacySettings.ts` — fix URL, return `{ ok }` response
- `frontend/src/components/settings/PrivacySettingsLayout.tsx` — replace `window.prompt` with a styled confirmation modal; call `clearTokens()` + `navigate('/')` on success

---

## Phase 1 — Tenant core journey (days 2–8)

### 1-A: Apartment search & browse page (T step 3)
**Route:** `GET /apartments` (new page + route)  
**What it does:** Grid/list of available apartments with search filters (city, price range, move-in date, type, rooms).  
**Backend:** `GET /api/apartments` with `ApartmentSpecifications` filter already exists.  
**New files:** `pages/ApartmentsPage.tsx`, `components/apartments/ApartmentCard.tsx`, `components/apartments/SearchFilters.tsx`  
**Hook:** `useApartments.ts` — replaces `data/featuredApartments.ts` (which is mock) for real API

### 1-B: Apartment detail page (T step 3 → 4)
**Route:** `/apartments/:id`  
**What it does:** Full listing view — photos, description, landlord info (public profile), "Book a viewing" and "Apply" CTA buttons.  
**Backend:** `GET /api/apartments/{id}` + `GET /api/auth/users/{landlordId}` (already wired returning `PublicProfileDto`)  
**New files:** `pages/ApartmentDetailPage.tsx`, `components/apartments/ViewingRequestModal.tsx`

### 1-C: Booking application form (T step 5)
**Route:** Modal or `/apartments/:id/apply`  
**What it does:** Multi-step form: personal details (pre-filled from profile), move-in dates, occupation/income, habits, references, document upload URLs.  
**Backend:** `POST /api/booking-applications`  
**New files:** `components/apartments/BookingApplicationForm.tsx`

### 1-D: Viewing request modal (T step 5)
**What it does:** Pick date/time, optional message to landlord, submit.  
**Backend:** `POST /api/viewing-requests`  
**New files:** `components/apartments/ViewingRequestModal.tsx`

### 1-E: Tenant dashboard — real data (T step 2)
**What's there:** All widgets exist but consume `data/applicant*.ts` mock files.  
**Changes:**
- `hooks/useApplicantApplications.ts` → call `GET /api/booking-applications?tenantId=me`
- `hooks/useApplicantStats.ts` → derive from applications/viewing-requests response
- `hooks/useApplicantMessages.ts` → call `GET /api/conversations`
- `components/applicant-dashboard/ApplicantApplicationsTable.tsx` → render real data, add status badges, action buttons (withdraw, view) 
- `components/applicant-dashboard/ApplicantMessagesWidget.tsx` → render real conversations

### 1-F: AI / Smart Matching prompt (T step 3 — from journey map)
**What it does:** The journey map shows "Smart Matching: answer following questions to determine: Student (yes/no), Pets (yes/no), Smoking (yes/no)".  
**New component:** `components/apartments/SmartMatchModal.tsx` — short onboarding quiz that populates search filters and tenant qualifying score. Can be client-side only initially.

---

## Phase 2 — Landlord core journey (days 9–16)

### 2-A: List an apartment form (L step 3)
**Route:** `/dashboard/landlord/listings/new`  
**What it does:** Multi-step form: title, address, type, rooms, price (kalt/warm), deposit, available from/to, description, photos (URL input for now), amenities.  
**Backend:** `POST /api/apartments`  
**New files:** `pages/CreateListingPage.tsx`, `components/landlord-dashboard/CreateListingForm.tsx`

### 2-B: Manage applications & screening (L step 5)
**What it does:** Table of incoming booking applications per listing — expand to see tenant profile (qualifying score, occupation, habits). Accept/decline with reason.  
**Backend:** `GET /api/booking-applications?apartmentId=:id`, `PUT /api/booking-applications/:id/status`  
**Changes:** Wire `hooks/useLandlordApplications.ts` to real API; add Accept/Decline actions to `LandlordApplicationsWidget.tsx`

### 2-C: Viewing time management (L step 6)
**What it does:** List of viewing requests for landlord's apartments. Accept/decline/propose alternative time.  
**Backend:** `GET /api/viewing-requests?apartmentId=:id`, `PUT /api/viewing-requests/:id/status`  
**Changes:** Wire `hooks/useLandlordListings.ts`, add viewing-requests widget to landlord dashboard

### 2-D: Tenant screening sidebar (L step 5 — from journey map)
**What the map shows:** Screening questions include:
- Why does tenant want to move / preferred move-in date
- About the tenant (adults, relations, children, first, manager, pets, job type)  
- About tenant: hobbies, habits, interests, **personality type**
- Funding source: single, family, scholarship, company, support (per day subletting)  
**Implementation:** Displayed in application detail view — map `BookingApplication` fields already captured (`reason`, `habits`, `occupation`) + extend with personality fields when `ApplicantProfileDetails` API is added

### 2-E: Landlord dashboard — real data (L step 2)
Mirror of 1-E for landlord side:
- `hooks/useLandlordStats.ts` → call `GET /api/apartments?landlordId=me` + summarise
- `hooks/useLandlordListings.ts` → `GET /api/apartments?landlordId=me` (replaces mock)
- `hooks/useLandlordMessages.ts` → `GET /api/conversations` (replaces mock)
- `hooks/useLandlordApplications.ts` → `GET /api/booking-applications` (replaces mock)

### 2-F: Deposit section (L step 10 — from journey map)
**What the map shows:** "See deposits" + "Check payments on each tenant and administration financial platform"  
**New component:** `components/landlord-dashboard/LandlordDepositsWidget.tsx` — shows deposit status per tenant (pending, received, released)

---

## Phase 3 — In-app messaging (days 17–20)

### 3-A: Conversation list + thread view
**Both T and L** — the journey map shows messaging as a required step before booking confirmation.  
**Backend:** `GET /api/conversations`, `GET /api/conversations/:id/messages`, `POST /api/messages`  
**New files:**
- `pages/MessagesPage.tsx` (or inline in each dashboard sidebar)
- `components/messaging/ConversationList.tsx`
- `components/messaging/MessageThread.tsx`
- `components/messaging/MessageComposer.tsx`

### 3-B: Notification badge
Show unread message count in header and dashboard sidebar nav items.  
**Backend:** `GET /api/notifications?unreadOnly=true`  
**Changes:** `components/Header.tsx`, `components/landlord-dashboard/LandlordSidebar.tsx`, `components/applicant-dashboard/ApplicantSidebar.tsx`

---

## Phase 4 — Payments & Contracts (days 21–30)

### 4-A: Stripe Connect — landlord onboarding (L + A)
**What the journey map shows:** "Stripe Connect integration (maybe in Dashboard)"  
**What it does:** Landlord connects their Stripe account (or sub-account) so they can receive payments.  
**Backend needed:** `POST /api/payments/connect` (Stripe Connect OAuth), `GET /api/payments/account-status`  
**New files:** `components/landlord-dashboard/StripeConnectWidget.tsx`

### 4-B: Deposit payment flow (T)
**What the journey map shows:** "Tenant notes deposit is paid" → "Landlord deposits first deposit / received"  
**What it does:** Tenant sees payment request, clicks "Pay deposit", redirected to Stripe Checkout, backend creates PaymentIntent.  
**Backend needed:** `POST /api/payments/create-intent`, `POST /api/payments/webhook` (Stripe)  
**New files:** `components/apartments/PayDepositModal.tsx`

### 4-C: Contract generation (A + L + T)
**What the journey map shows:** Admin/landlord fills in:
- Full name, date of birth, driver's license, email, phone, service address, company name
- PLUS payment offer, deposit, monthly rental, move-in date  
**What it does:** Generates a HTML/PDF contract pre-filled from booking application + user profile.  
**Backend needed:** `POST /api/contracts/generate` (returns PDF or stored document URL)  
**New files:**
- `components/admin-dashboard/ContractGeneratorForm.tsx`
- `components/landlord-dashboard/LandlordContractSection.tsx`

### 4-D: Recurring rent & reminder emails (L — from journey map)
**What the map shows:** "Recurring rent email 21 days before due" → "email 10 days before" → "email 3 days before" → "email on deadline day"  
**Backend needed:** `DataRetentionService`-style scheduled job for payment reminders (already have `@EnableScheduling`)  
**New service:** `PaymentReminderService.java` — emit reminder events at –21/–10/–3/0 days

---

## Phase 5 — Admin operational flow (days 31–36)

### 5-A: Admin dashboard — real data
All sections currently use mock `data/admin*.ts` files.  
- `hooks/useAdminStats.ts` → `GET /api/admin/stats`
- `hooks/useAdminGdpr.ts` → `GET /api/admin/gdpr-requests` (currently admin manually processes)
- `hooks/useTrustAndSafety.ts` → `GET /api/admin/incidents`
- `hooks/useAdminAnalytics.ts` → `GET /api/admin/analytics`

### 5-B: User verification workflow (A)
**What the map shows:** Admin verifies Profile Photo or Selfie ID, Telephone, Date of Birth, Contact Address.  
**What it does:** Admin sees a queue of unverified users, clicks to review uploaded documents, marks as verified/rejected.  
**Backend needed:** `GET /api/admin/verification-queue`, `PUT /api/admin/users/:id/verify`  
**New files:** `components/admin-dashboard/AdminVerificationQueue.tsx`

### 5-C: Dispute resolution flow (A)
**What the map shows:** "Strong community and dispute is reached"  
**What it does:** Admin can view disputes raised by tenants/landlords, add notes, mark as resolved.  
**Backend needed:** `GET /api/admin/disputes`, `POST /api/admin/disputes/:id/resolve`  
**New files:** `components/admin-dashboard/AdminDisputePanel.tsx`

### 5-D: Account manager assignment (A + L)
**What the map shows:** "Set Sichr Account Manager" (for signed landlords), "Email group and high priority generated for paid administration"  
**What it does:** Admin assigns an account manager to a landlord. Landlord sees "Your account manager: [name]" in dashboard.  
**Backend needed:** `PUT /api/admin/users/:id/account-manager`

---

## Phase 6 — Marketplace lane (days 37–42)

The user journey map shows a completely separate **Marketplace** flow — a P2P buying/selling platform (not apartment rental).

### 6-A: Marketplace browse page
**Route:** `/marketplace`  
**What it does:** Grid of items for sale with filters — category, price, condition.  
**New files:** `pages/MarketplacePage.tsx`, `components/marketplace/ItemCard.tsx`, `components/marketplace/MarketplaceFilters.tsx`

### 6-B: Item detail + Buy flow
**What the map shows:** "Click on offer → message or Buy Now → pay in fiat + deposit → receive item → confirm receipt"
1. Item detail page with seller info (public profile)
2. "Message seller" opens conversation
3. "Buy Now" → escrow deposit payment (Stripe)
4. Buyer confirms receipt → funds released to seller minus 3% platform fee

### 6-C: Sell flow
**What the map shows:** "Edit current item → receive messages for offers → agree with buyer → deposit contract expects → offer now → fee minus 3% transferred → check item as sold out"
1. "Create listing" form (title, description, price, photos, condition)
2. Offer inbox
3. Accept offer → escrow created
4. Funds released → item marked sold

**Backend needed:** Separate `Marketplace` domain or reuse `Apartment` entity with `type=MARKETPLACE`. Likely needs new entities: `MarketplaceItem`, `MarketplaceoOffer`, `MarketplaceEscrow`.

---

## Progress Tracker

| Phase | Area | Status | Est. % gain |
|---|---|---|---|
| **0-A** | Terms checkbox at registration | ⬜ Not started | +3% |
| **0-B** | Download my data — real API + file download | ⬜ Not started | +2% |
| **0-C** | Delete account — real API + logout + modal | ⬜ Not started | +3% |
| **1-A** | Apartment search/browse page | ⬜ Not started | +5% |
| **1-B** | Apartment detail page | ⬜ Not started | +4% |
| **1-C** | Booking application form | ⬜ Not started | +4% |
| **1-D** | Viewing request modal | ⬜ Not started | +3% |
| **1-E** | Tenant dashboard — real data | ⬜ Not started | +5% |
| **1-F** | Smart matching / tenant quiz | ⬜ Not started | +2% |
| **2-A** | Create listing form | ⬜ Not started | +4% |
| **2-B** | Manage applications + screening | ⬜ Not started | +4% |
| **2-C** | Viewing time management | ⬜ Not started | +3% |
| **2-D** | Tenant screening sidebar | ⬜ Not started | +2% |
| **2-E** | Landlord dashboard — real data | ⬜ Not started | +5% |
| **2-F** | Deposit widget | ⬜ Not started | +1% |
| **3-A** | Messaging (conversation list + thread) | ⬜ Not started | +5% |
| **3-B** | Notification badge | ⬜ Not started | +2% |
| **4-A** | Stripe Connect — landlord onboarding | ⬜ Not started | +3% |
| **4-B** | Deposit payment flow (tenant) | ⬜ Not started | +4% |
| **4-C** | Contract generation | ⬜ Not started | +4% |
| **4-D** | Recurring rent reminder emails | ⬜ Not started | +2% |
| **5-A** | Admin dashboard — real data | ⬜ Not started | +3% |
| **5-B** | User verification workflow | ⬜ Not started | +3% |
| **5-C** | Dispute resolution | ⬜ Not started | +2% |
| **5-D** | Account manager assignment | ⬜ Not started | +1% |
| **6-A** | Marketplace browse page | ⬜ Not started | +3% |
| **6-B** | Marketplace buy flow | ⬜ Not started | +3% |
| **6-C** | Marketplace sell flow | ⬜ Not started | +3% |

**Running total (from ~55%): 55% + all phases = ~100%**

---

## What to implement next (suggested order)

Phase 0 should be implemented **immediately** — it takes 1–2 days and fixes working-but-broken features that are already 90% done.

After that, the highest-leverage item by user count is **Phase 1** (every tenant goes through this path), then **Phase 2** (every landlord), then **Phase 3** (both sides need messaging to close a deal).

Phases 4–5 require payment infrastructure decisions (Stripe keys, webhooks, deployment environment) so they should be scoped once the core journey is functional.

Phase 6 (Marketplace) is a separate product entirely and can be developed in parallel by a second track once the apartment rental loop is closed.
