package com.sichrplace.backend;

import com.sichrplace.backend.dto.*;
import com.sichrplace.backend.model.*;
import com.sichrplace.backend.repository.*;
import com.sichrplace.backend.service.*;
import org.junit.jupiter.api.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.data.domain.PageRequest;
import org.springframework.test.context.ActiveProfiles;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

import static org.junit.jupiter.api.Assertions.*;

/**
 * End-to-end integration test covering the full SichrPlace user journey:
 *
 *   1. Register users (landlord + tenant)
 *   2. Create apartment listing
 *   3. Schedule viewing request
 *   4. Submit booking application
 *   5. Approve booking
 *   6. Create & complete payment
 *   7. Submit review
 *   8. Toggle favorite
 *   9. Start conversation + send message
 *  10. Verify notifications accumulated
 *
 * Uses H2 in-memory with create-drop (test profile), no mocks.
 */
@SpringBootTest
@ActiveProfiles("test")
@DisplayName("User Journey — Full Happy Path (Integration)")
@TestMethodOrder(MethodOrderer.OrderAnnotation.class)
@TestInstance(TestInstance.Lifecycle.PER_CLASS)
class UserJourneyIntegrationTest {

    // ── Repositories (for direct setup / assertions) ─────────────────
    @Autowired private UserRepository userRepository;
    @Autowired private ApartmentRepository apartmentRepository;
    @Autowired private NotificationRepository notificationRepository;
    @Autowired private FavoriteRepository favoriteRepository;

    // ── Services under test ──────────────────────────────────────────
    @Autowired private ViewingRequestService viewingRequestService;
    @Autowired private BookingApplicationService bookingApplicationService;
    @Autowired private PaymentService paymentService;
    @Autowired private ReviewService reviewService;
    @Autowired private FavoriteService favoriteService;
    @Autowired private ConversationService conversationService;
    @Autowired private NotificationService notificationService;

    // ── Shared state across ordered tests ────────────────────────────
    private Long landlordId;
    private Long tenantId;
    private Long apartmentId;
    private Long viewingRequestId;
    private Long bookingApplicationId;
    private Long paymentId;

    // ─────────────────────────────────────────────────────────────────
    // Step 1: Seed users + apartment directly via repositories
    // ─────────────────────────────────────────────────────────────────

    @Test
    @Order(1)
    @DisplayName("Step 1 — Seed landlord, tenant, and apartment")
    void seedData() {
        User landlord = userRepository.save(User.builder()
                .email("landlord-journey@test.com")
                .passwordHash("$2a$10$hashedpassword")
                .firstName("Laura").lastName("Landlord")
                .role(User.UserRole.LANDLORD)
                .country("DE")
                .isActive(true)
                .build());
        landlordId = landlord.getId();

        User tenant = userRepository.save(User.builder()
                .email("tenant-journey@test.com")
                .passwordHash("$2a$10$hashedpassword")
                .firstName("Tim").lastName("Tenant")
                .role(User.UserRole.TENANT)
                .country("DE")
                .isActive(true)
                .build());
        tenantId = tenant.getId();

        Apartment apt = apartmentRepository.save(Apartment.builder()
                .owner(landlord)
                .title("Journey Test Flat")
                .streetName("Pontstraße").houseNumber("10")
                .city("Aachen").postalCode("52062").country("DE")
                .rooms(3).size(new BigDecimal("75.00"))
                .coldRent(new BigDecimal("600.00"))
                .warmUtilities(new BigDecimal("80.00"))
                .coldUtilities(new BigDecimal("40.00"))
                .totalRent(new BigDecimal("720.00"))
                .deposit(new BigDecimal("1200.00"))
                .availableFromAt(Instant.now())
                .status(Apartment.ApartmentStatus.AVAILABLE)
                .build());
        apartmentId = apt.getId();

        assertNotNull(landlordId);
        assertNotNull(tenantId);
        assertNotNull(apartmentId);
    }

    // ─────────────────────────────────────────────────────────────────
    // Step 2: Create viewing request
    // ─────────────────────────────────────────────────────────────────

    @Test
    @Order(2)
    @DisplayName("Step 2 — Tenant schedules a viewing request")
    void createViewingRequest() {
        ViewingRequestDto dto = viewingRequestService.createViewingRequest(tenantId,
                CreateViewingRequestRequest.builder()
                        .apartmentId(apartmentId)
                        .proposedDateTime(LocalDateTime.now().plusDays(3))
                        .message("I'd love to see the flat!")
                        .build());

        assertNotNull(dto.getId());
        assertEquals("PENDING", dto.getStatus());
        viewingRequestId = dto.getId();
    }

    // ─────────────────────────────────────────────────────────────────
    // Step 3: Landlord confirms viewing request
    // ─────────────────────────────────────────────────────────────────

    @Test
    @Order(3)
    @DisplayName("Step 3 — Landlord confirms the viewing request")
    void confirmViewingRequest() {
        ViewingRequestDto dto = viewingRequestService.confirmViewingRequest(viewingRequestId, landlordId);
        assertEquals("CONFIRMED", dto.getStatus());
    }

    // ─────────────────────────────────────────────────────────────────
    // Step 4: Tenant submits a booking application
    // ─────────────────────────────────────────────────────────────────

    @Test
    @Order(4)
    @DisplayName("Step 4 — Tenant submits a booking application")
    void submitBookingApplication() {
        BookingApplicationDto dto = bookingApplicationService.createApplication(tenantId,
                CreateBookingApplicationRequest.builder()
                        .apartmentId(apartmentId)
                        .preferredMoveInDate(LocalDate.now().plusMonths(1))
                        .preferredMoveOutDate(LocalDate.now().plusMonths(13))
                        .reason("Close to work")
                        .occupation("Developer")
                        .monthlyIncome(new BigDecimal("4000.00"))
                        .netMonthlyIncome(new BigDecimal("3200.00"))
                        .build());

        assertNotNull(dto.getId());
        assertEquals("SUBMITTED", dto.getStatus());
        assertNotNull(dto.getAffordabilityRatio());
        bookingApplicationId = dto.getId();
    }

    // ─────────────────────────────────────────────────────────────────
    // Step 4b: Duplicate active application is rejected
    // ─────────────────────────────────────────────────────────────────

    @Test
    @Order(5)
    @DisplayName("Step 4b — Duplicate active application is rejected")
    void duplicateApplicationRejected() {
        assertThrows(IllegalStateException.class, () ->
                bookingApplicationService.createApplication(tenantId,
                        CreateBookingApplicationRequest.builder()
                                .apartmentId(apartmentId)
                                .preferredMoveInDate(LocalDate.now().plusMonths(2))
                                .build()));
    }

    // ─────────────────────────────────────────────────────────────────
    // Step 5: Landlord approves booking
    // ─────────────────────────────────────────────────────────────────

    @Test
    @Order(6)
    @DisplayName("Step 5 — Landlord approves the booking application")
    void approveBooking() {
        BookingApplicationDto dto = bookingApplicationService.approveApplication(
                bookingApplicationId, landlordId);
        assertEquals("APPROVED", dto.getStatus());
        assertNotNull(dto.getReviewedAt());
    }

    // ─────────────────────────────────────────────────────────────────
    // Step 6: Tenant creates & completes a deposit payment
    // ─────────────────────────────────────────────────────────────────

    @Test
    @Order(7)
    @DisplayName("Step 6 — Tenant creates a deposit payment")
    void createPayment() {
        PaymentDto dto = paymentService.createPayment(tenantId,
                CreatePaymentRequest.builder()
                        .bookingId(bookingApplicationId)
                        .grossAmount(new BigDecimal("1200.00"))
                        .paymentType("DEPOSIT")
                        .paymentMethod("STRIPE")
                        .build());

        assertNotNull(dto.getId());
        assertEquals("PENDING", dto.getStatus());
        assertEquals("DEPOSIT", dto.getPaymentType());
        assertTrue(dto.getNetAmount().compareTo(dto.getGrossAmount()) < 0); // fee deducted
        paymentId = dto.getId();
    }

    @Test
    @Order(8)
    @DisplayName("Step 6b — Payment transitions to COMPLETED")
    void completePayment() {
        PaymentDto processing = paymentService.markProcessing(paymentId, "pi_test_123");
        assertEquals("PROCESSING", processing.getStatus());

        PaymentDto completed = paymentService.markCompleted(paymentId, "txn_test_456");
        assertEquals("COMPLETED", completed.getStatus());
        assertNotNull(completed.getPaidAt());
    }

    @Test
    @Order(9)
    @DisplayName("Step 6c — Duplicate COMPLETED deposit is rejected")
    void duplicateDepositRejected() {
        assertThrows(IllegalStateException.class, () ->
                paymentService.createPayment(tenantId,
                        CreatePaymentRequest.builder()
                                .bookingId(bookingApplicationId)
                                .grossAmount(new BigDecimal("1200.00"))
                                .paymentType("DEPOSIT")
                                .paymentMethod("STRIPE")
                                .build()));
    }

    // ─────────────────────────────────────────────────────────────────
    // Step 7: Tenant writes a verified review
    // ─────────────────────────────────────────────────────────────────

    @Test
    @Order(10)
    @DisplayName("Step 7 — Tenant submits a verified review")
    void createReview() {
        ReviewDto dto = reviewService.createReview(tenantId, apartmentId,
                CreateReviewRequest.builder()
                        .bookingId(bookingApplicationId)
                        .rating(5)
                        .title("Great flat!")
                        .content("Loved the location and the landlord was very responsive.")
                        .cleanliness(5).accuracy(4)
                        .communication(5).location(5).valueForMoney(4)
                        .build());

        assertNotNull(dto.getId());
        assertTrue(dto.getIsVerifiedTenant());
        assertEquals(5, dto.getRating());
    }

    @Test
    @Order(11)
    @DisplayName("Step 7b — Duplicate review for same booking is rejected")
    void duplicateReviewRejected() {
        // Same apartment + reviewer → rejected by existsByApartmentIdAndReviewerId
        assertThrows(IllegalStateException.class, () ->
                reviewService.createReview(tenantId, apartmentId,
                        CreateReviewRequest.builder()
                                .bookingId(bookingApplicationId)
                                .rating(4)
                                .title("Another one")
                                .content("Should not be allowed to post a second review.")
                                .build()));
    }

    // ─────────────────────────────────────────────────────────────────
    // Step 8: Toggle favorite
    // ─────────────────────────────────────────────────────────────────

    @Test
    @Order(12)
    @DisplayName("Step 8 — Tenant toggles apartment as favorite")
    void toggleFavorite() {
        boolean added = favoriteService.toggleFavorite(tenantId, apartmentId);
        assertTrue(added);
        assertEquals(1, favoriteRepository.countByUserId(tenantId));

        boolean removed = favoriteService.toggleFavorite(tenantId, apartmentId);
        assertFalse(removed);
        assertEquals(0, favoriteRepository.countByUserId(tenantId));

        // Re-add for final state
        favoriteService.toggleFavorite(tenantId, apartmentId);
    }

    // ─────────────────────────────────────────────────────────────────
    // Step 9: Conversation + messaging
    // ─────────────────────────────────────────────────────────────────

    @Test
    @Order(13)
    @DisplayName("Step 9 — Tenant starts a conversation with the landlord")
    void createConversationAndMessage() {
        ConversationDto conv = conversationService.createOrGetConversation(tenantId,
                CreateConversationRequest.builder()
                        .landlordId(landlordId)
                        .apartmentId(apartmentId)
                        .initialMessage("Hi, when can I move in?")
                        .build());

        assertNotNull(conv.getId());
        assertEquals(tenantId, conv.getTenantId());
        assertEquals(landlordId, conv.getLandlordId());

        // Landlord replies
        MessageDto reply = conversationService.sendMessage(landlordId, conv.getId(),
                SendMessageRequest.builder()
                        .content("Available from next month!")
                        .build());

        assertNotNull(reply.getId());
        assertEquals("Available from next month!", reply.getContent());
    }

    // ─────────────────────────────────────────────────────────────────
    // Step 10: Verify notifications accumulated
    // ─────────────────────────────────────────────────────────────────

    @Test
    @Order(14)
    @DisplayName("Step 10 — Notifications accumulated for both users")
    void verifyNotifications() {
        // Landlord should have notifications for: viewing request, conversation message
        List<NotificationDto> landlordNotifs = notificationService.getNotificationsForUser(landlordId);
        assertFalse(landlordNotifs.isEmpty(), "Landlord should have at least 1 notification");

        // Tenant should have notifications for: landlord's reply message, review notification
        List<NotificationDto> tenantNotifs = notificationService.getNotificationsForUser(tenantId);
        assertFalse(tenantNotifs.isEmpty(), "Tenant should have at least 1 notification");
    }

    // ─────────────────────────────────────────────────────────────────
    // Step 11: Cross-domain invariant assertions
    // ─────────────────────────────────────────────────────────────────

    @Test
    @Order(15)
    @DisplayName("Step 11 — Cross-domain invariant checks")
    void crossDomainInvariants() {
        // Cannot apply for a non-AVAILABLE apartment (simulate by checking service behavior)
        // The apartment is still AVAILABLE, so let's verify our new invariants work:

        // Booking for own apartment → throws
        assertThrows(IllegalArgumentException.class, () ->
                bookingApplicationService.createApplication(landlordId,
                        CreateBookingApplicationRequest.builder()
                                .apartmentId(apartmentId)
                                .preferredMoveInDate(LocalDate.now().plusMonths(1))
                                .build()));

        // Payment for non-APPROVED booking is not possible
        // (the existing booking is APPROVED, so create a new SUBMITTED one with a new tenant)
        User tenant2 = userRepository.save(User.builder()
                .email("tenant2-journey@test.com")
                .passwordHash("$2a$10$hashedpassword")
                .firstName("Tina").lastName("Tenant2")
                .role(User.UserRole.TENANT)
                .country("DE")
                .isActive(true)
                .build());

        BookingApplicationDto submitted = bookingApplicationService.createApplication(tenant2.getId(),
                CreateBookingApplicationRequest.builder()
                        .apartmentId(apartmentId)
                        .preferredMoveInDate(LocalDate.now().plusMonths(2))
                        .build());
        assertEquals("SUBMITTED", submitted.getStatus());

        assertThrows(IllegalStateException.class, () ->
                paymentService.createPayment(tenant2.getId(),
                        CreatePaymentRequest.builder()
                                .bookingId(submitted.getId())
                                .grossAmount(new BigDecimal("500.00"))
                                .paymentType("FIRST_MONTH_RENT")
                                .paymentMethod("PAYPAL")
                                .build()));

        // Review: cannot review own apartment
        assertThrows(IllegalStateException.class, () ->
                reviewService.createReview(landlordId, apartmentId,
                        CreateReviewRequest.builder()
                                .rating(5).title("Self review")
                                .content("Trying to review my own place, should fail.")
                                .build()));

        // Conversation: landlord must match apartment owner
        assertThrows(IllegalArgumentException.class, () ->
                conversationService.createOrGetConversation(tenantId,
                        CreateConversationRequest.builder()
                                .landlordId(tenant2.getId()) // not the real landlord
                                .apartmentId(apartmentId)
                                .build()));
    }
}
