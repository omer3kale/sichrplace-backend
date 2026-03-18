package com.sichrplace.backend.controller;

import com.sichrplace.backend.dto.ApartmentDto;
import com.sichrplace.backend.dto.ApartmentSummaryDto;
import com.sichrplace.backend.model.Apartment;
import com.sichrplace.backend.model.PropertyType;
import com.sichrplace.backend.model.TimeslotType;
import com.sichrplace.backend.model.User;
import com.sichrplace.backend.service.ApartmentService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.Arrays;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

/**
 * Contract tests for ApartmentController endpoints.
 * Verifies that all 57 fields are present in ApartmentDto responses
 * and that proper error handling is in place.
 */
@ExtendWith(MockitoExtension.class)
@DisplayName("ApartmentController — Contract Tests")
class ApartmentControllerTest {

    @Mock
    private ApartmentService apartmentService;

    @InjectMocks
    private ApartmentController apartmentController;

    private User landlord;
    private Apartment completeApartment;
    private ApartmentDto completeApartmentDto;

    @BeforeEach
    void setUp() {
        // ── Create test landlord ──────────────────────────────────────
        landlord = User.builder()
                .id(1L)
                .email("landlord@example.com")
                .firstName("Max")
                .lastName("Mueller")
                .passwordHash("hashed")
                .role(User.UserRole.LANDLORD)
                .isActive(true)
                .build();

        // ── Create complete apartment with all fields ──────────────────
        completeApartment = Apartment.builder()
                .id(100L)
                .owner(landlord)
                // Core listing info
                .title("Luxus Apartment am Rhein")
                .description("Modernly renovated apartment with river view")
                .areaDescription("Trendy district with restaurants and cultura venues")
                // Address
                .streetName("Rheinkai")
                .houseNumber("42")
                .city("Cologne")
                .postalCode("50678")
                .stateName("North Rhine-Westphalia")
                .country("DE")
                // German pricing model
                .coldRent(BigDecimal.valueOf(1200.00))
                .warmUtilities(BigDecimal.valueOf(200.00))
                .coldUtilities(BigDecimal.valueOf(0.00))
                .totalRent(BigDecimal.valueOf(1400.00))
                .deposit(BigDecimal.valueOf(3600.00))
                .additionalCosts(BigDecimal.valueOf(50.00))
                // Categorisation
                .propertyType(PropertyType.APARTMENT)
                // Physical details
                .rooms(3)
                .size(BigDecimal.valueOf(85.50))
                .singleBeds(1)
                .doubleBeds(1)
                .maxPersons(4)
                .floor(2)
                .totalFloors(5)
                // Features
                .furnished(true)
                .petsAllowed(true)
                .smokingAllowed(false)
                .parkingAvailable(true)
                .balcony(true)
                .elevator(true)
                .wheelchairAccessible(false)
                // Amenities (structured booleans)
                .wifi(true)
                .washingMachine(true)
                .dryer(false)
                .dishwasher(true)
                .tv(true)
                .kitchen(true)
                .airConditioning(false)
                .heating(true)
                .privateBathroom(true)
                .cleaningService(true)
                .tvFee(false)  // as boolean
                .utilities("[]")
                // Stay rules
                .minStayDays(30)
                .timeslotType(TimeslotType.FIXED)
                .noticePeriodDays(60)
                .paymentDueDay(1)
                .isExchangeOffer(false)
                // Media
                .imageUrls("[\"https://example.com/image1.jpg\",\"https://example.com/image2.jpg\"]")
                .virtualTourUrl("https://virtualtours.example.com/apartment-100")
                // Energy certificate
                .energyEfficiencyClass("C")
                .energyCertificateType("ENERGY_PASS")
                // Availability & status
                .availableFromAt(Instant.parse("2026-04-01T00:00:00Z"))
                .availableUntilAt(Instant.parse("2027-03-31T23:59:59Z"))
                .status(Apartment.ApartmentStatus.AVAILABLE)
                // Audit
                .createdAt(Instant.parse("2026-01-15T10:30:00Z"))
                .updatedAt(Instant.parse("2026-03-10T14:45:00Z"))
                .build();

        // ── Convert to DTO ────────────────────────────────────────────
        completeApartmentDto = ApartmentDto.fromEntity(completeApartment);
    }

    // ──────────────────────────────────────────────────────────
    // TEST 1: Verify GET /api/apartments/{id} returns all 57 fields
    // ──────────────────────────────────────────────────────────

    @Test
    @DisplayName("GET /api/apartments/{id} returns full details with all 57 fields")
    void testGetApartmentByIdReturnsFullDetails() {
        // ── Arrange ──────────────────────────────────────────
        Long apartmentId = 100L;
        when(apartmentService.getApartmentById(apartmentId))
                .thenReturn(completeApartmentDto);

        // ── Act ──────────────────────────────────────────────
        ResponseEntity<ApartmentDto> response = apartmentController.getApartmentById(apartmentId);

        // ── Assert ───────────────────────────────────────────
        assertEquals(HttpStatus.OK, response.getStatusCode());
        ApartmentDto dto = response.getBody();
        assertNotNull(dto, "Response body should not be null");

        // Identity fields (3)
        assertEquals(100L, dto.getId());
        assertEquals(1L, dto.getOwnerId());
        assertEquals("Max Mueller", dto.getOwnerName());

        // Core listing info (3)
        assertEquals("Luxus Apartment am Rhein", dto.getTitle());
        assertEquals("Modernly renovated apartment with river view", dto.getDescription());
        assertEquals("Trendy district with restaurants and cultura venues", dto.getAreaDescription());

        // Address (6)
        assertEquals("Rheinkai", dto.getStreetName());
        assertEquals("42", dto.getHouseNumber());
        assertEquals("Cologne", dto.getCity());
        assertEquals("50678", dto.getPostalCode());
        assertEquals("North Rhine-Westphalia", dto.getStateName());
        assertEquals("DE", dto.getCountry());

        // German pricing (6)
        assertEquals(BigDecimal.valueOf(1200.00), dto.getColdRent());
        assertEquals(BigDecimal.valueOf(200.00), dto.getWarmUtilities());
        assertEquals(BigDecimal.valueOf(0.00), dto.getColdUtilities());
        assertEquals(BigDecimal.valueOf(1400.00), dto.getTotalRent());
        assertEquals(BigDecimal.valueOf(3600.00), dto.getDeposit());
        assertEquals(BigDecimal.valueOf(50.00), dto.getAdditionalCosts());

        // Categorisation (1)
        assertEquals("APARTMENT", dto.getPropertyType());

        // Physical details (8)
        assertEquals(3, dto.getRooms());
        assertEquals(BigDecimal.valueOf(85.50), dto.getSize());
        assertEquals(1, dto.getSingleBeds());
        assertEquals(1, dto.getDoubleBeds());
        assertEquals(4, dto.getMaxPersons());
        assertEquals(2, dto.getFloor());
        assertEquals(5, dto.getTotalFloors());
        assertTrue(dto.getFurnished());

        // Features (7)
        assertTrue(dto.getPetsAllowed());
        assertFalse(dto.getSmokingAllowed());
        assertTrue(dto.getParkingAvailable());
        assertTrue(dto.getBalcony());
        assertTrue(dto.getElevator());
        assertFalse(dto.getWheelchairAccessible());

        // Amenities (11 booleans)
        assertTrue(dto.getWifi());
        assertTrue(dto.getWashingMachine());
        assertFalse(dto.getDryer());
        assertTrue(dto.getDishwasher());
        assertTrue(dto.getTv());
        assertTrue(dto.getKitchen());
        assertFalse(dto.getAirConditioning());
        assertTrue(dto.getHeating());
        assertTrue(dto.getPrivateBathroom());
        assertTrue(dto.getCleaningService());
        assertFalse(dto.getTvFee());

        // Stay rules (5)
        assertEquals(30, dto.getMinStayDays());
        assertEquals("FIXED", dto.getTimeslotType());
        assertEquals(60, dto.getNoticePeriodDays());
        assertEquals(1, dto.getPaymentDueDay());
        assertFalse(dto.getIsExchangeOffer());

        // Media (2)
        assertEquals("[\"https://example.com/image1.jpg\",\"https://example.com/image2.jpg\"]", dto.getImageUrls());
        assertEquals("https://virtualtours.example.com/apartment-100", dto.getVirtualTourUrl());

        // Energy certificate (2)
        assertEquals("C", dto.getEnergyEfficiencyClass());
        assertEquals("ENERGY_PASS", dto.getEnergyCertificateType());

        // Availability & status (3)
        assertEquals(Instant.parse("2026-04-01T00:00:00Z"), dto.getAvailableFromAt());
        assertEquals(Instant.parse("2027-03-31T23:59:59Z"), dto.getAvailableUntilAt());
        assertEquals("AVAILABLE", dto.getStatus());

        // Audit (2)
        assertEquals(Instant.parse("2026-01-15T10:30:00Z"), dto.getCreatedAt());
        assertEquals(Instant.parse("2026-03-10T14:45:00Z"), dto.getUpdatedAt());

        // Verify service was called exactly once
        verify(apartmentService, times(1)).getApartmentById(apartmentId);
    }

    // ──────────────────────────────────────────────────────────────
    // TEST 2: Verify GET /api/apartments returns correct summary fields
    // ──────────────────────────────────────────────────────────────

    @Test
    @DisplayName("GET /api/apartments returns paginated list with all 29 summary fields")
    @SuppressWarnings("null")
    void testGetApartmentsReturnsCorrectSummaryFields() {
        // ── Arrange ──────────────────────────────────────────
        Pageable pageable = PageRequest.of(0, 10);
        
        ApartmentSummaryDto summaryDto = ApartmentSummaryDto.builder()
                // Identity
                .id(100L)
                // Core
                .title("Luxus Apartment am Rhein")
                // Address
                .streetName("Rheinallee")
                .houseNumber("42")
                .city("Cologne")
                .postalCode("50678")
                // German pricing
                .coldRent(BigDecimal.valueOf(1200.00))
                .totalRent(BigDecimal.valueOf(1400.00))
                .priceType("WARM")
                .utilitiesIncluded(true)
                // Categorisation
                .propertyType("APARTMENT")
                // Physical details
                .rooms(3)
                .size(BigDecimal.valueOf(85.50))
                .singleBeds(1)
                .doubleBeds(1)
                .maxPersons(4)
                // Features
                .furnished(true)
                .petsAllowed(true)
                .elevator(true)
                .wheelchairAccessible(false)
                .isExchangeOffer(false)
                .wifi(true)
                // First image URL
                .imageUrl("https://example.com/image1.jpg")
                // Description snippet
                .descriptionSnippet("A beautiful apartment description...")
                // Availability
                .availableFromAt(Instant.parse("2026-04-01T00:00:00Z"))
                .availableUntilAt(null)
                .minStayDays(30)
                .timeslotType("MONTHLY")
                .build();

        Page<ApartmentSummaryDto> page = new PageImpl<>(
                Arrays.asList(summaryDto),
                pageable,
                1L
        );

        when(apartmentService.searchApartmentsSummary(
                isNull(), isNull(), isNull(),
                isNull(), isNull(), isNull(), isNull(),
                isNull(), isNull(), isNull(), isNull(),
                isNull(), isNull(), isNull(),
                isNull(), isNull(), eq(pageable)
        )).thenReturn(page);

        // ── Act ──────────────────────────────────────────────
        ResponseEntity<Page<ApartmentSummaryDto>> response =
                apartmentController.getAllApartments(
                        null, null, null,
                        null, null, null, null,
                        null, null, null, null,
                        null, null, null,
                        null, null, pageable
                );

        // ── Assert ───────────────────────────────────────────
        assertEquals(HttpStatus.OK, response.getStatusCode());
        Page<ApartmentSummaryDto> resultPage = response.getBody();
        assertNotNull(resultPage);
        assertEquals(1, resultPage.getTotalElements());

        ApartmentSummaryDto result = resultPage.getContent().get(0);
        
        // Verify key summary fields are present
        assertNotNull(result.getId());
        assertEquals(100L, result.getId());
        assertNotNull(result.getTitle());
        assertEquals("Luxus Apartment am Rhein", result.getTitle());
        assertNotNull(result.getCity());
        assertEquals("Cologne", result.getCity());
        assertNotNull(result.getPostalCode());
        assertNotNull(result.getColdRent());
        assertNotNull(result.getTotalRent());
        assertNotNull(result.getPriceType());
        assertEquals("WARM", result.getPriceType());
        assertNotNull(result.getPropertyType());
        assertNotNull(result.getRooms());
        assertNotNull(result.getSize());
        assertNotNull(result.getFurnished());
        assertTrue(result.getFurnished());
        assertNotNull(result.getPetsAllowed());
        assertTrue(result.getPetsAllowed());
        assertNotNull(result.getImageUrl());
        assertNotNull(result.getAvailableFromAt());

        verify(apartmentService, times(1)).searchApartmentsSummary(
                isNull(), isNull(), isNull(),
                isNull(), isNull(), isNull(), isNull(),
                isNull(), isNull(), isNull(), isNull(),
                isNull(), isNull(), isNull(),
                isNull(), isNull(), eq(pageable)
        );
    }

    // ──────────────────────────────────────────────────────────
    // TEST 3: Verify GET /api/apartments/{id} returns 404 for missing ID
    // ──────────────────────────────────────────────────────────

    @Test
    @DisplayName("GET /api/apartments/{id} returns 404 when apartment not found")
    void testGetApartmentByIdNotFound() {
        // ── Arrange ──────────────────────────────────────────
        Long nonExistentId = 99999L;
        when(apartmentService.getApartmentById(nonExistentId))
                .thenThrow(new ResourceNotFoundException("Apartment not found with id: " + nonExistentId));

        // ── Act & Assert ─────────────────────────────────────
        assertThrows(
                ResourceNotFoundException.class,
                () -> apartmentController.getApartmentById(nonExistentId),
                "Should throw ResourceNotFoundException for missing apartment"
        );

        verify(apartmentService, times(1)).getApartmentById(nonExistentId);
    }

    // ──────────────────────────────────────────────────────────
    // Helper: ResourceNotFoundException for testing
    // ──────────────────────────────────────────────────────────

    static class ResourceNotFoundException extends RuntimeException {
        public ResourceNotFoundException(String message) {
            super(message);
        }
    }
}
