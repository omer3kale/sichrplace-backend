/**
 * Core domain types shared across the app.
 * Field names are kept aligned with backend DTOs.
 * Add to src/types/index.ts when new types are added here.
 */

// ─────────────────────────────────────────────────────────────────────────────
// Apartment domain enums — values must exactly match Java PropertyType and
// TimeslotType enum names.
// ─────────────────────────────────────────────────────────────────────────────

export type PropertyType = 'SHARED_ROOM' | 'PRIVATE_ROOM' | 'STUDIO' | 'APARTMENT';
export type TimeslotType = 'FIXED' | 'FLEXIBLE';

/** Human-readable label for display in the UI. */
export const PROPERTY_TYPE_LABELS: Record<PropertyType, string> = {
  SHARED_ROOM:  'Shared room',
  PRIVATE_ROOM: 'Private room',
  STUDIO:       'Studio',
  APARTMENT:    'Whole apartment',
};

// ─────────────────────────────────────────────────────────────────────────────
// ApartmentSummary — card-level DTO returned by GET /api/apartments
// Maps 1:1 to ApartmentSummaryDto.java
// ─────────────────────────────────────────────────────────────────────────────

export interface ApartmentSummary {
  // Identity
  id: number;
  title: string;

  // Address
  streetName: string;
  houseNumber: string;
  city: string;
  postalCode: string;

  // Pricing
  coldRent: number;
  totalRent: number;
  /** "WARM" = Warmmiete (utilities included), "KALT" = Kaltmiete */
  priceType: 'WARM' | 'KALT';
  utilitiesIncluded: boolean;
  wifiIncluded: boolean;

  // Physical
  propertyType: PropertyType;
  size: number;
  rooms: number;
  singleBeds: number;
  doubleBeds: number;
  maxPersons: number;

  // Availability & rules
  availableFromAt: string;         // ISO-8601 string from backend
  availableUntilAt: string | null; // null = open-ended tenancy
  minStayDays: number;
  timeslotType: TimeslotType;

  // Flags
  furnished: boolean;
  petsAllowed: boolean;
  elevator: boolean;
  wheelchairAccessible: boolean;
  isExchangeOffer: boolean;
  wifi: boolean;

  // Media / text
  imageUrl: string | null;
  descriptionSnippet: string | null;
}

/** Spring Page wrapper — shape of paginated responses from the backend. */
export interface PagedApartmentSummary {
  content: ApartmentSummary[];
  totalPages: number;
  totalElements: number;
  number: number;  // current page (0-based)
  size: number;
}

// ─────────────────────────────────────────────────────────────────────────────
// ApartmentSearchFilters — URL query parameters for the listing page.
// All fields are optional; undefined/null values are not appended to the URL.
// ─────────────────────────────────────────────────────────────────────────────

export interface ApartmentSearchFilters {
  // Location
  city?: string;
  area?: string;

  // Time
  availableFrom?: string;   // ISO date
  availableUntil?: string;  // ISO date
  timeslotType?: TimeslotType;
  excludeShortTerm?: boolean;

  // Pricing
  minRent?: number;
  maxRent?: number;

  // Categorisation (multi-select)
  propertyType?: PropertyType[];

  // Capacity
  minRooms?: number;
  minSingleBeds?: number;
  minDoubleBeds?: number;
  minPersons?: number;

  // Flags
  furnished?: boolean;
  petsAllowed?: boolean;
  excludeExchange?: boolean;

  // Amenities — keys must match amenityKeyToFieldName() in ApartmentSpecifications.java
  amenities?: string[];

  // Pagination
  page?: number;
  size?: number;
  sort?: string;
}

export interface ViewingRequest {
  id: string;
  apartmentId: string;
  requestedByUserId: string;
  date: string;
  time: string;
  questions: string;
  status: string;
}

export interface BookingRequest {
  id: string;
  apartmentId: string;
  applicantId: string;
  preferredMoveInDate: string;
  preferredMoveOutDate: string;
  stayDurationFlexible: boolean;
  adults: number;
  children: number;
  pets: boolean;
  reasonForStay: string;
  payerType: string;
  payerDetails: string;
  status: string;
}

export interface ApplicantProfileDetails {
  userId: string;
  gender: string;
  age: number;
  occupation: string;
  personality: string[];
  habits: string[];
  hobbies: string[];
  languages: string[];
  smokingStatus: string;
  petOwner: boolean;
  bio: string;
}

/**
 * AuthUser — non-sensitive profile claims that travel in the JWT payload.
 * role values must exactly match the backend enum (UserRole).
 * emailVerified is set by the backend after email confirmation flow.
 *
 * firstName and lastName mirror the canonical fields in UserAuthDto.
 * name is kept for backward compatibility with existing UI components;
 * new code should use firstName and lastName directly.
 */
export interface AuthUser {
  id: string;
  email: string;

  /** Canonical first name from UserAuthDto.firstName. */
  firstName: string;
  /** Canonical last name from UserAuthDto.lastName. */
  lastName: string;
  /**
   * @deprecated Use `${firstName} ${lastName}` instead.
   * Populated by mapUserAuthDtoToAuthUser for backward compatibility.
   */
  name: string;

  /**
   * Canonical role values matching Java UserRole enum.
   * 'APPLICANT' was a frontend-only alias for TENANT and is no longer valid.
   */
  role: 'TENANT' | 'LANDLORD' | 'ADMIN';
  emailVerified: boolean;
}

/**
 * AuthTokens — access + refresh token pair issued by the backend.
 * - accessToken: short-lived JWT (e.g. 15 min). Signed, NOT encrypted.
 *   Anyone who obtains it can read its claims; protect in transit.
 * - refreshToken: long-lived opaque or JWT. Must be revocable server-side.
 * - expiresAt: ISO-8601 timestamp of access token expiry, provided by the
 *   backend so the client does not need to decode the JWT to know expiry.
 *   Backend: included in POST /api/auth/login and POST /api/auth/refresh.
 */
export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
  expiresAt: string;
}

/**
 * LoginResponse — shape of POST /api/auth/login 200 response.
 */
export interface LoginResponse {
  user: AuthUser;
  tokens: AuthTokens;
}

/**
 * LoginCredentials — payload for POST /api/auth/login.
 */
export interface LoginCredentials {
  email: string;
  password: string;
  rememberMe: boolean;
}

/**
 * RegisterPayload — payload for POST /api/auth/register.
 * Backend contract:
 *   - email MUST be unique (DB unique constraint + transactional insert).
 *   - Backend must handle race conditions: two concurrent registrations for
 *     the same email must result in exactly one account. Use DB uniqueness
 *     + appropriate error response (409 Conflict) rather than app-level locking.
 *   - password is plain-text in transit (TLS) and hashed server-side (bcrypt/argon2).
 */
export interface RegisterPayload {
  email: string;
  password: string;
  name: string;
  /** Canonical role values matching Java UserRole enum. */
  role: 'TENANT' | 'LANDLORD';
  /** Must be true — backend @AssertTrue enforces this (GDPR Art. 6/7 consent). */
  termsAccepted: boolean;
}

/**
 * RegisterResponse — shape of POST /api/auth/register 201 response.
 * May mirror LoginResponse (auto-login after register) or be simpler
 * (return only user, require explicit login step).
 */
export interface RegisterResponse {
  user: AuthUser;
  tokens: AuthTokens;
}

/**
 * ForgotPasswordPayload — payload for POST /api/auth/forgot-password.
 * Backend always responds with 200 regardless of whether the email exists
 * (prevents email-enumeration attacks).
 */
export interface ForgotPasswordPayload {
  email: string;
}

/**
 * ResetPasswordPayload — payload for POST /api/auth/reset-password.
 * token: the raw one-time token from the email link query param.
 * newPassword: plain-text in transit (TLS); hashed server-side.
 */
export interface ResetPasswordPayload {
  token: string;
  newPassword: string;
}

// ===========================================================================
// Payment domain
// ===========================================================================
//
// All monetary amounts are in currency minor units (e.g. 1500 = €15.00) to
// avoid floating-point rounding on values such as €10.01.
// Divide by 100 at the display layer only; never store or transmit in euros.
//
// IDs mirror Java Long serialisation: JSON number, typed as number.
//
// Enum values must exactly match the Java enums:
//   GatewayType, PaymentStatus, PaymentType
// ===========================================================================

/** Gateway used to process the payment. Matches Java GatewayType enum. */
export type PaymentGateway = 'STRIPE' | 'PAYPAL';

/** Lifecycle state of a payment. Matches Java PaymentStatus enum. */
export type PaymentStatus =
  | 'INITIATED'        // record created; awaiting user action
  | 'REQUIRES_ACTION'  // 3DS challenge or PayPal redirect required
  | 'PAID'             // confirmed by gateway webhook
  | 'REFUNDED'         // full or partial refund confirmed by webhook
  | 'FAILED';          // declined or processing error

// ─────────────────────────────────────────────────────────────────────────────
// ApartmentDetail — full apartment details returned by GET /api/apartments/{id}
// Maps 1:1 to ApartmentDto.java after fields are added.
// All fields are required for the detail page except marked optional.
// ─────────────────────────────────────────────────────────────────────────────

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
  propertyType: PropertyType;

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
  parkingAvailable: boolean;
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
  availableUntilAt: string | null;
  status: 'AVAILABLE' | 'PENDING' | 'RENTED' | 'ARCHIVED';

  // Media
  imageUrls: string; // JSON string — must parse on client side
  virtualTourUrl?: string;

  // Energy & certificates
  energyEfficiencyClass?: string;
  energyCertificateType?: string;

  // Audit
  createdAt: string; // ISO-8601
  updatedAt: string; // ISO-8601
}

/** Category of the payment. Matches Java PaymentType enum. */
export type PaymentType =
  | 'VIEWING_FEE'   // one-time fee to schedule a property viewing
  | 'BOOKING_FEE'   // one-time fee on booking confirmation
  | 'SUBSCRIPTION'; // recurring platform subscription fee

/**
 * Canonical payment record — mirrors PaymentDto.java 1:1.
 * Do not add presentation fields here; use AdminPaymentTransaction for that.
 *
 * Backend contracts:
 *   GET  /api/admin/payments               — Payment[]       (ADMIN only)
 *   POST /api/payments/stripe/intent       — { clientSecret, paymentId }
 *   POST /api/payments/paypal/order        — { approvalUrl, paymentId }
 *   POST /api/payments/paypal/subscription — { approvalUrl, paymentId }
 */
export interface Payment {
  id: number;
  bookingId: number;
  tenantId: number;
  tenantName: string;
  /** Charged amount in currency minor units (e.g. 15000 = €150.00). */
  grossAmountMinor: number;
  /** Amount after platform fee, in minor units. */
  netAmountMinor: number;
  /** ISO 4217 currency code, e.g. "EUR". */
  currency: string;
  gateway: PaymentGateway;
  paymentType: PaymentType;
  /** Gateway-specific method string, e.g. "card", "sepa_debit", "paypal_balance". */
  paymentMethod: string;
  stripePaymentIntentId?: string | null;
  /** Populated only for recurring Stripe subscriptions. */
  stripeSubscriptionId?: string | null;
  paypalOrderId?: string | null;
  /** Populated only for recurring PayPal subscriptions. */
  paypalSubscriptionId?: string | null;
  status: PaymentStatus;
  /** ISO-8601; null until the gateway webhook confirms payment. */
  paidAt?: string | null;
  /** ISO-8601; null until a refund is confirmed by webhook. */
  refundedAt?: string | null;
  failureReason?: string | null;
  createdAt: string;
  updatedAt: string;
}

/**
 * Admin-only view of a Payment, enriched with computed display labels.
 * gatewayLabel and paymentTypeLabel are derived by mapPaymentDtoToAdminPayment
 * and are NOT backend fields — never include them in outbound API requests.
 */
export interface AdminPaymentTransaction extends Payment {
  /** Friendly gateway name computed from gateway, e.g. "Stripe". Frontend-only. */
  gatewayLabel?: string;
  /** Friendly payment type label computed from paymentType, e.g. "Booking Fee". Frontend-only. */
  paymentTypeLabel?: string;
}
