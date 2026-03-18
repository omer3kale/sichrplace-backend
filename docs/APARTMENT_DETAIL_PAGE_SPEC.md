# Apartment Detail Page Implementation Spec

**Objective:** Migrate `offer.html` to a modern React detail page (`/apartments/:id`) integrated with the Java Spring Boot backend and FTL-1 listing flow.

**Status:** Requires both React component implementation and minimal backend DTO extension.

---

## 1. React Page & Component Design

### File Structure

```
frontend/src/
├── pages/
│   └── ApartmentDetailPage.tsx          ← Route handler for /apartments/:id
├── components/
│   └── apartment-detail/
│       ├── ApartmentDetailHeader.tsx    ← Offer ID + breadcrumb + back button
│       ├── ImageGallery.tsx             ← Image carousel (prev/next navigation)
│       ├── ApartmentMainInfoCard.tsx    ← Title, address, price, rent type
│       ├── IncludedInPriceBlock.tsx     ← Utilities, WiFi, cleaning, TV fee
│       ├── KeyFeaturesSummary.tsx       ← Size, rooms, beds, guests, furnished
│       ├── AmenitiesBlock.tsx           ← Amenity grid (15+ icons/labels)
│       ├── DescriptionsBlock.tsx        ← Description + area description
│       ├── AvailabilityRulesBlock.tsx   ← Min stay, notice period, dates, timeslot
│       └── LandlordSidebar.tsx          ← Landlord panel with CTAs
├── hooks/
│   └── useApartment.ts                  ← Fetch single apartment by ID
└── types/
    └── domain.ts                        ← Add ApartmentDetail interface
```

### Component Responsibilities & Props

#### **ApartmentDetailPage** (`pages/ApartmentDetailPage.tsx`)

**Responsibility:**
- Route handler for `/apartments/:id`. Extracts `id` from route params.
- Calls `useApartment(id)` to fetch apartment data.
- Handles loading, error (404, generic), and success states.
- Renders a two-column layout: left = details, right = sidebar.
- Mirrors the legacy `offer.html` layout and navigation flow.

**Behavior:**
- If `isNotFound = true` (404): shows "Apartment not found" with back button.
- If `error = true` (generic): shows "Unable to load apartment" with retry.
- If `isLoading = true`: renders skeleton loaders in place of each section.
- On success: full detail page with all sections and CTAs.

**Structure:**
```
<Header />
<ApartmentDetailHeader id={id} />
<main className="detail-layout">
  <div className="detail-left">
    <ImageGallery />
    <ApartmentMainInfoCard />
    <IncludedInPriceBlock />
    <KeyFeaturesSummary />
    <AmenitiesBlock />
    <DescriptionsBlock />
    <AvailabilityRulesBlock />
  </div>
  <div className="detail-right">
    <LandlordSidebar />
  </div>
</main>
<Footer />
```

---

#### **ApartmentDetailHeader** (`ApartmentDetailHeader.tsx`)

**Responsibility:**
- Breadcrumb: "Apartments > [City] > [Property Type]"
- Back button (navigates to `/apartments` or previous filters)
- **Offer ID display:** "Offer ID: #123" (centered, prominent)
- Status badge if PENDING/ARCHIVED.

**Props:**
```typescript
interface Props {
  id: number;
  title: string;
  city: string;
  propertyType: PropertyType;
  status: string; // AVAILABLE, PENDING, RENTED, ARCHIVED
}
```

**Legacy mapping:**
- Replaces the sticky header with "back to listings" link from `offer.html`.
- Offer ID was not shown in legacy but should be prominent in new version.

---

#### **ImageGallery** (`ImageGallery.tsx`)

**Responsibility:**
- Carousel of images from `imageUrls` (JSON array parsed on the React side).
- Prev/Next buttons for navigation (disabled at start/end).
- Full-size image display with lazy loading.
- Fallback placeholder if no images.
- Optional: click to expand to lightbox/modal.

**Props:**
```typescript
interface Props {
  imageUrls: string[]; // Parsed from ApartmentDto.imageUrls (JSON string)
  title: string;       // For alt text
}
```

**Legacy mapping:**
- Direct copy of legacy `offer.html` image carousel (buttons, styling, carousel logic).

---

#### **ApartmentMainInfoCard** (`ApartmentMainInfoCard.tsx`)

**Responsibility:**
- **Title:** `title` (h2 with primary color)
- **Address:** Full address (street, number, postal, city) as h3
- **Price section:**
  - Main rent: `totalRent` (large, bold, primary color)
  - Price period: "/month"
  - Rent type badge: "WARM" (red gradient, "Warmmiete") or "KALT" (blue gradient, "Kaltmiete")
  - Explanation text: "Base rent without utilities" or "Rent includes utilities"
- **Deposit:** `deposit`
- **Additional costs:** `additionalCosts` (if > 0)

**Props:**
```typescript
interface Props {
  title: string;
  streetName: string;
  houseNumber: string;
  postalCode: string;
  city: string;
  totalRent: number;
  coldRent: number;
  warmUtilities: number;
  deposit: number;
  additionalCosts?: number;
}
```

**Price type derivation:**
- If `warmUtilities > 0`, show "WARM" (Warmmiete).
- If `warmUtilities === 0`, show "KALT" (Kaltmiete).

**Legacy mapping:**
- Directly mirrors the `.price-section` div, rent-type badge, and explanation text from `offer.html`.

---

#### **IncludedInPriceBlock** (`IncludedInPriceBlock.tsx`)

**Responsibility:**
- List of services included in rent (checkmarks or pills):
  - Utilities included (derived from `warmUtilities > 0`)
  - WiFi included (`wifi = true`)
  - Cleaning service (`cleaningService = true`)
  - TV fee (`tvFee = true`)
- Shows only if at least one item is true.

**Props:**
```typescript
interface Props {
  warmUtilities: number;
  wifi: boolean;
  cleaningService: boolean;
  tvFee: boolean;
}
```

**Legacy mapping:**
- New section (not in legacy); adds clarity on price breakdown.
- Complements the price type explanation.

---

#### **KeyFeaturesSummary** (`KeyFeaturesSummary.tsx`)

**Responsibility:**
- Key specs in a grid or list:
  - Size (m²): `size`
  - Property type: `propertyType` (with label)
  - Rooms: `rooms`
  - Single beds: `singleBeds`
  - Double beds: `doubleBeds`
  - Max persons: `maxPersons`
  - Furnished: `furnished` (Yes/No)
  - Floor: `floor` (if present)

**Props:**
```typescript
interface Props {
  propertyType: PropertyType;
  size: number;
  rooms: number;
  singleBeds: number;
  doubleBeds: number;
  maxPersons: number;
  furnished: boolean;
  floor?: number;
}
```

**Legacy mapping:**
- Replaces scattered mentions of "Details" in the legacy page with a dedicated summary card.

---

#### **AmenitiesBlock** (`AmenitiesBlock.tsx`)

**Responsibility:**
- Grid of amenity icons + labels (2–3 columns).
- Each amenity is a boolean flag on `ApartmentDto`.
- Show amenity if boolean = true.
- Icons and labels (teaching example from ApartmentCard):
  - Wifi 📶
  - Washing machine 🧺
  - Dryer 🌀
  - Dishwasher 🍽️
  - TV 📺
  - Kitchen 🍳
  - Air conditioning ❄️
  - Heating 🔥
  - Private bathroom 🚿
  - Cleaning service 🧹
  - Elevator 🛗
  - Pets allowed 🐾
  - Smoking allowed 🚬
  - Parking 🅿️
  - Balcony 🌳

**Props:**
```typescript
interface Props {
  wifi: boolean;
  washingMachine: boolean;
  dryer: boolean;
  dishwasher: boolean;
  tv: boolean;
  kitchen: boolean;
  airConditioning: boolean;
  heating: boolean;
  privateBathroom: boolean;
  cleaningService: boolean;
  elevator: boolean;
  petsAllowed: boolean;
  smokingAllowed: boolean;
  parkingAvailable: boolean;
  balcony: boolean;
}
```

**Legacy mapping:**
- Replaces the "Full Amenities List" section in `offer.html`.
- Uses visual icons instead of bullet-point list for better UX.

---

#### **DescriptionsBlock** (`DescriptionsBlock.tsx`)

**Responsibility:**
- Two subsections:
  1. **Description:** Full `description` field (paragraph text).
  2. **Area Description:** Full `areaDescription` field (paragraph text).
- Each subsection is optional; only show if filled.
- Use h3 headings and readable paragraph styling.

**Props:**
```typescript
interface Props {
  description: string | null;
  areaDescription: string | null;
}
```

**Legacy mapping:**
- Directly mirrors `<!-- Description of Apartment -->` and `<!-- Description of Area -->` sections.

---

#### **AvailabilityRulesBlock** (`AvailabilityRulesBlock.tsx`)

**Responsibility:**
- Display rental rules and availability constraints:
  - Available from: `availableFromAt` (formatted date)
  - Available until: `availableUntilAt` (formatted date, or "open-ended" if null)
  - Min stay: `minStayDays` (with unit conversion: days/weeks/months)
  - Timeslot type: `timeslotType` (FIXED = "Fixed dates" / FLEXIBLE = "Flexible move-in/out")
  - Notice period: `noticePeriodDays` (days required to terminate)
  - Payment due day: `paymentDueDay` (day of month)
  - Exchange offer flag: `isExchangeOffer` (badge if true)
- Format as list or structured cards.

**Props:**
```typescript
interface Props {
  availableFromAt: string;     // ISO-8601
  availableUntilAt: string | null;
  minStayDays: number;
  timeslotType: 'FIXED' | 'FLEXIBLE';
  noticePeriodDays: number;
  paymentDueDay: number;
  isExchangeOffer: boolean;
}
```

**Legacy mapping:**
- Replaces scattered "Availability" text with a structured, scannable section.
- New fields (`noticePeriodDays`, `paymentDueDay`) provide clarity on contract details.

---

#### **LandlordSidebar** (`LandlordSidebar.tsx`)

**Responsibility:**
- Fixed or sticky right sidebar (responsive: moves to bottom on mobile).
- Contains:
  1. **Offer ID badge:** "Offer ID: #<id>" (centered, large, primary color)
  2. **Landlord info:**
     - Name or "Anonymous" + optional type (private/company)
  3. **Action buttons (full-width stacked):**
     - "Message Landlord" → opens chat or navigates to `/chat?apartmentId=:id`
     - "Request Viewing" → navigates to `/viewing-request?apartmentId=:id`
     - "Request Booking" → navigates to `/booking-request?apartmentId=:id`
     - "How to Book?" → modal or navigates to `/faq?section=booking`
  4. **Support links:**
     - "Customer Service" → mailto link with pre-filled subject (Offer ID)
     - "Contact Us" → navigates to `/customer-service?apartmentId=:id`

**Props:**
```typescript
interface Props {
  id: number;                  // Offer ID
  landlordId: number;
  landlordDisplayName: string;
  landlordType?: 'PRIVATE' | 'COMPANY'; // Optional enum
}
```

**CTA Navigation:**
- All destination URLs include `apartmentId=:id` as a query param.
- The Offer ID is pre-filled in support links (e.g., email subject).

**Legacy mapping:**
- Directly mirrors the `offer-right` panel structure, buttons, and styling.

---

## 2. Data & Hook Design

### Required ApartmentDto Fields

The existing `ApartmentDto` already covers most detail page needs, but **must be extended** to include:

#### **Currently present in ApartmentDto:**
- Identity: `id`, `ownerId`, `ownerName`
- Core: `title`, `description`
- Address: `streetName`, `houseNumber`, `city`, `postalCode`, `stateName`, `country`
- Pricing: `coldRent`, `warmUtilities`, `coldUtilities`, `totalRent`, `deposit`, `additionalCosts`
- Physical: `rooms`, `size`, `floor`, `totalFloors`
- Features: `furnished`, `petsAllowed`, `smokingAllowed`, `parkingAvailable`, `balcony`, `elevator`, `wheelchairAccessible`
- Media: `imageUrls` (JSON string), `virtualTourUrl`
- Energy: `energyEfficiencyClass`, `energyCertificateType`
- Availability: `availableFromAt`, `availableUntilAt`, `status`
- Audit: `createdAt`, `updatedAt`

#### **MUST add to ApartmentDto:**

| Field | Type | Source | Purpose |
|-------|------|--------|---------|
| `areaDescription` | String | `Apartment.areaDescription` | Area description section |
| `propertyType` | String (enum) | `Apartment.propertyType` | Key features display |
| `singleBeds` | Integer | `Apartment.singleBeds` | Beds & occupancy |
| `doubleBeds` | Integer | `Apartment.doubleBeds` | Beds & occupancy |
| `maxPersons` | Integer | `Apartment.maxPersons` | Capacity summary |
| `minStayDays` | Integer | `Apartment.minStayDays` | Availability rules |
| `timeslotType` | String (enum) | `Apartment.timeslotType` | Flexible vs fixed dates |
| `noticePeriodDays` | Integer | `Apartment.noticePeriodDays` | Termination notice |
| `paymentDueDay` | Integer | `Apartment.paymentDueDay` | Rent payment schedule |
| `isExchangeOffer` | Boolean | `Apartment.isExchangeOffer` | Exchange flag badge |
| `wifi` | Boolean | `Apartment.wifi` | Amenities grid |
| `washingMachine` | Boolean | `Apartment.washingMachine` | Amenities grid |
| `dryer` | Boolean | `Apartment.dryer` | Amenities grid |
| `dishwasher` | Boolean | `Apartment.dishwasher` | Amenities grid |
| `tv` | Boolean | `Apartment.tv` | Amenities grid |
| `kitchen` | Boolean | `Apartment.kitchen` | Amenities grid |
| `airConditioning` | Boolean | `Apartment.airConditioning` | Amenities grid |
| `heating` | Boolean | `Apartment.heating` | Amenities grid |
| `privateBathroom` | Boolean | `Apartment.privateBathroom` | Amenities grid |
| `cleaningService` | Boolean | `Apartment.cleaningService` | Included in price + amenities |
| `tvFee` | Boolean | `Apartment.tvFee` | Included in price |

#### **ApartmentDto Implementation Changes**

In `com.sichrplace.backend.dto.ApartmentDto`:

```java
// Add these fields to the class:
private String areaDescription;
private String propertyType;
private Integer singleBeds;
private Integer doubleBeds;
private Integer maxPersons;
private Integer minStayDays;
private String timeslotType;
private Integer noticePeriodDays;
private Integer paymentDueDay;
private Boolean isExchangeOffer;

// Amenity booleans:
private Boolean wifi;
private Boolean washingMachine;
private Boolean dryer;
private Boolean dishwasher;
private Boolean tv;
private Boolean kitchen;
private Boolean airConditioning;
private Boolean heating;
private Boolean privateBathroom;
private Boolean cleaningService;
private Boolean tvFee;
```

Update `ApartmentDto.fromEntity()` to map these fields from the `Apartment` entity (which already has them).

---

### React Type Definition

Create (or extend) `ApartmentDetail` interface in `frontend/src/types/domain.ts`:

```typescript
/**
 * Full apartment detail — returned by GET /api/apartments/{id}.
 * Maps 1:1 to ApartmentDto.java after fields are added.
 * 
 * All fields are required for the detail page except:
 *   - areaDescription, virtualTourUrl, energyEfficiencyClass, 
 *     energyCertificateType, stateName (optional; show only if present)
 */
export interface ApartmentDetail {
  // Identity & ownership
  id: number;
  ownerId: number;
  ownerName: string;

  // Core listing info
  title: string;
  description: string;
  areaDescription?: string; // optional

  // Address
  streetName: string;
  houseNumber: string;
  city: string;
  postalCode: string;
  stateName?: string;
  country: string;

  // Pricing (German model)
  coldRent: number;
  warmUtilities: number;
  coldUtilities: number;
  totalRent: number;
  deposit: number;
  additionalCosts?: number;

  // Property classification
  propertyType: PropertyType; // "SHARED_ROOM" | "PRIVATE_ROOM" | "STUDIO" | "APARTMENT"

  // Physical
  rooms: number;
  size: number; // m²
  singleBeds: number;
  doubleBeds: number;
  maxPersons: number;
  floor?: number;
  totalFloors?: number;

  // Features
  furnished: boolean;
  petsAllowed: boolean;
  smokingAllowed: boolean;
  parking Available: boolean;
  balcony: boolean;
  elevator: boolean;
  wheelchairAccessible: boolean;

  // Amenities (boolean flags)
  wifi: boolean;
  washingMachine: boolean;
  dryer: boolean;
  dishwasher: boolean;
  tv: boolean;
  kitchen: boolean;
  airConditioning: boolean;
  heating: boolean;
  privateBathroom: boolean;
  cleaningService: boolean;
  tvFee: boolean;

  // Stay rules
  minStayDays: number;
  timeslotType: 'FIXED' | 'FLEXIBLE';
  noticePeriodDays: number;
  paymentDueDay: number;
  isExchangeOffer: boolean;

  // Availability
  availableFromAt: string; // ISO-8601
  availableUntilAt?: string | null;
  status: 'AVAILABLE' | 'PENDING' | 'RENTED' | 'ARCHIVED';

  // Media
  imageUrls: string; // JSON string — must parse on client side
  virtualTourUrl?: string;

  // Energy & certificates
  energyEfficiencyClass?: string; // e.g., "A", "B", ...
  energyCertificateType?: string; // e.g., "EnEV"

  // Audit
  createdAt: string; // ISO-8601
  updatedAt: string; // ISO-8601
}
```

---

### Hook: `useApartment(id: number)`

**Location:** `frontend/src/hooks/useApartment.ts`

**Function signature:**
```typescript
export function useApartment(id: number) {
  // Returns
  return {
    apartment: ApartmentDetail | null,
    isLoading: boolean,
    error: boolean,
    isNotFound: boolean,  // true if 404 response
    refetch: () => void,
  };
}
```

**Behavior:**

1. **On mount:** Fetch `GET /api/apartments/{id}`.
2. **Loading state:** Set `isLoading = true` before fetch.
3. **Success (200):** Parse response, set `apartment`, `isLoading = false`.
4. **Not found (404):** Set `isNotFound = true`, `isLoading = false`.
5. **Generic error (5xx, network):** Set `error = true`, `isLoading = false`.
6. **Refetch:** Allow manual re-fetch (e.g., after retry button click).
7. **Dependency:** Re-run hook if `id` changes.

**Implementation sketch:**
```typescript
import { useState, useEffect } from 'react';
import type { ApartmentDetail } from '../types/domain';

const API_BASE = import.meta.env.VITE_API_URL ?? '';

export function useApartment(id: number) {
  const [apartment, setApartment] = useState<ApartmentDetail | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(false);
  const [isNotFound, setIsNotFound] = useState(false);

  const fetchApartment = () => {
    setIsLoading(true);
    setError(false);
    setIsNotFound(false);

    fetch(`${API_BASE}/api/apartments/${id}`)
      .then(r => {
        if (r.status === 404) return Promise.reject({ notFound: true });
        if (!r.ok) return Promise.reject({ notFound: false });
        return r.json() as Promise<ApartmentDetail>;
      })
      .then(data => {
        setApartment(data);
      })
      .catch(err => {
        if (err?.notFound) setIsNotFound(true);
        else setError(true);
      })
      .finally(() => setIsLoading(false));
  };

  useEffect(() => {
    if (id) fetchApartment();
  }, [id]);

  return {
    apartment,
    isLoading,
    error,
    isNotFound,
    refetch: fetchApartment,
  };
}
```

**Teaching note — error handling:**
- Distinguish 404 (apartment doesn't exist) from 5xx (server error).
- 404 → show "not found" UI.
- 5xx → show "error, try again" with refetch button.
- Network error → same as 5xx.

---

## 3. Offer ID, Navigation & User Flow

### Offer ID Pattern

**Definition:**
The **Offer ID is the apartment's primary key** (`id` column in the database). It is:
- The canonical identifier for support, messaging, and referrals.
- Always shown to the user (not hidden or derived).
- Passed as a query parameter to downstream flows.

**Display:**

1. **ApartmentDetailHeader** (top of page, prominent):
   - Breadcrumb style: "Apartments > [City] > [PropertyType]"
   - Offer ID: **"Offer ID: #<id>"** (centered, larger font, primary color)

2. **LandlordSidebar** (sticky right panel):
   - Top of sidebar: **"Offer ID: #<id>"** (badge-style, with background tint)
   - Serves as a reference for all CTAs below

**Example:**
```
Offer ID: #42
Landlord: Anna Schmidt
[Message Landlord btn]
[Request Viewing btn]
[Request Booking btn]
...
```

---

### Navigation Contracts

All navigation **includes** the Offer ID as a query parameter for idempotency and tracking.

#### **Route 1: Message Landlord**
- **Destination:** `/chat?apartmentId={id}`
- **Context:** Pre-fill the chat with the apartment title and Offer ID in the initial message.
- **Example URL:** `/chat?apartmentId=42`

#### **Route 2: Request Viewing**
- **Destination:** `/viewing-request?apartmentId={id}`
- **Context:** Pre-fill the apartment ID; the form shows apartment summary and Offer ID.
- **Example URL:** `/viewing-request?apartmentId=42`

#### **Route 3: Request Booking**
- **Destination:** `/booking-request?apartmentId={id}`
- **Context:** Pre-fill the apartment ID; the form shows apartment summary and Offer ID.
- **Example URL:** `/booking-request?apartmentId=42`

#### **Route 4: How to Book (FAQ / Info)**
- **Destination:** `/faq?section=booking` or modal on the same page
- **Context:** No apartment ID strictly needed, but can pass for context.
- **Example URL:** `/faq?section=booking`

#### **Route 5: Customer Service / Support**
- **Destination:** Email link: `mailto:support@sichrplace.de?subject=Offer%20ID:%20%2342&body=...`
- **Context:** Pre-fill email subject with "Offer ID: #42" and body stub.
- **Example:** `<a href="mailto:support@sichrplace.de?subject=Offer%20ID:%20%2342">Contact Support</a>`

---

### User Journey: List → Detail → Action

```
┌─────────────────────────────────────────────────────────────────────────┐
│ 1. LISTING PAGE (/apartments)                                          │
│    - User sees ApartmentCard grid (with pagination/filters)            │
│    - Clicks card image or "View Details" button on ApartmentCard       │
└─────────┬───────────────────────────────────────────────────────────────┘
          │
          └──> navigate('/apartments/42')  ← NO idempotency token; ID is truth
          │
┌─────────▼───────────────────────────────────────────────────────────────┐
│ 2. DETAIL PAGE (/apartments/42)                                        │
│    - Fetch GET /api/apartments/42 → ApartmentDetail                    │
│    - Render full detail view:                                          │
│      - Gallery, address, price, amenities, description, availability   │
│      - LandlordSidebar with Offer ID: #42                              │
│      - CTAs: Message, View, Book, FAQ, Support                         │
└─────────┬───────────────────────────────────────────────────────────────┘
          │
          ├──> (Message)   → navigate('/chat?apartmentId=42')
          │
          ├──> (View)      → navigate('/viewing-request?apartmentId=42')
          │
          ├──> (Book)      → navigate('/booking-request?apartmentId=42')
          │
          ├──> (FAQ)       → navigate('/faq?section=booking') or modal
          │
          └──> (Support)   → mailto link with Offer ID in subject
          │
┌─────────▼───────────────────────────────────────────────────────────────┐
│ 3. DOWNSTREAM FLOWS (not built in this PR)                             │
│    - /chat?apartmentId=42           ← Messaging interface              │
│    - /viewing-request?apartmentId=42 ← Viewing request form             │
│    - /booking-request?apartmentId=42 ← Booking application form        │
│    - /faq?section=booking           ← Help section                     │
│    - mailto:...?subject=Offer ID    ← Email support                    │
└─────────────────────────────────────────────────────────────────────────┘
```

---

### FTL-1 Flow Integration

**How this detail page fits into the larger FTL-1 flow:**

1. **Listing page** (`/apartments`):
   - User performs search/filters (URL params handled by `useSearchParams()` in `SearchFilters`).
   - `useApartments()` fetches paginated `ApartmentSummaryDto` results.
   - Each `ApartmentCard` renders a clickable card with summary data.

2. **Card click → navigation:**
   - `ApartmentCard` calls `navigate(`/apartments/${apartment.id}`)`
   - No extra state required; `id` is the single source of truth.

3. **Detail page** (`/apartments/:id`):
   - `useApartment(id)` fetches full `ApartmentDto` by ID.
   - Renders detail view with two-column layout (left = content, right = sidebar).
   - User reads full description, amenities, rules, and landlord info.
   - User chooses an action (message, view, book, support).

4. **Downstream (not in this PR):**
   - Each CTA navigates to a dedicated flow (chat, viewing request, booking request).
   - These flows use the `apartmentId` query param to pre-fill context.
   - No polling or polling-like behavior; each page fetches its own context on mount.

**Why no idempotency token:**
- The apartment `id` is immutable and globally unique.
- The "Offer ID" shown to users IS the same as the database `id`.
- Navigating to `/apartments/42` always fetches the same apartment; no ambiguity.
- Downstream flows (booking, viewing requests) will generate their own IDs for those entities.

---

## Implementation Checklist

### Backend (Minimal, ~30 min)

- [ ] Add 20+ missing fields to `ApartmentDto` (areaDescription, propertyType, singleBeds, doubleBeds, maxPersons, minStayDays, timeslotType, noticePeriodDays, paymentDueDay, isExchangeOffer, amenity booleans).
- [ ] Update `ApartmentDto.fromEntity()` to map all new fields from `Apartment`.
- [ ] Verify `GET /api/apartments/{id}` returns the extended `ApartmentDto`.

### React (Implementation order)

1. **Types** (`frontend/src/types/domain.ts`):
   - [ ] Add `ApartmentDetail` interface.

2. **Hook** (`frontend/src/hooks/useApartment.ts`):
   - [ ] Create `useApartment(id: number)` hook.
   - [ ] Test 200, 404, and error scenarios.

3. **Components** (bottom-up):
   - [ ] `ImageGallery` — image carousel with prev/next.
   - [ ] `ApartmentMainInfoCard` — title, address, price, rent type.
   - [ ] `IncludedInPriceBlock` — utilities, WiFi, cleaning, TV fee.
   - [ ] `KeyFeaturesSummary` — size, rooms, beds, furnished.
   - [ ] `AmenitiesBlock` — amenity grid with icons.
   - [ ] `DescriptionsBlock` — description + area description.
   - [ ] `AvailabilityRulesBlock` — min stay, timeslot, dates, notice period.
   - [ ] `ApartmentDetailHeader` — breadcrumb + back button + Offer ID.
   - [ ] `LandlordSidebar` — landlord name + CTAs + Offer ID.

4. **Page** (`frontend/src/pages/ApartmentDetailPage.tsx`):
   - [ ] Compose all components.
   - [ ] Connect `useApartment()` hook.
   - [ ] Handle loading, 404, error states.
   - [ ] Layout: left detail column + right sidebar.

5. **Routing** (`frontend/src/App.tsx`):
   - [ ] Add route: `<Route path="/apartments/:id" element={<ApartmentDetailPage />} />`

6. **Styling** (as you build):
   - [ ] Two-column responsive layout (stack on mobile).
   - [ ] Image gallery styling (carousel, buttons).
   - [ ] Card/section spacing and typography.
   - [ ] Sidebar sticky positioning.
   - [ ] Button styles matching existing design system.

### Testing

- [ ] Unit: `formatMinStay()`, `formatDate()`, amenity derivation.
- [ ] Integration: Load apartment by ID, confirm all fields render.
- [ ] E2E: Navigate from listing → detail → CTA (one CTA flow).
- [ ] Edge cases: 404, no images, missing optional fields (areaDescription).

---

## Key Teaching Points

1. **DTOs shape the API contract:**
   - Small summary DTO (`ApartmentSummaryDto`) for listings.
   - Full detail DTO (`ApartmentDto`) for single view.
   - Explicit field lists prevent over-fetching.

2. **URL as state:**
   - The apartment ID is the sole parameter in the URL.
   - No Redux, no context manager for the detail page — just the URL and the hook.
   - Other flows (filters, pagination) also use URL params; this is idiomatic React Router.

3. **Component composition:**
   - Each component is responsible for one section (gallery, amenities, sidebar, etc.).
   - Props are explicit and can be tested in isolation.
   - No component knows how to fetch data; the hook does.

4. **Error states matter:**
   - 404 (not found) is different from 5xx (server error).
   - Users expect different UI for "apartment deleted" vs. "server overloaded."

5. **Image URLs as JSON strings:**
   - The backend stores images as a JSON array string `"["url1","url2"]"`.
   - React parses this on the client side: `JSON.parse(apartment.imageUrls)`.
   - This keeps the backend stateless and the DTO serialization simple.

---

## Related Docs

- [Advanced Search Filter Alignment](./Advanced%20Search%20Filter%20Alignment%20-%20Complete%20Status%20Report.md)
- [FTL-1 Full-Stack Flow](./FULLSTACK_GOLDEN_PATH.md)
- [API Endpoints](./API_ENDPOINTS_BACKEND.md)
- [Backend Entity: Apartment](../src/main/java/com/sichrplace/backend/model/Apartment.java)
- [Backend DTO: ApartmentSummaryDto](../src/main/java/com/sichrplace/backend/dto/ApartmentSummaryDto.java)
- [Backend DTO: ApartmentDto](../src/main/java/com/sichrplace/backend/dto/ApartmentDto.java)

