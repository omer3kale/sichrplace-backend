package com.sichrplace.backend.repository;

import com.sichrplace.backend.dto.SearchFilterDto;
import com.sichrplace.backend.model.Apartment;
import com.sichrplace.backend.model.PropertyType;
import jakarta.persistence.criteria.Predicate;
import org.springframework.data.jpa.domain.Specification;

import java.util.ArrayList;
import java.util.List;

/**
 * Builds a JPA {@link Specification} from a {@link SearchFilterDto}.
 * Null fields in the filter are simply ignored, giving a composable
 * AND-based query that works identically on MSSQL and PostgreSQL.
 *
 * Teaching note: each predicate is an isolated if-block.  Adding a new
 * filter field means adding one if-block here + one @RequestParam in the
 * controller + one field in SearchFilterDto.  No other code changes.
 */
public final class ApartmentSpecifications {

    private ApartmentSpecifications() { /* utility */ }

    public static Specification<Apartment> fromFilter(SearchFilterDto f) {
        return (root, query, cb) -> {
            List<Predicate> predicates = new ArrayList<>();

            // Only return AVAILABLE apartments in public search
            predicates.add(cb.equal(root.get("status"), Apartment.ApartmentStatus.AVAILABLE));

            // ── Location ───────────────────────────────────────────────────
            if (f.getCity() != null && !f.getCity().isBlank()) {
                predicates.add(cb.equal(cb.lower(root.get("city")), f.getCity().toLowerCase()));
            }
            if (f.getPostalCode() != null && !f.getPostalCode().isBlank()) {
                predicates.add(cb.equal(root.get("postalCode"), f.getPostalCode()));
            }

            // ── Pricing ────────────────────────────────────────────────────
            if (f.getMinRent() != null) {
                predicates.add(cb.greaterThanOrEqualTo(root.get("coldRent"), f.getMinRent()));
            }
            if (f.getMaxRent() != null) {
                predicates.add(cb.lessThanOrEqualTo(root.get("coldRent"), f.getMaxRent()));
            }

            // ── Physical ───────────────────────────────────────────────────
            if (f.getMinRooms() != null) {
                predicates.add(cb.greaterThanOrEqualTo(root.get("rooms"), f.getMinRooms()));
            }
            if (f.getMaxRooms() != null) {
                predicates.add(cb.lessThanOrEqualTo(root.get("rooms"), f.getMaxRooms()));
            }
            if (f.getMinSize() != null) {
                predicates.add(cb.greaterThanOrEqualTo(root.get("size"), f.getMinSize()));
            }
            if (f.getMaxSize() != null) {
                predicates.add(cb.lessThanOrEqualTo(root.get("size"), f.getMaxSize()));
            }

            // ── Categorisation ─────────────────────────────────────────────
            if (f.getPropertyType() != null && !f.getPropertyType().isEmpty()) {
                // IN predicate: listing must be one of the selected types
                predicates.add(root.get("propertyType").in(f.getPropertyType()));
            }

            // ── Capacity ───────────────────────────────────────────────────
            if (f.getMinSingleBeds() != null) {
                predicates.add(cb.greaterThanOrEqualTo(root.get("singleBeds"), f.getMinSingleBeds()));
            }
            if (f.getMinDoubleBeds() != null) {
                predicates.add(cb.greaterThanOrEqualTo(root.get("doubleBeds"), f.getMinDoubleBeds()));
            }
            if (f.getMinPersons() != null) {
                // Renter needs AT LEAST N spots → listing maxPersons >= N
                predicates.add(cb.greaterThanOrEqualTo(root.get("maxPersons"), f.getMinPersons()));
            }

            // ── Stay rules ─────────────────────────────────────────────────
            if (f.getMinStayDays() != null) {
                // Renter can stay at least N days → listing minStayDays <= N
                predicates.add(cb.lessThanOrEqualTo(root.get("minStayDays"), f.getMinStayDays()));
            }
            if (Boolean.TRUE.equals(f.getExcludeShortTerm())) {
                // Hide listings designed for < 4-week stays
                predicates.add(cb.greaterThanOrEqualTo(root.get("minStayDays"), 28));
            }
            if (f.getTimeslotType() != null) {
                predicates.add(cb.equal(root.get("timeslotType"), f.getTimeslotType()));
            }

            // ── Flags ──────────────────────────────────────────────────────
            if (f.getFurnished() != null) {
                predicates.add(cb.equal(root.get("furnished"), f.getFurnished()));
            }
            if (f.getPetsAllowed() != null) {
                predicates.add(cb.equal(root.get("petsAllowed"), f.getPetsAllowed()));
            }
            if (f.getParkingAvailable() != null) {
                predicates.add(cb.equal(root.get("parkingAvailable"), f.getParkingAvailable()));
            }
            if (f.getElevator() != null) {
                predicates.add(cb.equal(root.get("elevator"), f.getElevator()));
            }
            if (f.getBalcony() != null) {
                predicates.add(cb.equal(root.get("balcony"), f.getBalcony()));
            }
            if (f.getWheelchairAccessible() != null) {
                predicates.add(cb.equal(root.get("wheelchairAccessible"), f.getWheelchairAccessible()));
            }
            if (Boolean.TRUE.equals(f.getExcludeExchange())) {
                predicates.add(cb.equal(root.get("isExchangeOffer"), false));
            }

            // ── Amenities (AND-logic: all requested amenities must be true) ─
            if (f.getAmenities() != null) {
                for (String amenity : f.getAmenities()) {
                    String fieldName = amenityKeyToFieldName(amenity);
                    if (fieldName != null) {
                        predicates.add(cb.equal(root.get(fieldName), true));
                    }
                }
            }

            return cb.and(predicates.toArray(new Predicate[0]));
        };
    }

    /**
     * Maps an amenity key string (from the query param) to the entity field name.
     * Unknown keys are silently ignored to avoid injection / 500 errors.
     *
     * Teaching note: an enum would be cleaner here, but a simple switch keeps
     * the mapping visible in one place without adding a new type.
     */
    private static String amenityKeyToFieldName(String key) {
        return switch (key.trim().toLowerCase()) {
            case "wifi"             -> "wifi";
            case "washingmachine"   -> "washingMachine";
            case "dryer"            -> "dryer";
            case "dishwasher"       -> "dishwasher";
            case "tv"               -> "tv";
            case "kitchen"          -> "kitchen";
            case "airconditioning"  -> "airConditioning";
            case "heating"          -> "heating";
            case "privatebathroom"  -> "privateBathroom";
            case "cleaningservice"  -> "cleaningService";
            case "tvfee"            -> "tvFee";
            default                 -> null; // ignore unknown keys
        };
    }
}
