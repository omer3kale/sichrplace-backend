# DTO & API Alignment Specification
**Last Updated:** 2026-03-16  
**Status:** Implementation Checklist for Backend–Frontend Field Synchronization

## Overview

This document is a **field-by-field checklist** to ensure the Java backend DTOs, REST API contracts, and TypeScript types remain synchronized. It prevents "field name drift" between:

- Java `Apartment` entity and its DTOs (`ApartmentDto`, `ApartmentSummaryDto`)
- REST API responses (`GET /api/apartments`, `GET /api/apartments/{id}`)
- React TypeScript types (`ApartmentSummary`, `ApartmentDetail`)

**To use this guide:**
1. Open three files side-by-side:
   - Java: `src/main/java/com/sichrplace/backend/model/Apartment.java`
   - Java: `src/main/java/com/sichrplace/backend/dto/ApartmentDto.java` and `ApartmentSummaryDto.java`
   - TypeScript: `frontend/src/types/domain.ts`
2. Check off each field as you verify/add it.
3. After changes, run all tests in "Test Plan" section below.

---

## 1. ApartmentDto Checklist (Detail View)

### Current Status
- ✅ **Fields already present:** id, ownerId, ownerName, title, description, address fields, pricing, rooms, size, floor, totalFloors, most features, utilities, imageUrls, virtualTourUrl, energy certificate, availability, status, audit fields.
- ❌ **Missing fields required by `ApartmentDetail` (TS):**
  - `propertyType` (enum `APARTMENT` | `STUDIO` | `PRIVATE_ROOM` | `SHARED_ROOM`)
  - `areaDescription` (String, optional)
  - `singleBeds` (Integer)
  - `doubleBeds` (Integer)
  - `maxPersons` (Integer)
  - `minStayDays` (Integer, default 30)
  - `timeslotType` (enum `FIXED` | `FLEXIBLE`)
  - `noticePeriodDays` (Integer, default 30)
  - `paymentDueDay` (Integer, default 1)
  - `isExchangeOffer` (Boolean, default false)
  - **11 Amenity booleans:**
    - `wifi`
    - `washingMachine`
    - `dryer`
    - `dishwasher`
    - `tv`
    - `kitchen`
    - `airConditioning`
    - `heating`
    - `privateBathroom`
    - `cleaningService`
    - `tvFee`

### Required Changes to ApartmentDto.java

Add these field declarations to the class (all other fields already present, no removals needed):

| Apartment Entity Field | DTO Field Name | Java Type | TS Type | JSON Name | Optional? | Source |
|---|---|---|---|---|---|---|
| `propertyType` | `propertyType` | `String` | `PropertyType` | `"propertyType"` | No | `a.getPropertyType().name()` |
| `areaDescription` | `areaDescription` | `String` | `string` | `"areaDescription"` | Yes | `a.getAreaDescription()` |
| `singleBeds` | `singleBeds` | `Integer` | `number` | `"singleBeds"` | No | `a.getSingleBeds()` |
| `doubleBeds` | `doubleBeds` | `Integer` | `number` | `"doubleBeds"` | No | `a.getDoubleBeds()` |
| `maxPersons` | `maxPersons` | `Integer` | `number` | `"maxPersons"` | No | `a.getMaxPersons()` |
| `minStayDays` | `minStayDays` | `Integer` | `number` | `"minStayDays"` | No | `a.getMinStayDays()` |
| `timeslotType` | `timeslotType` | `String` | `TimeslotType` | `"timeslotType"` | No | `a.getTimeslotType().name()` |
| `noticePeriodDays` | `noticePeriodDays` | `Integer` | `number` | `"noticePeriodDays"` | No | `a.getNoticePeriodDays()` |
| `paymentDueDay` | `paymentDueDay` | `Integer` | `number` | `"paymentDueDay"` | No | `a.getPaymentDueDay()` |
| `isExchangeOffer` | `isExchangeOffer` | `Boolean` | `boolean` | `"isExchangeOffer"` | No | `a.getIsExchangeOffer()` |
| `wifi` | `wifi` | `Boolean` | `boolean` | `"wifi"` | No | `a.getWifi()` |
| `washingMachine` | `washingMachine` | `Boolean` | `boolean` | `"washingMachine"` | No | `a.getWashingMachine()` |
| `dryer` | `dryer` | `Boolean` | `boolean` | `"dryer"` | No | `a.getDryer()` |
| `dishwasher` | `dishwasher` | `Boolean` | `boolean` | `"dishwasher"` | No | `a.getDishwasher()` |
| `tv` | `tv` | `Boolean` | `boolean` | `"tv"` | No | `a.getTv()` |
| `kitchen` | `kitchen` | `Boolean` | `boolean` | `"kitchen"` | No | `a.getKitchen()` |
| `airConditioning` | `airConditioning` | `Boolean` | `boolean` | `"airConditioning"` | No | `a.getAirConditioning()` |
| `heating` | `heating` | `Boolean` | `boolean` | `"heating"` | No | `a.getHeating()` |
| `privateBathroom` | `privateBathroom` | `Boolean` | `boolean` | `"privateBathroom"` | No | `a.getPrivateBathroom()` |
| `cleaningService` | `cleaningService` | `Boolean` | `boolean` | `"cleaningService"` | No | `a.getCleaningService()` |
| `tvFee` | `tvFee` | `Boolean` | `boolean` | `"tvFee"` | No | `a.getTvFee()` |

### Required Changes to ApartmentDto.fromEntity()

Update the `.builder()` chain in `fromEntity()` to include all 21 missing fields:

```java
.propertyType(apartment.getPropertyType() != null ? apartment.getPropertyType().name() : null)
.areaDescription(apartment.getAreaDescription())
.singleBeds(apartment.getSingleBeds())
.doubleBeds(apartment.getDoubleBeds())
.maxPersons(apartment.getMaxPersons())
.minStayDays(apartment.getMinStayDays())
.timeslotType(apartment.getTimeslotType() != null ? apartment.getTimeslotType().name() : null)
.noticePeriodDays(apartment.getNoticePeriodDays())
.paymentDueDay(apartment.getPaymentDueDay())
.isExchangeOffer(apartment.getIsExchangeOffer())
.wifi(apartment.getWifi())
.washingMachine(apartment.getWashingMachine())
.dryer(apartment.getDryer())
.dishwasher(apartment.getDishwasher())
.tv(apartment.getTv())
.kitchen(apartment.getKitchen())
.airConditioning(apartment.getAirConditioning())
.heating(apartment.getHeating())
.privateBathroom(apartment.getPrivateBathroom())
.cleaningService(apartment.getCleaningService())
.tvFee(apartment.getTvFee())
```

**Order matters for clarity:** Add these fields **after the existing builder calls** but **before `.build()`** to keep the code organized by logical groupings (enums, physical, stay rules, amenities).

### Verification Checklist

- [ ] All 21 new fields declared in `ApartmentDto` as private fields
- [ ] All 21 fields have Lombok `@Getter` coverage (automatic via `@Data`)
- [ ] All 21 fields appear in the `.builder()` calls in `fromEntity()`
- [ ] Enum fields (propertyType, timeslotType) are converted to `.name()` string for JSON serialization
- [ ] Optional field (areaDescription) is allowed to be null
- [ ] No fields removed or renamed that would break existing API consumers

---

## 2. ApartmentSummaryDto Checklist (Listing View)

### Current Status
- ✅ **All required fields present** in `ApartmentSummaryDto` and its `from()` mapper method.
- ✅ **Derived fields correctly computed:**
  - `priceType` = `"WARM"` if `warmUtilities > 0`, else `"KALT"`
  - `utilitiesIncluded` = `true` if `priceType == "WARM"` OR `cleaningService == true`
  - `wifiIncluded` = mirrors `wifi` boolean
  - `imageUrl` = first element from `imageUrls` JSON array (via `extractFirstImageUrl()`)
  - `descriptionSnippet` = first 120 chars of `description` (with `"…"` truncation marker)

### Mapping Summary: Apartment → ApartmentSummaryDto → ApartmentSummary (TS)

| Apartment Entity | ApartmentSummaryDto | ApartmentSummary (TS) | Derivation |
|---|---|---|---|
| `id` | `id` | `id` | Direct |
| `title` | `title` | `title` | Direct |
| `streetName` | `streetName` | `streetName` | Direct |
| `houseNumber` | `houseNumber` | `houseNumber` | Direct |
| `city` | `city` | `city` | Direct |
| `postalCode` | `postalCode` | `postalCode` | Direct |
| `coldRent` | `coldRent` | `coldRent` | Direct |
| `totalRent` | `totalRent` | `totalRent` | Direct |
| `warmUtilities` | — | — | Used to derive `priceType` |
| `cleaningService` | — | — | Used to derive `utilitiesIncluded` |
| — | `priceType` | `priceType` | `"WARM"` if `warmUtilities > 0` else `"KALT"` |
| — | `utilitiesIncluded` | `utilitiesIncluded` | `warmUtilities > 0` OR `cleaningService` |
| `wifi` | `wifi` | `wifi` | Direct |
| `wifi` | `wifiIncluded` | `wifiIncluded` | Mirrors `wifi` |
| `propertyType` | `propertyType` | `propertyType` | `.name()` for JSON |
| `size` | `size` | `size` | Direct |
| `rooms` | `rooms` | `rooms` | Direct |
| `singleBeds` | `singleBeds` | `singleBeds` | Direct |
| `doubleBeds` | `doubleBeds` | `doubleBeds` | Direct |
| `maxPersons` | `maxPersons` | `maxPersons` | Direct |
| `availableFromAt` | `availableFromAt` | `availableFromAt` | Direct (ISO-8601) |
| `availableUntilAt` | `availableUntilAt` | `availableUntilAt` | Direct (nullable) |
| `minStayDays` | `minStayDays` | `minStayDays` | Direct |
| `timeslotType` | `timeslotType` | `timeslotType` | `.name()` for JSON |
| `furnished` | `furnished` | `furnished` | Direct |
| `petsAllowed` | `petsAllowed` | `petsAllowed` | Direct |
| `elevator` | `elevator` | `elevator` | Direct |
| `wheelchairAccessible` | `wheelchairAccessible` | `wheelchairAccessible` | Direct |
| `isExchangeOffer` | `isExchangeOffer` | `isExchangeOffer` | Direct |
| `imageUrls` | — | — | Parsed to extract first URL |
| — | `imageUrl` | `imageUrl` | First URL from JSON array or null |
| `description` | — | — | Truncated for snippet |
| — | `descriptionSnippet` | `descriptionSnippet` | First 120 chars with `"…"` |

### Verification Checklist

- [ ] All 29 fields present in `ApartmentSummaryDto`
- [ ] All 29 fields mapped in `from(Apartment a)` method
- [ ] Derived fields computed correctly:
  - `priceType`: check for `warmUtilities > 0` (use `.compareTo(BigDecimal.ZERO) > 0`)
  - `utilitiesIncluded`: check for `warmUtilities > 0` OR `cleaningService == true`
  - `wifiIncluded`: direct copy of `wifi` boolean
  - `imageUrl`: correctly extracts first URL from `imageUrls` JSON (use `extractFirstImageUrl()`)
  - `descriptionSnippet`: first 120 chars with truncation marker

---

## 3. API Contracts & Verification

### 3.1 GET /api/apartments (Listing Endpoint)

**Purpose:** Return paginated summaries of all apartments (with filters).

**DTO Used:** `ApartmentSummaryDto` (wrapped in Spring `Page<T>`)

**Expected JSON Structure:**

```json
{
  "content": [
    {
      "id": 1,
      "title": "Cozy 2BR in Kreuzberg",
      "streetName": "Mehringdamm",
      "houseNumber": "42",
      "city": "Berlin",
      "postalCode": "10961",
      "coldRent": 950.00,
      "totalRent": 1200.00,
      "priceType": "WARM",
      "utilitiesIncluded": true,
      "wifiIncluded": true,
      "propertyType": "APARTMENT",
      "size": 65.5,
      "rooms": 2,
      "singleBeds": 1,
      "doubleBeds": 1,
      "maxPersons": 3,
      "availableFromAt": "2026-04-01T00:00:00Z",
      "availableUntilAt": "2027-12-31T23:59:59Z",
      "minStayDays": 30,
      "timeslotType": "FIXED",
      "furnished": true,
      "petsAllowed": true,
      "elevator": true,
      "wheelchairAccessible": false,
      "isExchangeOffer": false,
      "wifi": true,
      "imageUrl": "https://bucket.s3.amazonaws.com/apt1-main.jpg",
      "descriptionSnippet": "Beautiful apartment with natural light, renovated kitchen, and close to parks…"
    }
    // ... more apartments
  ],
  "totalPages": 5,
  "totalElements": 97,
  "number": 0,
  "size": 20
}
```

**Field Name Mapping (Java → JSON):**

Jackson auto-converts Java `camelCase` field names to `camelCase` JSON keys (default). Verify no `@JsonProperty` overrides exist that would rename fields.

| Java Field | JSON Key | TS Type in ApartmentSummary |
|---|---|---|
| `id` | `id` | `number` |
| `title` | `title` | `string` |
| `streetName` | `streetName` | `string` |
| `houseNumber` | `houseNumber` | `string` |
| `city` | `city` | `string` |
| `postalCode` | `postalCode` | `string` |
| `coldRent` | `coldRent` | `number` |
| `totalRent` | `totalRent` | `number` |
| `priceType` | `priceType` | `"WARM" \| "KALT"` |
| `utilitiesIncluded` | `utilitiesIncluded` | `boolean` |
| `wifiIncluded` | `wifiIncluded` | `boolean` |
| `propertyType` | `propertyType` | `PropertyType` (enum string) |
| `size` | `size` | `number` |
| `rooms` | `rooms` | `number` |
| `singleBeds` | `singleBeds` | `number` |
| `doubleBeds` | `doubleBeds` | `number` |
| `maxPersons` | `maxPersons` | `number` |
| `availableFromAt` | `availableFromAt` | `string` (ISO-8601) |
| `availableUntilAt` | `availableUntilAt` | `string \| null` (ISO-8601) |
| `minStayDays` | `minStayDays` | `number` |
| `timeslotType` | `timeslotType` | `TimeslotType` (enum string) |
| `furnished` | `furnished` | `boolean` |
| `petsAllowed` | `petsAllowed` | `boolean` |
| `elevator` | `elevator` | `boolean` |
| `wheelchairAccessible` | `wheelchairAccessible` | `boolean` |
| `isExchangeOffer` | `isExchangeOffer` | `boolean` |
| `wifi` | `wifi` | `boolean` |
| `imageUrl` | `imageUrl` | `string \| null` |
| `descriptionSnippet` | `descriptionSnippet` | `string \| null` |

**Status Codes:**

- `200 OK` — Success; `content` is a (possibly empty) list of `ApartmentSummaryDto`.
- `400 Bad Request` — Invalid query parameters (e.g., `minRent > maxRent`, unparseable date).
- `500 Internal Server Error` — Database or server error.

**Expected Query Parameters (Not in JSON body):**

- `page` (default 0): zero-based page number.
- `size` (default 20): number of items per page.
- `sort` (optional): e.g., `coldRent,asc` or `createdAt,desc`.
- `city`, `postalCode`, `minRent`, `maxRent`, `propertyType`, `furnished`, `petsAllowed`, `amenities` (all optional, for filtering).

---

### 3.2 GET /api/apartments/{id} (Detail Endpoint)

**Purpose:** Return full apartment details by ID.

**DTO Used:** `ApartmentDto`

**Expected JSON Structure:**

```json
{
  "id": 1,
  "ownerId": 123,
  "ownerName": "Max Mustermann",
  "title": "Cozy 2BR in Kreuzberg",
  "description": "Beautiful apartment with natural light, renovated kitchen…",
  "areaDescription": "Located in the heart of Kreuzberg, walking distance to shops and cafes.",
  "streetName": "Mehringdamm",
  "houseNumber": "42",
  "city": "Berlin",
  "postalCode": "10961",
  "stateName": "Berlin",
  "country": "DE",
  "coldRent": 950.00,
  "warmUtilities": 250.00,
  "coldUtilities": 150.00,
  "totalRent": 1200.00,
  "deposit": 2850.00,
  "additionalCosts": 0.00,
  "propertyType": "APARTMENT",
  "rooms": 2,
  "size": 65.5,
  "singleBeds": 1,
  "doubleBeds": 1,
  "maxPersons": 3,
  "floor": 3,
  "totalFloors": 5,
  "furnished": true,
  "petsAllowed": true,
  "smokingAllowed": false,
  "parkingAvailable": false,
  "balcony": true,
  "elevator": true,
  "wheelchairAccessible": false,
  "wifi": true,
  "washingMachine": true,
  "dryer": false,
  "dishwasher": true,
  "tv": true,
  "kitchen": true,
  "airConditioning": false,
  "heating": true,
  "privateBathroom": true,
  "cleaningService": false,
  "tvFee": false,
  "minStayDays": 30,
  "timeslotType": "FIXED",
  "noticePeriodDays": 30,
  "paymentDueDay": 1,
  "isExchangeOffer": false,
  "availableFromAt": "2026-04-01T00:00:00Z",
  "availableUntilAt": "2027-12-31T23:59:59Z",
  "status": "AVAILABLE",
  "imageUrls": "[\"https://bucket.s3.amazonaws.com/apt1-main.jpg\",\"https://bucket.s3.amazonaws.com/apt1-bed.jpg\"]",
  "virtualTourUrl": "https://tour.example.com/apt1",
  "energyEfficiencyClass": "C",
  "energyCertificateType": "ISCED",
  "utilities": "[]",
  "createdAt": "2025-01-15T10:30:00Z",
  "updatedAt": "2026-03-16T14:22:15Z"
}
```

**Field Name Mapping (Java → JSON):**

| Java Field | JSON Key | TS Type in ApartmentDetail | Optional? |
|---|---|---|---|
| `id` | `id` | `number` | No |
| `ownerId` | `ownerId` | `number` | No |
| `ownerName` | `ownerName` | `string` | No |
| `title` | `title` | `string` | No |
| `description` | `description` | `string` | No |
| `areaDescription` | `areaDescription` | `string` | Yes |
| `streetName` | `streetName` | `string` | No |
| `houseNumber` | `houseNumber` | `string` | No |
| `city` | `city` | `string` | No |
| `postalCode` | `postalCode` | `string` | No |
| `stateName` | `stateName` | `string` | Yes |
| `country` | `country` | `string` | No |
| `coldRent` | `coldRent` | `number` | No |
| `warmUtilities` | `warmUtilities` | `number` | No |
| `coldUtilities` | `coldUtilities` | `number` | No |
| `totalRent` | `totalRent` | `number` | No |
| `deposit` | `deposit` | `number` | No |
| `additionalCosts` | `additionalCosts` | `number` | Yes |
| `propertyType` | `propertyType` | `PropertyType` (enum string) | No |
| `rooms` | `rooms` | `number` | No |
| `size` | `size` | `number` | No |
| `singleBeds` | `singleBeds` | `number` | No |
| `doubleBeds` | `doubleBeds` | `number` | No |
| `maxPersons` | `maxPersons` | `number` | No |
| `floor` | `floor` | `number` | Yes |
| `totalFloors` | `totalFloors` | `number` | Yes |
| `furnished` | `furnished` | `boolean` | No |
| `petsAllowed` | `petsAllowed` | `boolean` | No |
| `smokingAllowed` | `smokingAllowed` | `boolean` | No |
| `parkingAvailable` | `parkingAvailable` | `boolean` | No |
| `balcony` | `balcony` | `boolean` | No |
| `elevator` | `elevator` | `boolean` | No |
| `wheelchairAccessible` | `wheelchairAccessible` | `boolean` | No |
| `wifi` | `wifi` | `boolean` | No |
| `washingMachine` | `washingMachine` | `boolean` | No |
| `dryer` | `dryer` | `boolean` | No |
| `dishwasher` | `dishwasher` | `boolean` | No |
| `tv` | `tv` | `boolean` | No |
| `kitchen` | `kitchen` | `boolean` | No |
| `airConditioning` | `airConditioning` | `boolean` | No |
| `heating` | `heating` | `boolean` | No |
| `privateBathroom` | `privateBathroom` | `boolean` | No |
| `cleaningService` | `cleaningService` | `boolean` | No |
| `tvFee` | `tvFee` | `boolean` | No |
| `minStayDays` | `minStayDays` | `number` | No |
| `timeslotType` | `timeslotType` | `TimeslotType` (enum string) | No |
| `noticePeriodDays` | `noticePeriodDays` | `number` | No |
| `paymentDueDay` | `paymentDueDay` | `number` | No |
| `isExchangeOffer` | `isExchangeOffer` | `boolean` | No |
| `availableFromAt` | `availableFromAt` | `string` (ISO-8601) | No |
| `availableUntilAt` | `availableUntilAt` | `string \| null` (ISO-8601) | Yes |
| `status` | `status` | `"AVAILABLE" \| "PENDING" \| "RENTED" \| "ARCHIVED"` | No |
| `imageUrls` | `imageUrls` | `string` (JSON array, parsed client-side) | No |
| `virtualTourUrl` | `virtualTourUrl` | `string` | Yes |
| `energyEfficiencyClass` | `energyEfficiencyClass` | `string` | Yes |
| `energyCertificateType` | `energyCertificateType` | `string` | Yes |
| `utilities` | `utilities` | — (server field only, not in TS type) | No |
| `createdAt` | `createdAt` | `string` (ISO-8601) | No |
| `updatedAt` | `updatedAt` | `string` (ISO-8601) | No |

**Status Codes:**

- `200 OK` — Success; body is a single `ApartmentDto`.
- `404 Not Found` — Apartment with given `id` does not exist.
- `500 Internal Server Error` — Database or server error.

---

## 4. Backend Tests (Contract Verification)

### 4.1 Test: GET /api/apartments Returns Correct Summary Fields

**File:** `src/test/java/com/sichrplace/backend/controller/ApartmentControllerTest.java`

**Test method name:** `testGetApartmentsReturnsCorrectSummaryFields()`

**What to verify:**

1. Make a GET request to `/api/apartments` (with small page size, e.g. `?size=1`).
2. Parse the response JSON.
3. Verify the `content[0]` object contains all 29 ApartmentSummaryDto fields (including derived fields):
   - Direct fields: id, title, streetName, houseNumber, city, postalCode, coldRent, totalRent, propertyType, size, rooms, singleBeds, doubleBeds, maxPersons, availableFromAt, availableUntilAt, minStayDays, timeslotType, furnished, petsAllowed, elevator, wheelchairAccessible, isExchangeOffer, wifi
   - Derived fields: priceType, utilitiesIncluded, wifiIncluded, imageUrl, descriptionSnippet
4. Verify each field has the correct type (String, BigDecimal, Boolean, etc.) and value.
5. Verify derived field logic:
   - `priceType` is `"WARM"` when `warmUtilities > 0`, else `"KALT"`.
   - `utilitiesIncluded` is `true` when `priceType == "WARM"` OR `cleaningService == true`.
   - `wifiIncluded` mirrors the `wifi` boolean.
   - `imageUrl` is the first URL from `imageUrls` JSON array (or null).

**Pseudocode:**

```java
@Test
void testGetApartmentsReturnsCorrectSummaryFields() {
    // Create a test apartment with known values
    Apartment apt = apartmentRepository.save(
        Apartment.builder()
            .owner(landlord)
            .title("Test Apt")
            .description("Test description here for snippet.")
            .streetName("Main St")
            .houseNumber("1")
            .city("Berlin")
            .postalCode("10115")
            .coldRent(BigDecimal.valueOf(900))
            .warmUtilities(BigDecimal.valueOf(200))
            .coldUtilities(BigDecimal.ZERO)
            .totalRent(BigDecimal.valueOf(1100))
            .deposit(BigDecimal.valueOf(2700))
            .propertyType(PropertyType.APARTMENT)
            .rooms(2)
            .size(BigDecimal.valueOf(65))
            .singleBeds(1)
            .doubleBeds(1)
            .maxPersons(3)
            .minStayDays(30)
            .timeslotType(TimeslotType.FIXED)
            .wifi(true)
            .imageUrls("[\"https://example.com/image1.jpg\",\"https://example.com/image2.jpg\"]")
            .status(Apartment.ApartmentStatus.AVAILABLE)
            .availableFromAt(Instant.now())
            .build()
    );

    // Request listings
    MvcResult result = mockMvc.perform(get("/api/apartments"))
        .andExpect(status().isOk())
        .andReturn();

    JsonObject page = JsonParser.parseString(result.getResponse().getContentAsString()).getAsJsonObject();
    JsonObject firstApt = page.getAsJsonArray("content").get(0).getAsJsonObject();

    // Verify all 29 fields are present and correctly named
    assertTrue(firstApt.has("id"));
    assertTrue(firstApt.has("title"));
    assertTrue(firstApt.has("streetName"));
    // ... all 29 fields
    
    // Verify derived fields
    assertEquals("WARM", firstApt.get("priceType").getAsString());
    assertTrue(firstApt.get("utilitiesIncluded").getAsBoolean());
    assertTrue(firstApt.get("wifiIncluded").getAsBoolean());
    assertEquals("https://example.com/image1.jpg", firstApt.get("imageUrl").getAsString());
}
```

### 4.2 Test: GET /api/apartments/{id} Returns All Detail Fields

**File:** `src/test/java/com/sichrplace/backend/controller/ApartmentControllerTest.java`

**Test method name:** `testGetApartmentByIdReturnsFullDetails()`

**What to verify:**

1. Create a test apartment with all 50+ fields populated.
2. Make a GET request to `/api/apartments/{id}`.
3. Parse the response JSON.
4. Verify the response object contains all 50+ ApartmentDto fields (including the 21 newly added fields):
   - All summary fields (see section 3.1)
   - All 21 new fields: propertyType, areaDescription, singleBeds, doubleBeds, maxPersons, minStayDays, timeslotType, noticePeriodDays, paymentDueDay, isExchangeOffer, wifi, washingMachine, dryer, dishwasher, tv, kitchen, airConditioning, heating, privateBathroom, cleaningService, tvFee
5. Verify enum fields are serialized as `.name()` strings (not enum objects).
6. Verify optional fields are present (even if null) or omitted without error.

**Pseudocode:**

```java
@Test
void testGetApartmentByIdReturnsFullDetails() {
    Apartment apt = apartmentRepository.save(
        Apartment.builder()
            .owner(landlord)
            .title("Full Details Apt")
            .description("Detailed description.")
            .areaDescription("Area is vibrant.")
            .streetName("Main St")
            .houseNumber("42")
            .city("Berlin")
            .postalCode("10115")
            .stateName("Berlin")
            .country("DE")
            .coldRent(BigDecimal.valueOf(900))
            .warmUtilities(BigDecimal.valueOf(200))
            .coldUtilities(BigDecimal.ZERO)
            .totalRent(BigDecimal.valueOf(1100))
            .deposit(BigDecimal.valueOf(2700))
            .additionalCosts(BigDecimal.valueOf(100))
            .propertyType(PropertyType.APARTMENT)
            .rooms(2)
            .size(BigDecimal.valueOf(65))
            .singleBeds(1)
            .doubleBeds(1)
            .maxPersons(3)
            .floor(3)
            .totalFloors(5)
            .furnished(true)
            .petsAllowed(true)
            .smokingAllowed(false)
            .parkingAvailable(false)
            .balcony(true)
            .elevator(true)
            .wheelchairAccessible(false)
            .wifi(true)
            .washingMachine(true)
            .dryer(false)
            .dishwasher(true)
            .tv(true)
            .kitchen(true)
            .airConditioning(false)
            .heating(true)
            .privateBathroom(true)
            .cleaningService(false)
            .tvFee(false)
            .minStayDays(30)
            .timeslotType(TimeslotType.FIXED)
            .noticePeriodDays(30)
            .paymentDueDay(1)
            .isExchangeOffer(false)
            .availableFromAt(Instant.now())
            .status(Apartment.ApartmentStatus.AVAILABLE)
            .imageUrls("[\"https://example.com/image1.jpg\"]")
            .virtualTourUrl("https://tour.example.com")
            .energyEfficiencyClass("C")
            .energyCertificateType("ISCED")
            .build()
    );

    MvcResult result = mockMvc.perform(get("/api/apartments/{id}", apt.getId()))
        .andExpect(status().isOk())
        .andReturn();

    JsonObject detail = JsonParser.parseString(result.getResponse().getContentAsString()).getAsJsonObject();

    // Verify all 50+ fields are present
    assertTrue(detail.has("id"));
    assertTrue(detail.has("ownerId"));
    assertTrue(detail.has("ownerName"));
    // ... all summary fields ...
    // ... NEW FIELDS validation:
    assertTrue(detail.has("propertyType"));
    assertEquals("APARTMENT", detail.get("propertyType").getAsString()); // Enum as string
    assertTrue(detail.has("areaDescription"));
    assertEquals("Area is vibrant.", detail.get("areaDescription").getAsString());
    assertTrue(detail.has("singleBeds"));
    assertEquals(1, detail.get("singleBeds").getAsInt());
    // ... all 21 new fields verified ...
}
```

### 4.3 Test: GET /api/apartments/{id} Returns 404 for Non-Existent ID

**File:** `src/test/java/com/sichrplace/backend/controller/ApartmentControllerTest.java`

**Test method name:** `testGetApartmentByIdNotFound()`

**What to verify:**

1. Make a GET request to `/api/apartments/{id}` with an id that does not exist (e.g., 999999).
2. Assert the response status is `404 Not Found`.
3. Optionally, verify the response includes an error message (standard Spring error format).

**Pseudocode:**

```java
@Test
void testGetApartmentByIdNotFound() {
    mockMvc.perform(get("/api/apartments/999999"))
        .andExpect(status().isNotFound());
}
```

---

## 5. Frontend Type Alignment

### TypeScript Types (frontend/src/types/domain.ts)

**No changes required.** The `ApartmentSummary` and `ApartmentDetail` interfaces already define all required fields with correct types and optionality.

**Verification:**

- [ ] `ApartmentSummary` interface has all 29 fields from ApartmentSummaryDto
- [ ] `ApartmentDetail` interface has all 50+ fields from ApartmentDto
- [ ] All enum types (`PropertyType`, `TimeslotType`, `ApartmentStatus`) match Java enum values (case-sensitive)
- [ ] Optional fields in TS (marked with `?` or `| null`) align with nullable Java fields
- [ ] Import statement in `frontend/src/types/index.ts` exports both types

---

## 6. Synchronization Procedure (Long-Term Maintenance)

Whenever apartment-related fields change in the future, follow this checklist to avoid drift:

### When Adding a New Apartment Field:

1. **Java Entity** (`Apartment.java`): Add the field with appropriate JPA `@Column` decorators, default values if needed.
2. **ApartmentDto** (`ApartmentDto.java`): Add the field declaration and update `fromEntity()`.
3. **ApartmentSummaryDto** (`ApartmentSummaryDto.java`): Add the field if it's needed for the listing card; update `from()` method. Otherwise, skip.
4. **TypeScript** (`frontend/src/types/domain.ts`): Add the field to `ApartmentDetail` (or `ApartmentSummary` if listing-only). Mark as optional (`?`) if nullable in Java.
5. **Backend Tests** (`ApartmentControllerTest.java`): Verify the new field appears in the JSON response for the relevant endpoint.
6. **Frontend Components**: Update any components that render or consume the new field.

### When Renaming a Field:

1. Never rename without coordination:
   - Rename in Java entity, DTO, fromEntity() method, and tests **simultaneously**.
   - Rename in TypeScript types and all component usages **simultaneously**.
   - Do **not** deploy Java and TS changes independently; this breaks the API contract.
2. Add a database migration (if applicable) to rename the column.
3. Run full test suite to ensure no silent failures.

### When Removing a Field:

1. **Backward compatibility concern:** If the field is already in production and used by clients, do **not** remove it immediately. Instead:
   - Deprecate it in the Java DTO with a comment (`@Deprecated`).
   - Keep returning it in the JSON response.
   - Remove from TypeScript types if frontend no longer needs it.
   - In a future major version, remove from Java.
2. If the field is new and never shipped to clients, remove from Java, DTO, TS simultaneously.

### When Changing a Field Type:

1. **Avoid type mismatches:**
   - Update Java field type, test, and DTO simultaneously.
   - Update TypeScript type **after** verifying the backend change is deployed.
   - Example: `Integer minStayDays` in Java must serialize to `number` in JSON and `number` in TS.

---

## 7. Implementation Checklist

Use this checklist to ensure all backend and alignment work is complete:

### Phase 1: Backend DTO Extension (ApartmentDto)

- [ ] Add 21 missing fields to `ApartmentDto.java` class body (lines 50–70, before `build()`)
- [ ] Update `ApartmentDto.fromEntity()` to map all 21 new fields from entity
- [ ] Verify Lombok `@Data` covers all fields (no manual getters/setters needed)
- [ ] Test compile: `./gradlew clean compileJava` (should succeed with no errors)

### Phase 2: Controller & Integration

- [ ] Verify `ApartmentController.getApartmentById(id)` calls `ApartmentDto.fromEntity()` correctly
- [ ] Verify `ApartmentController.getApartments()` calls `ApartmentSummaryDto.from()` correctly for each item in the page
- [ ] Check for any `@JsonProperty` overrides on DTO that would rename fields — remove if found

### Phase 3: Testing

- [ ] Write/run: `testGetApartmentsReturnsCorrectSummaryFields()` — verifies all 29 summary fields
- [ ] Write/run: `testGetApartmentByIdReturnsFullDetails()` — verifies all 50+ detail fields
- [ ] Write/run: `testGetApartmentByIdNotFound()` — verifies 404 response
- [ ] Run full test suite: `./gradlew test` (should pass)
- [ ] **Manual API test:** Use Postman or curl to hit endpoints and inspect JSON response:
  - `curl http://localhost:8080/api/apartments` → verify 29 fields in content[0]
  - `curl http://localhost:8080/api/apartments/1` → verify all 50+ fields

### Phase 4: Frontend Verification

- [ ] React types `ApartmentSummary` and `ApartmentDetail` already complete (no changes needed)
- [ ] Verify TypeScript strict mode catches any type mismatches: `npm run type-check` (if script exists)
- [ ] Verify ApartmentCard and ApartmentDetailPage components render without errors
- [ ] **Manual UI test:**
  - Navigate to `/apartments` → listing loads with all card fields
  - Click a card to navigate to `/apartments/{id}` → detail page loads with all fields populated

### Phase 5: Documentation & Cleanup

- [ ] Update this document's "Current Status" sections if any changes made
- [ ] Add comments to newly added fields in `ApartmentDto.java` (brief explanation of purpose)
- [ ] Update `CHANGELOG.md` with a new entry for this feature release
- [ ] Remove any old DTOs or converters that are no longer used

---

## 8. Field-by-Field Comparison Tables

### Summary (29 fields)

| # | Java Field | Type | TS Type | DTO (Summary) | DTO (Detail) | Derived | Notes |
|---|---|---|---|---|---|---|---|
| 1 | id | Long | number | ✓ | ✓ | — | Direct |
| 2 | title | String | string | ✓ | ✓ | — | Direct |
| 3 | streetName | String | string | ✓ | ✓ | — | Direct |
| 4 | houseNumber | String | string | ✓ | ✓ | — | Direct |
| 5 | city | String | string | ✓ | ✓ | — | Direct |
| 6 | postalCode | String | string | ✓ | ✓ | — | Direct |
| 7 | coldRent | BigDecimal | number | ✓ | ✓ | — | Direct |
| 8 | totalRent | BigDecimal | number | ✓ | ✓ | — | Direct |
| 9 | warmUtilities | BigDecimal | — | — | ✓ | — | Used for `priceType` derivation |
| 10 | — | — | 'WARM'\|'KALT' | ✓ | — | ✓ | Derived in summary only |
| 11 | cleaningService | Boolean | — | — | ✓ | — | Used for `utilitiesIncluded` derivation |
| 12 | — | — | boolean | ✓ | — | ✓ | Derived in summary only |
| 13 | wifi | Boolean | boolean | ✓ | ✓ | — | Direct (mirrored as wifiIncluded in summary) |
| 14 | propertyType | Enum | PropertyType | ✓ | ✓ | — | New field for detail; already in summary |
| 15 | size | BigDecimal | number | ✓ | ✓ | — | Direct |
| 16 | rooms | Integer | number | ✓ | ✓ | — | Direct |
| 17 | singleBeds | Integer | number | ✓ | ✓ | — | Direct |
| 18 | doubleBeds | Integer | number | ✓ | ✓ | — | Direct |
| 19 | maxPersons | Integer | number | ✓ | ✓ | — | Direct |
| 20 | availableFromAt | Instant | string | ✓ | ✓ | — | ISO-8601 |
| 21 | availableUntilAt | Instant | string\|null | ✓ | ✓ | — | ISO-8601, nullable |
| 22 | minStayDays | Integer | number | ✓ | ✓ | — | Direct |
| 23 | timeslotType | Enum | TimeslotType | ✓ | ✓ | — | Direct |
| 24 | furnished | Boolean | boolean | ✓ | ✓ | — | Direct |
| 25 | petsAllowed | Boolean | boolean | ✓ | ✓ | — | Direct |
| 26 | elevator | Boolean | boolean | ✓ | ✓ | — | Direct |
| 27 | wheelchairAccessible | Boolean | boolean | ✓ | ✓ | — | Direct |
| 28 | isExchangeOffer | Boolean | boolean | ✓ | ✓ | — | Direct |
| 29 | — | — | string\|null | ✓ | — | ✓ | Derived: first image URL from JSON |

### Detail (50+ total fields)

All 29 summary fields **PLUS:**

| # | Java Field | Type | TS Type | Notes |
|---|---|---|---|---|
| 30 | ownerId | Long | number | From owner relationship |
| 31 | ownerName | String | string | Concatenated: `owner.firstName + " " + owner.lastName` |
| 32 | description | String | string | Full description (summary uses truncated snippet) |
| 33 | areaDescription | String | string\|undefined | Optional, new field |
| 34 | stateName | String | string\|undefined | Optional |
| 35 | country | String | string | ISO 3166-1 alpha-2 |
| 36 | warmUtilities | BigDecimal | number | Warm utilities cost |
| 37 | coldUtilities | BigDecimal | number | Cold utilities cost |
| 38 | deposit | BigDecimal | number | Security deposit |
| 39 | additionalCosts | BigDecimal | number\|undefined | Additional fees (optional) |
| 40 | floor | Integer | number\|undefined | Floor number (optional) |
| 41 | totalFloors | Integer | number\|undefined | Building height (optional) |
| 42 | smokingAllowed | Boolean | boolean | New field |
| 43 | parkingAvailable | Boolean | boolean | New field |
| 44 | balcony | Boolean | boolean | New field |
| 45 | washingMachine | Boolean | boolean | New field |
| 46 | dryer | Boolean | boolean | New field |
| 47 | dishwasher | Boolean | boolean | New field |
| 48 | tv | Boolean | boolean | New field |
| 49 | kitchen | Boolean | boolean | New field |
| 50 | airConditioning | Boolean | boolean | New field |
| 51 | heating | Boolean | boolean | New field |
| 52 | privateBathroom | Boolean | boolean | New field |
| 53 | tvFee | Boolean | boolean | New field |
| 54 | noticePeriodDays | Integer | number | New field |
| 55 | paymentDueDay | Integer | number | New field |
| 56 | imageUrls | String | string | JSON array (parsed client-side) |
| 57 | virtualTourUrl | String | string\|undefined | Optional URL |
| 58 | energyEfficiencyClass | String | string\|undefined | Optional, e.g. "A", "B", "C" |
| 59 | energyCertificateType | String | string\|undefined | Optional, e.g. "ISCED" |
| 60 | utilities | String | — | Server-only; not exposed to frontend |
| 61 | status | Enum | 'AVAILABLE'\|'PENDING'\|'RENTED'\|'ARCHIVED' | ApartmentStatus as string |
| 62 | createdAt | Instant | string | ISO-8601 audit field |
| 63 | updatedAt | Instant | string | ISO-8601 audit field |

---

## Glossary

| Term | Definition |
|---|---|
| **DTO** | Data Transfer Object — a simplified object optimized for transmission over HTTP, not a domain entity |
| **ApartmentSummaryDto** | Lightweight DTO for listing page with ~29 fields (subset of full apartment) |
| **ApartmentDto** | Full DTO for detail page with all 50+ apartment fields |
| **Derived field** | A field computed from other fields (e.g., `priceType` derived from `warmUtilities`) |
| **JSON serialization** | Converting Java objects to JSON strings for HTTP responses |
| **ISO-8601** | Standard datetime format (e.g., "2026-03-16T14:22:15Z") |
| **Enum as string** | Java enum converted to its `.name()` string value in JSON (e.g., `PropertyType.APARTMENT` → `"APARTMENT"`) |
| **Field name drift** | When Java field names differ from JSON keys or TypeScript property names — causes silent API contract breaks |
| **Mapper** | Code that converts domain entities to DTOs; in this case, static factory methods (`from()`, `fromEntity()`) |

---

## Related Documents

- [APARTMENT_DETAIL_PAGE_SPEC.md](./APARTMENT_DETAIL_PAGE_SPEC.md) — High-level design spec for detail page (still valid, covers React components)
- [FULLSTACK_GOLDEN_PATH.md](./FULLSTACK_GOLDEN_PATH.md) — Golden path workflow for common tasks (includes API integration)
- [API_ENDPOINTS_BACKEND.md](./API_ENDPOINTS_BACKEND.md) — Full API documentation (update after this work is complete)

