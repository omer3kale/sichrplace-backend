package com.sichrplace.backend.service;

import com.sichrplace.backend.dto.CreatePaymentRequest;
import com.sichrplace.backend.dto.PaymentDto;

import java.util.List;

public interface PaymentService {

    /** Create a PENDING payment for an approved booking. */
    PaymentDto createPayment(Long payerId, CreatePaymentRequest request);

    /** Retrieve a payment by ID (payer, landlord, or admin). */
    PaymentDto getPaymentById(Long id, Long userId);

    /** All payments for a specific booking (tenant or landlord). */
    List<PaymentDto> getPaymentsByBooking(Long bookingId, Long userId);

    /** All payments made by a specific tenant (their payment history). */
    List<PaymentDto> getPaymentsByPayer(Long payerId);

    /** All payments received by a landlord (payout overview). */
    List<PaymentDto> getPaymentsByLandlord(Long landlordId);

    /** Mark a payment as PROCESSING (e.g. Stripe/PayPal redirect initiated). */
    PaymentDto markProcessing(Long id, String providerReference);

    /** Mark a payment as COMPLETED (webhook confirmation). */
    PaymentDto markCompleted(Long id, String transactionId);

    /** Mark a payment as FAILED (webhook failure). */
    PaymentDto markFailed(Long id, String failureReason);

    /** Refund a COMPLETED payment. */
    PaymentDto refundPayment(Long id, Long userId);
}
