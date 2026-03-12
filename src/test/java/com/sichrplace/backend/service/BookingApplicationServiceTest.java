package com.sichrplace.backend.service;

import com.sichrplace.backend.dto.BookingApplicationDto;
import com.sichrplace.backend.dto.CreateBookingApplicationRequest;
import com.sichrplace.backend.model.Apartment;
import com.sichrplace.backend.model.BookingApplication;
import com.sichrplace.backend.model.User;
import com.sichrplace.backend.repository.ApartmentRepository;
import com.sichrplace.backend.repository.BookingApplicationRepository;
import com.sichrplace.backend.repository.UserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Nested;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
@DisplayName("BookingApplicationService — Create, Approve, Reject, Withdraw")
class BookingApplicationServiceTest {

    @Mock private BookingApplicationRepository bookingApplicationRepository;
    @Mock private ApartmentRepository apartmentRepository;
    @Mock private UserRepository userRepository;

    @InjectMocks private BookingApplicationServiceImpl bookingApplicationService;

    private User landlord;
    private User tenant;
    private Apartment apartment;

    @BeforeEach
    void setUp() {
        landlord = User.builder()
                .id(1L)
                .email("landlord@example.com")
                .passwordHash("hashed")
                .firstName("Land")
                .lastName("Lord")
                .role(User.UserRole.LANDLORD)
                .isActive(true)
                .build();

        tenant = User.builder()
                .id(2L)
                .email("tenant@example.com")
                .passwordHash("hashed")
                .firstName("Ten")
                .lastName("Ant")
                .role(User.UserRole.TENANT)
                .isActive(true)
                .build();

        apartment = Apartment.builder()
                .id(100L)
                .owner(landlord)
                .title("Test Apartment")
                .streetName("Teststraße").houseNumber("1").postalCode("10115").country("DE")
                .city("Berlin")
                .rooms(2).size(new BigDecimal("50"))
                .coldRent(new BigDecimal("500")).warmUtilities(BigDecimal.ZERO)
                .coldUtilities(BigDecimal.ZERO).totalRent(new BigDecimal("500"))
                .deposit(BigDecimal.ZERO)
                .availableFromAt(Instant.now())
                .status(Apartment.ApartmentStatus.AVAILABLE)
                .build();
    }

    // ─── createApplication ──────────────────────────────────────────

    @Nested
    @DisplayName("createApplication")
    class CreateTests {

        @Test
        @DisplayName("tenant can submit a booking application with status SUBMITTED")
        void tenantSubmits() {
            CreateBookingApplicationRequest request = CreateBookingApplicationRequest.builder()
                    .apartmentId(100L)
                    .preferredMoveInDate(LocalDate.of(2026, 4, 1))
                    .preferredMoveOutDate(LocalDate.of(2027, 3, 31))
                    .reason("Looking for a flat near work")
                    .habits("Non-smoker, quiet")
                    .occupation("Software Engineer")
                    .monthlyIncome(new BigDecimal("3000.00"))
                    .netMonthlyIncome(new BigDecimal("2400.00"))
                    .payer("SELF")
                    .documentUrls(List.of("https://docs.example.com/schufa.pdf"))
                    .build();

            when(userRepository.findById(2L)).thenReturn(Optional.of(tenant));
            when(apartmentRepository.findById(100L)).thenReturn(Optional.of(apartment));
            when(bookingApplicationRepository.existsByTenantIdAndApartmentIdAndStatusIn(
                    eq(2L), eq(100L), anyList())).thenReturn(false);
            when(bookingApplicationRepository.save(any())).thenAnswer(inv -> {
                BookingApplication app = inv.getArgument(0);
                app.setId(10L);
                app.setCreatedAt(LocalDateTime.now());
                app.setUpdatedAt(LocalDateTime.now());
                return app;
            });

            BookingApplicationDto result = bookingApplicationService.createApplication(2L, request);

            assertNotNull(result);
            assertEquals("SUBMITTED", result.getStatus());
            assertEquals(100L, result.getApartmentId());
            assertEquals(2L, result.getTenantId());
            assertEquals(LocalDate.of(2026, 4, 1), result.getPreferredMoveInDate());
            assertEquals(LocalDate.of(2027, 3, 31), result.getPreferredMoveOutDate());
            assertEquals("Software Engineer", result.getOccupation());
            assertEquals(new BigDecimal("3000.00"), result.getMonthlyIncome());
            assertNotNull(result.getAffordabilityRatio());
            assertEquals(List.of("https://docs.example.com/schufa.pdf"), result.getDocumentUrls());
        }

        @Test
        @DisplayName("affordability ratio computed correctly from totalRent / netMonthlyIncome")
        void affordabilityRatioComputed() {
            CreateBookingApplicationRequest request = CreateBookingApplicationRequest.builder()
                    .apartmentId(100L)
                    .preferredMoveInDate(LocalDate.of(2026, 4, 1))
                    .netMonthlyIncome(new BigDecimal("2000.00"))
                    .build();

            when(userRepository.findById(2L)).thenReturn(Optional.of(tenant));
            when(apartmentRepository.findById(100L)).thenReturn(Optional.of(apartment));
            when(bookingApplicationRepository.existsByTenantIdAndApartmentIdAndStatusIn(
                    eq(2L), eq(100L), anyList())).thenReturn(false);
            when(bookingApplicationRepository.save(any())).thenAnswer(inv -> {
                BookingApplication app = inv.getArgument(0);
                app.setId(11L);
                app.setCreatedAt(LocalDateTime.now());
                app.setUpdatedAt(LocalDateTime.now());
                return app;
            });

            BookingApplicationDto result = bookingApplicationService.createApplication(2L, request);

            // 500 / 2000 = 0.2500
            assertEquals(new BigDecimal("0.2500"), result.getAffordabilityRatio());
        }

        @Test
        @DisplayName("cannot apply for own apartment")
        void ownApartment_throws() {
            CreateBookingApplicationRequest request = CreateBookingApplicationRequest.builder()
                    .apartmentId(100L)
                    .preferredMoveInDate(LocalDate.of(2026, 4, 1))
                    .build();

            when(userRepository.findById(1L)).thenReturn(Optional.of(landlord));
            when(apartmentRepository.findById(100L)).thenReturn(Optional.of(apartment));

            assertThrows(IllegalArgumentException.class,
                    () -> bookingApplicationService.createApplication(1L, request));
        }
    }

    // ─── approveApplication ─────────────────────────────────────────

    @Nested
    @DisplayName("approveApplication")
    class ApproveTests {

        @Test
        @DisplayName("landlord can approve a SUBMITTED application")
        void landlordApproves() {
            BookingApplication app = BookingApplication.builder()
                    .id(20L)
                    .apartment(apartment)
                    .tenant(tenant)
                    .preferredMoveInDate(LocalDate.of(2026, 4, 1))
                    .status(BookingApplication.BookingApplicationStatus.SUBMITTED)
                    .documentUrls("[]")
                    .createdAt(LocalDateTime.now().minusDays(3))
                    .updatedAt(LocalDateTime.now().minusDays(3))
                    .build();

            when(bookingApplicationRepository.findById(20L)).thenReturn(Optional.of(app));
            when(bookingApplicationRepository.save(any())).thenAnswer(inv -> inv.getArgument(0));

            BookingApplicationDto result = bookingApplicationService.approveApplication(20L, 1L);

            assertEquals("APPROVED", result.getStatus());
            assertNotNull(result.getReviewedAt());
        }

        @Test
        @DisplayName("non-owner cannot approve")
        void stranger_throws() {
            BookingApplication app = BookingApplication.builder()
                    .id(20L)
                    .apartment(apartment)
                    .tenant(tenant)
                    .preferredMoveInDate(LocalDate.of(2026, 4, 1))
                    .status(BookingApplication.BookingApplicationStatus.SUBMITTED)
                    .documentUrls("[]")
                    .build();

            when(bookingApplicationRepository.findById(20L)).thenReturn(Optional.of(app));

            assertThrows(SecurityException.class,
                    () -> bookingApplicationService.approveApplication(20L, 999L));
        }

        @Test
        @DisplayName("already APPROVED application cannot be approved again")
        void alreadyApproved_throws() {
            BookingApplication app = BookingApplication.builder()
                    .id(20L)
                    .apartment(apartment)
                    .tenant(tenant)
                    .preferredMoveInDate(LocalDate.of(2026, 4, 1))
                    .status(BookingApplication.BookingApplicationStatus.APPROVED)
                    .documentUrls("[]")
                    .build();

            when(bookingApplicationRepository.findById(20L)).thenReturn(Optional.of(app));

            assertThrows(IllegalStateException.class,
                    () -> bookingApplicationService.approveApplication(20L, 1L));
        }
    }

    // ─── rejectApplication ──────────────────────────────────────────

    @Nested
    @DisplayName("rejectApplication")
    class RejectTests {

        @Test
        @DisplayName("landlord can reject with a reason")
        void landlordRejects() {
            BookingApplication app = BookingApplication.builder()
                    .id(30L)
                    .apartment(apartment)
                    .tenant(tenant)
                    .preferredMoveInDate(LocalDate.of(2026, 4, 1))
                    .status(BookingApplication.BookingApplicationStatus.SUBMITTED)
                    .documentUrls("[]")
                    .createdAt(LocalDateTime.now().minusDays(1))
                    .updatedAt(LocalDateTime.now().minusDays(1))
                    .build();

            when(bookingApplicationRepository.findById(30L)).thenReturn(Optional.of(app));
            when(bookingApplicationRepository.save(any())).thenAnswer(inv -> inv.getArgument(0));

            BookingApplicationDto result =
                    bookingApplicationService.rejectApplication(30L, 1L, "Apartment already rented");

            assertEquals("REJECTED", result.getStatus());
            assertEquals("Apartment already rented", result.getRejectionReason());
            assertNotNull(result.getReviewedAt());
        }
    }

    // ─── withdrawApplication ────────────────────────────────────────

    @Nested
    @DisplayName("withdrawApplication")
    class WithdrawTests {

        @Test
        @DisplayName("tenant can withdraw a SUBMITTED application")
        void tenantWithdraws() {
            BookingApplication app = BookingApplication.builder()
                    .id(40L)
                    .apartment(apartment)
                    .tenant(tenant)
                    .preferredMoveInDate(LocalDate.of(2026, 4, 1))
                    .status(BookingApplication.BookingApplicationStatus.SUBMITTED)
                    .documentUrls("[]")
                    .build();

            when(bookingApplicationRepository.findById(40L)).thenReturn(Optional.of(app));
            when(bookingApplicationRepository.save(any())).thenAnswer(inv -> inv.getArgument(0));

            assertDoesNotThrow(() -> bookingApplicationService.withdrawApplication(40L, 2L));
            assertEquals(BookingApplication.BookingApplicationStatus.WITHDRAWN, app.getStatus());
        }

        @Test
        @DisplayName("non-owner tenant cannot withdraw someone else's application")
        void stranger_throws() {
            BookingApplication app = BookingApplication.builder()
                    .id(40L)
                    .apartment(apartment)
                    .tenant(tenant)
                    .preferredMoveInDate(LocalDate.of(2026, 4, 1))
                    .status(BookingApplication.BookingApplicationStatus.SUBMITTED)
                    .documentUrls("[]")
                    .build();

            when(bookingApplicationRepository.findById(40L)).thenReturn(Optional.of(app));

            assertThrows(SecurityException.class,
                    () -> bookingApplicationService.withdrawApplication(40L, 999L));
        }

        @Test
        @DisplayName("APPROVED application cannot be withdrawn")
        void approved_throws() {
            BookingApplication app = BookingApplication.builder()
                    .id(40L)
                    .apartment(apartment)
                    .tenant(tenant)
                    .preferredMoveInDate(LocalDate.of(2026, 4, 1))
                    .status(BookingApplication.BookingApplicationStatus.APPROVED)
                    .documentUrls("[]")
                    .build();

            when(bookingApplicationRepository.findById(40L)).thenReturn(Optional.of(app));

            assertThrows(IllegalStateException.class,
                    () -> bookingApplicationService.withdrawApplication(40L, 2L));
        }

        @Test
        @DisplayName("non-existent application throws")
        void notFound_throws() {
            when(bookingApplicationRepository.findById(999L)).thenReturn(Optional.empty());

            assertThrows(IllegalArgumentException.class,
                    () -> bookingApplicationService.withdrawApplication(999L, 2L));
        }
    }

    // ─── getApplicationById ─────────────────────────────────────────

    @Nested
    @DisplayName("getApplicationById")
    class GetByIdTests {

        @Test
        @DisplayName("tenant can view own application")
        void tenantViewsOwn() {
            BookingApplication app = BookingApplication.builder()
                    .id(50L)
                    .apartment(apartment)
                    .tenant(tenant)
                    .preferredMoveInDate(LocalDate.of(2026, 4, 1))
                    .status(BookingApplication.BookingApplicationStatus.SUBMITTED)
                    .documentUrls("[\"https://example.com/doc.pdf\"]")
                    .createdAt(LocalDateTime.now())
                    .updatedAt(LocalDateTime.now())
                    .build();

            when(bookingApplicationRepository.findById(50L)).thenReturn(Optional.of(app));
            when(userRepository.findById(2L)).thenReturn(Optional.of(tenant));

            BookingApplicationDto result = bookingApplicationService.getApplicationById(50L, 2L);

            assertNotNull(result);
            assertEquals(50L, result.getId());
            assertEquals("SUBMITTED", result.getStatus());
            assertEquals(List.of("https://example.com/doc.pdf"), result.getDocumentUrls());
        }

        @Test
        @DisplayName("unauthorized user cannot view")
        void unauthorizedUser_throws() {
            User stranger = User.builder().id(999L).role(User.UserRole.TENANT).build();
            BookingApplication app = BookingApplication.builder()
                    .id(50L)
                    .apartment(apartment)
                    .tenant(tenant)
                    .preferredMoveInDate(LocalDate.of(2026, 4, 1))
                    .status(BookingApplication.BookingApplicationStatus.SUBMITTED)
                    .documentUrls("[]")
                    .build();

            when(bookingApplicationRepository.findById(50L)).thenReturn(Optional.of(app));
            when(userRepository.findById(999L)).thenReturn(Optional.of(stranger));

            assertThrows(SecurityException.class,
                    () -> bookingApplicationService.getApplicationById(50L, 999L));
        }
    }
}
