package com.sichrplace.backend.service;

import com.sichrplace.backend.dto.ApartmentDto;
import com.sichrplace.backend.dto.ApartmentSummaryDto;
import com.sichrplace.backend.dto.CreateApartmentRequest;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

import java.math.BigDecimal;
import java.util.List;

public interface ApartmentService {
    ApartmentDto createApartment(Long ownerId, CreateApartmentRequest request);
    ApartmentDto getApartmentById(Long id);

    /**
     * Public listing search — returns summary DTOs (card-level data only).
     * Used by GET /api/apartments.
     */
    Page<ApartmentSummaryDto> searchApartmentsSummary(
            String city, BigDecimal minRent, BigDecimal maxRent,
            Integer minRooms, BigDecimal minSize,
            Boolean furnished, Boolean petsAllowed,
            List<String> propertyType,
            Integer minSingleBeds, Integer minDoubleBeds, Integer minPersons,
            Integer minStayDays, Boolean excludeShortTerm, String timeslotType,
            Boolean excludeExchange, List<String> amenities,
            Pageable pageable);

    List<ApartmentDto> getApartmentsByOwner(Long ownerId);
    ApartmentDto updateApartment(Long id, Long ownerId, CreateApartmentRequest request);
    void deleteApartment(Long id, Long ownerId);
}
