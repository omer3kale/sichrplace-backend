package com.sichrplace.backend.service;

import com.sichrplace.backend.dto.ApartmentDto;
import com.sichrplace.backend.dto.ApartmentSummaryDto;
import com.sichrplace.backend.dto.CreateApartmentRequest;
import com.sichrplace.backend.dto.SearchFilterDto;
import com.sichrplace.backend.model.Apartment;
import com.sichrplace.backend.model.PropertyType;
import com.sichrplace.backend.model.TimeslotType;
import com.sichrplace.backend.model.User;
import com.sichrplace.backend.repository.ApartmentRepository;
import com.sichrplace.backend.repository.ApartmentSpecifications;
import com.sichrplace.backend.repository.UserRepository;
import jakarta.persistence.criteria.Predicate;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;

@Slf4j
@Service
@RequiredArgsConstructor
@Transactional
public class ApartmentServiceImpl implements ApartmentService {

    private final ApartmentRepository apartmentRepository;
    private final UserRepository userRepository;

    @Override
    public ApartmentDto createApartment(Long ownerId, CreateApartmentRequest request) {
        User owner = userRepository.findById(ownerId)
                .orElseThrow(() -> new IllegalArgumentException("Owner not found"));

        if (owner.getRole() != User.UserRole.LANDLORD && owner.getRole() != User.UserRole.ADMIN) {
            throw new SecurityException("Only landlords can create apartment listings");
        }

        Apartment apartment = Apartment.builder()
                .owner(owner)
                .title(request.getTitle())
                .description(request.getDescription())
                .streetName(request.getStreetName())
                .houseNumber(request.getHouseNumber())
                .city(request.getCity())
                .postalCode(request.getPostalCode())
                .stateName(request.getStateName())
                .country(request.getCountry())
                .coldRent(request.getColdRent())
                .warmUtilities(request.getWarmUtilities())
                .coldUtilities(request.getColdUtilities())
                .totalRent(request.getTotalRent())
                .deposit(request.getDeposit())
                .additionalCosts(request.getAdditionalCosts() != null ? request.getAdditionalCosts() : BigDecimal.ZERO)
                .rooms(request.getRooms())
                .size(request.getSize())
                .floor(request.getFloor())
                .totalFloors(request.getTotalFloors())
                .furnished(request.getFurnished() != null ? request.getFurnished() : false)
                .petsAllowed(request.getPetsAllowed() != null ? request.getPetsAllowed() : false)
                .smokingAllowed(request.getSmokingAllowed() != null ? request.getSmokingAllowed() : false)
                .parkingAvailable(request.getParkingAvailable() != null ? request.getParkingAvailable() : false)
                .balcony(request.getBalcony() != null ? request.getBalcony() : false)
                .elevator(request.getElevator() != null ? request.getElevator() : false)
                .wheelchairAccessible(request.getWheelchairAccessible() != null ? request.getWheelchairAccessible() : false)
                .utilities(request.getUtilities() != null ? request.getUtilities() : "[]")
                .imageUrls(request.getImageUrls() != null ? request.getImageUrls() : "[]")
                .virtualTourUrl(request.getVirtualTourUrl())
                .energyEfficiencyClass(request.getEnergyEfficiencyClass())
                .energyCertificateType(request.getEnergyCertificateType())
                .availableFromAt(request.getAvailableFromAt())
                .availableUntilAt(request.getAvailableUntilAt())
                .status(Apartment.ApartmentStatus.AVAILABLE)
                .build();

        apartment = apartmentRepository.save(apartment);
        log.info("Apartment created id={}, ownerId={}, city={}", apartment.getId(), ownerId, request.getCity());
        return ApartmentDto.fromEntity(apartment);
    }

    @Override
    public ApartmentDto getApartmentById(Long id) {
        Apartment apartment = apartmentRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Apartment not found"));
        return ApartmentDto.fromEntity(apartment);
    }

    @Override
    @Transactional(readOnly = true)
    public Page<ApartmentSummaryDto> searchApartmentsSummary(
            String city, BigDecimal minRent, BigDecimal maxRent,
            Integer minRooms, BigDecimal minSize,
            Boolean furnished, Boolean petsAllowed,
            List<String> propertyType,
            Integer minSingleBeds, Integer minDoubleBeds, Integer minPersons,
            Integer minStayDays, Boolean excludeShortTerm, String timeslotType,
            Boolean excludeExchange, List<String> amenities,
            Pageable pageable) {

        // Convert raw string list to enum list (invalid values are silently dropped)
        List<PropertyType> propertyTypes = null;
        if (propertyType != null && !propertyType.isEmpty()) {
            propertyTypes = propertyType.stream()
                    .map(s -> { try { return PropertyType.valueOf(s.toUpperCase()); } catch (IllegalArgumentException e) { return null; } })
                    .filter(java.util.Objects::nonNull)
                    .collect(Collectors.toList());
        }

        TimeslotType timeslotTypeEnum = null;
        if (timeslotType != null) {
            try { timeslotTypeEnum = TimeslotType.valueOf(timeslotType.toUpperCase()); } catch (IllegalArgumentException ignored) {}
        }

        SearchFilterDto filter = SearchFilterDto.builder()
                .city(city)
                .minRent(minRent)
                .maxRent(maxRent)
                .minRooms(minRooms)
                .minSize(minSize)
                .furnished(furnished)
                .petsAllowed(petsAllowed)
                .propertyType(propertyTypes)
                .minSingleBeds(minSingleBeds)
                .minDoubleBeds(minDoubleBeds)
                .minPersons(minPersons)
                .minStayDays(minStayDays)
                .excludeShortTerm(excludeShortTerm)
                .timeslotType(timeslotTypeEnum)
                .excludeExchange(excludeExchange)
                .amenities(amenities)
                .build();

        return apartmentRepository
                .findAll(ApartmentSpecifications.fromFilter(filter), pageable)
                .map(ApartmentSummaryDto::from);
    }

    @Override
    @Transactional(readOnly = true)
    public List<ApartmentDto> getApartmentsByOwner(Long ownerId) {
        return apartmentRepository.findByOwnerId(ownerId)
                .stream()
                .map(ApartmentDto::fromEntity)
                .collect(Collectors.toList());
    }

    @Override
    public ApartmentDto updateApartment(Long id, Long userId, CreateApartmentRequest request) {
        Apartment apartment = apartmentRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Apartment not found"));

        User user = userRepository.findById(userId)
                .orElseThrow(() -> new IllegalArgumentException("User not found"));

        boolean isAdmin = user.getRole() == User.UserRole.ADMIN;
        if (!isAdmin && !apartment.getOwner().getId().equals(userId)) {
            log.warn("Unauthorized apartment update attempt userId={}, apartmentId={}", userId, id);
            throw new SecurityException("Not authorized to update this apartment");
        }

        apartment.setTitle(request.getTitle());
        apartment.setDescription(request.getDescription());
        apartment.setStreetName(request.getStreetName());
        apartment.setHouseNumber(request.getHouseNumber());
        apartment.setCity(request.getCity());
        apartment.setPostalCode(request.getPostalCode());
        apartment.setStateName(request.getStateName());
        apartment.setCountry(request.getCountry());
        apartment.setColdRent(request.getColdRent());
        apartment.setWarmUtilities(request.getWarmUtilities());
        apartment.setColdUtilities(request.getColdUtilities());
        apartment.setTotalRent(request.getTotalRent());
        apartment.setDeposit(request.getDeposit());
        apartment.setAdditionalCosts(request.getAdditionalCosts() != null ? request.getAdditionalCosts() : BigDecimal.ZERO);
        apartment.setRooms(request.getRooms());
        apartment.setSize(request.getSize());
        apartment.setFloor(request.getFloor());
        apartment.setTotalFloors(request.getTotalFloors());
        apartment.setFurnished(request.getFurnished() != null ? request.getFurnished() : false);
        apartment.setPetsAllowed(request.getPetsAllowed() != null ? request.getPetsAllowed() : false);
        apartment.setSmokingAllowed(request.getSmokingAllowed() != null ? request.getSmokingAllowed() : false);
        apartment.setParkingAvailable(request.getParkingAvailable() != null ? request.getParkingAvailable() : false);
        apartment.setBalcony(request.getBalcony() != null ? request.getBalcony() : false);
        apartment.setElevator(request.getElevator() != null ? request.getElevator() : false);
        apartment.setWheelchairAccessible(request.getWheelchairAccessible() != null ? request.getWheelchairAccessible() : false);
        apartment.setUtilities(request.getUtilities() != null ? request.getUtilities() : "[]");
        apartment.setImageUrls(request.getImageUrls() != null ? request.getImageUrls() : "[]");
        apartment.setVirtualTourUrl(request.getVirtualTourUrl());
        apartment.setEnergyEfficiencyClass(request.getEnergyEfficiencyClass());
        apartment.setEnergyCertificateType(request.getEnergyCertificateType());
        apartment.setAvailableFromAt(request.getAvailableFromAt());
        apartment.setAvailableUntilAt(request.getAvailableUntilAt());

        apartment = apartmentRepository.save(apartment);
        log.info("Apartment updated id={}, by userId={}", id, userId);
        return ApartmentDto.fromEntity(apartment);
    }

    @Override
    public void deleteApartment(Long id, Long userId) {
        Apartment apartment = apartmentRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Apartment not found"));

        User user = userRepository.findById(userId)
                .orElseThrow(() -> new IllegalArgumentException("User not found"));

        boolean isAdmin = user.getRole() == User.UserRole.ADMIN;
        if (!isAdmin && !apartment.getOwner().getId().equals(userId)) {
            log.warn("Unauthorized apartment delete attempt userId={}, apartmentId={}", userId, id);
            throw new SecurityException("Not authorized to delete this apartment");
        }

        apartmentRepository.delete(apartment);
        log.info("Apartment deleted id={}, by userId={}", id, userId);
    }
}
