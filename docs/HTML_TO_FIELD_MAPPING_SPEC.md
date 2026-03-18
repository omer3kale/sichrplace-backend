# Legacy HTML → Field Complete Implementation Spec
**Detail Page Migration: `offer.html` → React `/apartments/:id` Page**  
**Status:** Field extraction, mapping, and finish-line checklist  
**Reference:** `/Users/omeruckale/Downloads/SichrPlace/frontend/offer.html` (1100+ lines analyzed)

---

## 1. Field Extraction from `offer.html`

### Overview
The legacy `offer.html` displays apartment details in 6 main sections + sidebar. This spec extracts every visible data item and maps it to backend fields.

### 1.1 Image Gallery Section
**HTML:** `<div class="image-gallery">` with prev/next navigation, image counter

| Display Label | HTML Element ID | Implied Field | Type | Required |
|---|---|---|---|---|
| Apartment image | `offer-image` | `imageUrls` | JSON string array | Yes |
| Image counter | Computed | Computed from array length | Computed | Yes |
| Navigation (prev/next) | Buttons | Derived from current index | Computed | Yes |

**Notes:** Frontend parses JSON string client-side; backend returns `"["url1","url2"]"`.

---

### 1.2 Address & Title Section
**HTML:** `<h2 id="offer-title">` + `<h3 id="offer-address">`

| Display Label | HTML Element ID | Implied Backend Field | Type | Required |
|---|---|---|---|---|
| Apartment title | `offer-title` | `title` | String (200 chars) | Yes |
| Full address (multi-line) | `offer-address` | Derived: `${streetName} ${houseNumber}, ${postalCode} ${city}` | Computed string | Yes |
| Street name | — | `streetName` | String | Yes |
| Street number | — | `houseNumber` | String | Yes |
| City | — | `city` | String | Yes |
| Postal code | — | `postalCode` | String | Yes |
| State (optional) | — | `stateName` | String (optional) | No |
| Country | — | `country` | String (2-letter code) | Yes |

**Notes:** Address shown as formatted multi-line; data comes from separate fields.

---

### 1.3 Pricing & Rent Type Section
**HTML:** `<div class="price-section">` with rent-type badge and explanation

| Display Label | HTML Elements | Backend Field | Derivation | Type | Required |
|---|---|---|---|---|---|
| Main rent price | `offer-price` (`.main-price`) | `totalRent` | Direct value | BigDecimal | Yes |
| Price period label | Hardcoded "/month" | — | UI text (hardcoded) | String | — |
| Rent type badge (WARM/KALT) | `rent-type-badge`, `rent-type-text` | Derived `priceType` | `warmUtilities > 0 ? "WARM" : "KALT"` | String enum | Derived |
| Rent type icon (snowflake or fire) | `rent-type-icon` | Derived (KALT → ❄️, WARM → 🔥) | Based on priceType | Computed | Derived |
| Rent type explanation | `rent-type-explanation`, `rent-type-description` | Derived explanation text | "Base rent without utilities" or "Utilities included" | String | Derived |
| Deposit amount | `offer-deposit` | `deposit` | Direct value | BigDecimal | Yes |
| Cold utilities | — | `coldUtilities` | For internal breakdown (not shown directly in legacy HTML, but useful) | BigDecimal | Yes |
| Warm utilities | — | `warmUtilities` | For priceType derivation | BigDecimal | Yes |
| Additional costs | — | `additionalCosts` | Optional additional fees | BigDecimal | No |

**Notes:** 
- `priceType` is **derived** on frontend: `warmUtilities > 0` → "WARM", else "KALT".
- Rent type explanation is also **derived**: WARM → "Utilities included (heating, water, electricity)", KALT → "Base rent without utilities".
- Explanation shown with conditional styling (blue for KALT, red for WARM).

---

### 1.4 Quick Details Section
**HTML:** `<p id="offer-details">` (single paragraph with comma-separated items)

| Display Label | HTML Element ID | Backend Fields | Type | Required | Notes |
|---|---|---|---|---|---|
| Size (m²) | `offer-details` | `size` | BigDecimal | Yes | Displayed as "65 m²" or similar |
| Rooms count | `offer-details` | `rooms` | Integer | Yes | "2 rooms" |
| Property type | `offer-details` | `propertyType` | Enum (APARTMENT, STUDIO, etc.) | Yes | "Whole apartment" or label |
| Furnished status | `offer-details` | `furnished` | Boolean | Yes | "Furnished" or "Unfurnished" |
| Beds breakdown | `offer-details` | `singleBeds`, `doubleBeds` | Integer each | Yes | "1 single bed, 1 double bed" |
| Max persons | `offer-details` | `maxPersons` | Integer | Yes | "Up to 3 people" |
| Floor (optional) | `offer-details` | `floor` | Integer (optional) | No | "Floor 3 of 5" if present |

**Notes:**
- Legacy HTML shows these as comma-separated text in a single `<p>` element.
- Frontend should format and display with appropriate labels in React components.

---

### 1.5 Amenities & Extra Services Section
**HTML:** `<h3>Amenities and Extra Services</h3>` + `<p id="offer-amenities">` + `<h3>Full Amenities List</h3>` + `<ul id="detailed-amenities">`

| Display Label | HTML Element ID | Backend Field | Type | Required | Format/Notes |
|---|---|---|---|---|---|
| Amenities summary text | `offer-amenities` | Derived list | String (computed) | Derived | "WiFi, Heating, Washing Machine" etc. |
| **Boolean amenities (each):** | — | Individual boolean flags | Boolean | Yes | Each boolean = presence of amenity |
| − WiFi | `detailed-amenities` (as list item) | `wifi` | Boolean | Yes | ✅ if true |
| − Washing Machine | — | `washingMachine` | Boolean | Yes | ✅ if true |
| − Dryer | — | `dryer` | Boolean | Yes | ✅ if true |
| − Dishwasher | — | `dishwasher` | Boolean | Yes | ✅ if true |
| − TV | — | `tv` | Boolean | Yes | ✅ if true |
| − Kitchen | — | `kitchen` | Boolean | Yes | ✅ if true |
| − Air Conditioning | — | `airConditioning` | Boolean | Yes | ✅ if true |
| − Heating | — | `heating` | Boolean | Yes | ✅ if true |
| − Private Bathroom | — | `privateBathroom` | Boolean | Yes | ✅ if true |
| − Cleaning Service | — | `cleaningService` | Boolean | Yes | ✅ if true |
| − TV License Fee | — | `tvFee` | Boolean | Yes | ✅ if true |
| − Pets Allowed | — | `petsAllowed` | Boolean | Yes | ✅ if true |
| − Smoking Allowed | — | `smokingAllowed` | Boolean | Yes | ✅ if true |
| − Parking Available | — | `parkingAvailable` | Boolean | Yes | ✅ if true |
| − Balcony | — | `balcony` | Boolean | Yes | ✅ if true |
| − Elevator | — | `elevator` | Boolean | Yes | ✅ if true |
| − Wheelchair Accessible | — | `wheelchairAccessible` | Boolean | Yes | ✅ if true |
| Utilities JSON (raw) | — | `utilities` | JSON string (server-only) | No | Not displayed to frontend; server use only |

**Notes:**
- Legacy HTML shows a filtered list of amenities that are `true`.
- Frontend should render only amenities with `boolean === true`.
- "Amenities summary" is **derived** by combining true amenities into comma-separated string.

---

### 1.6 Descriptions Section
**HTML:** Two separate `<h3>` headers with `<p>` content

| Display Label | HTML Element ID | Backend Field | Type | Required | Notes |
|---|---|---|---|---|---|
| Apartment description | `offer-description` | `description` | String (2000 chars max) | Yes | Full text displayed as-is |
| Area description | `offer-area-description` | `areaDescription` | String (2000 chars max) | No | Optional; shown if present |

**Notes:**
- Both are free-text fields shown in separate sections.
- React components should render them as plain text (no HTML parsing required).

---

### 1.7 Availability & Rules Section
**HTML:** `<h3>Availability</h3>` + `<p id="offer-availability">`

| Display Label | HTML Element / Concept | Backend Field | Type | Required | Derivation / Format Notes |
|---|---|---|---|---|---|
| Move-in date | `offer-availability` text | `availableFromAt` | Instant (ISO-8601) | Yes | "Available from 1 Apr 2026" |
| Move-out date (if capped) | `offer-availability` text | `availableUntilAt` | Instant (ISO-8601, optional) | No | "Until 31 Dec 2027" or open-ended |
| Min stay in days/months | `offer-availability` text | `minStayDays` | Integer | Yes | "Minimum 30 days" or "1 month" |
| Timeslot type | `offer-availability` (implied) | `timeslotType` | Enum (FIXED, FLEXIBLE) | Yes | "Fixed lease" or "Flexible dates" |
| Notice period (days) | `offer-availability` (implied) | `noticePeriodDays` | Integer | Yes | "30 days notice" |
| Payment due date | `offer-availability` (possibly) | `paymentDueDay` | Integer (1–28) | Yes | "Rent due on day 1" |
| Exchange offer flag | `offer-availability` (possibly) | `isExchangeOffer` | Boolean | Yes | "🔄 Exchange offer" if true |

**Notes:**
- Legacy HTML combines these concepts into a single text block ("Min Stay, Move-in Date, Move-out Date").
- React component should parse and display each field with appropriate labels.
- Min stay can be formatted as "X days" or "Y months" for readability.

---

### 1.8 Landlord Info Section (Right Sidebar)
**HTML:** `<div class="offer-right">` with landlord box

| Display Label | HTML Element ID | Backend Field | Type | Required | Notes |
|---|---|---|---|---|---|
| Section title | Hardcoded "Landlord" | — | UI text | — | — |
| Landlord name | `landlord-name` | `ownerName` (derived from `owner` foreign key) | String | Yes | Format: `${owner.firstName} ${owner.lastName}` |
| Landlord ID / user ID | — | `ownerId` | Long | Yes | Needed for chat/contact links |

**Notes:**
- Legacy HTML shows only name and buttons.
- `ownerName` is **computed** in DTO from `User` entity's firstName + lastName fields.

---

### 1.9 Call-to-Action Buttons (CTAs)
**HTML:** `<div class="offer-right">` buttons + header buttons

| Button Label | HTML Action | Route / Feature | Required Params | Backend Field(s) Used | Notes |
|---|---|---|---|---|---|
| Message Landlord | `openChatPageModal()` | `/chat?apartmentId={id}` | `id` | `id`, `ownerName`, `ownerId` | Opens chat modal in legacy; navigates in React |
| Request Booking | `openBookingModal()` | `/booking-request?apartmentId={id}` | `id` | `id`, `title`, `totalRent` | Opens booking modal |
| How to Book? | `openHowToBookModal()` | Modal with instructions | — | — | Instructional modal (no data needed) |
| Customer Service | Email link | `mailto:support@...` | — | — | Hardcoded email (no apartment data) |
| Contact Us | Email link | `mailto:support@...?subject=Offer ID: #{id}` | `id` | `id` | Subject includes Offer ID |
| Share | `share()` | Web Share API or copy link | `id`, `title` | `id`, `title` | Click to share or copy |
| Add to Wishlist | `addToWishlist()` | localStorage | `id`, `title`, `totalRent`, `priceType` | Multiple fields | Stores in browser localStorage |

**Notes:**
- All CTAs use the apartment `id` as primary parameter.
- Offer ID badge should display `id` prominently (seen in Contact Us mailto subject).
- React detail page should pre-fill CTAs with `id` from URL params.

---

### 1.10 Location & Distance Section
**HTML:** `<div class="location-section">` with distance-widget and Google Maps

| Display Label | HTML Element | Implied Backend Fields | Type | Required | Source / Notes |
|---|---|---|---|---|---|
| Location/distance widget | `distance-widget-container` | `streetName`, `houseNumber`, `postalCode`, `city`, `country` | Address data | Derived on FE | Frontend calls Google Maps API with address |
| Google Map embed | `google-map` | Address fields (coordinates computed from address) | Applied to map | Derived on FE | Frontend geocodes address → displays map |
| Distances to nearby places | Widget computed | — | Computed on FE | Not stored in DB | Google Places API queries nearby: metro, shops, parks, etc. |

**Notes:**
- **These are not stored in backend.** Frontend uses Google Maps / Places APIs to compute distances from address.
- Backend provides address; frontend handles geo-computation.
- No new DTO fields needed for this section.

---

## 2. Legacy → Java → DTO → TypeScript Mapping

This section provides a **definitive field-by-field mapping** with status (existing, newly added, derived, missing).

### 2.1 Identity & Metadata

| Legacy Concept | Java Entity (`Apartment`) | `ApartmentDto` | `ApartmentDetail` (TS) | In Summary? | Status | Notes |
|---|---|---|---|---|---|---|
| Offer ID (apartment ID) | `id: Long` | `id: Long` | `id: number` | Yes (summary) | ✅ Existing | PK, used in all CTAs |
| Landlord name | `owner: User` → `User.firstName + User.lastName` | `ownerName: String` | `ownerName: string` | No (summary shows nothing) | ✅ Existing | Derived in DTO |
| Landlord ID | `owner.id: Long` | `ownerId: Long` | `ownerId: number` | No | ✅ Existing | FK to User |
| Created date | `createdAt: Instant` | `createdAt: Instant` | `createdAt: string` | No | ✅ Existing | Audit field |
| Updated date | `updatedAt: Instant` | `updatedAt: Instant` | `updatedAt: string` | No | ✅ Existing | Audit field |
| Status (AVAILABLE, RENTED, etc.) | `status: ApartmentStatus` enum | `status: String` | `status: 'AVAILABLE'\|'PENDING'\|'RENTED'\|'ARCHIVED'` | No | ✅ Existing | For display badges |

---

### 2.2 Address & Location

| Legacy Concept | Java Entity | `ApartmentDto` | `ApartmentDetail` (TS) | In Summary? | Status | Notes |
|---|---|---|---|---|---|---|
| Street name | `streetName: String (200)` | `streetName: String` | `streetName: string` | Yes | ✅ Existing | Part of address line |
| House number | `houseNumber: String (20)` | `houseNumber: String` | `houseNumber: string` | Yes | ✅ Existing | Part of address line |
| City | `city: String (100)` | `city: String` | `city: string` | Yes | ✅ Existing | Part of address line |
| Postal code | `postalCode: String (20)` | `postalCode: String` | `postalCode: string` | Yes | ✅ Existing | Part of address line |
| State/Province (optional) | `stateName: String (100, nullable)` | `stateName: String` | `stateName?: string` | No | ✅ Existing | German state name |
| Country code | `country: String (2)` | `country: String` | `country: string` | No | ✅ Existing | ISO 3166-1 alpha-2 |
| Formatted address (derived) | — | — | — | No | ✅ Derived on FE | Combine: `${streetName} ${houseNumber}, ${postalCode} ${city}` |

---

### 2.3 Core Listing Information

| Legacy Concept | Java Entity | `ApartmentDto` | `ApartmentDetail` (TS) | In Summary? | Status | Notes |
|---|---|---|---|---|---|---|
| Title | `title: String (200, not null)` | `title: String` | `title: string` | Yes | ✅ Existing | Apartment name/headline |
| Description | `description: String (2000, nullable)` | `description: String` | `description: string` | No | ✅ Existing | Full apartment description |
| Area description (optional) | `areaDescription: String (2000, nullable)` | `areaDescription: String` | `areaDescription?: string` | No | ✅ Existing | Neighborhood/area info |

---

### 2.4 Pricing (German Model)

| Legacy Concept | Java Entity | `ApartmentDto` | `ApartmentDetail` (TS) | In Summary? | Status | Notes |
|---|---|---|---|---|---|---|
| Cold rent (Kaltmiete) | `coldRent: BigDecimal, not null` | `coldRent: BigDecimal` | `coldRent: number` | Yes | ✅ Existing | Base rent without utilities |
| Warm utilities | `warmUtilities: BigDecimal, not null` | `warmUtilities: BigDecimal` | `warmUtilities: number` | No | ✅ Existing | Heating, water, electricity costs |
| Cold utilities | `coldUtilities: BigDecimal, not null` | `coldUtilities: BigDecimal` | `coldUtilities: number` | No | ✅ Existing | Misc utilities (optional) |
| Total rent (Warmmiete or Kaltmiete) | `totalRent: BigDecimal, not null` | `totalRent: BigDecimal` | `totalRent: number` | Yes | ✅ Existing | = coldRent + warmUtilities (computed in service, stored in DB) |
| Deposit | `deposit: BigDecimal, not null` | `deposit: BigDecimal` | `deposit: number` | No | ✅ Existing | Security deposit (3× rent typical) |
| Additional costs | `additionalCosts: BigDecimal, default 0` | `additionalCosts: BigDecimal` | `additionalCosts?: number` | No | ✅ Existing | Extra fees (optional) |
| **Rent type (WARM/KALT)** | — | — | — | Yes (derived) | ✅ **Derived** | `warmUtilities > 0 ? "WARM" : "KALT"` (computed in DTO or FE) |

---

### 2.5 Physical Details & Capacity

| Legacy Concept | Java Entity | `ApartmentDto` | `ApartmentDetail` (TS) | In Summary? | Status | Notes |
|---|---|---|---|---|---|---|
| Property type | `propertyType: PropertyType enum` | `propertyType: String` | `propertyType: PropertyType` | Yes | ✅ Existing | APARTMENT, STUDIO, SHARED_ROOM, PRIVATE_ROOM |
| Size (m²) | `size: BigDecimal, not null` | `size: BigDecimal` | `size: number` | Yes | ✅ Existing | Floor area in square meters |
| Rooms count | `rooms: Integer, not null` | `rooms: Integer` | `rooms: number` | Yes | ✅ Existing | Number of rooms |
| Single beds | `singleBeds: Integer, not null, default 0` | `singleBeds: Integer` | `singleBeds: number` | Yes | ✅ **NEW** (already on entity; add to DTO) | Count of single beds |
| Double beds | `doubleBeds: Integer, not null, default 0` | `doubleBeds: Integer` | `doubleBeds: number` | Yes | ✅ **NEW** (already on entity; add to DTO) | Count of double beds |
| Max persons | `maxPersons: Integer, not null, default 1` | `maxPersons: Integer` | `maxPersons: number` | Yes | ✅ **NEW** (already on entity; add to DTO) | Max occupants |
| Floor (optional) | `floor: Integer, nullable` | `floor: Integer` | `floor?: number` | No | ✅ Existing | Current floor number |
| Total floors (optional) | `totalFloors: Integer, nullable` | `totalFloors: Integer` | `totalFloors?: number` | No | ✅ Existing | Building height (for "Floor 3 of 5") |
| Furnished status | `furnished: Boolean, not null, default false` | `furnished: Boolean` | `furnished: boolean` | Yes | ✅ Existing | Is it furnished? |

---

### 2.6 Amenities (Boolean Flags)

| Legacy Concept | Java Entity | `ApartmentDto` | `ApartmentDetail` (TS) | In Summary? | Status | Notes |
|---|---|---|---|---|---|---|
| WiFi | `wifi: Boolean, not null, default false` | `wifi: Boolean` | `wifi: boolean` | Yes | ✅ **NEW** (already on entity; add to DTO) | Internet access |
| Washing machine | `washingMachine: Boolean` | `washingMachine: Boolean` | `washingMachine: boolean` | No | ✅ **NEW** | For laundry |
| Dryer | `dryer: Boolean` | `dryer: Boolean` | `dryer: boolean` | No | ✅ **NEW** | Clothes dryer |
| Dishwasher | `dishwasher: Boolean` | `dishwasher: Boolean` | `dishwasher: boolean` | No | ✅ **NEW** | Dishwashing machine |
| TV | `tv: Boolean` | `tv: Boolean` | `tv: boolean` | No | ✅ **NEW** | Television provided |
| Kitchen | `kitchen: Boolean` | `kitchen: Boolean` | `kitchen: boolean` | No | ✅ **NEW** | Equipped kitchen |
| Air conditioning | `airConditioning: Boolean` | `airConditioning: Boolean` | `airConditioning: boolean` | No | ✅ **NEW** | AC system |
| Heating | `heating: Boolean` | `heating: Boolean` | `heating: boolean` | No | ✅ **NEW** | Central heating |
| Private bathroom | `privateBathroom: Boolean` | `privateBathroom: Boolean` | `privateBathroom: boolean` | No | ✅ **NEW** | Not shared |
| Cleaning service | `cleaningService: Boolean` | `cleaningService: Boolean` | `cleaningService: boolean` | No | ✅ **NEW** | Regular cleaning included |
| TV fee | `tvFee: Boolean` | `tvFee: Boolean` | `tvFee: boolean` | No | ✅ **NEW** | License/subscription fee |
| Pets allowed | `petsAllowed: Boolean` | `petsAllowed: Boolean` | `petsAllowed: boolean` | Yes | ✅ Existing | Can tenant have pets? |
| Smoking allowed | `smokingAllowed: Boolean` | `smokingAllowed: Boolean` | `smokingAllowed: boolean` | No | ✅ **NEW** (already on entity; add to DTO) | Can tenant smoke? |
| Parking available | `parkingAvailable: Boolean` | `parkingAvailable: Boolean` | `parkingAvailable: boolean` | No | ✅ **NEW** (already on entity; add to DTO) | Parking spot? |
| Balcony | `balcony: Boolean` | `balcony: Boolean` | `balcony: boolean` | No | ✅ **NEW** (already on entity; add to DTO) | Outdoor space |
| Elevator | `elevator: Boolean` | `elevator: Boolean` | `elevator: boolean` | Yes | ✅ Existing | Building has lift? |
| Wheelchair accessible | `wheelchairAccessible: Boolean` | `wheelchairAccessible: Boolean` | `wheelchairAccessible: boolean` | Yes | ✅ Existing | Accessible layout? |
| Utilities JSON (raw) | `utilities: String (NVARCHAR(MAX)), default "[]"` | `utilities: String` | — (not in TS) | No | ✅ Existing | Server-only; free-text JSON array of services |

---

### 2.7 Availability & Rental Terms

| Legacy Concept | Java Entity | `ApartmentDto` | `ApartmentDetail` (TS) | In Summary? | Status | Notes |
|---|---|---|---|---|---|---|
| Available from (move-in date) | `availableFromAt: Instant, not null` | `availableFromAt: Instant` | `availableFromAt: string` | Yes | ✅ Existing | ISO-8601 datetime |
| Available until (move-out cap) | `availableUntilAt: Instant, nullable` | `availableUntilAt: Instant` | `availableUntilAt?: string \| null` | Yes | ✅ Existing | ISO-8601, null = open-ended |
| Min stay (days) | `minStayDays: Integer, not null, default 30` | `minStayDays: Integer` | `minStayDays: number` | Yes | ✅ **NEW** (already on entity; add to DTO) | Minimum lease duration |
| Timeslot type (FIXED/FLEXIBLE) | `timeslotType: TimeslotType enum, default FIXED` | `timeslotType: String` | `timeslotType: 'FIXED' \| 'FLEXIBLE'` | Yes | ✅ **NEW** (already on entity; add to DTO) | Fixed or flexible dates |
| Notice period (days) | `noticePeriodDays: Integer, not null, default 30` | `noticePeriodDays: Integer` | `noticePeriodDays: number` | No | ✅ **NEW** (already on entity; add to DTO) | Days to give notice |
| Payment due day | `paymentDueDay: Integer, not null, default 1` | `paymentDueDay: Integer` | `paymentDueDay: number` | No | ✅ **NEW** (already on entity; add to DTO) | Day of month rent is due |
| Is exchange offer | `isExchangeOffer: Boolean, default false` | `isExchangeOffer: Boolean` | `isExchangeOffer: boolean` | Yes | ✅ **NEW** (already on entity; add to DTO) | Apartment swap offer? |

---

### 2.8 Media & Certificates

| Legacy Concept | Java Entity | `ApartmentDto` | `ApartmentDetail` (TS) | In Summary? | Status | Notes |
|---|---|---|---|---|---|---|
| Image URLs (JSON array) | `imageUrls: String (NVARCHAR(MAX)), default "[]"` | `imageUrls: String` | `imageUrls: string` | Yes (first URL) | ✅ Existing | JSON string: `["url1","url2"]` |
| Virtual tour URL (optional) | `virtualTourUrl: String (2048), nullable` | `virtualTourUrl: String` | `virtualTourUrl?: string` | No | ✅ **NEW** (already on entity; add to DTO) | Link to 3D tour |
| Energy efficiency class | `energyEfficiencyClass: String (5), nullable` | `energyEfficiencyClass: String` | `energyEfficiencyClass?: string` | No | ✅ Existing | A–G rating (German cert) |
| Energy certificate type (optional) | `energyCertificateType: String (20), nullable` | `energyCertificateType: String` | `energyCertificateType?: string` | No | ✅ Existing | ISCED, iSFP, BedarfsEc, etc. |

---

### 2.9 Summary-Only Derived Fields

These are computed in `ApartmentSummaryDto.from()` and are **not needed for detail view**, but listed for completeness:

| Derived Concept | Source Fields | Computation | ApartmentSummary (TS) | Status | Notes |
|---|---|---|---|---|---|
| Price type (WARM/KALT) | `warmUtilities` | `warmUtilities > 0 ? "WARM" : "KALT"` | `priceType: 'WARM' \| 'KALT'` | ✅ Derived in DTO | Computed in summary |
| Utilities included flag | `warmUtilities`, `cleaningService` | `warmUtilities > 0 OR cleaningService` | `utilitiesIncluded: boolean` | ✅ Derived in DTO | Computed in summary |
| WiFi included flag | `wifi` | Direct mirror | `wifiIncluded: boolean` | ✅ Derived in DTO | Mirrors `wifi` field |
| First image URL | `imageUrls` | Extract first from JSON | `imageUrl: string \| null` | ✅ Derived in DTO | First image or null |
| Description snippet | `description` | First 120 chars + "…" | `descriptionSnippet: string \| null` | ✅ Derived in DTO | Truncated for card display |

---

## 3. Finish-Line Checklists

### 3.1 Backend Checklist (ApartmentDto & Mapping)

**Goal:** Ensure `ApartmentDto` exposes all 50+ fields expected by the detail page.

#### 3.1.1 DTO Field Declaration Checklist

| Field Name | Java Type | Default/Nullable | DTO Present | Mapping Present | Status |
|---|---|---|---|---|---|
| `id` | `Long` | — | ✅ | ✅ | ✅ Complete |
| `ownerId` | `Long` | — | ✅ | ✅ | ✅ Complete |
| `ownerName` | `String` | — | ✅ | ✅ (surname concat) | ✅ Complete |
| `title` | `String` | — | ✅ | ✅ | ✅ Complete |
| `description` | `String` | nullable | ✅ | ✅ | ✅ Complete |
| `areaDescription` | `String` | nullable | ✅ | ✅ | ✅ Complete |
| `streetName` | `String` | — | ✅ | ✅ | ✅ Complete |
| `houseNumber` | `String` | — | ✅ | ✅ | ✅ Complete |
| `city` | `String` | — | ✅ | ✅ | ✅ Complete |
| `postalCode` | `String` | — | ✅ | ✅ | ✅ Complete |
| `stateName` | `String` | nullable | ✅ | ✅ | ✅ Complete |
| `country` | `String` | — | ✅ | ✅ | ✅ Complete |
| `coldRent` | `BigDecimal` | — | ✅ | ✅ | ✅ Complete |
| `warmUtilities` | `BigDecimal` | — | ✅ | ✅ | ✅ Complete |
| `coldUtilities` | `BigDecimal` | — | ✅ | ✅ | ✅ Complete |
| `totalRent` | `BigDecimal` | — | ✅ | ✅ | ✅ Complete |
| `deposit` | `BigDecimal` | — | ✅ | ✅ | ✅ Complete |
| `additionalCosts` | `BigDecimal` | default 0 | ✅ | ✅ | ✅ Complete |
| `propertyType` | `String` (enum) | default APARTMENT | ❌ **MISSING** | ❌ **MISSING** | ❗ **TODO** |
| `rooms` | `Integer` | — | ✅ | ✅ | ✅ Complete |
| `size` | `BigDecimal` | — | ✅ | ✅ | ✅ Complete |
| `singleBeds` | `Integer` | default 0 | ❌ **MISSING** | ❌ **MISSING** | ❗ **TODO** |
| `doubleBeds` | `Integer` | default 0 | ❌ **MISSING** | ❌ **MISSING** | ❗ **TODO** |
| `maxPersons` | `Integer` | default 1 | ❌ **MISSING** | ❌ **MISSING** | ❗ **TODO** |
| `floor` | `Integer` | nullable | ✅ | ✅ | ✅ Complete |
| `totalFloors` | `Integer` | nullable | ✅ | ✅ | ✅ Complete |
| `furnished` | `Boolean` | default false | ✅ | ✅ | ✅ Complete |
| `petsAllowed` | `Boolean` | default false | ✅ | ✅ | ✅ Complete |
| `smokingAllowed` | `Boolean` | default false | ❌ **MISSING** | ❌ **MISSING** | ❗ **TODO** |
| `parkingAvailable` | `Boolean` | default false | ❌ **MISSING** | ❌ **MISSING** | ❗ **TODO** |
| `balcony` | `Boolean` | default false | ❌ **MISSING** | ❌ **MISSING** | ❗ **TODO** |
| `elevator` | `Boolean` | default false | ✅ | ✅ | ✅ Complete |
| `wheelchairAccessible` | `Boolean` | default false | ✅ | ✅ | ✅ Complete |
| `wifi` | `Boolean` | default false | ❌ **MISSING** | ❌ **MISSING** | ❗ **TODO** |
| `washingMachine` | `Boolean` | default false | ❌ **MISSING** | ❌ **MISSING** | ❗ **TODO** |
| `dryer` | `Boolean` | default false | ❌ **MISSING** | ❌ **MISSING** | ❗ **TODO** |
| `dishwasher` | `Boolean` | default false | ❌ **MISSING** | ❌ **MISSING** | ❗ **TODO** |
| `tv` | `Boolean` | default false | ❌ **MISSING** | ❌ **MISSING** | ❗ **TODO** |
| `kitchen` | `Boolean` | default false | ❌ **MISSING** | ❌ **MISSING** | ❗ **TODO** |
| `airConditioning` | `Boolean` | default false | ❌ **MISSING** | ❌ **MISSING** | ❗ **TODO** |
| `heating` | `Boolean` | default false | ❌ **MISSING** | ❌ **MISSING** | ❗ **TODO** |
| `privateBathroom` | `Boolean` | default false | ❌ **MISSING** | ❌ **MISSING** | ❗ **TODO** |
| `cleaningService` | `Boolean` | default false | ❌ **MISSING** | ❌ **MISSING** | ❗ **TODO** |
| `tvFee` | `Boolean` | default false | ❌ **MISSING** | ❌ **MISSING** | ❗ **TODO** |
| `minStayDays` | `Integer` | default 30 | ❌ **MISSING** | ❌ **MISSING** | ❗ **TODO** |
| `timeslotType` | `String` (enum) | default FIXED | ❌ **MISSING** | ❌ **MISSING** | ❗ **TODO** |
| `noticePeriodDays` | `Integer` | default 30 | ❌ **MISSING** | ❌ **MISSING** | ❗ **TODO** |
| `paymentDueDay` | `Integer` | default 1 | ❌ **MISSING** | ❌ **MISSING** | ❗ **TODO** |
| `isExchangeOffer` | `Boolean` | default false | ❌ **MISSING** | ❌ **MISSING** | ❗ **TODO** |
| `imageUrls` | `String` (JSON) | default "[]" | ✅ | ✅ | ✅ Complete |
| `virtualTourUrl` | `String` | nullable | ❌ **MISSING** | ❌ **MISSING** | ❗ **TODO** |
| `energyEfficiencyClass` | `String` | nullable | ✅ | ✅ | ✅ Complete |
| `energyCertificateType` | `String` | nullable | ✅ | ✅ | ✅ Complete |
| `utilities` | `String` (JSON) | default "[]" | ✅ | ✅ | ✅ Complete |
| `status` | `String` (enum) | — | ✅ | ✅ | ✅ Complete |
| `createdAt` | `Instant` | — | ✅ | ✅ | ✅ Complete |
| `updatedAt` | `Instant` | — | ✅ | ✅ | ✅ Complete |

**Summary:** 
- ✅ **25 fields present** in ApartmentDto and mapped in `fromEntity()`
- ❌ **21 fields missing** from ApartmentDto (but all exist on Apartment entity)

**Action Items:**
- [ ] Add 21 missing field declarations to `ApartmentDto.java`
- [ ] Update `ApartmentDto.fromEntity()` to map all 21 missing fields
- [ ] Verify no `@JsonProperty` overrides conflict with field names

---

#### 3.1.2 DTO Mapping Method Checklist

**File:** `src/main/java/com/sichrplace/backend/dto/ApartmentDto.java`, `fromEntity()` method

- [ ] All 21 field names have corresponding `.builder()` calls
- [ ] Enum fields are converted to `.name()` strings (e.g., `propertyType.name()`, `timeslotType.name()`)
- [ ] Optional nullable fields are handled correctly (no NullPointerException if entity field is null)
- [ ] No fields are commented out or missing in the builder chain
- [ ] Method compiles without errors after changes

---

#### 3.1.3 Database Column Checklist

**File:** `src/main/resources/db/migration/Vxxx_*.sql` (Flyway migration, if needed)

- [ ] All 21 fields have `NOT NULL` or nullable columns in `apartments` table
- [ ] All entities with defaults have `DEFAULT` values in the column definition
- [ ] Column names match camelCase→snake_case conversion (e.g., `propertyType` → `property_type`)
- [ ] Migration script is idempotent (safe to run multiple times)

✅ **Note:** Entity already has `@Column` annotations; Flyway will auto-generate DDL if not already present.

---

### 3.2 Frontend Checklist (React Components & TypeScript)

**Goal:** Ensure all fields from the API are used by React components and no unused fields exist.

#### 3.2.1 TypeScript Type Checklist

**File:** `frontend/src/types/domain.ts`, `ApartmentDetail` interface

- [ ] All 50+ fields declared in `ApartmentDetail` interface
- [ ] Optional fields marked with `?` (e.g., `areaDescription?`, `floor?`)
- [ ] Enum types match Java enums (e.g., `PropertyType`, `TimeslotType`)
- [ ] Field names exactly match DTO JSON keys (camelCase)
- [ ] No extra fields that don't exist in backend DTO
- [ ] Interface is exported in `frontend/src/types/index.ts`

**Status:** ✅ ApartmentDetail interface already complete from previous work.

---

#### 3.2.2 Component Rendering Checklist

For each component, verify it **uses and displays** the relevant fields:

| Component | File | Fields Used | Rendered? | Notes |
|---|---|---|---|---|
| `ApartmentDetailHeader` | `.../apartment-detail/ApartmentDetailHeader.tsx` | `id`, `title`, `city`, `propertyType`, `status` | ✅ | Breadcrumb + title + status badge |
| `ImageGallery` | `.../apartment-detail/ImageGallery.tsx` | `imageUrls` | ✅ | Carousel with prev/next |
| `ApartmentMainInfoCard` | `.../apartment-detail/ApartmentMainInfoCard.tsx` | `title`, `address fields`, `pricing` (coldRent, warmUtilities, **totalRent**, deposit, additionalCosts) | ✅ | Price card with Warm/Kalt badge |
| `IncludedInPriceBlock` | `.../apartment-detail/IncludedInPriceBlock.tsx` | `warmUtilities`, `wifi`, `cleaningService`, `tvFee` | ✅ | Conditional services grid |
| `KeyFeaturesSummary` | `.../apartment-detail/KeyFeaturesSummary.tsx` | `propertyType`, `size`, `rooms`, `singleBeds`, `doubleBeds`, `maxPersons`, `furnished`, `floor`, `totalFloors` | ✅ | Specs grid |
| `AmenitiesBlock` | `.../apartment-detail/AmenitiesBlock.tsx` | All 17 amenity booleans | ✅ | Icon + label grid |
| `DescriptionsBlock` | `.../apartment-detail/DescriptionsBlock.tsx` | `description`, `areaDescription` | ✅ | Two text sections |
| `AvailabilityRulesBlock` | `.../apartment-detail/AvailabilityRulesBlock.tsx` | `availableFromAt`, `availableUntilAt`, `minStayDays`, `timeslotType`, `noticePeriodDays`, `paymentDueDay`, `isExchangeOffer` | ✅ | Rules grid + date formatting |
| `LandlordSidebar` | `.../apartment-detail/LandlordSidebar.tsx` | `id`, `ownerName` | ✅ | Sticky sidebar + CTAs |
| `ApartmentDetailPage` | `.../pages/ApartmentDetailPage.tsx` | All fields (composition) | ✅ | Main page; passes props to subcomponents |

**Unused Fields (Intentional):**
- `utilities` — JSON array, server-only; individual amenities are exposed as booleans
- `energyEfficiencyClass`, `energyCertificateType` — Present in DTO, not displayed in `/apartments/:id` (future feature)
- `virtualTourUrl` — Present in DTO, not displayed (future feature)
- `ownerId` — Used for contact/chat but not displayed to user

---

#### 3.2.3 Component Label Alignment Checklist

Verify component labels match legacy HTML expectations:

| Legacy HTML Label | React Component | Component Label | Match? | Notes |
|---|---|---|---|---|
| "Offer Title" | ApartmentDetailHeader | Shows title as heading | ✅ | Direct |
| "Exact Address" | ApartmentDetailHeader | Shows formatted address | ✅ | Derived from fields |
| "€X,XXX/month" | ApartmentMainInfoCard | Shows `totalRent` + "/month" | ✅ | Rendered as price |
| "Kaltmiete" / "Warmmiete" | ApartmentMainInfoCard | Badge with icon + text | ✅ | Derived from warmUtilities |
| "Deposit: €X" | ApartmentMainInfoCard | Shows deposit line-item | ✅ | In breakdown table |
| "Size, Property Type, Furnished, Rooms, Beds" | KeyFeaturesSummary | Grid of specs | ✅ | Each item with icon |
| "Amenities and Extra Services" | IncludedInPriceBlock + AmenitiesBlock | Two sections: services + full list | ✅ | Split into two components |
| "Description" | DescriptionsBlock | "About the Apartment" section | ✅ | Matches HTML concept |
| "Area Description" | DescriptionsBlock | "About the Area" section | ✅ | Matches HTML concept |
| "Availability" (with min stay, dates) | AvailabilityRulesBlock | Rules grid | ✅ | Each rule as grid item |
| "Landlord" + name | LandlordSidebar | Sidebar heading + name | ✅ | Simple display |
| "Message Landlord" | LandlordSidebar | Button CTA | ✅ | Navigates to chat |
| "Request Booking" | LandlordSidebar | Button CTA | ✅ | Navigates to booking form |
| "How to Book?" | LandlordSidebar | Button CTA | ✅ | Opens FAQ/guide |
| "Customer Service" + "Contact Us" | LandlordSidebar | Email links | ✅ | mailto: links |

---

#### 3.2.4 Null/Undefined Handling Checklist

Verify components handle missing optional fields gracefully:

| Optional Field | Component | Handling | Safe? |
|---|---|---|---|
| `areaDescription` | DescriptionsBlock | Hidden if `null` or empty | ✅ |
| `stateName` | (not displayed) | N/A | ✅ |
| `floor`, `totalFloors` | KeyFeaturesSummary | Hidden if `null` or not provided | ✅ |
| `availableUntilAt` | AvailabilityRulesBlock | Shows "Open-ended" or omits if `null` | ✅ |
| `virtualTourUrl` | (not displayed in current design) | N/A | ✅ |
| `energyEfficiencyClass` | (not displayed) | N/A | ✅ |

---

### 3.3 API Contract Checklist

**Goal:** Verify the backend API returns the correct JSON shape for `GET /api/apartments/{id}`.

#### 3.3.1 GET /api/apartments/{id} Response Structure

**Endpoint:** `GET /api/apartments/{id}`  
**DTO Used:** `ApartmentDto`  
**Expected Status Codes:** 200, 404, 500

**Required JSON Fields (alphabetical):**

| JSON Key | Java Type (DTO) | TypeScript Type | TS Optional? | Must Serialize? |
|---|---|---|---|---|
| `additionalCosts` | `BigDecimal` | `number` | No | Yes |
| `areaDescription` | `String` | `string` | Yes | Yes |
| `airConditioning` | `Boolean` | `boolean` | No | Yes |
| `availableFromAt` | `Instant` | `string` | No | Yes (ISO-8601) |
| `availableUntilAt` | `Instant` | `string \| null` | Yes | Yes (ISO-8601 or null) |
| `balcony` | `Boolean` | `boolean` | No | Yes |
| `city` | `String` | `string` | No | Yes |
| `coldRent` | `BigDecimal` | `number` | No | Yes |
| `coldUtilities` | `BigDecimal` | `number` | No | Yes |
| `createdAt` | `Instant` | `string` | No | Yes (ISO-8601) |
| `deposit` | `BigDecimal` | `number` | No | Yes |
| `description` | `String` | `string` | No | Yes |
| `dishwasher` | `Boolean` | `boolean` | No | Yes |
| `doubleBeds` | `Integer` | `number` | No | Yes |
| `dryer` | `Boolean` | `boolean` | No | Yes |
| `elevator` | `Boolean` | `boolean` | No | Yes |
| `energyCertificateType` | `String` | `string` | Yes | Yes |
| `energyEfficiencyClass` | `String` | `string` | Yes | Yes |
| `floor` | `Integer` | `number` | Yes | Yes |
| `furnished` | `Boolean` | `boolean` | No | Yes |
| `heating` | `Boolean` | `boolean` | No | Yes |
| `houseNumber` | `String` | `string` | No | Yes |
| `id` | `Long` | `number` | No | Yes |
| `imageUrls` | `String` (JSON) | `string` | No | Yes |
| `isExchangeOffer` | `Boolean` | `boolean` | No | Yes |
| `kitchen` | `Boolean` | `boolean` | No | Yes |
| `maxPersons` | `Integer` | `number` | No | Yes |
| `minStayDays` | `Integer` | `number` | No | Yes |
| `noticePeriodDays` | `Integer` | `number` | No | Yes |
| `ownerId` | `Long` | `number` | No | Yes |
| `ownerName` | `String` | `string` | No | Yes |
| `parkingAvailable` | `Boolean` | `boolean` | No | Yes |
| `paymentDueDay` | `Integer` | `number` | No | Yes |
| `petsAllowed` | `Boolean` | `boolean` | No | Yes |
| `postalCode` | `String` | `string` | No | Yes |
| `privateBathroom` | `Boolean` | `boolean` | No | Yes |
| `propertyType` | `String` (enum) | `PropertyType` | No | Yes |
| `rooms` | `Integer` | `number` | No | Yes |
| `singleBeds` | `Integer` | `number` | No | Yes |
| `size` | `BigDecimal` | `number` | No | Yes |
| `smokingAllowed` | `Boolean` | `boolean` | No | Yes |
| `stateName` | `String` | `string` | Yes | Yes |
| `status` | `String` (enum) | `'AVAILABLE'\|'PENDING'\|'RENTED'\|'ARCHIVED'` | No | Yes |
| `streetName` | `String` | `string` | No | Yes |
| `timeslotType` | `String` (enum) | `'FIXED'\|'FLEXIBLE'` | No | Yes |
| `title` | `String` | `string` | No | Yes |
| `totalFloors` | `Integer` | `number` | Yes | Yes |
| `totalRent` | `BigDecimal` | `number` | No | Yes |
| `tv` | `Boolean` | `boolean` | No | Yes |
| `tvFee` | `Boolean` | `boolean` | No | Yes |
| `updatedAt` | `Instant` | `string` | No | Yes (ISO-8601) |
| `utilities` | `String` (JSON) | — (not in TS) | — | Yes (server only) |
| `virtualTourUrl` | `String` | `string` | Yes | Yes |
| `washingMachine` | `Boolean` | `boolean` | No | Yes |
| `warmUtilities` | `BigDecimal` | `number` | No | Yes |
| `wheelchairAccessible` | `Boolean` | `boolean` | No | Yes |
| `wifi` | `Boolean` | `boolean` | No | Yes |

**Total: 52 fields** (50 displayed to frontend + 2 server-only in JSON: `utilities` is optional to show).

---

#### 3.3.2 Test Plan for API Contract

**File:** `src/test/java/com/sichrplace/backend/controller/ApartmentControllerTest.java`

**Existing Tests to Verify:**
- [ ] Test: `testGetApartmentByIdReturnsFullDetails()` — Verify all 50+ fields present in JSON
- [ ] Test: `testGetApartmentByIdNotFound()` — Verify 404 for missing ID
- [ ] Test: `testGetApartmentByIdWithAllOptionalFields()` — Optional fields present even if null
- [ ] Test: `testJsonFieldNamesMatchTypeScript()` — JSON keys match TS property names (camelCase)

**New Test to Add (if not existing):**
```
testGetApartmentByIdEnumFieldsSerializedAsStrings()
  — Verify propertyType = "APARTMENT" (string, not enum object)
  — Verify timeslotType = "FIXED" (string, not enum object)
  — Verify status = "AVAILABLE" (string, not enum object)
```

---

#### 3.3.3 API Verification Checklist

- [ ] `GET /api/apartments/{id}` returns HTTP 200 with full `ApartmentDto` JSON
- [ ] JSON field names are **exactly** camelCase (no snake_case, no `@JsonProperty` overrides)
- [ ] Numeric fields (prices, sizes) are JSON `number` (not stringified)
- [ ] Date fields are ISO-8601 strings (e.g., `"2026-03-16T14:22:15Z"`)
- [ ] Boolean fields are JSON `true`/`false` (not "true"/"false" strings)
- [ ] Enum fields are enum values as strings (e.g., `"APARTMENT"`, not `{"name":"APARTMENT"}`)
- [ ] Optional fields present in JSON even if null (e.g., `"areaDescription": null`)
- [ ] No extra fields in JSON that don't exist in UserScript types
- [ ] Status codes: 200 (success), 404 (not found), 500 (server error)

**Test via curl:**
```bash
curl -s http://localhost:8080/api/apartments/1 | jq .
# Verify all 50+ fields are present with correct camelCase names
```

---

### 3.4 Integration Checklist (All Layers Together)

**Goal:** Verify frontend, backend, and API all work together end-to-end.

- [ ] **Backend compiled** without errors after adding 21 DTO fields
- [ ] **DTO tests pass**: `testGetApartmentByIdReturnsFullDetails()`, etc.
- [ ] **Frontend builds** without TypeScript errors: `npm run build` or `npm run type-check`
- [ ] **React components render** without console errors
- [ ] **API response matches TS type**: fetch `GET /api/apartments/1` → parse JSON → assign to `ApartmentDetail` → no type errors
- [ ] **All React components update** when apartment data loaded:
  - [ ] Image gallery shows pictures
  - [ ] Title and address displayed
  - [ ] Prices and rent type badge correct
  - [ ] All amenities rendered
  - [ ] Descriptions shown
  - [ ] Availability rules displayed
  - [ ] Landlord name in sidebar
  - [ ] All CTA buttons functional
- [ ] **Null/undefined handling**: Components gracefully hide optional fields when absent
- [ ] **No unused props**: Every prop passed to a component is used
- [ ] **No missing props**: Every component has all required props passed from parent

---

## 4. Summary: "Finish Line" Criteria

The apartment detail page is **complete and aligned** when:

### Backend
1. ✅ All 50+ fields declared in `ApartmentDto.java`
2. ✅ All 50+ fields mapped in `ApartmentDto.fromEntity()`
3. ✅ Enum fields serialized as string `.name()` in JSON
4. ✅ ApartmentSummaryDto complete with 29 fields + derivations
5. ✅ All contract tests pass (fields present, 404 handling, etc.)
6. ✅ No schema migration needed (all entity columns already exist)

### Frontend
7. ✅ `ApartmentDetail` TS interface has all 50+ fields with correct types
8. ✅ Each field is used by at least one React component (or intentionally not displayed)
9. ✅ Component labels match legacy HTML expectations
10. ✅ Null/undefined fields handled gracefully (no console errors)
11. ✅ No TypeScript errors when building/type-checking
12. ✅ React components render without errors

### API Contract
13. ✅ `GET /api/apartments/{id}` returns HTTP 200 with full JSON
14. ✅ All 50+ JSON fields present with camelCase names
15. ✅ No field name mismatches between JSON and TypeScript
16. ✅ Status codes correct (200, 404, 500)
17. ✅ Enum fields and dates properly serialized

### Integration
18. ✅ End-to-end test: fetch apartment → render detail page → all data visible
19. ✅ All CTAs functional: Message, Booking, FAQ, Contact
20. ✅ Page responsive and accessible

---

## Appendix: Pattern Reuse for Other Pages

This specification establishes a **template workflow** to migrate other legacy pages:

### For Each Legacy HTML Page (e.g., `advanced-search.html`, `add-property.html`):

1. **Extract Fields** (Section 1 of this spec)
   - List all visible data items and form fields
   - Group by logical category
   - Note derived fields and optional fields

2. **Map to Backend** (Section 2 of this spec)
   - Create table: Legacy → Entity → DTO or Service field
   - Mark fields as existing, new, or derived
   - Identify any missing backend fields

3. **Align DTO/TS** (Section 2 of this spec)
   - Add missing DTO fields
   - Update mapper methods
   - Create/update TypeScript types

4. **Create Checklists** (Section 3 of this spec)
   - Backend: DTO fields, mapping, tests
   - Frontend: TS types, components, labels, null handling
   - API: contract, status codes, tests

5. **Verify Integration** (Section 3.4)
   - End-to-end: data flow from backend → frontend
   - Component rendering
   - Error handling

---

## References

- Legacy HTML: `/Users/omeruckale/Downloads/SichrPlace/frontend/offer.html` (1100+ lines)
- Backend Entity: `src/main/java/com/sichrplace/backend/model/Apartment.java`
- Backend DTO: `src/main/java/com/sichrplace/backend/dto/ApartmentDto.java`
- Frontend Types: `frontend/src/types/domain.ts`
- Frontend Components: `frontend/src/components/apartment-detail/*`
- Previous Spec: `docs/DTO_AND_API_ALIGNMENT_SPEC.md`

