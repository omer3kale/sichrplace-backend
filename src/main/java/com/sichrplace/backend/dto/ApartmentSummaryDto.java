package com.sichrplace.backend.dto;

import com.sichrplace.backend.model.Apartment;
import lombok.Builder;
import lombok.Value;

import java.math.BigDecimal;
import java.time.Instant;

/**
 * Lightweight DTO for the apartment listing page (GET /api/apartments).
 *
 * Teaching note: we use a dedicated summary DTO instead of returning the full
 * ApartmentDto because the listing page shows many items at once.  Smaller
 * payloads mean faster page loads, and the principle of "specific DTOs per
 * use-case" keeps the API contract explicit and evolvable.
 *
 * Full details (area description, deposit breakdown, energy certificate, etc.)
 * are only needed when the user clicks into a single listing and are still
 * served by GET /api/apartments/{id} → ApartmentDto.
 */
@Value
@Builder
public class ApartmentSummaryDto {

    // ── Identity ─────────────────────────────────────────────────────────────

    Long id;
    String title;

    // ── Address ──────────────────────────────────────────────────────────────

    String streetName;
    String houseNumber;
    String city;
    String postalCode;

    // ── Pricing ──────────────────────────────────────────────────────────────

    BigDecimal coldRent;
    BigDecimal totalRent;
    /**
     * "WARM" when warmUtilities > 0 (Warmmiete), otherwise "KALT" (Kaltmiete).
     * Derived in the factory method; never stored in the DB.
     */
    String priceType;
    /** true when cleaningService = true or warmUtilities > 0. */
    Boolean utilitiesIncluded;
    /** Convenience flag mirroring the amenity boolean. */
    Boolean wifiIncluded;

    // ── Type & physical ──────────────────────────────────────────────────────

    String propertyType;    // PropertyType enum value as string
    BigDecimal size;
    Integer rooms;
    Integer singleBeds;
    Integer doubleBeds;
    Integer maxPersons;

    // ── Availability & rules ─────────────────────────────────────────────────

    Instant availableFromAt;
    Instant availableUntilAt;   // nullable — null means open-ended
    Integer minStayDays;
    String timeslotType;        // TimeslotType enum value as string

    // ── Flags ────────────────────────────────────────────────────────────────

    Boolean furnished;
    Boolean petsAllowed;
    Boolean elevator;
    Boolean wheelchairAccessible;
    Boolean isExchangeOffer;
    Boolean wifi;

    // ── Media / text ─────────────────────────────────────────────────────────

    /** First element from the imageUrls JSON array, or null when empty. */
    String imageUrl;
    /** First 120 characters of description — enough for a card snippet. */
    String descriptionSnippet;

    // ── Factory ──────────────────────────────────────────────────────────────

    /**
     * Converts a fully-loaded {@link Apartment} entity to a summary DTO.
     *
     * Teaching note: static factory methods on DTOs (rather than a separate
     * mapper class) keep the mapping logic co-located with the DTO definition.
     * For complex mappings with cross-cutting concerns, a dedicated
     * ApartmentMapper (e.g. MapStruct) is preferred in larger projects.
     */
    public static ApartmentSummaryDto from(Apartment a) {
        // Derive first image URL from the stored JSON array string "["url1","url2"]".
        // We do a simple string operation here to avoid pulling in a JSON library
        // just for one field; ApartmentDto uses the raw JSON, detail page parses it.
        String imageUrl = extractFirstImageUrl(a.getImageUrls());

        // Derive description snippet (first 120 chars, trim to word boundary would
        // be nice but adds complexity — keep it simple for the teaching example).
        String snippet = null;
        if (a.getDescription() != null && !a.getDescription().isBlank()) {
            snippet = a.getDescription().length() > 120
                    ? a.getDescription().substring(0, 120) + "…"
                    : a.getDescription();
        }

        // "WARM" when the listing includes warm utilities (Warmmiete model).
        boolean isWarm = a.getWarmUtilities() != null
                && a.getWarmUtilities().compareTo(BigDecimal.ZERO) > 0;
        boolean utilitiesIncluded = isWarm || Boolean.TRUE.equals(a.getCleaningService());

        return ApartmentSummaryDto.builder()
                .id(a.getId())
                .title(a.getTitle())
                .streetName(a.getStreetName())
                .houseNumber(a.getHouseNumber())
                .city(a.getCity())
                .postalCode(a.getPostalCode())
                .coldRent(a.getColdRent())
                .totalRent(a.getTotalRent())
                .priceType(isWarm ? "WARM" : "KALT")
                .utilitiesIncluded(utilitiesIncluded)
                .wifiIncluded(Boolean.TRUE.equals(a.getWifi()))
                .propertyType(a.getPropertyType() != null ? a.getPropertyType().name() : null)
                .size(a.getSize())
                .rooms(a.getRooms())
                .singleBeds(a.getSingleBeds())
                .doubleBeds(a.getDoubleBeds())
                .maxPersons(a.getMaxPersons())
                .availableFromAt(a.getAvailableFromAt())
                .availableUntilAt(a.getAvailableUntilAt())
                .minStayDays(a.getMinStayDays())
                .timeslotType(a.getTimeslotType() != null ? a.getTimeslotType().name() : null)
                .furnished(a.getFurnished())
                .petsAllowed(a.getPetsAllowed())
                .elevator(a.getElevator())
                .wheelchairAccessible(a.getWheelchairAccessible())
                .isExchangeOffer(a.getIsExchangeOffer())
                .wifi(a.getWifi())
                .imageUrl(imageUrl)
                .descriptionSnippet(snippet)
                .build();
    }

    /**
     * Extracts the first URL from a JSON array string like ["url1","url2"].
     * Returns null if the array is empty or the field is blank.
     *
     * Teaching note: a real app would use Jackson ObjectMapper here.
     * This naive approach works for valid JSON produced by the backend
     * and avoids an extra dependency in the DTO layer.
     */
    private static String extractFirstImageUrl(String imageUrlsJson) {
        if (imageUrlsJson == null || imageUrlsJson.isBlank()) return null;
        String trimmed = imageUrlsJson.trim();
        if (trimmed.equals("[]")) return null;
        // Find content between first pair of quotes inside the array.
        int start = trimmed.indexOf('"');
        if (start < 0) return null;
        int end = trimmed.indexOf('"', start + 1);
        if (end < 0) return null;
        return trimmed.substring(start + 1, end);
    }
}
