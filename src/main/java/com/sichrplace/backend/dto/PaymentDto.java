package com.sichrplace.backend.dto;

import com.sichrplace.backend.model.Payment;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class PaymentDto {

    private Long id;
    private Long bookingId;
    private Long payerId;
    private String payerName;
    private BigDecimal grossAmount;
    private BigDecimal netAmount;
    private String currency;
    private String paymentType;
    private String paymentMethod;
    private String stripePaymentIntentId;
    private String paypalOrderId;
    private String transactionId;
    private String status;
    private LocalDateTime paidAt;
    private LocalDateTime refundedAt;
    private String failureReason;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

    public static PaymentDto fromEntity(Payment payment) {
        String payerName = payment.getPayer().getFirstName()
                + " " + payment.getPayer().getLastName();

        return PaymentDto.builder()
                .id(payment.getId())
                .bookingId(payment.getBooking().getId())
                .payerId(payment.getPayer().getId())
                .payerName(payerName)
                .grossAmount(payment.getGrossAmount())
                .netAmount(payment.getNetAmount())
                .currency(payment.getCurrency())
                .paymentType(payment.getPaymentType().name())
                .paymentMethod(payment.getPaymentMethod().name())
                .stripePaymentIntentId(payment.getStripePaymentIntentId())
                .paypalOrderId(payment.getPaypalOrderId())
                .transactionId(payment.getTransactionId())
                .status(payment.getStatus().name())
                .paidAt(payment.getPaidAt())
                .refundedAt(payment.getRefundedAt())
                .failureReason(payment.getFailureReason())
                .createdAt(payment.getCreatedAt())
                .updatedAt(payment.getUpdatedAt())
                .build();
    }
}
