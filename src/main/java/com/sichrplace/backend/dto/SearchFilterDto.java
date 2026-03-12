package com.sichrplace.backend.dto;

import com.sichrplace.backend.model.PropertyType;
import com.sichrplace.backend.model.TimeslotType;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.util.List;

/**
 * Deserialized filter criteria for apartment search.
 * Also used internally when replaying a saved search's filter_json.
 * Null fields are ignored when building the JPA Specification.
 *
 * Teaching note: every field is nullable/optional.  The Specification
 * pattern in ApartmentSpecifications.fromFilter() adds a predicate only
 * when the field is non-null, so callers can set just the fields they need.
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class SearchFilterDto {

    // ── Location ─────────────────────────────────────────────────────────────
    private String city;
    private String postalCode;

    // ── Pricing (renamed from minPrice/maxPrice for domain clarity) ──────────
    private BigDecimal minRent;
    private BigDecimal maxRent;

    // ── Physical ─────────────────────────────────────────────────────────────
    private Integer minRooms;
    private Integer maxRooms;
    private BigDecimal minSize;
    private BigDecimal maxSize;

    // ── Categorisation ───────────────────────────────────────────────────────
    /** Multi-select: results must match ANY of the listed types. */
    private List<PropertyType> propertyType;

    // ── Capacity ─────────────────────────────────────────────────────────────
    private Integer minSingleBeds;
    private Integer minDoubleBeds;
    /** Filter: listing must accommodate AT LEAST this many people. */
    private Integer minPersons;

    // ── Stay rules ───────────────────────────────────────────────────────────
    /**
     * Only show listings whose minStayDays <= this value.
     * A renter looking for a 90-day stay wants listings that allow at least 90 days.
     */
    private Integer minStayDays;
    /** When true, exclude listings with minStayDays < 28 (short-term). */
    private Boolean excludeShortTerm;
    private TimeslotType timeslotType;

    // ── Flags ─────────────────────────────────────────────────────────────────
    private Boolean furnished;
    private Boolean petsAllowed;
    private Boolean parkingAvailable;
    private Boolean elevator;
    private Boolean balcony;
    private Boolean wheelchairAccessible;
    /** When true, hide isExchangeOffer = true listings. */
    private Boolean excludeExchange;

    // ── Amenities ─────────────────────────────────────────────────────────────
    /**
     * List of amenity keys that must ALL be true on the listing.
     * Valid keys: wifi, washingMachine, dryer, dishwasher, tv, kitchen,
     *             airConditioning, heating, privateBathroom, cleaningService, tvFee.
     */
    private List<String> amenities;
}
