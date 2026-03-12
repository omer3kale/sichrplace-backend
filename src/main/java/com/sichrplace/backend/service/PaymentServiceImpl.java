package com.sichrplace.backend.service;

import com.sichrplace.backend.dto.CreatePaymentRequest;
import com.sichrplace.backend.dto.PaymentDto;
import com.sichrplace.backend.model.BookingApplication;
import com.sichrplace.backend.model.Payment;
import com.sichrplace.backend.model.User;
import com.sichrplace.backend.repository.BookingApplicationRepository;
import com.sichrplace.backend.repository.PaymentRepository;
import com.sichrplace.backend.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Slf4j
@Service
@RequiredArgsConstructor
@Transactional
public class PaymentServiceImpl implements PaymentService {

    private static final BigDecimal PLATFORM_FEE_RATE = new BigDecimal("0.029");

    private final PaymentRepository paymentRepository;
    private final BookingApplicationRepository bookingApplicationRepository;
    private final UserRepository userRepository;

    @Override
    public PaymentDto createPayment(Long payerId, CreatePaymentRequest request) {
        User payer = userRepository.findById(payerId)
                .orElseThrow(() -> new IllegalArgumentException("Payer not found"));

        BookingApplication booking = bookingApplicationRepository.findById(request.getBookingId())
                .orElseThrow(() -> new IllegalArgumentException("Booking application not found"));

        if (!booking.getTenant().getId().equals(payerId)) {
            throw new SecurityException("Only the booking tenant can initiate a payment");
        }

        if (booking.getStatus() != BookingApplication.BookingApplicationStatus.APPROVED) {
            throw new IllegalStateException("Payments can only be created for APPROVED bookings (current: "
                    + booking.getStatus() + ")");
        }

        Payment.PaymentType paymentType =
                Payment.PaymentType.valueOf(request.getPaymentType().toUpperCase());
        Payment.PaymentMethod paymentMethod =
                Payment.PaymentMethod.valueOf(request.getPaymentMethod().toUpperCase());

        // One-time payment types: prevent duplicate COMPLETED payments
        if ((paymentType == Payment.PaymentType.DEPOSIT
                || paymentType == Payment.PaymentType.FIRST_MONTH_RENT)
                && paymentRepository.existsByBookingIdAndPaymentTypeAndStatus(
                        booking.getId(), paymentType, Payment.PaymentStatus.COMPLETED)) {
            throw new IllegalStateException("A COMPLETED " + paymentType + " payment already exists for this booking");
        }

        BigDecimal grossAmount = request.getGrossAmount();
        BigDecimal netAmount = grossAmount.subtract(
                grossAmount.multiply(PLATFORM_FEE_RATE).setScale(2, RoundingMode.HALF_UP));

        Payment payment = Payment.builder()
                .booking(booking)
                .payer(payer)
                .grossAmount(grossAmount)
                .netAmount(netAmount)
                .currency(request.getCurrency() != null ? request.getCurrency() : "EUR")
                .paymentType(paymentType)
                .paymentMethod(paymentMethod)
                .status(Payment.PaymentStatus.PENDING)
                .build();

        payment = paymentRepository.save(payment);

        log.info("Payment created id={}, bookingId={}, payerId={}, grossAmount={}, type={}",
                payment.getId(), request.getBookingId(), payerId, grossAmount, paymentType);
        return PaymentDto.fromEntity(payment);
    }

    @Override
    @Transactional(readOnly = true)
    public PaymentDto getPaymentById(Long id, Long userId) {
        Payment payment = paymentRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Payment not found"));

        boolean isPayer = payment.getPayer().getId().equals(userId);
        boolean isLandlord = payment.getBooking().getApartment().getOwner().getId().equals(userId);
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new IllegalArgumentException("User not found"));
        boolean isAdmin = user.getRole() == User.UserRole.ADMIN;

        if (!isPayer && !isLandlord && !isAdmin) {
            throw new SecurityException("Not authorized to view this payment");
        }

        return PaymentDto.fromEntity(payment);
    }

    @Override
    @Transactional(readOnly = true)
    public List<PaymentDto> getPaymentsByBooking(Long bookingId, Long userId) {
        BookingApplication booking = bookingApplicationRepository.findById(bookingId)
                .orElseThrow(() -> new IllegalArgumentException("Booking application not found"));

        boolean isTenant = booking.getTenant().getId().equals(userId);
        boolean isLandlord = booking.getApartment().getOwner().getId().equals(userId);
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new IllegalArgumentException("User not found"));
        boolean isAdmin = user.getRole() == User.UserRole.ADMIN;

        if (!isTenant && !isLandlord && !isAdmin) {
            throw new SecurityException("Not authorized to view payments for this booking");
        }

        return paymentRepository.findByBookingId(bookingId)
                .stream()
                .map(PaymentDto::fromEntity)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public List<PaymentDto> getPaymentsByPayer(Long payerId) {
        return paymentRepository.findByPayerId(payerId)
                .stream()
                .map(PaymentDto::fromEntity)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public List<PaymentDto> getPaymentsByLandlord(Long landlordId) {
        return paymentRepository.findByLandlordId(landlordId)
                .stream()
                .map(PaymentDto::fromEntity)
                .collect(Collectors.toList());
    }

    @Override
    public PaymentDto markProcessing(Long id, String providerReference) {
        Payment payment = paymentRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Payment not found"));

        if (payment.getStatus() != Payment.PaymentStatus.PENDING) {
            throw new IllegalStateException("Only PENDING payments can be marked PROCESSING (current: "
                    + payment.getStatus() + ")");
        }

        payment.setStatus(Payment.PaymentStatus.PROCESSING);

        if (payment.getPaymentMethod() == Payment.PaymentMethod.STRIPE) {
            payment.setStripePaymentIntentId(providerReference);
        } else if (payment.getPaymentMethod() == Payment.PaymentMethod.PAYPAL) {
            payment.setPaypalOrderId(providerReference);
        }

        payment = paymentRepository.save(payment);

        log.info("Payment {} marked PROCESSING, providerRef={}", id, providerReference);
        return PaymentDto.fromEntity(payment);
    }

    @Override
    public PaymentDto markCompleted(Long id, String transactionId) {
        Payment payment = paymentRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Payment not found"));

        if (payment.getStatus() != Payment.PaymentStatus.PENDING
                && payment.getStatus() != Payment.PaymentStatus.PROCESSING) {
            throw new IllegalStateException("Only PENDING or PROCESSING payments can be completed (current: "
                    + payment.getStatus() + ")");
        }

        payment.setStatus(Payment.PaymentStatus.COMPLETED);
        payment.setTransactionId(transactionId);
        payment.setPaidAt(LocalDateTime.now());

        payment = paymentRepository.save(payment);

        log.info("Payment {} marked COMPLETED, txn={}", id, transactionId);
        return PaymentDto.fromEntity(payment);
    }

    @Override
    public PaymentDto markFailed(Long id, String failureReason) {
        Payment payment = paymentRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Payment not found"));

        if (payment.getStatus() != Payment.PaymentStatus.PENDING
                && payment.getStatus() != Payment.PaymentStatus.PROCESSING) {
            throw new IllegalStateException("Only PENDING or PROCESSING payments can fail (current: "
                    + payment.getStatus() + ")");
        }

        payment.setStatus(Payment.PaymentStatus.FAILED);
        payment.setFailureReason(failureReason);

        payment = paymentRepository.save(payment);

        log.info("Payment {} marked FAILED, reason={}", id, failureReason);
        return PaymentDto.fromEntity(payment);
    }

    @Override
    public PaymentDto refundPayment(Long id, Long userId) {
        Payment payment = paymentRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Payment not found"));

        boolean isLandlord = payment.getBooking().getApartment().getOwner().getId().equals(userId);
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new IllegalArgumentException("User not found"));
        boolean isAdmin = user.getRole() == User.UserRole.ADMIN;

        if (!isLandlord && !isAdmin) {
            throw new SecurityException("Only the landlord or an admin can issue refunds");
        }

        if (payment.getStatus() != Payment.PaymentStatus.COMPLETED) {
            throw new IllegalStateException("Only COMPLETED payments can be refunded (current: "
                    + payment.getStatus() + ")");
        }

        payment.setStatus(Payment.PaymentStatus.REFUNDED);
        payment.setRefundedAt(LocalDateTime.now());

        payment = paymentRepository.save(payment);

        log.info("Payment {} refunded by userId={}", id, userId);
        return PaymentDto.fromEntity(payment);
    }
}
