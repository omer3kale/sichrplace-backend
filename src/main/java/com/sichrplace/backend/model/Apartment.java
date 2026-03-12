package com.sichrplace.backend.model;

import jakarta.persistence.*;
import lombok.*;
import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.annotation.LastModifiedDate;
import org.springframework.data.jpa.domain.support.AuditingEntityListener;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;

@Entity
@Table(name = "apartments", indexes = {
        @Index(name = "idx_apartment_owner", columnList = "owner_id"),
        @Index(name = "idx_apartment_status", columnList = "status"),
        @Index(name = "idx_apartment_city", columnList = "city"),
        @Index(name = "idx_apartment_postal", columnList = "postal_code"),
        @Index(name = "idx_apartment_created_at", columnList = "created_at"),
        @Index(name = "idx_apartment_cold_rent", columnList = "cold_rent"),
        @Index(name = "idx_apartment_rooms", columnList = "rooms")
})
@EntityListeners(AuditingEntityListener.class)
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Apartment {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "owner_id", nullable = false)
    private User owner;

    // ── Core listing info ────────────────────────────────────────────

    @Column(nullable = false, length = 200)
    private String title;

    @Column(length = 2000)
    private String description;

    @Column(name = "area_description", length = 2000)
    private String areaDescription;

    // ── Address ──────────────────────────────────────────────────────

    @Column(name = "street_name", nullable = false, length = 200)
    private String streetName;

    @Column(name = "house_number", nullable = false, length = 20)
    private String houseNumber;

    @Column(nullable = false, length = 100)
    private String city;

    @Column(name = "postal_code", nullable = false, length = 20)
    private String postalCode;

    @Column(name = "state_name", length = 100)
    private String stateName;

    @Column(nullable = false, length = 2)
    private String country;

    // ── German pricing model ─────────────────────────────────────────

    @Column(name = "cold_rent", nullable = false, precision = 19, scale = 2)
    private BigDecimal coldRent;

    @Column(name = "warm_utilities", nullable = false, precision = 19, scale = 2)
    private BigDecimal warmUtilities;

    @Column(name = "cold_utilities", nullable = false, precision = 19, scale = 2)
    private BigDecimal coldUtilities;

    @Column(name = "total_rent", nullable = false, precision = 19, scale = 2)
    private BigDecimal totalRent;

    @Column(nullable = false, precision = 19, scale = 2)
    private BigDecimal deposit;

    @Column(name = "additional_costs", nullable = false, precision = 19, scale = 2)
    @Builder.Default
    private BigDecimal additionalCosts = BigDecimal.ZERO;

    // ── Categorisation ───────────────────────────────────────────────

    @Enumerated(EnumType.STRING)
    @Column(name = "property_type", nullable = false, length = 20)
    @Builder.Default
    private PropertyType propertyType = PropertyType.APARTMENT;

    // ── Physical details ─────────────────────────────────────────────

    @Column(nullable = false)
    private Integer rooms;

    @Column(nullable = false, precision = 10, scale = 2)
    private BigDecimal size;

    @Column(name = "single_beds", nullable = false)
    @Builder.Default
    private Integer singleBeds = 0;

    @Column(name = "double_beds", nullable = false)
    @Builder.Default
    private Integer doubleBeds = 0;

    @Column(name = "max_persons", nullable = false)
    @Builder.Default
    private Integer maxPersons = 1;

    private Integer floor;

    @Column(name = "total_floors")
    private Integer totalFloors;

    // ── Features ─────────────────────────────────────────────────────

    @Column(nullable = false)
    @Builder.Default
    private Boolean furnished = false;

    @Column(name = "pets_allowed", nullable = false)
    @Builder.Default
    private Boolean petsAllowed = false;

    @Column(name = "smoking_allowed", nullable = false)
    @Builder.Default
    private Boolean smokingAllowed = false;

    @Column(name = "parking_available", nullable = false)
    @Builder.Default
    private Boolean parkingAvailable = false;

    @Column(nullable = false)
    @Builder.Default
    private Boolean balcony = false;

    @Column(nullable = false)
    @Builder.Default
    private Boolean elevator = false;

    @Column(name = "wheelchair_accessible", nullable = false)
    @Builder.Default
    private Boolean wheelchairAccessible = false;

    // ── Stay rules ───────────────────────────────────────────────────

    @Column(name = "min_stay_days", nullable = false)
    @Builder.Default
    private Integer minStayDays = 30;

    @Enumerated(EnumType.STRING)
    @Column(name = "timeslot_type", nullable = false, length = 20)
    @Builder.Default
    private TimeslotType timeslotType = TimeslotType.FIXED;

    @Column(name = "notice_period_days", nullable = false)
    @Builder.Default
    private Integer noticePeriodDays = 30;

    // ── Administrative ───────────────────────────────────────────────

    @Column(name = "payment_due_day", nullable = false)
    @Builder.Default
    private Integer paymentDueDay = 1;

    @Column(name = "is_exchange_offer", nullable = false)
    @Builder.Default
    private Boolean isExchangeOffer = false;

    // ── Structured amenity booleans ──────────────────────────────────
    // These replace the free-text utilities JSON for query/filter purposes.
    // Each maps to an indexed boolean column used in ApartmentSpecifications.

    @Column(nullable = false) @Builder.Default private Boolean wifi               = false;
    @Column(name = "washing_machine", nullable = false) @Builder.Default private Boolean washingMachine    = false;
    @Column(nullable = false) @Builder.Default private Boolean dryer              = false;
    @Column(nullable = false) @Builder.Default private Boolean dishwasher         = false;
    @Column(nullable = false) @Builder.Default private Boolean tv                 = false;
    @Column(nullable = false) @Builder.Default private Boolean kitchen            = false;
    @Column(name = "air_conditioning", nullable = false) @Builder.Default private Boolean airConditioning  = false;
    @Column(nullable = false) @Builder.Default private Boolean heating            = false;
    @Column(name = "private_bathroom", nullable = false) @Builder.Default private Boolean privateBathroom  = false;
    @Column(name = "cleaning_service", nullable = false) @Builder.Default private Boolean cleaningService  = false;
    @Column(name = "tv_fee", nullable = false) @Builder.Default private Boolean tvFee            = false;

    @Column(nullable = false, columnDefinition = "NVARCHAR(MAX)")
    @Builder.Default
    private String utilities = "[]";

    // ── Media ────────────────────────────────────────────────────────

    @Column(name = "image_urls", nullable = false, columnDefinition = "NVARCHAR(MAX)")
    @Builder.Default
    private String imageUrls = "[]";

    @Column(name = "virtual_tour_url", length = 2048)
    private String virtualTourUrl;

    // ── Energy certificate ───────────────────────────────────────────

    @Column(name = "energy_efficiency_class", length = 5)
    private String energyEfficiencyClass;

    @Column(name = "energy_certificate_type", length = 20)
    private String energyCertificateType;

    // ── Availability & status ────────────────────────────────────────

    @Column(name = "available_from_at", nullable = false)
    private Instant availableFromAt;

    @Column(name = "available_until_at")
    private Instant availableUntilAt;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private ApartmentStatus status;

    // ── Audit ────────────────────────────────────────────────────────

    @CreatedDate
    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    @LastModifiedDate
    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;

    public enum ApartmentStatus {
        AVAILABLE, RENTED, ARCHIVED, PENDING
    }
}
