package com.sichrplace.backend.dto;

import com.sichrplace.backend.model.Apartment;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.Instant;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ApartmentDto {
    private Long id;
    private Long ownerId;
    private String ownerName;

    // Core listing info
    private String title;
    private String description;

    // Address
    private String streetName;
    private String houseNumber;
    private String city;
    private String postalCode;
    private String stateName;
    private String country;

    // German pricing
    private BigDecimal coldRent;
    private BigDecimal warmUtilities;
    private BigDecimal coldUtilities;
    private BigDecimal totalRent;
    private BigDecimal deposit;
    private BigDecimal additionalCosts;

    // Physical details
    private Integer rooms;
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
    private String virtualTourUrl;

    // Energy certificate
    private String energyEfficiencyClass;
    private String energyCertificateType;

    // Availability & status
    private Instant availableFromAt;
    private Instant availableUntilAt;
    private String status;

    // Audit
    private Instant createdAt;
    private Instant updatedAt;

    public static ApartmentDto fromEntity(Apartment apartment) {
        return ApartmentDto.builder()
                .id(apartment.getId())
                .ownerId(apartment.getOwner().getId())
                .ownerName(apartment.getOwner().getFirstName() + " " + apartment.getOwner().getLastName())
                .title(apartment.getTitle())
                .description(apartment.getDescription())
                .streetName(apartment.getStreetName())
                .houseNumber(apartment.getHouseNumber())
                .city(apartment.getCity())
                .postalCode(apartment.getPostalCode())
                .stateName(apartment.getStateName())
                .country(apartment.getCountry())
                .coldRent(apartment.getColdRent())
                .warmUtilities(apartment.getWarmUtilities())
                .coldUtilities(apartment.getColdUtilities())
                .totalRent(apartment.getTotalRent())
                .deposit(apartment.getDeposit())
                .additionalCosts(apartment.getAdditionalCosts())
                .rooms(apartment.getRooms())
                .size(apartment.getSize())
                .floor(apartment.getFloor())
                .totalFloors(apartment.getTotalFloors())
                .furnished(apartment.getFurnished())
                .petsAllowed(apartment.getPetsAllowed())
                .smokingAllowed(apartment.getSmokingAllowed())
                .parkingAvailable(apartment.getParkingAvailable())
                .balcony(apartment.getBalcony())
                .elevator(apartment.getElevator())
                .wheelchairAccessible(apartment.getWheelchairAccessible())
                .utilities(apartment.getUtilities())
                .imageUrls(apartment.getImageUrls())
                .virtualTourUrl(apartment.getVirtualTourUrl())
                .energyEfficiencyClass(apartment.getEnergyEfficiencyClass())
                .energyCertificateType(apartment.getEnergyCertificateType())
                .availableFromAt(apartment.getAvailableFromAt())
                .availableUntilAt(apartment.getAvailableUntilAt())
                .status(apartment.getStatus().name())
                .createdAt(apartment.getCreatedAt())
                .updatedAt(apartment.getUpdatedAt())
                .build();
    }
}
