package com.sichrplace.backend.service;

import com.sichrplace.backend.dto.CreatePaymentRequest;
import com.sichrplace.backend.dto.PaymentDto;
import com.sichrplace.backend.model.Apartment;
import com.sichrplace.backend.model.BookingApplication;
import com.sichrplace.backend.model.Payment;
import com.sichrplace.backend.model.User;
import com.sichrplace.backend.repository.BookingApplicationRepository;
import com.sichrplace.backend.repository.PaymentRepository;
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
@DisplayName("PaymentService — Create, State Transitions, Authorization")
class PaymentServiceTest {

    @Mock private PaymentRepository paymentRepository;
    @Mock private BookingApplicationRepository bookingApplicationRepository;
    @Mock private UserRepository userRepository;

    @InjectMocks private PaymentServiceImpl paymentService;

    private User landlord;
    private User tenant;
    private User admin;
    private Apartment apartment;
    private BookingApplication approvedBooking;

    @BeforeEach
    void setUp() {
        landlord = User.builder()
                .id(1L).email("landlord@example.com").passwordHash("hashed")
                .firstName("Land").lastName("Lord")
                .role(User.UserRole.LANDLORD).isActive(true).build();

        tenant = User.builder()
                .id(2L).email("tenant@example.com").passwordHash("hashed")
                .firstName("Ten").lastName("Ant")
                .role(User.UserRole.TENANT).isActive(true).build();

        admin = User.builder()
                .id(99L).email("admin@example.com").passwordHash("hashed")
                .firstName("Ad").lastName("Min")
                .role(User.UserRole.ADMIN).isActive(true).build();

        apartment = Apartment.builder()
                .id(100L).owner(landlord).title("Test Wohnung")
                .streetName("Teststraße").houseNumber("1").postalCode("52062").country("DE")
                .city("Aachen").rooms(2).size(new BigDecimal("50"))
                .coldRent(new BigDecimal("500")).warmUtilities(BigDecimal.ZERO)
                .coldUtilities(BigDecimal.ZERO).totalRent(new BigDecimal("500"))
                .deposit(new BigDecimal("1000")).availableFromAt(Instant.now())
                .status(Apartment.ApartmentStatus.AVAILABLE).build();

        approvedBooking = BookingApplication.builder()
                .id(10L).apartment(apartment).tenant(tenant)
                .preferredMoveInDate(LocalDate.of(2026, 3, 1))
                .reason("Study semester").habits("Non-smoker")
                .occupation("Student").monthlyIncome(new BigDecimal("1200"))
                .netMonthlyIncome(new BigDecimal("1200")).payer("SELF")
                .status(BookingApplication.BookingApplicationStatus.APPROVED)
                .build();
    }

    // ── helpers ──────────────────────────────────────────────────────

    private CreatePaymentRequest depositRequest() {
        return CreatePaymentRequest.builder()
                .bookingId(10L)
                .grossAmount(new BigDecimal("1000.00"))
                .currency("EUR")
                .paymentType("DEPOSIT")
                .paymentMethod("STRIPE")
                .build();
    }

    private Payment pendingPayment() {
        return Payment.builder()
                .id(1L).booking(approvedBooking).payer(tenant)
                .grossAmount(new BigDecimal("1000.00"))
                .netAmount(new BigDecimal("971.00"))
                .currency("EUR")
                .paymentType(Payment.PaymentType.DEPOSIT)
                .paymentMethod(Payment.PaymentMethod.STRIPE)
                .status(Payment.PaymentStatus.PENDING)
                .createdAt(LocalDateTime.now()).updatedAt(LocalDateTime.now())
                .build();
    }

    private Payment completedPayment() {
        Payment p = pendingPayment();
        p.setStatus(Payment.PaymentStatus.COMPLETED);
        p.setTransactionId("txn_123");
        p.setPaidAt(LocalDateTime.now());
        return p;
    }

    // ── createPayment ────────────────────────────────────────────────

    @Nested
    @DisplayName("createPayment")
    class CreatePayment {

        @Test
        @DisplayName("creates payment with fee deduction for APPROVED booking")
        void happyPath() {
            when(userRepository.findById(2L)).thenReturn(Optional.of(tenant));
            when(bookingApplicationRepository.findById(10L)).thenReturn(Optional.of(approvedBooking));
            when(paymentRepository.existsByBookingIdAndPaymentTypeAndStatus(
                    eq(10L), eq(Payment.PaymentType.DEPOSIT), eq(Payment.PaymentStatus.COMPLETED)))
                    .thenReturn(false);
            when(paymentRepository.save(any(Payment.class)))
                    .thenAnswer(inv -> {
                        Payment p = inv.getArgument(0);
                        p.setId(1L);
                        return p;
                    });

            PaymentDto result = paymentService.createPayment(2L, depositRequest());

            assertNotNull(result);
            assertEquals(1L, result.getId());
            assertEquals("PENDING", result.getStatus());
            assertEquals("DEPOSIT", result.getPaymentType());
            // grossAmount 1000 − 2.9 % = 971.00
            assertEquals(new BigDecimal("971.00"), result.getNetAmount());
            verify(paymentRepository).save(any(Payment.class));
        }

        @Test
        @DisplayName("rejects payment when booking is not APPROVED")
        void bookingNotApproved() {
            approvedBooking.setStatus(BookingApplication.BookingApplicationStatus.SUBMITTED);
            when(userRepository.findById(2L)).thenReturn(Optional.of(tenant));
            when(bookingApplicationRepository.findById(10L)).thenReturn(Optional.of(approvedBooking));

            assertThrows(IllegalStateException.class,
                    () -> paymentService.createPayment(2L, depositRequest()));
            verify(paymentRepository, never()).save(any());
        }

        @Test
        @DisplayName("rejects payment when user is not the booking tenant")
        void notBookingTenant() {
            when(userRepository.findById(99L)).thenReturn(Optional.of(admin));
            when(bookingApplicationRepository.findById(10L)).thenReturn(Optional.of(approvedBooking));

            assertThrows(SecurityException.class,
                    () -> paymentService.createPayment(99L, depositRequest()));
            verify(paymentRepository, never()).save(any());
        }
    }

    // ── getPaymentById ───────────────────────────────────────────────

    @Nested
    @DisplayName("getPaymentById")
    class GetById {

        @Test
        @DisplayName("returns payment when requested by the payer")
        void payerAccess() {
            Payment payment = pendingPayment();
            when(paymentRepository.findById(1L)).thenReturn(Optional.of(payment));
            when(userRepository.findById(2L)).thenReturn(Optional.of(tenant));

            PaymentDto result = paymentService.getPaymentById(1L, 2L);
            assertEquals(1L, result.getId());
        }

        @Test
        @DisplayName("returns payment when requested by the landlord")
        void landlordAccess() {
            Payment payment = pendingPayment();
            when(paymentRepository.findById(1L)).thenReturn(Optional.of(payment));
            when(userRepository.findById(1L)).thenReturn(Optional.of(landlord));

            PaymentDto result = paymentService.getPaymentById(1L, 1L);
            assertEquals(1L, result.getId());
        }

        @Test
        @DisplayName("rejects access for unrelated user")
        void unrelatedUserDenied() {
            Payment payment = pendingPayment();
            User other = User.builder().id(50L).email("other@example.com").passwordHash("h")
                    .firstName("O").lastName("Ther").role(User.UserRole.TENANT).isActive(true).build();
            when(paymentRepository.findById(1L)).thenReturn(Optional.of(payment));
            when(userRepository.findById(50L)).thenReturn(Optional.of(other));

            assertThrows(SecurityException.class,
                    () -> paymentService.getPaymentById(1L, 50L));
        }
    }

    // ── State transitions ────────────────────────────────────────────

    @Nested
    @DisplayName("State transitions")
    class StateTransitions {

        @Test
        @DisplayName("PENDING → PROCESSING (Stripe)")
        void pendingToProcessingStripe() {
            Payment payment = pendingPayment();
            when(paymentRepository.findById(1L)).thenReturn(Optional.of(payment));
            when(paymentRepository.save(any())).thenAnswer(inv -> inv.getArgument(0));

            PaymentDto result = paymentService.markProcessing(1L, "pi_test_123");

            assertEquals("PROCESSING", result.getStatus());
            assertEquals("pi_test_123", result.getStripePaymentIntentId());
        }

        @Test
        @DisplayName("PENDING → PROCESSING (PayPal)")
        void pendingToProcessingPayPal() {
            Payment payment = pendingPayment();
            payment.setPaymentMethod(Payment.PaymentMethod.PAYPAL);
            when(paymentRepository.findById(1L)).thenReturn(Optional.of(payment));
            when(paymentRepository.save(any())).thenAnswer(inv -> inv.getArgument(0));

            PaymentDto result = paymentService.markProcessing(1L, "pp_order_456");

            assertEquals("PROCESSING", result.getStatus());
            assertEquals("pp_order_456", result.getPaypalOrderId());
        }

        @Test
        @DisplayName("PROCESSING → COMPLETED sets transactionId and paidAt")
        void processingToCompleted() {
            Payment payment = pendingPayment();
            payment.setStatus(Payment.PaymentStatus.PROCESSING);
            when(paymentRepository.findById(1L)).thenReturn(Optional.of(payment));
            when(paymentRepository.save(any())).thenAnswer(inv -> inv.getArgument(0));

            PaymentDto result = paymentService.markCompleted(1L, "txn_abc");

            assertEquals("COMPLETED", result.getStatus());
            assertEquals("txn_abc", result.getTransactionId());
            assertNotNull(result.getPaidAt());
        }

        @Test
        @DisplayName("COMPLETED → COMPLETED is rejected")
        void completedToCompletedFails() {
            Payment payment = completedPayment();
            when(paymentRepository.findById(1L)).thenReturn(Optional.of(payment));

            assertThrows(IllegalStateException.class,
                    () -> paymentService.markCompleted(1L, "txn_dup"));
        }

        @Test
        @DisplayName("PENDING → FAILED sets failureReason")
        void pendingToFailed() {
            Payment payment = pendingPayment();
            when(paymentRepository.findById(1L)).thenReturn(Optional.of(payment));
            when(paymentRepository.save(any())).thenAnswer(inv -> inv.getArgument(0));

            PaymentDto result = paymentService.markFailed(1L, "Insufficient funds");

            assertEquals("FAILED", result.getStatus());
            assertEquals("Insufficient funds", result.getFailureReason());
        }

        @Test
        @DisplayName("FAILED → PROCESSING is rejected")
        void failedToProcessingFails() {
            Payment payment = pendingPayment();
            payment.setStatus(Payment.PaymentStatus.FAILED);
            when(paymentRepository.findById(1L)).thenReturn(Optional.of(payment));

            assertThrows(IllegalStateException.class,
                    () -> paymentService.markProcessing(1L, "pi_retry"));
        }
    }

    // ── refundPayment ────────────────────────────────────────────────

    @Nested
    @DisplayName("refundPayment")
    class RefundPayment {

        @Test
        @DisplayName("landlord can refund a COMPLETED payment")
        void landlordRefund() {
            Payment payment = completedPayment();
            when(paymentRepository.findById(1L)).thenReturn(Optional.of(payment));
            when(userRepository.findById(1L)).thenReturn(Optional.of(landlord));
            when(paymentRepository.save(any())).thenAnswer(inv -> inv.getArgument(0));

            PaymentDto result = paymentService.refundPayment(1L, 1L);

            assertEquals("REFUNDED", result.getStatus());
            assertNotNull(result.getRefundedAt());
        }

        @Test
        @DisplayName("admin can refund a COMPLETED payment")
        void adminRefund() {
            Payment payment = completedPayment();
            when(paymentRepository.findById(1L)).thenReturn(Optional.of(payment));
            when(userRepository.findById(99L)).thenReturn(Optional.of(admin));
            when(paymentRepository.save(any())).thenAnswer(inv -> inv.getArgument(0));

            PaymentDto result = paymentService.refundPayment(1L, 99L);

            assertEquals("REFUNDED", result.getStatus());
        }

        @Test
        @DisplayName("tenant cannot refund a payment")
        void tenantRefundDenied() {
            Payment payment = completedPayment();
            when(paymentRepository.findById(1L)).thenReturn(Optional.of(payment));
            when(userRepository.findById(2L)).thenReturn(Optional.of(tenant));

            assertThrows(SecurityException.class,
                    () -> paymentService.refundPayment(1L, 2L));
        }

        @Test
        @DisplayName("PENDING payment cannot be refunded")
        void pendingRefundFails() {
            Payment payment = pendingPayment();
            when(paymentRepository.findById(1L)).thenReturn(Optional.of(payment));
            when(userRepository.findById(1L)).thenReturn(Optional.of(landlord));

            assertThrows(IllegalStateException.class,
                    () -> paymentService.refundPayment(1L, 1L));
        }
    }
}
