package com.sichrplace.backend.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import jakarta.validation.constraints.*;
import java.math.BigDecimal;
import java.time.Instant;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class CreateApartmentRequest {

    @NotBlank(message = "Title is required")
    @Size(min = 3, max = 200, message = "Title must be between 3 and 200 characters")
    private String title;

    @Size(max = 2000, message = "Description must not exceed 2000 characters")
    private String description;

    // Address
    @NotBlank(message = "Street name is required")
    @Size(max = 200, message = "Street name must not exceed 200 characters")
    private String streetName;

    @NotBlank(message = "House number is required")
    @Size(max = 20, message = "House number must not exceed 20 characters")
    private String houseNumber;

    @NotBlank(message = "City is required")
    @Size(max = 100, message = "City must not exceed 100 characters")
    private String city;

    @NotBlank(message = "Postal code is required")
    @Size(max = 20, message = "Postal code must not exceed 20 characters")
    private String postalCode;

    @Size(max = 100, message = "State name must not exceed 100 characters")
    private String stateName;

    @NotBlank(message = "Country is required")
    @Size(min = 2, max = 2, message = "Country must be a 2-letter ISO code")
    private String country;

    // German pricing
    @NotNull(message = "Cold rent (Kaltmiete) is required")
    @DecimalMin(value = "0.01", message = "Cold rent must be at least 0.01")
    private BigDecimal coldRent;

    @NotNull(message = "Warm utilities (Nebenkosten warm) is required")
    @DecimalMin(value = "0.00", message = "Warm utilities cannot be negative")
    private BigDecimal warmUtilities;

    @NotNull(message = "Cold utilities (Nebenkosten kalt) is required")
    @DecimalMin(value = "0.00", message = "Cold utilities cannot be negative")
    private BigDecimal coldUtilities;

    @NotNull(message = "Total rent (Warmmiete) is required")
    @DecimalMin(value = "0.01", message = "Total rent must be at least 0.01")
    private BigDecimal totalRent;

    @NotNull(message = "Deposit (Kaution) is required")
    @DecimalMin(value = "0.00", message = "Deposit cannot be negative")
    private BigDecimal deposit;

    @DecimalMin(value = "0.00", message = "Additional costs cannot be negative")
    private BigDecimal additionalCosts;

    // Physical details
    @NotNull(message = "Number of rooms is required")
    @Min(value = 1, message = "Must have at least 1 room")
    private Integer rooms;

    @NotNull(message = "Size in m² is required")
    @DecimalMin(value = "1.0", message = "Size must be at least 1 m²")
    private BigDecimal size;

    private Integer floor;
    private Integer totalFloors;

    // Features
    private Boolean furnished;
    private Boolean petsAllowed;
    private Boolean smokingAllowed;
    private Boolean parkingAvailable;
    private Boolean balcony;
    private Boolean elevator;
    private Boolean wheelchairAccessible;
    private String utilities;

    // Media
    private String imageUrls;
    @Size(max = 2048, message = "Virtual tour URL must not exceed 2048 characters")
    private String virtualTourUrl;

    // Energy certificate
    @Size(max = 5, message = "Energy efficiency class must not exceed 5 characters")
    private String energyEfficiencyClass;
    @Size(max = 20, message = "Energy certificate type must not exceed 20 characters")
    private String energyCertificateType;

    // Availability
    @NotNull(message = "Available-from date is required")
    private Instant availableFromAt;
    private Instant availableUntilAt;
}
