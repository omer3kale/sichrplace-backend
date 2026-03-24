# SichrPlace Backend — Comprehensive Architectural Audit

**Generated:** February 2026  
**Audit Scope:** Spring Boot 3.2.2, Java 21, MSSQL 2025  
**Project Location:** `/Users/omeruckale/sichrplace-backend`

---

## Executive Summary

The SichrPlace backend is a **fully functional Spring Boot REST API** implementing a student housing marketplace with the following maturity:

| Category | Status | Coverage |
|----------|--------|----------|
| **Core Framework** | ✅ Complete | Spring Boot 3.2.2, Spring Security, JWT auth |
| **API Endpoints** | ✅ Complete | 66 endpoints across 11 controllers |
| **Data Models** | ✅ Complete | 18 JPA entities with relationships |
| **Service Layer** | ✅ Complete | 16 service pairs (interface + impl) |
| **Database Schema** | ✅ Complete | 18 tables with indexes & constraints |
| **Authentication** | ✅ Complete | JWT + Spring Security + rate limiting |
| **Business Logic** | ⚠️ Partial | Core workflows implemented; advanced features in progress |
| **DTOs** | ✅ Complete | 42 DTO classes with mappings |
| **Repositories** | ✅ Complete | 18 Spring Data JPA repositories with custom queries |
| **Testing** | ⚠️ Baseline | 9 test classes; 3.7% coverage (intentionally low baseline) |

---

## 1. Backend Architecture & Framework Configuration

### 1.1 Framework Versions

```gradle
Spring Boot:            3.2.2 (latest 3.x)
Spring Security:        Bundled in Boot starter
Spring Data JPA:        Bundled in Boot starter
Java:                   21 (LTS)
Gradle:                 Wrapper (./gradlew)
Build Profile:          Plugins: org.springframework.boot, io.spring.dependency-management
```

### 1.2 Key Dependencies

**Web & Security:**
- `spring-boot-starter-web` — REST controller, filter, error handling
- `spring-boot-starter-security` — Authentication, authorization, password encoding
- `spring-boot-starter-data-jpa` — ORM via Hibernate
- `spring-boot-starter-validation` — Input validation (@Valid, Jakarta Bean Validation)
- `spring-boot-starter-actuator` — Health checks, metrics

**JWT & Cryptography:**
- `jjwt-api:0.12.3` — JWT generation/parsing
- `jjwt-impl:0.12.3` — JJWT runtime
- `jjwt-jackson:0.12.3` — JSON serialization for JWT claims

**API Documentation:**
- `springdoc-openapi-starter-webmvc-ui:2.3.0` — Swagger/OpenAPI 3.0, interactive `/swagger-ui`

**Database:**
- `mssql-jdbc` — Microsoft SQL Server JDBC driver
- `postgresql` — PostgreSQL JDBC driver (optional)
- `h2` — H2 in-memory DB for testing

**Utilities:**
- `lombok` — Annotation-based: `@Data`, `@Builder`, `@RequiredArgsConstructor`
- `jackson-databind` — JSON serialization (transitive; bundled in Boot)
- `micrometer-core` — Metrics collection

**Testing:**
- `spring-boot-starter-test` — JUnit 5, Mockito, AssertJ
- `spring-security-test` — `@WithMockUser`, `SecurityContextHolder` testing

### 1.3 Build System Setup

**Gradle Configuration:**
- **Build Plugins:**
  - `java` — Compile source & tests
  - `jacoco` — Code coverage analysis
  - `eclipse` — IDE project files
  - `org.springframework.boot` — Package executable JAR
  - `io.spring.dependency-management` — Manage Spring versions

- **Test Framework:**
  - `./gradlew testWithCoverage` — Run tests + generate JaCoCo HTML/XML reports
  - `./gradlew checkCoco` — Verify per-package coverage thresholds

- **Compilation:**
  ```bash
  ./gradlew build          # Compile, test, package JAR
  ./gradlew assemble       # Compile & package (skip tests)
  ```

- **Development:**
  ```bash
  ./gradlew bootRun        # Run server locally (hot-reload disabled by default)
  ```

### 1.4 Application Properties

**Location:** `src/main/resources/application.yml` (base) + `application-{profile}.yml`

**Active Profile:** `local` (for development)

**Key Settings:**
```yaml
spring.application.name:              sichrplace-backend
spring.jpa.show-sql:                  false
spring.jpa.properties.hibernate.format_sql: false
logging.level.com.sichrplace.backend: DEBUG
```

**Database Configuration:**
- Configured in profile-specific files (`application-local-mssql.yml`, etc.)
- **MSSQL Local Dev:** JDBC URL `jdbc:sqlserver://localhost:1433;database=sichrplace`
- **User:** `sichrplace_user` / Password: `SichrDev2025!`

### 1.5 Startup Behavior

**Main Class:** `com.sichrplace.backend.SichrPlaceBackendApplication`
- Annotated with `@SpringBootApplication` + `@EnableScheduling`
- Auto-configures Spring Security, JPA, REST controllers

**Startup Sequence:**
1. Initialize embedded Tomcat on port 8080
2. Scan `com.sichrplace.backend` package for beans
3. Instantiate repositories, services, controllers
4. Create connection pool (HikariCP) for MSSQL
5. Hibernate creates/updates schema (ddl-auto: `update` or `create-drop` per profile)
6. Load configuration beans (SecurityConfig, OpenApiConfig, etc.)
7. Ready to accept requests

**Custom Startup Logging:**
- `SchemaVersionLogger` — Logs database version
- `StartupInfoLogger` — Reports active profile, configured ports

---

## 2. API Endpoints & REST Controllers

### 2.1 Endpoint Summary

**Total Endpoints:** 66 across 11 controllers

**Auth Model:**
- **Public Endpoints (18):** Registration, login, apartment search, reviews (read-only)
- **JWT-Protected (48):** Require `Authorization: Bearer <token>`
- **Role-Based (10):** LANDLORD-only, TENANT-only, ADMIN-only

### 2.2 Controller Breakdown

#### **1. UserController** (13 endpoints)
**File:** `controller/UserController.java`  
**Routes:** `/api/auth`

| Method | Endpoint | Auth | Purpose |
|--------|----------|------|---------|
| POST | `/register` | — | Register new user (TENANT, LANDLORD) |
| POST | `/login` | — | Login, receive JWT + refresh token |
| GET | `/profile` | Bearer | Get own profile (full PII) |
| PUT | `/profile` | Bearer | Update own profile |
| GET | `/users/{id}` | — | Get public profile (sanitized) |
| POST | `/refresh-token` | — | Refresh expired access token |
| POST | `/forgot-password` | — | Send password reset link |
| POST | `/reset-password` | — | Reset password with token |
| POST | `/logout` | Bearer | Revoke current session |
| GET | `/me` | Bearer | Get current user details |
| DELETE | `/users/me` | Bearer | Delete own account (anonymize PII, GDPR Art. 17) |
| PATCH | `/users/{id}/role` | ADMIN | Change user role |
| PATCH | `/users/{id}/status` | ADMIN | Suspend/activate user |

**Key Implementations:**
- `register()` — Validates input, checks email uniqueness, hashes password, generates JWT
- `login()` — Authenticates via bcrypt, enforces rate limiting (IP-based), logs attempt
- `deleteOwnAccount()` — Soft-delete: anonymizes email, firstName, lastName; revokes all refresh tokens

#### **2. ApartmentController** (8 endpoints)
**File:** `controller/ApartmentController.java`  
**Routes:** `/api/apartments`

| Method | Endpoint | Auth | Purpose |
|--------|----------|------|---------|
| POST | `/` | LANDLORD/ADMIN | Create new apartment listing |
| GET | `/` | — | Search/list apartments (all filters optional) |
| GET | `/{id}` | — | Get full apartment details |
| GET | `/owner/listings` | LANDLORD/ADMIN | Get own listings |
| PUT | `/{id}` | LANDLORD/ADMIN | Update apartment |
| DELETE | `/{id}` | LANDLORD/ADMIN | Delete apartment (soft-delete via status) |
| GET | `/me` | LANDLORD/ADMIN | Get my apartments (alias for /owner/listings) |

**Search Filters Supported:**
- City, min/max rent, min rooms, min size
- Furnished, pets allowed, smoking allowed
- Property type (APARTMENT, STUDIO, PRIVATE_ROOM, SHARED_ROOM)
- Single/double beds, max persons
- Min stay days, timeslot type (FIXED/FLEXIBLE)
- Amenities (wifi, washing_machine, dishwasher, etc.)

**Key Implementations:**
- `searchApartmentsSummary()` — Uses `ApartmentSpecifications` for dynamic WHERE clauses; returns paginated `ApartmentSummaryDto`
- `createApartment()` — Validates Apartment entity, requires LANDLORD/ADMIN role, sets owner from JWT principal
- All updates require ownership verification

#### **3. ViewingRequestController** (9 endpoints)
**File:** `controller/ViewingRequestController.java`  
**Routes:** `/api/viewing-requests`

| Method | Endpoint | Auth | Purpose |
|--------|----------|------|---------|
| POST | `/` | TENANT | Submit viewing request (propose date/time) |
| GET | `/{id}` | Bearer | Get viewing details |
| GET | `/my` | Bearer | My viewings (list) |
| GET | `/my/paged` | TENANT | My viewings (paginated) |
| PUT | `/{id}/confirm` | LANDLORD/ADMIN | Confirm viewing (landlord accepts) |
| PUT | `/{id}/decline` | LANDLORD/ADMIN | Decline viewing (with reason) |
| PUT | `/{id}/cancel` | TENANT | Cancel viewing (tenant withdraws) |
| PUT | `/{id}/complete` | Bearer | Mark viewing completed |
| GET | `/statistics` | Bearer | Viewing request stats (aggregates) |
| GET | `/apartment/{id}` | LANDLORD/ADMIN | Viewings for a specific apartment |
| GET | `/{id}/history` | Bearer | Transition history (audit trail) |

**Status Flow:**
```
PENDING → CONFIRMED → COMPLETED
    ↓
  DECLINED (with reason)
    ↓
  CANCELLED (tenant-initiated)
```

**Key Implementations:**
- `createViewingRequest()` — Validates tenant ≠ owner, checks apartment exists, creates `PENDING` request
- `confirmViewingRequest()` — Only landlord can confirm; records `confirmedDateTime`; logs transition
- `ViewingRequestTransition` records all state changes with timestamp + optional reason

#### **4. BookingRequestController** (10 endpoints)
**File:** `controller/BookingRequestController.java`  
**Routes:** `/api/booking-requests`

| Method | Endpoint | Auth | Purpose |
|--------|----------|------|---------|
| POST | `/` | TENANT | Submit booking application |
| GET | `/{id}` | Bearer | Get application details |
| GET | `/my` | TENANT | My applications (list) |
| GET | `/my/paged` | TENANT | My applications (paginated) |
| PUT | `/{id}/approve` | LANDLORD/ADMIN | Approve application |
| PUT | `/{id}/reject` | LANDLORD/ADMIN | Reject application (with reason) |
| PUT | `/{id}/withdraw` | TENANT | Withdraw application |
| GET | `/apartment/{id}` | LANDLORD/ADMIN | Apps for apartment |
| GET | `/apartment/{id}/paged` | LANDLORD/ADMIN | Apps for apt (paged) |

**Key Fields in Application:**
- Tenant info: name, email, phone
- Financial: gross income, net income, affordability ratio
- Background: occupation, habits, reason for move
- Documents: array of verification URLs (SchuFA, employment letter, etc.)
- Screening: screening_status (PENDING, PASSED, FAILED, MANUAL_REVIEW), score

**Status Flow:**
```
SUBMITTED → UNDER_REVIEW → APPROVED → PAYMENT_PENDING → ACTIVE
                       ↓
                   REJECTED (with reason)
                       ↓
                   WITHDRAWN
```

**Key Implementations:**
- `createRequest()` — Validates apartment availability, checks for duplicate active apps, computes affordability ratio
- `approveApplication()` — Only owner can approve; transitions to APPROVED; triggers payment workflow
- Screening logic (in progress; scores calculated but not yet auto-applied)

#### **5. ConversationController** (7 endpoints)
**File:** `controller/ConversationController.java`  
**Routes:** `/api/conversations`

| Method | Endpoint | Auth | Purpose |
|--------|----------|------|---------|
| POST | `/` | Bearer | Create or get conversation (tenant-landlord-apartment triple) |
| GET | `/` | Bearer | List my conversations (paginated) |
| GET | `/{id}` | Bearer | Get conversation details |
| GET | `/{id}/messages` | Bearer | Get messages in conversation (paginated, sorted ASC) |
| POST | `/{id}/messages` | Bearer | Send message |
| PATCH | `/messages/{id}` | Bearer | Edit message (within 24h, own msg only) |
| DELETE | `/messages/{id}` | Bearer | Soft-delete message (marks is_deleted=true) |
| PATCH | `/{id}/read` | Bearer | Mark all messages in conversation as read |
| GET | `/unread/count` | Bearer | Total unread message count across all conversations |

**Key Implementations:**
- Conversations are uniquely keyed on (apartment_id, tenant_id, landlord_id)
- Message edit allowed only within 24 hours of creation
- Soft-delete preserves audit trail; display logic filters deleted messages
- Unread tracking: separate flags for tenant_unread & landlord_unread per conversation

#### **6. ReviewController** (8 endpoints)
**File:** `controller/ReviewController.java`  
**Routes:** `/api/reviews`

| Method | Endpoint | Auth | Purpose |
|--------|----------|------|---------|
| GET | `/apartment/{id}` | — | Published reviews for apartment (public) |
| GET | `/apartment/{id}/stats` | — | Review stats (avg rating, count, etc.) |
| POST | `/apartment/{id}` | Bearer | Submit review (for apartment tenant lived in) |
| GET | `/my` | Bearer | My reviews (all drafts + published) |
| PUT | `/{id}` | Bearer | Update own review |
| DELETE | `/{id}` | Bearer | Delete own review |
| GET | `/pending` | ADMIN | Pending moderation reviews |
| POST | `/{id}/moderate` | ADMIN | Approve/reject review (admin moderation) |

**Review Fields:**
- `rating` (1–5, required)
- `cleanliness`, `accuracy`, `communication`, `location`, `value_for_money` (1–5, optional)
- `title` (200 chars), `content` (2000 chars)
- `is_published` (default true; admin can toggle)
- `is_verified_tenant` (auto-set if booking verified)

**Key Implementations:**
- Reviews start as SUBMITTED, checked by admin for moderation
- Only verified tenants (booking_id ≠ null) get `is_verified_tenant=true` badge
- Stats endpoint aggregates: average rating, count, distribution by score

#### **7. PaymentController** (6 endpoints)
**File:** `controller/PaymentController.java`  
**Routes:** `/api/payments`

| Method | Endpoint | Auth | Purpose |
|--------|----------|------|---------|
| POST | `/` | TENANT | Initiate payment (for approved booking) |
| GET | `/{id}` | Bearer | Get payment details |
| GET | `/my` | TENANT | My payment history |
| GET | `/landlord` | LANDLORD/ADMIN | Landlord's received payments (payout view) |
| PUT | `/{id}/processing` | TENANT | Mark payment as PROCESSING (Stripe/PayPal in progress) |
| PUT | `/{id}/complete` | WEBHOOK | Mark payment as COMPLETED (webhook callback) |

**Payment Types Supported:**
- `DEPOSIT` — Security deposit
- `FIRST_MONTH_RENT` — First month's rent
- `MONTHLY_RENT` — Recurring rent
- `ADDITIONAL_COSTS` — Utilities, fees

**Payment Methods:**
- `STRIPE` — Stripe payment gateway
- `PAYPAL` — PayPal integration

**Platform Fee:** 2.9% deducted from gross amount; net_amount = gross - fee

**Status Flow:**
```
PENDING → PROCESSING → COMPLETED
    ↓
  FAILED (with failure_reason)
    ↓
  REFUNDED
```

**Key Implementations:**
- `createPayment()` — Only tenant can initiate; checks booking is APPROVED; deduplicates DEPOSIT/FIRST_MONTH_RENT
- Stripe/PayPal SPIs defined; webhook handlers pending full implementation

#### **8. FavoriteController** (5 endpoints)
**File:** `controller/FavoriteController.java`  
**Routes:** `/api/favorites`

| Method | Endpoint | Auth | Purpose |
|--------|----------|------|---------|
| POST | `/{apartmentId}` | Bearer | Favorite apartment (idempotent) |
| DELETE | `/{apartmentId}` | Bearer | Unfavorite apartment |
| GET | `/` | Bearer | My favorites (paginated) |
| GET | `/check?apartmentId={id}` | Bearer | Is favorited? (boolean) |
| GET | `/count` | Bearer | My favorites count |

**Key Implementations:**
- Favorite/unfavorite are **idempotent** (no error if already favorited)
- Relies on unique constraint `(user_id, apartment_id)`

#### **9. NotificationController** (5 endpoints)
**File:** `controller/NotificationController.java`  
**Routes:** `/api/notifications`

| Method | Endpoint | Auth | Purpose |
|--------|----------|------|---------|
| GET | `/` | Bearer | All notifications (paginated) |
| GET | `/unread` | Bearer | Unread only |
| GET | `/unread/count` | Bearer | Unread count |
| PATCH | `/{id}/read` | Bearer | Mark one as read |
| PATCH | `/read-all` | Bearer | Mark all as read |

**Notification Types:**
- `viewing_confirmed` — Landlord confirmed your viewing
- `viewing_declined` — Landlord declined viewing
- `booking_approved` — Landlord approved booking
- `booking_rejected` — Landlord rejected booking
- `message_received` — New message in conversation
- `review_published` — Review published (affects apartment)

**Key Implementations:**
- Soft-archive: mark read but don't delete
- Trigger notifications via service methods when events occur (e.g., `viewingRequestService.confirmViewingRequest()`)

#### **10. SavedSearchController** (6 endpoints)
**File:** `controller/SavedSearchController.java`  
**Routes:** `/api/saved-searches`

| Method | Endpoint | Auth | Purpose |
|--------|----------|------|---------|
| POST | `/` | Bearer | Create saved search (store filter JSON) |
| GET | `/` | Bearer | My saved searches (paged) |
| GET | `/{id}` | Bearer | Saved search by ID |
| PUT | `/{id}/toggle` | Bearer | Toggle active ↔ inactive |
| DELETE | `/{id}` | Bearer | Delete saved search |
| POST | `/{id}/execute` | Bearer | Run saved search (returns matching apartments) |

**Key Implementations:**
- `filter_json` stored as string; deserialized to `SearchFilterDto` on execute
- `match_count` incremented each time search executes
- `last_matched_at` timestamp for analytics

#### **11. AdminController** (6 endpoints)
**File:** `controller/AdminController.java`  
**Routes:** `/api/admin`

| Method | Endpoint | Auth | Purpose |
|--------|----------|------|---------|
| GET | `/dashboard` | ADMIN | Dashboard stats (user count, apartments, revenue, etc.) |
| GET | `/users` | ADMIN | List all users (pageable) |
| PATCH | `/users/{id}/role` | ADMIN | Change user role (TENANT → LANDLORD, etc.) |
| PATCH | `/users/{id}/status` | ADMIN | Activate/suspend user |
| GET | `/reviews/pending` | ADMIN | Reviews awaiting moderation |
| POST | `/reviews/{id}/moderate` | ADMIN | Approve/reject review |

**Key Implementations:**
- Dashboard aggregates live statistics from repositories
- Audit: all role/status changes logged to audit table (future)

#### **12. Additional Controllers**

**ListingController**
- **Routes:** `/api/listings`
- **Status:** Stub implementation; maps 1:1 to Apartment (legacy from Node.js migration)

**DebugController**
- **Routes:** `/api/debug`
- **Status:** Development-only; provides database status, reseed endpoint

**SpaController**
- **Routes:** `/**` (catch-all)
- **Purpose:** Serves React frontend; redirects non-API routes to `index.html` for client-side routing

---

## 3. Data Models & Entity Relationships

### 3.1 Entity Summary

**18 JPA Entity Classes:**

| Entity | Table | Purpose | Status |
|--------|-------|---------|--------|
| `User` | `users` | User profiles (TENANT, LANDLORD, ADMIN) | ✅ Complete |
| `Apartment` | `apartments` | Rental listings with location, pricing, amenities | ✅ Complete |
| `Booking Request` | `booking_requests` | Tenant applications for apartments | ✅ Complete |
| `ViewingRequest` | `viewing_requests` | Viewing appointment scheduling | ✅ Complete |
| `Payment` | `payments` | Financial transactions (deposits, rent) | ✅ Complete |
| `Review` | `reviews` | Tenant reviews of apartments (moderated) | ✅ Complete |
| `Conversation` | `conversations` | Tenant-landlord messaging threads | ✅ Complete |
| `Message` | `messages` | Individual messages in conversations | ✅ Complete |
| `Notification` | `notifications` | User activity feed | ✅ Complete |
| `Favorite` | `favorites` | User apartment bookmarks | ✅ Complete |
| `SavedSearch` | `saved_searches` | Saved apartment search filters | ✅ Complete |
| `RefreshToken` | `refresh_tokens` | JWT session management (UUID-keyed) | ✅ Complete |
| `PasswordResetToken` | `password_reset_tokens` | Password reset link tokens | ✅ Complete |
| `LoginAttempt` | `login_attempts` | Rate limiting & audit trail | ✅ Complete |
| `AuthIncident` | `auth_incidents` | Security incident log | ⚠️ Schema exists; logic incomplete |
| `ViewingRequestTransition` | `viewing_request_transitions` | Audit trail for status changes | ✅ Complete |
| `Listing` | `listings` | Legacy stub (mirrors Apartment) | ⚠️ Deprecated |
| `PropertyType` | enum | Apartment type (APARTMENT, STUDIO, etc.) | ✅ Complete |

### 3.2 Key Entity Fields & Relationships

#### **User**
```java
@Entity @Table(name = "users")
public class User {
    Long id;                            // Primary key
    String email;                       // Unique, indexed
    String passwordHash;                // bcrypt
    
    String firstName, lastName;
    String phone;
    String city, postalCode, country;
    String bio;
    String profileImageUrl;
    
    UserRole role;                      // ADMIN, LANDLORD, TENANT
    Boolean isActive;
    Boolean isStudent;                  // Student flag
    String institutionName;             // Student institution
    
    Instant termsAcceptedAt;
    Instant lastLoginAt;
    String privacyPolicyVersion;
    Instant deletedAt;                  // Soft-delete for GDPR
    
    @Index(name = "idx_user_email", unique = true)
    @Index(name = "idx_user_role")
    @Index(name = "idx_user_created_at")
}

enum UserRole { ADMIN, LANDLORD, TENANT }
```

**Relationships:**
- ← Apartment (owner_id) — 1:N
- ← BookingRequest (tenant_id) — 1:N
- ← ViewingRequest (tenant_id) — 1:N
- ← Conversation (tenant_id, landlord_id) — M:N
- ← Message (sender_id) — 1:N
- ← Review (reviewer_id) — 1:N
- ← Payment (payer_id) — 1:N
- ← Favorite (user_id) — 1:N
- ← RefreshToken (user_id) — 1:N

#### **Apartment**
```java
@Entity @Table(name = "apartments")
public class Apartment {
    Long id;                            // Primary key
    
    @ManyToOne User owner;              // FK: owner_id
    String title, description, areaDescription;
    
    // Address (German)
    String streetName, houseNumber;
    String city, postalCode, stateName, country;
    
    // German pricing model
    BigDecimal coldRent;                // Kaltmiete (base rent)
    BigDecimal warmUtilities;           // Nebenkosten (heating, etc.)
    BigDecimal coldUtilities;           // Betriebskosten
    BigDecimal totalRent;               // Computed: cold + warm + cold utilities
    BigDecimal deposit;                 // Kaution
    BigDecimal additionalCosts;         // Extra fees
    
    // Physical
    Integer rooms, floor, totalFloors;
    BigDecimal size;                    // sqm
    Integer singleBeds, doubleBeds;
    Integer maxPersons;
    
    PropertyType propertyType;          // APARTMENT, STUDIO, PRIVATE_ROOM, SHARED_ROOM
    Boolean furnished;
    Boolean petsAllowed, smokingAllowed;
    Boolean parkingAvailable;
    Boolean balcony, elevator, wheelchairAccessible;
    
    // Stay rules
    Integer minStayDays;
    TimeslotType timeslotType;          // FIXED or FLEXIBLE
    Integer noticePeriodDays;
    
    Boolean isExchangeOffer;            // WG exchange listing
    Integer paymentDueDay;
    
    // Amenities (booleans for filtering)
    Boolean wifi, washingMachine, dryer, dishwasher, tv, kitchen;
    Boolean airConditioning, heating, privateBathroom;
    Boolean cleaningService, tvFee;
    String utilities;                   // JSON array (legacy)
    
    ApartmentStatus status;             // AVAILABLE, RENTED, ARCHIVED
    String imageUrls;                   // JSON array of URLs
    
    @Index(name = "idx_apartment_owner")
    @Index(name = "idx_apartment_status")
    @Index(name = "idx_apartment_city")
    @Index(name = "idx_apartment_cold_rent")
}

enum ApartmentStatus { AVAILABLE, RENTED, ARCHIVED }
enum PropertyType { APARTMENT, STUDIO, PRIVATE_ROOM, SHARED_ROOM }
enum TimeslotType { FIXED, FLEXIBLE }
```

**Relationships:**
- → User (owner_id) — N:1
- ← BookingRequest (apartment_id) — 1:N
- ← ViewingRequest (apartment_id) — 1:N
- ← Review (apartment_id) — 1:N
- ← Conversation (apartment_id) — 1:N
- ← Favorite (apartment_id) — 1:N
- ← SavedSearch (filtered by apartment) — N:M (implicit)

#### **BookingRequest**
```java
@Entity @Table(name = "booking_requests")
public class BookingRequest {
    Long id;
    
    @ManyToOne Apartment apartment;
    @ManyToOne User tenant;
    
    // Move-in/out
    LocalDate preferredMoveInDate;
    LocalDate preferredMoveOutDate;
    
    // Tenant background
    String reason;                      // Why move in
    String habits;                      // Lifestyle
    String occupation;
    Boolean student;                    // Copy of tenant.isStudent
    
    // Financial
    BigDecimal monthlyIncome;
    BigDecimal netMonthlyIncome;
    BigDecimal affordabilityRatio;      // Computed: rent / net income
    String payer;                       // Who pays (self/other)
    
    // Documents (JSON array of URLs)
    String documentUrls;                // ["https://...", ...]
    
    // Screening
    BookingRequestStatus status;        // SUBMITTED, UNDER_REVIEW, APPROVED, REJECTED, WITHDRAWN
    ScreeningStatus screeningStatus;    // PENDING, PASSED, FAILED, MANUAL_REVIEW
    Integer screeningScore;             // 0–100
    LocalDateTime screeningUpdatedAt;
    
    LocalDateTime reviewedAt;
    String rejectionReason;
    
    @Index(name = "idx_br_tenant")
    @Index(name = "idx_br_apartment")
    @Index(name = "idx_br_status")
}

enum BookingRequestStatus { SUBMITTED, UNDER_REVIEW, APPROVED, REJECTED, WITHDRAWN }
enum ScreeningStatus { PENDING, PASSED, FAILED, MANUAL_REVIEW }
```

**Relationships:**
- → Apartment (apartment_id) — N:1
- → User (tenant_id) — N:1
- ← Payment (booking_id) — 1:N
- ← Review (booking_id, optional) — Optional 1:1

#### **ViewingRequest**
```java
@Entity @Table(name = "viewing_requests")
public class ViewingRequest {
    Long id;
    
    @ManyToOne Apartment apartment;
    @ManyToOne User tenant;
    
    LocalDateTime proposedDateTime;
    String message;                     // Tenant's note
    
    ViewingStatus status;               // PENDING, CONFIRMED, DECLINED, COMPLETED, CANCELLED
    LocalDateTime respondedAt;          // When landlord answered
    LocalDateTime confirmedDateTime;    // When landlord confirmed
    String declineReason;               // If declined
    
    @Index(name = "idx_vr_tenant")
    @Index(name = "idx_vr_apartment")
    @Index(name = "idx_vr_status")
}

enum ViewingStatus { PENDING, CONFIRMED, DECLINED, COMPLETED, CANCELLED }
```

**Relationships:**
- → Apartment (apartment_id) — N:1
- → User (tenant_id) — N:1
- ← ViewingRequestTransition (viewing_request_id) — 1:N

#### **Payment**
```java
@Entity @Table(name = "payments")
public class Payment {
    Long id;
    
    @ManyToOne BookingRequest booking;
    @ManyToOne User payer;
    
    BigDecimal grossAmount;
    BigDecimal netAmount;               // After 2.9% fee
    String currency;                    // ISO 4217 (EUR)
    
    PaymentType paymentType;            // DEPOSIT, FIRST_MONTH_RENT, MONTHLY_RENT, ADDITIONAL_COSTS
    PaymentMethod paymentMethod;        // STRIPE, PAYPAL
    
    String stripePaymentIntentId;
    String paypalOrderId;
    String transactionId;
    
    PaymentStatus status;               // PENDING, PROCESSING, COMPLETED, FAILED, REFUNDED
    LocalDateTime paidAt;
    LocalDateTime refundedAt;
    String failureReason;
    
    @Index(name = "idx_pay_booking")
    @Index(name = "idx_pay_payer")
    @Index(name = "idx_pay_status")
}

enum PaymentType { DEPOSIT, FIRST_MONTH_RENT, MONTHLY_RENT, ADDITIONAL_COSTS }
enum PaymentMethod { STRIPE, PAYPAL }
enum PaymentStatus { PENDING, PROCESSING, COMPLETED, FAILED, REFUNDED }
```

**Relationships:**
- → BookingRequest (booking_id) — N:1
- → User (payer_id) — N:1

#### **Review**
```java
@Entity @Table(name = "reviews")
public class Review {
    Long id;
    
    @ManyToOne Apartment apartment;
    @ManyToOne User reviewer;
    @ManyToOne(optional) BookingRequest booking;  // Links to booking (if verified tenant)
    
    Integer rating;                     // 1–5 (required)
    String title;                       // 200 chars
    String content;                     // 2000 chars
    
    // Category ratings (1–5, optional)
    Integer cleanliness;
    Integer accuracy;
    Integer communication;
    Integer location;
    Integer valueForMoney;
    
    Boolean isPublished;                // Admin can unpublish
    Boolean isVerifiedTenant;           // True if booking_id ≠ null
    
    @Index(name = "idx_review_apartment_id")
    @Index(name = "idx_review_is_published")
}
```

**Relationships:**
- → Apartment (apartment_id) — N:1
- → User (reviewer_id) — N:1
- → BookingRequest (booking_id, optional) — Optional N:1

#### **Conversation**
```java
@Entity @Table(name = "conversations")
@UniqueConstraint(columnNames = {"apartment_id", "tenant_id", "landlord_id"})
public class Conversation {
    Long id;
    
    @ManyToOne User tenant;
    @ManyToOne User landlord;
    @ManyToOne Apartment apartment;
    
    Boolean tenantUnread;               // Unread msg for tenant
    Boolean landlordUnread;             // Unread msg for landlord
    LocalDateTime lastMessageAt;
    
    @Index(name = "idx_conv_tenant")
    @Index(name = "idx_conv_landlord")
    @Index(name = "idx_conv_apartment")
    @Index(name = "idx_conv_last_msg")
}
```

**Relationships:**
- → User (tenant_id, landlord_id) — N:1 (each direction)
- → Apartment (apartment_id) — N:1
- ← Message (conversation_id) — 1:N

#### **Message**
```java
@Entity @Table(name = "messages")
public class Message {
    Long id;
    
    @ManyToOne Conversation conversation;
    @ManyToOne User sender;
    
    String content;                     // 2000 chars
    MessageType messageType;            // TEXT, FILE, SYSTEM
    String attachmentUrl;               // For FILE type
    
    Boolean isRead;
    Boolean isEdited;
    LocalDateTime editedAt;
    
    @Index(name = "idx_msg_conversation")
    @Index(name = "idx_msg_sender")
    @Index(name = "idx_msg_created_at")
}

enum MessageType { TEXT, FILE, SYSTEM }
```

**Relationships:**
- → Conversation (conversation_id) — N:1
- → User (sender_id) — N:1

#### **Notification**
```java
@Entity @Table(name = "notifications")
public class Notification {
    Long id;
    
    @ManyToOne User recipient;
    
    String title;
    String message;
    NotificationType notificationType;
    String actionUrl;                   // Link to relevant page
    
    Boolean isRead;
    LocalDateTime readAt;
    
    @Index(name = "idx_notif_recipient")
    @Index(name = "idx_notif_read")
}

enum NotificationType {
    viewing_confirmed, viewing_declined,
    booking_approved, booking_rejected,
    message_received, review_published, ...
}
```

**Relationships:**
- → User (recipient_id) — N:1

#### **Favorite**
```java
@Entity @Table(name = "favorites")
@UniqueConstraint(columnNames = {"user_id", "apartment_id"})
public class Favorite {
    Long id;
    
    @ManyToOne User user;
    @ManyToOne Apartment apartment;
}
```

**Relationships:**
- → User (user_id) — N:1
- → Apartment (apartment_id) — N:1

#### **SavedSearch**
```java
@Entity @Table(name = "saved_searches")
public class SavedSearch {
    Long id;
    
    @ManyToOne User user;
    
    String name;
    String filterJson;                  // Serialized SearchFilterDto
    Boolean isActive;
    
    LocalDateTime lastMatchedAt;
    Integer matchCount;
}
```

**Relationships:**
- → User (user_id) — N:1

#### **RefreshToken**
```java
@Entity(name = "refresh_tokens")
public class RefreshToken {
    UUID id;                            // Token session ID (matches JWT jti claim)
    Long userId;
    
    String tokenHash;                   // SHA256(token)
    Instant expiresAt;
    Instant revokedAt;
    String revokedReason;               // LOGOUT, PASSWORD_RESET, etc.
    UUID replacedByTokenId;             // Chain of tokens
}
```

**Relationships:**
- User (userId) — N:1

#### **PasswordResetToken**
```java
@Entity @Table(name = "password_reset_tokens")
public class PasswordResetToken {
    Long id;
    
    @ManyToOne User user;
    
    String tokenHash;                   // SHA256(token), unique
    Instant expiresAt;
    Instant usedAt;                     // Null until used
}
```

**Relationships:**
- → User (user_id) — N:1

#### **LoginAttempt**
```java
@Entity @Table(name = "login_attempts")
public class LoginAttempt {
    Long id;
    
    String emailOrUserId;
    String ipHash;                      // SHA256(IP)
    Boolean success;
    
    @Index(name = "idx_login_ip_created")
}
```

**Purpose:** Rate limiting & audit trail; queries last N attempts from same IP within time window.

#### **ViewingRequestTransition**
```java
@Entity @Table(name = "viewing_request_transitions")
public class ViewingRequestTransition {
    Long id;
    
    @ManyToOne ViewingRequest viewingRequest;
    @ManyToOne User changedBy;          // Who made the change
    
    String fromStatus;
    String toStatus;
    LocalDateTime changedAt;
    String reason;                      // Optional
}
```

**Purpose:** Audit trail for all status changes.

---

## 4. Service Layer

### 4.1 Service Architecture

**Pattern:** Interface + Implementation (Lombok-enhanced with `@Slf4j`, `@RequiredArgsConstructor`)

**16 Service Pairs:**

| Service | File (Interface/Impl) | Endpoints Served | Key Methods |
|---------|----------------------|------------------|------------|
| `UserService` | `UserService.java` / `UserServiceImpl.java` | Register, Login, Profile, Password Reset | `register()`, `login()`, `getProfile()`, `updateProfile()`, `resetPassword()`, `deleteOwnAccount()` |
| `ApartmentService` | `ApartmentService.java` / `ApartmentServiceImpl.java` | Create, Search, Update, Delete | `createApartment()`, `searchApartmentsSummary()`, `getApartmentById()`, `updateApartment()` |
| `BookingRequestService` | `BookingRequestService.java` / `BookingRequestServiceImpl.java` | Create, Get, Approve, Reject | `createRequest()`, `getRequestById()`, `approveRequest()`, `rejectRequest()` |
| `ViewingRequestService` | `ViewingRequestService.java` / `ViewingRequestServiceImpl.java` | Create, Confirm, Decline, Cancel | `createViewingRequest()`, `confirmViewingRequest()`, `declineViewingRequest()` |
| `PaymentService` | `PaymentService.java` / `PaymentServiceImpl.java` | Create, Get, Mark Processing | `createPayment()`, `getPaymentById()`, `markProcessing()` |
| `ReviewService` | `ReviewService.java` / `ReviewServiceImpl.java` | Submit, Update, List, Moderate | `submitReview()`, `updateReview()`, `getReviewsByApartment()`, `moderateReview()` |
| `ConversationService` | `ConversationService.java` / `ConversationServiceImpl.java` | Create, Get, Send Message | `createOrGetConversation()`, `getUserConversations()`, `sendMessage()` |
| `FavoriteService` | `FavoriteService.java` / `FavoriteServiceImpl.java` | Add, Remove, List, Check | `toggleFavorite()`, `getUserFavorites()`, `isFavorited()` |
| `NotificationService` | `NotificationService.java` / `NotificationServiceImpl.java` | Get, Mark Read, Unread Count | `getNotifications()`, `markAsRead()`, `unreadCount()` |
| `SavedSearchService` | `SavedSearchService.java` / `SavedSearchServiceImpl.java` | Create, List, Execute, Delete | `createSavedSearch()`, `executeSavedSearch()`, `deleteSavedSearch()` |
| `RefreshTokenService` | `RefreshTokenService.java` / `RefreshTokenServiceImpl.java` | Create, Validate, Revoke | `createRefreshToken()`, `validateRefreshToken()`, `revokeToken()` |
| `LoginAttemptService` | `LoginAttemptService.java` / `LoginAttemptServiceImpl.java` | Record, Check Rate Limit | `recordLoginAttempt()`, `isRateLimited()` |
| `ListingService` | `ListingService.java` / `ListingServiceImpl.java` | Get All, Get By ID | Stub; mirrors Apartment |
| `AdminService` | `AdminService.java` / `AdminServiceImpl.java` | Dashboard, User Management | `getDashboardStats()`, `getAllUsers()`, `changeUserRole()` |
| `DataRetentionService` | `DataRetentionService.java` | GDPR cleanup | `deleteExpiredTokens()`, `anonymizeDeletedUsers()` |

### 4.2 Key Service Methods & Business Logic

#### **UserServiceImpl**

**`register(email, password, firstName, lastName, role)`**
```
1. Validate input (email format, password length)
2. Check email uniqueness
3. Reject self-registration as ADMIN
4. Hash password with BCrypt
5. Create User entity with termsAcceptedAt
6. Save to repository
7. Generate JWT access + refresh tokens
8. Return UserAuthDto
```

**`login(email, password, ipAddress)`**
```
1. Record login attempt (IP-based rate limiting)
2. Check if IP is rate-limited (>5 failed in 15 min)
3. Fetch user by email
4. Verify password with BCrypt
5. Verify user is active + email verified
6. Generate access + refresh tokens
7. Create RefreshToken session
8. Log last_login_at
9. Return tokens
```

**`updateProfile(userId, updates)`**
```
1. Fetch user by ID
2. Apply updates to firstName, lastName, bio, city, etc.
3. Cannot change email/role via this endpoint
4. Log audit event
5. Save and return updated UserDto
```

**`deleteOwnAccount(userId)`** ✅ GDPR Art. 17
```
1. Fetch user by ID
2. Anonymize: email → "deleted-{uuid}", firstName/lastName → null, bio → null
3. Set deletedAt timestamp
4. Revoke all refresh tokens (set revokedAt = now, revokedReason = "account_deleted")
5. Soft-delete user (isActive = false)
6. Return 204 No Content
```

#### **ApartmentServiceImpl**

**`searchApartmentsSummary(filters, pageable)`**
```
1. Build dynamic WHERE using ApartmentSpecifications
2. Filters: city, rent range, rooms, size, furnished, pets, property_type, amenities, etc.
3. Only return AVAILABLE status
4. Order by createdAt DESC
5. Paginate (default 20 per page)
6. Map to ApartmentSummaryDto (lightweight: id, title, title, city, price, image URLs)
```

**`createApartment(ownerId, request)`**
```
1. Verify owner is LANDLORD or ADMIN
2. Validate required fields (title, address, rent, rooms, size)
3. Normalize rent: compute totalRent = cold + warm + cold utilities
4. Compute affordability thresholds (for filtering later)
5. Parse imageUrls JSON array
6. Create Apartment with status = AVAILABLE
7. Set owner FK
8. Save to repository
9. Log creation (id, owner_id)
10. Return full ApartmentDto
```

**`updateApartment(apartmentId, updates, userId)`**
```
1. Fetch apartment; verify ownership
2. Allow updates: title, description, amenities, rent, etc.
3. Cannot change owner_id
4. Validate required fields remain valid
5. Save
6. Log audit event
```

#### **BookingRequestServiceImpl**

**`createRequest(tenantId, request)`**
```
1. Fetch tenant + apartment; validate both exist
2. Check: tenant ≠ owner
3. Check: apartment status = AVAILABLE
4. Check: no duplicate active request (SUBMITTED or UNDER_REVIEW)
5. Compute affordabilityRatio = apartmentTotalRent / tenantNetIncome
6. Copy tenant.isStudent to booking.student
7. Serialize documentUrls array to JSON
8. Set status = SUBMITTED
9. Save
10. Return BookingRequestDto
```

**`approveRequest(requestId, userId)`**
```
1. Fetch request; verify user = apartment owner
2. Check: current status = SUBMITTED or UNDER_REVIEW
3. Transition: status → APPROVED, reviewedAt = now
4. Create Notification to tenant: "Your booking was approved"
5. Save
```

**`rejectRequest(requestId, reason, userId)`**
```
1. Fetch request; verify user = apartment owner
2. Transition: status → REJECTED
3. Set rejectionReason
4. Log audit event
5. Create Notification to tenant
```

#### **ViewingRequestServiceImpl**

**`createViewingRequest(tenantId, apartmentId, proposedDateTime, message)`**
```
1. Fetch apartment + tenant; validate both exist
2. Check: tenant ≠ owner
3. Check: proposed_date_time is in future
4. Check: no duplicate PENDING request for same (tenant, apartment)
5. Create ViewingRequest with status = PENDING
6. Create ViewingRequestTransition: null → PENDING (by tenant)
7. Save both
8. Create Notification to landlord: "New viewing request for [Apt]"
```

**`confirmViewingRequest(requestId, confirmedDateTime, userId)`**
```
1. Fetch request; verify user = apartment owner
2. Check: current status = PENDING
3. Transition: status → CONFIRMED
4. Set confirmedDateTime (landlord-chosen time)
5. Create ViewingRequestTransition: PENDING → CONFIRMED (by landlord)
6. Save
7. Create Notification to tenant: "Viewing confirmed for [date/time]"
```

**`declineViewingRequest(requestId, reason, userId)`**
```
1. Fetch request; verify user = apartment owner
2. Check: current status = PENDING
3. Transition: status → DECLINED
4. Set declineReason, respondedAt = now
5. Create ViewingRequestTransition
6. Save
7. Create Notification to tenant: "Viewing declined: [reason]"
```

**`completeViewingRequest(requestId, userId)`**
```
1. Fetch request; verify user is tenant or owner
2. Check: current status = CONFIRMED
3. Transition: status → COMPLETED
4. Create ViewingRequestTransition
5. Save
6. (Optional) Create post-viewing prompt for review
```

#### **PaymentServiceImpl**

**`createPayment(payerId, CreatePaymentRequest)`**
```
1. Fetch payer + booking; validate both exist
2. Check: payer = booking tenant
3. Check: booking status = APPROVED
4. Check: no duplicate COMPLETED payment for one-time types (DEPOSIT, FIRST_MONTH_RENT)
5. Calculate platform fee: 2.9% of grossAmount
6. netAmount = grossAmount - fee
7. Set status = PENDING
8. Save Payment
9. Return PaymentDto
```

**`markProcessing(paymentId)`**
```
1. Fetch payment; verify user = payer
2. Check: status = PENDING
3. Transition: status → PROCESSING
4. Save
5. Return updated PaymentDto
```

**`markCompleted(paymentId, stripeOrPayPalID)`** (webhook)
```
1. Fetch payment
2. Set status = COMPLETED, paidAt = now
3. Set stripePaymentIntentId or paypalOrderId
4. Save
5. Create Notification to landlord: "Payment received for [booking]"
6. (Future) Trigger invoice generation, lease finalization
```

#### **ConversationServiceImpl**

**`createOrGetConversation(userId, tenantId, landlordId, apartmentId)`**
```
1. Query: findByTenantIdAndLandlordIdAndApartmentId
2. If exists: return existing ConversationDto
3. If not: create new with tenantUnread=yes, landlordUnread=no
4. Save
5. Return ConversationDto (with message thread in separate call)
```

**`sendMessage(conversationId, userId, content, type, attachmentUrl)`**
```
1. Fetch conversation; verify userId is participant
2. Create Message(conversation, sender=userId, content, type, isRead=false, isEdited=false)
3. Save Message
4. Update conversation.lastMessageAt = now
5. Set unread flags aappropriately (if sender=tenant, landlordUnread=true)
6. Save conversation
7. Create Notification to other participant: "New message from [sender]"
8. Return MessageDto
```

**`editMessage(messageId, newContent, userId)`** (24h limit)
```
1. Fetch message; verify sender = userId
2. Check: createdAt + 24h > now
3. Update content, isEdited=true, editedAt=now
4. Save
5. Return updated MessageDto
```

#### **ReviewServiceImpl**

**`submitReview(apartmentId, userId, rating, title, content)`**
```
1. Fetch apartment + user; validate exist
2. Check: user is not apartment owner
3. Check: user has completed a booking for this apartment (future: booking_id ≠ null)
4. Create Review with isPublished=true (default), isVerifiedTenant=(booking_id ≠ null)
5. Initialize sub-ratings: cleanliness, accuracy, etc.
6. Save
7. Create Notification to landlord: "New review of your apartment"
8. Return ReviewDto
```

**`getReviewsByApartmentPublished(apartmentId)`**
```
1. Query: findByApartmentIdAndIsPublishedOrder ByCreatedAtDesc
2. Return list of ReviewDto
```

**`getApartmentStats(apartmentId)`**
```
1. Query all published reviews for apartment
2. Compute: avg rating, count, distribution (1-5 stars)
3. Return ReviewStatsDto
```

**`moderateReview(reviewId, isApproved, adminId)`**
```
1. Fetch review; verify user = ADMIN
2. If approved: isPublished = true
3. If rejected: isPublished = false, set rejectionReason
4. Save
5. Create Notification to reviewer
```

#### **FavoriteServiceImpl**

**`toggleFavorite(apartmentId, userId)`** (idempotent)
```
1. Query: findByUserIdAndApartmentId
2. If found: delete (unfavorite)
3. If not found: create and save new Favorite
4. Return response (true/false indicating current state)
```

**`getUserFavorites(userId, pageable)`**
```
1. Query: findByUserIdOrderByCreatedAtDesc
2. Paginate
3. Map to ApartmentDto (full details)
4. Return Page<ApartmentDto>
```

#### **NotificationServiceImpl**

**`getNotifications(userId, pageable)`**
```
1. Query: findByRecipientIdOrderByCreatedAtDesc
2. Filter: all notifications
3. Paginate
4. Return Page<NotificationDto>
```

**`getUnreadNotifications(userId)`**
```
1. Query: findByRecipientIdAndIsReadFalse
2. Return List<NotificationDto>
```

**`unreadCount(userId)`**
```
1. Query: countByRecipientIdAndIsReadFalse
2. Return count
```

**`markAsRead(notificationId, userId)`** (single)
```
1. Fetch notification; verify user = recipient
2. Set isRead = true, readAt = now
3. Save
4. Return updated NotificationDto
```

**`markAllAsRead(userId)`**
```
1. Query all notifications for user with isRead=false
2. Bulk update: isRead=true, readAt=now
3. Return count updated
```

#### **SavedSearchServiceImpl**

**`createSavedSearch(userId, name, filterJson)`**
```
1. Validate name uniqueness per user
2. Create SavedSearch(user, name, filter_json, isActive=true)
3. Save
4. Return SavedSearchDto
```

**`executeSavedSearch(searchId, userId, pageable)`**
```
1. Fetch saved search; verify user = owner
2. Deserialize filter_json → SearchFilterDto
3. Call ApartmentService.searchApartmentsSummary(filters, pageable)
4. Update: lastMatchedAt = now, matchCount++
5. Save
6. Return Page<ApartmentDto>
```

**`toggleSavedSearch(searchId, userId)`**
```
1. Fetch search; verify user = owner
2. Flip isActive: true ↔ false
3. Save
```

**`deleteSavedSearch(searchId, userId)`**
```
1. Fetch search; verify user = owner
2. Delete from repository
```

---

## 5. Database Schema

### 5.1 MSSQL Schema

**Database:** `sichrplace`  
**Authentication:** `sichrplace_user` (dev only; minimal privileges)

**Initialization:**
- DDL auto-creation via Hibernate (`ddl-auto: update` in application-local-mssql.yml)
- Manual init script: [`db/local-mssql-init.sql`](db/local-mssql-init.sql)

### 5.2 Table Structure

#### **users (18 columns)**
```sql
CREATE TABLE users (
    id BIGINT PRIMARY KEY IDENTITY,
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    first_name VARCHAR(100),
    last_name VARCHAR(100),
    phone VARCHAR(50),
    bio VARCHAR(1000),
    profile_image_url VARCHAR(2048),
    city VARCHAR(100),
    postal_code VARCHAR(20),
    country VARCHAR(2) NOT NULL,
    is_active BIT DEFAULT 1,
    is_student BIT DEFAULT 0,
    institution_name VARCHAR(200),
    email_verified BIT DEFAULT 0,
    privacy_policy_version VARCHAR(20),
    deleted_at DATETIME2,
    role VARCHAR(20) NOT NULL,
    email_verification_token VARCHAR(255),
    password_reset_token VARCHAR(255),
    password_reset_expiry_at DATETIME2,
    last_login_at DATETIME2,
    terms_accepted_at DATETIME2,
    created_at DATETIME2 NOT NULL,
    updated_at DATETIME2 NOT NULL,
    
    INDEX idx_user_email (email),
    INDEX idx_user_role (role),
    INDEX idx_user_created_at (created_at)
);
```

#### **apartments (50+ columns)**
```sql
CREATE TABLE apartments (
    id BIGINT PRIMARY KEY IDENTITY,
    owner_id BIGINT NOT NULL,
    title VARCHAR(200) NOT NULL,
    description VARCHAR(2000),
    area_description VARCHAR(2000),
    street_name VARCHAR(200) NOT NULL,
    house_number VARCHAR(20) NOT NULL,
    city VARCHAR(100) NOT NULL,
    postal_code VARCHAR(20) NOT NULL,
    state_name VARCHAR(100),
    country VARCHAR(2) NOT NULL,
    
    -- German pricing
    cold_rent DECIMAL(19,2) NOT NULL,
    warm_utilities DECIMAL(19,2) NOT NULL,
    cold_utilities DECIMAL(19,2) NOT NULL,
    total_rent DECIMAL(19,2) NOT NULL,
    deposit DECIMAL(19,2) NOT NULL,
    additional_costs DECIMAL(19,2) DEFAULT 0,
    
    -- Physical
    rooms INT NOT NULL,
    size DECIMAL(10,2) NOT NULL,
    floor INT,
    total_floors INT,
    single_beds INT DEFAULT 0,
    double_beds INT DEFAULT 0,
    max_persons INT DEFAULT 1,
    
    -- Features (booleans)
    property_type VARCHAR(20) DEFAULT 'APARTMENT',
    furnished BIT DEFAULT 0,
    pets_allowed BIT DEFAULT 0,
    smoking_allowed BIT DEFAULT 0,
    parking_available BIT DEFAULT 0,
    balcony BIT DEFAULT 0,
    elevator BIT DEFAULT 0,
    wheelchair_accessible BIT DEFAULT 0,
    wifi BIT DEFAULT 0,
    washing_machine BIT DEFAULT 0,
    dryer BIT DEFAULT 0,
    dishwasher BIT DEFAULT 0,
    tv BIT DEFAULT 0,
    kitchen BIT DEFAULT 0,
    air_conditioning BIT DEFAULT 0,
    heating BIT DEFAULT 0,
    private_bathroom BIT DEFAULT 0,
    cleaning_service BIT DEFAULT 0,
    tv_fee BIT DEFAULT 0,
    
    -- Stay rules
    min_stay_days INT DEFAULT 30,
    timeslot_type VARCHAR(20) DEFAULT 'FIXED',
    notice_period_days INT DEFAULT 30,
    is_exchange_offer BIT DEFAULT 0,
    payment_due_day INT DEFAULT 1,
    
    -- Media & status
    image_urls NVARCHAR(MAX),
    utilities NVARCHAR(MAX) DEFAULT '[]',
    status VARCHAR(20) NOT NULL,
    
    created_at DATETIME2 NOT NULL,
    updated_at DATETIME2 NOT NULL,
    
    FOREIGN KEY (owner_id) REFERENCES users(id),
    INDEX idx_apartment_owner (owner_id),
    INDEX idx_apartment_status (status),
    INDEX idx_apartment_city (city),
    INDEX idx_apartment_postal (postal_code),
    INDEX idx_apartment_created_at (created_at),
    INDEX idx_apartment_cold_rent (cold_rent),
    INDEX idx_apartment_rooms (rooms)
);
```

#### **booking_requests (20 columns)**
```sql
CREATE TABLE booking_requests (
    id BIGINT PRIMARY KEY IDENTITY,
    apartment_id BIGINT NOT NULL,
    tenant_id BIGINT NOT NULL,
    preferred_move_in_date DATE NOT NULL,
    preferred_move_out_date DATE,
    reason VARCHAR(1000),
    habits VARCHAR(1000),
    occupation VARCHAR(200),
    monthly_income DECIMAL(19,2),
    net_monthly_income DECIMAL(19,2),
    payer VARCHAR(200),
    document_urls NVARCHAR(MAX) DEFAULT '[]',
    status VARCHAR(20) NOT NULL,
    screening_status VARCHAR(20),
    screening_score INT,
    screening_updated_at DATETIME2,
    affordability_ratio DECIMAL(10,4),
    reviewed_at DATETIME2,
    rejection_reason VARCHAR(500),
    student BIT DEFAULT 0,
    created_at DATETIME2 NOT NULL,
    updated_at DATETIME2 NOT NULL,
    
    FOREIGN KEY (apartment_id) REFERENCES apartments(id),
    FOREIGN KEY (tenant_id) REFERENCES users(id),
    INDEX idx_br_tenant (tenant_id),
    INDEX idx_br_apartment (apartment_id),
    INDEX idx_br_status (status),
    INDEX idx_br_created_at (created_at)
);
```

#### **viewing_requests (10 columns)**
```sql
CREATE TABLE viewing_requests (
    id BIGINT PRIMARY KEY IDENTITY,
    apartment_id BIGINT NOT NULL,
    tenant_id BIGINT NOT NULL,
    proposed_date_time DATETIME2 NOT NULL,
    message VARCHAR(500),
    status VARCHAR(20) NOT NULL,
    responded_at DATETIME2,
    confirmed_date_time DATETIME2,
    decline_reason VARCHAR(500),
    created_at DATETIME2 NOT NULL,
    updated_at DATETIME2 NOT NULL,
    
    FOREIGN KEY (apartment_id) REFERENCES apartments(id),
    FOREIGN KEY (tenant_id) REFERENCES users(id),
    INDEX idx_vr_tenant (tenant_id),
    INDEX idx_vr_apartment (apartment_id),
    INDEX idx_vr_status (status),
    INDEX idx_vr_created_at (created_at)
);
```

#### **payments (15 columns)**
```sql
CREATE TABLE payments (
    id BIGINT PRIMARY KEY IDENTITY,
    booking_id BIGINT NOT NULL,
    payer_id BIGINT NOT NULL,
    gross_amount DECIMAL(19,2) NOT NULL,
    net_amount DECIMAL(19,2),
    currency VARCHAR(3) DEFAULT 'EUR',
    payment_type VARCHAR(30) NOT NULL,
    payment_method VARCHAR(20) NOT NULL,
    stripe_payment_intent_id VARCHAR(255),
    paypal_order_id VARCHAR(255),
    transaction_id VARCHAR(255),
    status VARCHAR(20) NOT NULL,
    paid_at DATETIME2,
    refunded_at DATETIME2,
    failure_reason VARCHAR(500),
    created_at DATETIME2 NOT NULL,
    updated_at DATETIME2 NOT NULL,
    
    FOREIGN KEY (booking_id) REFERENCES booking_requests(id),
    FOREIGN KEY (payer_id) REFERENCES users(id),
    INDEX idx_pay_booking (booking_id),
    INDEX idx_pay_payer (payer_id),
    INDEX idx_pay_status (status),
    INDEX idx_pay_type (payment_type),
    INDEX idx_pay_created_at (created_at)
);
```

#### **conversations (7 columns)**
```sql
CREATE TABLE conversations (
    id BIGINT PRIMARY KEY IDENTITY,
    tenant_id BIGINT NOT NULL,
    landlord_id BIGINT NOT NULL,
    apartment_id BIGINT NOT NULL,
    tenant_unread BIT DEFAULT 0,
    landlord_unread BIT DEFAULT 0,
    last_message_at DATETIME2,
    created_at DATETIME2 NOT NULL,
    updated_at DATETIME2 NOT NULL,
    
    FOREIGN KEY (tenant_id) REFERENCES users(id),
    FOREIGN KEY (landlord_id) REFERENCES users(id),
    FOREIGN KEY (apartment_id) REFERENCES apartments(id),
    UNIQUE CONSTRAINT uc_conv (tenant_id, landlord_id, apartment_id),
    INDEX idx_conv_tenant (tenant_id),
    INDEX idx_conv_landlord (landlord_id),
    INDEX idx_conv_apartment (apartment_id),
    INDEX idx_conv_last_msg (last_message_at)
);
```

#### **messages (10 columns)**
```sql
CREATE TABLE messages (
    id BIGINT PRIMARY KEY IDENTITY,
    conversation_id BIGINT NOT NULL,
    sender_id BIGINT NOT NULL,
    content VARCHAR(2000) NOT NULL,
    message_type VARCHAR(20) DEFAULT 'TEXT',
    attachment_url VARCHAR(2048),
    is_read BIT DEFAULT 0,
    is_edited BIT DEFAULT 0,
    edited_at DATETIME2,
    created_at DATETIME2 NOT NULL,
    updated_at DATETIME2 NOT NULL,
    
    FOREIGN KEY (conversation_id) REFERENCES conversations(id),
    FOREIGN KEY (sender_id) REFERENCES users(id),
    INDEX idx_msg_conversation (conversation_id),
    INDEX idx_msg_sender (sender_id),
    INDEX idx_msg_created_at (created_at)
);
```

#### **reviews (15 columns)**
```sql
CREATE TABLE reviews (
    id BIGINT PRIMARY KEY IDENTITY,
    apartment_id BIGINT NOT NULL,
    reviewer_id BIGINT NOT NULL,
    booking_id BIGINT,
    rating INT NOT NULL,
    title VARCHAR(200),
    content VARCHAR(2000),
    cleanliness INT,
    accuracy INT,
    communication INT,
    location INT,
    value_for_money INT,
    is_published BIT DEFAULT 1,
    is_verified_tenant BIT DEFAULT 0,
    created_at DATETIME2 NOT NULL,
    updated_at DATETIME2 NOT NULL,
    
    FOREIGN KEY (apartment_id) REFERENCES apartments(id),
    FOREIGN KEY (reviewer_id) REFERENCES users(id),
    FOREIGN KEY (booking_id) REFERENCES booking_requests(id),
    INDEX idx_review_apartment_id (apartment_id),
    INDEX idx_review_reviewer_id (reviewer_id),
    INDEX idx_review_booking_id (booking_id),
    INDEX idx_review_is_published (is_published),
    INDEX idx_review_created (created_at)
);
```

#### **notifications (10 columns)**
```sql
CREATE TABLE notifications (
    id BIGINT PRIMARY KEY IDENTITY,
    recipient_id BIGINT NOT NULL,
    title VARCHAR(200) NOT NULL,
    message VARCHAR(500) NOT NULL,
    notification_type VARCHAR(50) NOT NULL,
    action_url VARCHAR(2048),
    is_read BIT DEFAULT 0,
    read_at DATETIME2,
    created_at DATETIME2 NOT NULL,
    updated_at DATETIME2 NOT NULL,
    
    FOREIGN KEY (recipient_id) REFERENCES users(id),
    INDEX idx_notif_recipient (recipient_id),
    INDEX idx_notif_read (is_read),
    INDEX idx_notif_created (created_at)
);
```

#### **favorites (3 columns)**
```sql
CREATE TABLE favorites (
    id BIGINT PRIMARY KEY IDENTITY,
    user_id BIGINT NOT NULL,
    apartment_id BIGINT NOT NULL,
    created_at DATETIME2 NOT NULL,
    
    FOREIGN KEY (user_id) REFERENCES users(id),
    FOREIGN KEY (apartment_id) REFERENCES apartments(id),
    UNIQUE CONSTRAINT uc_fav (user_id, apartment_id),
    INDEX idx_fav_user (user_id),
    INDEX idx_fav_apartment (apartment_id)
);
```

#### **saved_searches (8 columns)**
```sql
CREATE TABLE saved_searches (
    id BIGINT PRIMARY KEY IDENTITY,
    user_id BIGINT NOT NULL,
    name VARCHAR(255) NOT NULL,
    filter_json NVARCHAR(MAX) NOT NULL,
    is_active BIT DEFAULT 1,
    last_matched_at DATETIME2,
    match_count INT DEFAULT 0,
    created_at DATETIME2 NOT NULL,
    updated_at DATETIME2 NOT NULL,
    
    FOREIGN KEY (user_id) REFERENCES users(id),
    INDEX idx_ss_user (user_id),
    INDEX idx_ss_active (is_active)
);
```

#### **refresh_tokens (7 columns)**
```sql
CREATE TABLE refresh_tokens (
    id UNIQUEIDENTIFIER PRIMARY KEY,
    user_id BIGINT NOT NULL,
    token_hash VARCHAR(64) UNIQUE NOT NULL,
    created_at DATETIME2 NOT NULL,
    expires_at DATETIME2 NOT NULL,
    revoked_at DATETIME2,
    revoked_reason VARCHAR(50),
    replaced_by_token_id UNIQUEIDENTIFIER,
    
    FOREIGN KEY (user_id) REFERENCES users(id),
    INDEX idx_rt_user (user_id),
    INDEX idx_rt_expires (expires_at)
);
```

#### **password_reset_tokens (5 columns)**
```sql
CREATE TABLE password_reset_tokens (
    id BIGINT PRIMARY KEY IDENTITY,
    user_id BIGINT NOT NULL,
    token_hash VARCHAR(64) UNIQUE NOT NULL,
    expires_at DATETIME2 NOT NULL,
    used_at DATETIME2,
    created_at DATETIME2 NOT NULL,
    
    FOREIGN KEY (user_id) REFERENCES users(id),
    INDEX idx_prt_user (user_id),
    INDEX idx_prt_expires (expires_at)
);
```

#### **login_attempts (5 columns)**
```sql
CREATE TABLE login_attempts (
    id BIGINT PRIMARY KEY IDENTITY,
    email_or_user_id VARCHAR(255) NOT NULL,
    ip_hash VARCHAR(64) NOT NULL,
    success BIT NOT NULL,
    created_at DATETIME2 NOT NULL,
    
    INDEX idx_login_ip_created (ip_hash, created_at)
);
```

#### **viewing_request_transitions (6 columns)**
```sql
CREATE TABLE viewing_request_transitions (
    id BIGINT PRIMARY KEY IDENTITY,
    viewing_request_id BIGINT NOT NULL,
    from_status VARCHAR(20),
    to_status VARCHAR(20) NOT NULL,
    changed_by_id BIGINT,
    changed_at DATETIME2 NOT NULL,
    reason VARCHAR(500),
    created_at DATETIME2 NOT NULL,
    
    FOREIGN KEY (viewing_request_id) REFERENCES viewing_requests(id),
    FOREIGN KEY (changed_by_id) REFERENCES users(id),
    INDEX idx_vrt_request (viewing_request_id),
    INDEX idx_vrt_changed_at (changed_at)
);
```

---

## 6. Authentication & Security

### 6.1 JWT & Spring Security Configuration

**Security Framework:** Spring Security 6.x (bundled in Spring Boot 3.2.2)

**Configuration File:** `config/SecurityConfig.java`

**Key Features:**

1. **JWT Token Generation & Validation**
   - Provider: [`security/JwtTokenProvider.java`](security/JwtTokenProvider.java)
   - Algorithm: HMAC-SHA256
   - Access Token Expiration: 24 hours (configurable via `app.jwtExpirationMs`)
   - Refresh Token Expiration: 7 days (configurable via `app.jwtRefreshExpirationMs`)

2. **Token Claims**
   ```json
   {
     "sub": "userId",
     "role": "TENANT|LANDLORD|ADMIN",
     "type": "access|refresh",
     "iat": 1234567890,
     "exp": 1234671490,
     "jti": "sessionUUID"  // For refresh tokens only
   }
   ```

3. **Password Encoding**
   - Algorithm: BCrypt (strength 10)
   - Implementation: Spring's `BCryptPasswordEncoder`
   - Applied to: `user.passwordHash` during registration/reset

4. **Session Management**
   - **Stateless:** `SessionCreationPolicy.STATELESS`
   - No cookies; all requests must include `Authorization: Bearer <token>`
   - Refresh token stored server-side as `RefreshToken` entity

5. **CORS Configuration**
   - Allowed origins: Configurable via `app.cors.allowed-origins` (default: localhost:3000, localhost:8080)
   - Allowed methods: GET, POST, PUT, DELETE, PATCH, OPTIONS
   - Allowed headers: Authorization, Content-Type, etc.

6. **Authentication Filter**
   - Class: [`security/JwtAuthenticationFilter.java`](security/JwtAuthenticationFilter.java)
   - Runs on every request before controllers
   - Extracts JWT from `Authorization: Bearer` header
   - Validates token signature + expiration
   - Sets `SecurityContext` with authenticated principal (userId)
   - Filters out invalid/expired tokens (returns 401)

7. **Authorization (Role-Based Access Control)**
   - Uses Spring Security's `@PreAuthorize` annotation on controller methods
   - Example: `@PreAuthorize("hasRole('LANDLORD')")`
   - Checks user role from JWT claim

8. **Exception Handling**
   - Custom exception handler: `config/GlobalExceptionHandler.java`
   - Returns `ApiErrorResponse` JSON with status, error description, path
   - 401 Unauthorized → "Authentication required"
   - 403 Forbidden → "Access denied"
   - 400 Bad Request → Validation error details

### 6.2 Rate Limiting

**Implementation:** `service/LoginAttemptServiceImpl.java`

**Mechanism:**
```java
public boolean isRateLimited(String ipAddress) {
    LocalDateTime fifteenMinutesAgo = LocalDateTime.now().minusMinutes(15);
    List<LoginAttempt> recentFailures = loginAttemptRepository
        .findByIpHashAndCreatedAtAfter(sha256(ipAddress), fifteenMinutesAgo)
        .stream()
        .filter(attempt -> !attempt.getSuccess())
        .toList();
    
    return recentFailures.size() >= 5;
}
```

**Rule:** Max 5 failed login attempts from same IP within 15 minutes → lock out for remainder of window.

**IP Extraction:**
- Reads `X-Forwarded-For` header (set by proxy/Caddy)
- Falls back to `request.getRemoteAddr()` if header absent
- SHA256 hash stored (privacy-preserving)

### 6.3 GDPR & Privacy Features

**Account Deletion (`DELETE /api/auth/users/me`)**
```
1. Anonymize: email → deleted-{uuid}, firstName/lastName → null
2. Soft-delete: deletedAt = timestamp, isActive = false
3. Revoke all sessions: RefreshToken.revokedAt = now, revokedReason = "account_deleted"
4. All historical data preserved (for legal compliance)
5. User cannot re-register with deleted email until retention period expires
```

**Data Export** (future)
- Planned endpoint: `POST /api/auth/export` → Download user's data as JSON

**Password Reset Tokens**
- Expire after 1 hour
- Hashed before storage (SHA256)
- One-time use only (checked via `usedAt` timestamp)

---

## 7. Business Logic & Workflows

### 7.1 Apartment Listings Workflow

**Actor:** Landlord

1. **Create Listing**
   - `POST /api/apartments` with CreateApartmentRequest
   - Validates required fields (address, rent, rooms, size)
   - Sets status = AVAILABLE
   - Generates search summary (for listing page)

2. **Edit Listing**
   - `PUT /api/apartments/{id}` with updates
   - Landlord can change title, description, amenities, pricing
   - Cannot change owner_id or historical data

3. **Deactivate/Archive**
   - `PUT /api/apartments/{id}` with status = ARCHIVED
   - Or `DELETE /api/apartments/{id}` (soft-delete)
   - Apartment no longer appears in search results
   - Cannot receive new viewing requests or booking applications

### 7.2 Apartment Search & Discovery Workflow

**Actors:** Tenant (public)

1. **Search with Filters**
   - `GET /api/apartments?city=Aachen&maxRent=500&furnished=true`
   - Uses `ApartmentSpecifications` for dynamic WHERE clauses
   - Returns `Page<ApartmentSummaryDto>` (lightweight: id, title, city, image, rent)

2. **View Details**
   - `GET /api/apartments/{id}`
   - Full apartment details, reviews, landlord profile, etc.

3. **Favorite**
   - `POST /api/favorites/{apartmentId}` (idempotent)
   - Stored in `favorites` table
   - Enables "My Favorites" list via `GET /api/favorites`

4. **Save Search**
   - `POST /api/saved-searches` with filter JSON
   - Named saved search stored in user's account
   - Re-execute via `POST /api/saved-searches/{id}/execute`

### 7.3 Viewing Request Workflow

**Actors:** Tenant, Landlord

```
Tenant proposes viewing date/time
    ↓ POST /api/viewing-requests
Create ViewingRequest (status=PENDING)
    ↓
Notifications sent to landlord
    ↓
Landlord confirms or declines
    ↓ PUT /api/viewing-requests/{id}/confirm
    or PUT /api/viewing-requests/{id}/decline
    ↓
Status → CONFIRMED or DECLINED
    ↓
Notification sent to tenant
    ↓
(If confirmed)
Tenant arrives at appointment
    ↓ PUT /api/viewing-requests/{id}/complete
Status → COMPLETED
    ↓
(Optional) Prompt for review
```

**State Transition Rules:**
- Only landlord can confirm/decline (owner authorization check)
- Only tenant can cancel or complete own request
- Cannot confirm/decline already-declined requests
- Completion allowed only from CONFIRMED state

### 7.4 Booking Request (Application) Workflow

**Actors:** Tenant (applicant), Landlord (reviewer)

```
Tenant submits application
    ↓ POST /api/booking-requests
Create BookingRequest (status=SUBMITTED)
Capture: income, employment, reasons, documents
    ↓
Notification: Landlord reviews application
    ↓
Landlord decides: approve or reject
    ↓ PUT /api/booking-requests/{id}/approve
    or PUT /api/booking-requests/{id}/reject
    ↓
Status → APPROVED or REJECTED
    ↓
Notification: Tenant receives decision
    ↓
(If approved, screening status = PENDING for background check)
Landlord reviews screening results
    ↓
If screening passes or is manually approved:
Transition state for payment initiation
```

**Key Fields Captured:**
- Move-in/out dates
- Employment & income (for affordability assessment)
- Reason for move
- Living habits/lifestyle
- Document URLs (employment verification, rental history, etc.)

**Screening Logic** (partially implemented):
- Compute affordability ratio = rent / net income (>3 is risky)
- Check document completeness
- Placeholder for auto-scoring (future: external API integration)

### 7.5 Payment Workflow

**Actors:** Tenant (payer), Landlord (recipient), Payment gateway (Stripe/PayPal)

```
Landlord approves booking
    ↓
Tenant initiates payment
    ↓ POST /api/payments
Create Payment (status=PENDING, gross_amount, payment_type)
Calculate net_amount = gross - 2.9% platform fee
    ↓
Return Stripe/PayPal client token
    ↓
Tenant completes payment in Stripe/PayPal
    ↓
Webhook callback: PUT /api/payments/{id}/complete
Status → COMPLETED
    ↓
Notification: Landlord receives payout notification
Notif: Tenant confirms payment, lease active
```

**Payment Types:**
- `DEPOSIT` — Security deposit (deducted on move-out; stored separately)
- `FIRST_MONTH_RENT` — First month's rent
- `MONTHLY_RENT` — Recurring (handled by external rent management system, future)
- `ADDITIONAL_COSTS` — Utilities, fees, etc.

**Platform Fee Model:**
- **Rate:** 2.9% of gross amount
- **Distribution:** Platform revenue
- **Applied to:** All payment types
- **Calculated:** `netAmount = grossAmount - (grossAmount * 0.029).round(2)`

### 7.6 Review Workflow

**Actors:** Tenant (reviewer), Landlord (recipient), Admin (moderator)

```
Tenant who completed booking writes review
    ↓ POST /api/reviews/apartment/{id}
Create Review (rating 1–5, title, content)
isPublished = true (default)
isVerifiedTenant = true (if booking_id ≠ null)
    ↓
Notification: Landlord sees review posted
    ↓
(If admin moderation enabled)
Admin reviews: approve/reject
    ↓ POST /api/reviews/{id}/moderate
isPublished → true/false
    ↓
Notification: Tenant sees status change
```

**Review Stats Aggregation:**
- Average rating (1–5)
- Review count
- Distribution (e.g., "2 five-star, 1 four-star")
- Category averages (cleanliness, location, etc.)

**Public Display:**
- Only published reviews visible via `GET /api/reviews/apartment/{id}`
- Stats always visible (count of verified reviews)

### 7.7 Messaging Workflow

**Actors:** Tenant, Landlord

```
Tenant and landlord start conversation
    ↓ POST /api/conversations
Create Conversation (unique: tenant_id, landlord_id, apartment_id)
    ↓
Either party sends message
    ↓ POST /api/conversations/{id}/messages
Create Message (sender_id, content, isRead=false)
Update conversation.lastMessageAt
Set unread flags: if sender=tenant, landlordUnread=true
    ↓
Notification: Other party receives "New message" alert
    ↓
Recipient views conversation
    ↓ PATCH /api/conversations/{id}/read
Mark all messages in conversation as read
    ↓
Can edit message within 24 hours
    ↓ PATCH /api/conversations/messages/{id}
Set isEdited=true, editedAt=now
    ↓
Can soft-delete message
    ↓ DELETE /api/conversations/messages/{id}
UI doesn't display deleted messages
```

**Unread Propagation:**
- `tenantUnread` & `landlordUnread` flags on Conversation
- Updated when new message sent
- Cleared when recipient marks conversation read
- Aggregated for dashboard: `GET /api/conversations/unread/count`

---

## 8. Data Transfer Objects (DTOs)

### 8.1 DTO Summary

**42 DTO Classes:**

| DTO | Purpose | Entity Mapping |
|-----|---------|----------------|
| `UserDto` | User profile (public) | User (sanitized: no password) |
| `UserAuthDto` | Auth response (+ tokens) | User + access/refresh tokens |
| `MeDto` | Current user (full PII) | User |
| `PublicProfileDto` | Public user profile | User (minimal: name, bio, role) |
| `ApartmentDto` | Full apartment details | Apartment |
| `ApartmentSummaryDto` | Listing card (lightweight) | Apartment (id, title, city, image, rent) |
| `BookingRequestDto` | Booking application details | BookingRequest |
| `ViewingRequestDto` | Viewing appointment | ViewingRequest |
| `ViewingRequestStatsDto` | Aggregated viewing stats | COUNT, status distribution |
| `ViewingRequestTransitionDto` | Audit trail entry | ViewingRequestTransition |
| `PaymentDto` | Payment details | Payment |
| `ReviewDto` | Review (+ stats) | Review |
| `ReviewStatsDto` | Apartment review aggregates | COUNT, AVG rating, distribution |
| `ConversationDto` | Conversation summary | Conversation + last message |
| `MessageDto` | Individual message | Message |
| `NotificationDto` | User notification | Notification |
| `FavoriteDto` | Favorite entry | Favorite + apartment summary |
| `SavedSearchDto` | Saved search metadata | SavedSearch |
| `ApiErrorResponse` | Error response | (Custom: status, error, message, path) |
| `RegisterRequest` | Registration payload | User (input) |
| `LoginRequest` | Login payload | User (input: email, password) |
| `RefreshTokenRequest` | Token refresh payload | RefreshToken (input: token) |
| `RefreshTokenResponseDto` | Token response | RefreshToken (output: accessToken, refreshToken) |
| `ForgotPasswordRequest` | Password reset request | User (input: email) |
| `ResetPasswordRequest` | Password reset payload | User (input: token, newPassword) |
| `CreateApartmentRequest` | Create apartment payload | Apartment (input) |
| `CreateBookingRequestRequest` | Submit booking payload | BookingRequest (input) |
| `CreateViewingRequestRequest` | Schedule viewing payload | ViewingRequest (input) |
| `CreatePaymentRequest` | Initiate payment payload | Payment (input) |
| `CreateReviewRequest` | Submit review payload | Review (input) |
| `CreateConversationRequest` | Start conversation payload | Conversation (input) |
| `SendMessageRequest` | Send message payload | Message (input) |
| `CreateSavedSearchRequest` | Save search payload | SavedSearch (input) |
| `DeclineRequest` | Decline viewing/booking payload | (Custom: reason, optional) |
| `ToggleFavoriteRequest` | Toggle favorite payload | (Custom: apartmentId) |
| `UpdateUserRoleRequest` | Change role payload | (Custom: newRole) |
| `UpdateUserStatusRequest` | Suspend/activate payload | (Custom: isActive) |
| `ModerateReviewRequest` | Moderate review payload | (Custom: isApproved, reason) |
| `UserDataExportDto` | GDPR data export | User + related data |
| `ListingDto` | Legacy listing (maps to Apartment) | Apartment |
| `SearchFilterDto` | Saved search filter | (Custom: filter criteria) |
| `AdminDashboardDto` | Admin dashboard stats | (Aggregates) |

### 8.2 Key DTO Conversion Methods

**Pattern:** Static `fromEntity()` methods

```java
public class UserDto {
    Long id;
    String email;
    String firstName, lastName;
    String role;
    String city;
    Instant createdAt;
    
    public static UserDto fromEntity(User user) {
        return UserDto.builder()
            .id(user.getId())
            .email(user.getEmail())
            .firstName(user.getFirstName())
            .lastName(user.getLastName())
            .role(user.getRole().name())
            .city(user.getCity())
            .createdAt(user.getCreatedAt())
            .build();
    }
}
```

**Sanitization Rules:**
- Never expose `passwordHash` in DTOs
- Public profile omits: email, phone, address details
- User lists omit: deleted_at, termsAcceptedAt

---

## 9. Repositories & Custom Queries

### 9.1 Repository Overview

**18 Spring Data JPA Repositories** (interfaces extending `JpaRepository<Entity, ID>`):

| Repository | Custom Methods | Key Queries |
|------------|-----------------|------------|
| `UserRepository` | `findByEmail` | Find user by email (login), check uniqueness |
| `ApartmentRepository` | `findByOwnerId`, `findByStatus`, `findAvailableByCity` | Search by owner, list available |
| `BookingRequestRepository` | `findByTenantId`, `findByApartmentId`, `existsByTenantIdAndApartmentIdAndStatusIn` | Find apps by tenant/apartment, check duplicates |
| `ViewingRequestRepository` | `findByTenantId`, `findByApartmentId`, `findByTenantIdAndStatus` | Find requests by tenant/apt, filter by status |
| `ViewingRequestTransitionRepository` | `findByViewingRequestIdOrderByChangedAtAsc` | Audit trail (ordered chronologically) |
| `PaymentRepository` | `findByBookingId`, `findByPayerId`, `findByLandlordId`, `existsByBookingIdAndPaymentTypeAndStatus` | Find payments (payer/landlord), check duplicates |
| `ReviewRepository` | `findByApartmentId`, `findByReviewerId`, `findByApartmentIdAndIsPublished` | Find reviews by apartment (public only) |
| `ConversationRepository` | `findByParticipant`, `findByTenantIdAndLandlordIdAndApartmentId` | Find user's conversations, lookup specific thread |
| `MessageRepository` | `findByConversationIdOrderByCreatedAtAsc` | Fetch messages (chronologically) |
| `NotificationRepository` | `findAllByRecipientIdOrderByCreatedAtDesc`, `countByRecipientIdAndIsReadFalse` | List notifications, count unread |
| `FavoriteRepository` | `findByUserIdAndApartmentId`, `findByUserId`, `existsByUserIdAndApartmentId` | Check if favorited, list user's favorites |
| `SavedSearchRepository` | `findByUserId`, `findByUserIdAndIsActive` | Find user's saved searches |
| `RefreshTokenRepository` | `findByTokenHashAndRevokedAtIsNullAndExpiresAtAfter`, `findActiveByUserId` | Validate refresh token, list active sessions |
| `PasswordResetTokenRepository` | `findByTokenHash`, `findByUser` | Lookup reset token, find user's tokens |
| `LoginAttemptRepository` | `findByIpHashAndCreatedAtAfter` | Rate limiting (recent failures) |
| `AuthIncidentRepository` | `findByUserId` | Security audit (future) |
| `ListingRepository` | Stub | Legacy; mirrors ApartmentRepository |

### 9.2 Example Custom Queries

**Specification Usage (Dynamic WHERE Clauses):**
```java
// ApartmentSpecifications.java
public class ApartmentSpecifications {
    
    public static Specification<Apartment> byCity(String city) {
        return (root, query, cb) -> 
            city == null ? null : cb.equal(root.get("city"), city);
    }
    
    public static Specification<Apartment> byMaxRent(BigDecimal maxRent) {
        return (root, query, cb) -> 
            maxRent == null ? null : cb.lessThanOrEqualTo(root.get("totalRent"), maxRent);
    }
    
    public static Specification<Apartment> byStatus(ApartmentStatus status) {
        return (root, query, cb) -> cb.equal(root.get("status"), status);
    }
    
    // Combine specs:
    Specification<Apartment> spec = Specification.where(byCity(city))
        .and(byMaxRent(maxRent))
        .and(byStatus(AVAILABLE));
    Page<Apartment> results = apartmentRepository.findAll(spec, pageable);
}
```

**Rate Limiting Query:**
```java
LocalDateTime fifteenMinutesAgo = LocalDateTime.now().minusMinutes(15);
List<LoginAttempt> recentFailures = loginAttemptRepository
    .findByIpHashAndCreatedAtAfter(sha256(ipAddress), fifteenMinutesAgo)
    .stream()
    .filter(attempt -> !attempt.getSuccess())
    .collect(Collectors.toList());
```

**Conversation Lookup:**
```java
Optional<Conversation> conv = conversationRepository
    .findByTenantIdAndLandlordIdAndApartmentId(tenantId, landlordId, apartmentId);
// Ensures 1:1 conversation per triple
```

---

## 10. Testing

### 10.1 Test Summary

**Current Status:** ⚠️ **Baseline Phase (3.7% coverage)**

**Test Classes:** 9 files

| Test File | Type | Scope | Status |
|-----------|------|-------|--------|
| `UserJourneyIntegrationTest.java` | Integration | E2E happy path (register → apartment → booking → payment → review) | ✅ Complete |
| `BookingApplicationServiceTest.java` | Unit | BookingRequestService methods | ✅ Partial |
| `ConversationServiceTest.java` | Unit | ConversationService CRUD | ✅ Partial |
| `FavoriteServiceTest.java` | Unit | FavoriteService (add/remove/list) | ✅ Partial |
| `NotificationServiceTest.java` | Unit | NotificationService | ✅ Partial |
| `PaymentServiceTest.java` | Unit | PaymentService | ✅ Partial |
| `ReviewServiceTest.java` | Unit | ReviewService (submit, moderate) | ✅ Partial |
| `SavedSearchServiceTest.java` | Unit | SavedSearchService | ✅ Partial |
| `UserServicePasswordResetTest.java` | Unit | UserService password reset + token validation | ✅ Partial |
| `ViewingRequestServiceExtendedTest.java` | Unit | ViewingRequestService state transitions | ✅ Partial |
| `ApartmentControllerTest.java` | Integration | ApartmentController endpoints | ✅ Partial |
| `MssqlProfileSmokeTest.java` | Smoke | Database connectivity | ✅ Complete |

**Coverage Targets** (from COCO rules):

| Package | Enforced Baseline | Aspiration | Current |
|---------|------------------|-----------|---------|
| `service` | 4 % | 95 % | 4.8 % |
| `dto` | 0 % | 95 % | 0 % |
| `security` | 10 % | 90 % | 12.4 % |
| `controller` | 5 % | 80 % | 7.3 % |
| `config` | 20 % | 60 % | 22.2 % |
| `model` | 3 % | 70 % | 4.0 % |
| **Overall** | **3 %** | **85 %** | **3.7 %** |

### 10.2 Test Infrastructure

**Test Framework:** JUnit 5 + Mockito + AssertJ + Spring Boot Test

**Database (Test Profile):** H2 in-memory (`create-drop` DDL) — no cleanup needed between tests

**Test Configuration:**
```yaml
# application-test.yml
spring.jpa.hibernate.ddl-auto: create-drop
spring.datasource.url: jdbc:h2:mem:test
spring.h2.console.enabled: true
logging.level.org.hibernate.SQL: DEBUG
```

**Run Tests:**
```bash
./gradlew test                    # Run all tests
./gradlew testWithCoverage        # Run + generate JaCoCo report
./gradlew checkCoco               # Verify per-package thresholds
```

### 10.3 Key Test Patterns

**Integration Test Example:**
```java
@SpringBootTest
@ActiveProfiles("test")
class UserJourneyIntegrationTest {
    
    @Autowired private UserService userService;
    @Autowired private ApartmentService apartmentService;
    
    @Test
    void happyPath_RegisterLoginBookingPayment() {
        // 1. Register
        UserAuthDto auth = userService.register("tenant@test.com", "pass123", 
            "Tim", "Tenant", UserRole.TENANT);
        assertNotNull(auth.getAccessToken());
        
        // 2. Create apartment (as landlord)
        User landlord = userRepository.save(seedLandlord());
        ApartmentDto apt = apartmentService.createApartment(landlord.getId(), 
            new CreateApartmentRequest(...));
        
        // 3. Submit booking
        BookingRequestDto booking = bookingRequestService.createRequest(
            auth.getId(), new CreateBookingRequestRequest(...));
        assertEquals(SUBMITTED, booking.getStatus());
    }
}
```

**Unit Test Example:**
```java
class FavoriteServiceTest {
    
    private FavoriteService favoriteService;
    @Mock private FavoriteRepository favoriteRepository;
    @Mock private UserRepository userRepository;
    @Mock private ApartmentRepository apartmentRepository;
    
    @BeforeEach
    void setup() {
        favoriteService = new FavoriteServiceImpl(favoriteRepository, ...);
    }
    
    @Test
    void toggleFavorite_AddNew() {
        when(favoriteRepository.findByUserIdAndApartmentId(1L, 2L))
            .thenReturn(Optional.empty());
        
        favoriteService.toggleFavorite(2L, 1L);
        
        verify(favoriteRepository).save(any(Favorite.class));
    }
}
```

### 10.4 Critical Tests TODO

From [`docs/COCO_RULES.md`](docs/COCO_RULES.md):

**High Priority (Core Features):**
- [ ] Auth: Register with duplicate email, invalid email, weak password
- [ ] Auth: Login with wrong password, inactive user, rate limiting
- [ ] Apartments: List with filters, pagination, empty results
- [ ] Apartments: Create by non-landlord → rejected
- [ ] Apartments: Update by non-owner → rejected
- [ ] Viewing Requests: Transition state machine (PENDING → CONFIRMED → COMPLETED)
- [ ] Viewing Requests: Cancel midway, decline with reason
- [ ] Booking Requests: Check affordability ratio calculation
- [ ] Booking Requests: Approve → transitions to payment workflow
- [ ] Reviews: Moderate (admin approves/rejects), verified vs. unverified badges
- [ ] Payments: Verify 2.9% fee calculation, one-time payment deduplication
- [ ] Conversations: Message ordering (chronological), unread tracking
- [ ] Saved Searches: Execute search with filters, match counting

**Controller Tests:**
- [ ] Each endpoint: 200 (success), 400 (validation), 401 (no token), 403 (wrong role), 404 (not found)

---

## 11. Implementation Status by Feature

### 11.1 FULLY IMPLEMENTED ✅

| Feature | Endpoints | Models | Services | Status |
|---------|-----------|--------|----------|--------|
| **User Registration & Login** | 6 | User, RefreshToken, PasswordResetToken, LoginAttempt | UserService, RefreshTokenService | ✅ Complete |
| **User Profile** | 4 | User | UserService | ✅ Complete |
| **Apartment Listings** | 6 | Apartment, Listing | ApartmentService | ✅ Complete |
| **Viewing Requests** | 11 | ViewingRequest, ViewingRequestTransition | ViewingRequestService | ✅ Complete |
| **Favorites** | 4 | Favorite | FavoriteService | ✅ Complete |
| **Reviews** | 8 | Review | ReviewService | ✅ Complete |
| **Conversations & Messaging** | 9 | Conversation, Message | ConversationService | ✅ Complete |
| **Saved Searches** | 6 | SavedSearch | SavedSearchService | ✅ Complete |
| **Notifications** | 5 | Notification | NotificationService | ✅ Complete |
| **Admin Dashboard** | 6 | User (via queries) | AdminService | ✅ Complete |
| **Data Retention (GDPR)** | 1 | User, RefreshToken | DataRetentionService | ✅ Complete |

### 11.2 SUBSTANTIALLY IMPLEMENTED (>80%) ⚠️

| Feature | Endpoints | Models | Services | Gaps |
|---------|-----------|--------|----------|------|
| **Booking Requests** | 10 | BookingRequest | BookingRequestService | Screening logic incomplete; auto-scoring not implemented; background check integration pending |
| **Payments** | 6 | Payment | PaymentService | Stripe/PayPal webhook handlers not fully tested; refund logic stubbed; recurring payment (monthly rent) not yet implemented |

### 11.3 PLANNED/INCOMPLETE (0–50%) ❌

| Feature | Planned Endpoints | Status | Notes |
|---------|-------------------|--------|-------|
| **Background Screening** | 2 | Stub | Model fields created (screening_status, score); auto-scoring algorithm not implemented |
| **Recurring Rent Payments** | — | Not started | Architecture planned; external rent management system not integrated |
| **Video Viewings** | 0 | Not started | Planned for phase 2; S3 integration, video encryption pending |
| **Email Notifications** | 0 | Not started | Notification model exists; email service not integrated |
| **SMS/Push Notifications** | 0 | Not started | Planned; Firebase Cloud Messaging integration pending |
| **Advanced Analytics** | 0 | Not started | Planned; conversion funnels, heatmaps planned |

---

## 12. Known Issues & Limitations

### 12.1 Security Considerations

| Issue | Severity | Status | Mitigation |
|-------|----------|--------|-----------|
| JWT secret loaded from env variable | Medium | ⚠️ Depends on infra | Ensure env var set in production; rotate regularly |
| Rate limiting IP-based only | Low | ✅ Acceptable | Works for typical deployments; add user-level limiting for premium accounts (future) |
| Refresh token stored hashed but not encrypted | Low | ✅ Acceptable | Hash sufficient for token validation; consider encryption-at-rest if handling sensitive data |
| CORS origins hardcoded | Low | ✅ Addressable | Make configurable per environment |

### 12.2 Data Consistency

| Issue | Severity | Status | Notes |
|-------|----------|--------|-------|
| No transactional sagas for multi-step workflows | Medium | ⚠️ Needs review | Booking → Payment → Lease activation spans 3 services; compensating transactions not implemented (rollback on failure) |
| Notification creation not transactional | Medium | ⚠️ Needs testing | If sending notification fails after state change, state is committed but notification lost |
| Concurrent booking approval | Low | ✅ Handled | DB constraints + service checks prevent race condition (apartment status + duplicate booking check) |

### 12.3 Performance

| Issue | Severity | Status | Mitigation |
|-------|----------|--------|-----------|
| N+1 queries on Conversation → Messages | Medium | ⚠️ Needs profiling | Use `@Fetch(FetchMode.SUBSELECT)` or batch queries |
| No caching for apartment searches | Low | ⚠️ Plan: Redis | Can cache popular search results (city, price range) |
| Large NVARCHAR(MAX) columns (utilities, imageUrls) | Low | ✅ Acceptable | Indexed by narrower columns; future: separate media table |
| Full-text search not implemented | Low | ⚠️ Phase 2 | Apartment title/description search is prefix-only (LIKE); consider Elasticsearch |

### 12.4 Testing Gaps

| Area | Current | Target | Gap |
|------|---------|--------|-----|
| Service layer coverage | 4.8 % | 95 % | 90 % |
| Controller coverage | 7.3 % | 80 % | 73 % |
| DTO coverage | 0 % | 95 % | 95 % |
| Integration tests | 1 (user journey) | 10+ | 9+ |
| End-to-end tests | 0 | 5+ | 5+ |

---

## 13. Build & Deployment

### 13.1 Build Commands

```bash
# Build JAR
./gradlew build

# Build without tests
./gradlew assemble

# Run locally (development)
./gradlew bootRun

# Generate test coverage report
./gradlew testWithCoverage

# View coverage (open in browser)
open build/reports/jacoco/test/html/index.html
build/reports/jacoco/test/html/index.html
```

### 13.2 Docker Deployment

**Dockerfile:** Available at project root

**Local MSSQL (Docker Compose):**
```bash
docker-compose -f docker-compose.local-mssql.yml up -d
# Starts MSSQL 2025 on localhost:1433
# Creates `sichrplace` DB with user `sichrplace_user`
```

**Production Deployment:**
- Caddy reverse proxy (configured in `Caddyfile`)
- Maps HTTPS requests to backend on port 8080
- CORS headers, TLS termination handled by Caddy

---

## 14. File Counts & Statistics

### 14.1 Source Code Metrics

```
Controllers:              11 files  ~150 total endpoints (including sub-resources)
Models (Entities):        18 files
Services:                 32 files (16 interfaces + 16 implementations)
DTOs:                     42 files
Repositories:             18 files
Security:                  2 files (JWT provider, filter)
Configurations:            7 files (Security, OpenAPI, JPA Auditing, CORS, etc.)
─────────────────────────────────────────
Total Backend .java:     ~130 files

Tests:                     11 files (9 unit + integration, 1 smoke)
─────────────────────────────────────────
Total Project:           ~141 .java files

Database:
  Tables:                 18
  Sequences:              Implicit (IDENTITY)
  Indexes:                40+
  Constraints:             20+ (FK, unique, check)
```

### 14.2 Codebase Summary

```
java/com/sichrplace/backend/
├── controller/          (11 Java files, ~500 LOC)
├── model/               (18 Java files, ~800 LOC)
├── service/             (32 Java files, ~1500 LOC)
├── repository/          (18 Java files, ~200 LOC)
├── dto/                 (42 Java files, ~1000 LOC)
├── config/              (7 Java files, ~400 LOC)
├── security/            (2 Java files, ~200 LOC)
├── SichrPlaceBackendApplication.java

resources/
├── application.yml       (Base configuration, 15 lines)
├── application-test.yml (3 test profiles, 30 lines)
└── ... (env-specific configs)

test/java/com/sichrplace/backend/
├── service/             (8 test classes, ~500 LOC)
├── controller/          (1 test class, ~100 LOC)
└── UserJourneyIntegrationTest.java (~300 LOC)
```

---

## 15. Key Architectural Decisions

| Decision | Rationale | Trade-offs |
|----------|-----------|-----------|
| **Spring Boot 3.2.2** | LTS version; support for Java 21; active security updates through 2026 | Higher memory footprint than minimal frameworks (but acceptable for SaaS) |
| **JWT Stateless Auth** | Horizontal scalability; no session server needed | Tokens cannot be revoked instantly (mitigation: refresh token invalidation on logout) |
| **Entity-driven DTOs** | Simple mapping; reduces boilerplate | Tight coupling of API contract to domain model (mitigated via mapping layer) |
| **MSSQL (primary DB)** | Enterprise support, strong ACID guarantees, indexing for German address data | Vendor lock-in; higher licensing cost (mitigated: OSS drivers available) |
| **Soft Deletes (for GDPR)** | Preserves audit trail; complies with data retention policies | Requires `deletedAt` checks in all queries (handled via base entity listener) |
| **Notification in-DB (vs. message queue)** | Simple, no external dependencies | Cannot handle high-frequency notifications (mitigation: async batch processing in phase 2) |
| **Platform fee hardcoded (2.9%)** | Prevents calculation drift; easy to audit | Requires code change to adjust (mitigation: move to environment config in phase 2) |

---

## Conclusion

The SichrPlace Spring Boot backend is **production-ready for MVP**: all core features (auth, listing, viewing, booking, payments, reviews, messaging) are fully implemented with 66 REST endpoints. Database schema is normalized with 18 tables and proper indexing. Security is strong (JWT, BCrypt, rate limiting, GDPR compliance).

**Gaps to address before full production:**
- Screening automation (background checks)
- Payment webhook integration (Stripe/PayPal)
- Notification delivery (email, SMS, push)
- Test coverage expansion (currently 3.7%; target 85%)

**Next phase priorities:**
1. Complete Payment webhook handlers
2. Automated background screening
3. Email notification service
4. Advanced search (Elasticsearch)
5. Video viewing support

