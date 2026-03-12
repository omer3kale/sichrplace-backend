package com.sichrplace.backend.controller;

import com.sichrplace.backend.dto.ApiErrorResponse;
import com.sichrplace.backend.dto.CreatePaymentRequest;
import com.sichrplace.backend.dto.PaymentDto;
import com.sichrplace.backend.service.PaymentService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/payments")
@RequiredArgsConstructor
@Tag(name = "Payments", description = "Payment operations for bookings")
@SecurityRequirement(name = "bearerAuth")
public class PaymentController {

    private final PaymentService paymentService;

    private Long getCurrentUserId() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        return (Long) auth.getPrincipal();
    }

    @PostMapping
    @PreAuthorize("hasRole('TENANT')")
    @Operation(summary = "Create a new payment for an approved booking")
    @ApiResponses({
            @ApiResponse(responseCode = "201", description = "Payment created"),
            @ApiResponse(responseCode = "400", description = "Validation error",
                    content = @Content(schema = @Schema(implementation = ApiErrorResponse.class))),
            @ApiResponse(responseCode = "409", description = "Booking not in APPROVED state",
                    content = @Content(schema = @Schema(implementation = ApiErrorResponse.class)))
    })
    public ResponseEntity<PaymentDto> createPayment(
            @Valid @RequestBody CreatePaymentRequest request) {
        PaymentDto response = paymentService.createPayment(getCurrentUserId(), request);
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @GetMapping("/{id}")
    @PreAuthorize("isAuthenticated()")
    @Operation(summary = "Get a payment by ID")
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Payment details"),
            @ApiResponse(responseCode = "403", description = "Not authorized",
                    content = @Content(schema = @Schema(implementation = ApiErrorResponse.class))),
            @ApiResponse(responseCode = "404", description = "Not found",
                    content = @Content(schema = @Schema(implementation = ApiErrorResponse.class)))
    })
    public ResponseEntity<PaymentDto> getPaymentById(@PathVariable Long id) {
        PaymentDto response = paymentService.getPaymentById(id, getCurrentUserId());
        return ResponseEntity.ok(response);
    }

    @GetMapping("/booking/{bookingId}")
    @PreAuthorize("isAuthenticated()")
    @Operation(summary = "Get all payments for a booking")
    public ResponseEntity<List<PaymentDto>> getPaymentsByBooking(@PathVariable Long bookingId) {
        List<PaymentDto> response =
                paymentService.getPaymentsByBooking(bookingId, getCurrentUserId());
        return ResponseEntity.ok(response);
    }

    @GetMapping("/my")
    @PreAuthorize("hasRole('TENANT')")
    @Operation(summary = "Get payment history for the current tenant")
    public ResponseEntity<List<PaymentDto>> getMyPayments() {
        List<PaymentDto> response = paymentService.getPaymentsByPayer(getCurrentUserId());
        return ResponseEntity.ok(response);
    }

    @GetMapping("/landlord")
    @PreAuthorize("hasRole('LANDLORD') or hasRole('ADMIN')")
    @Operation(summary = "Get all payments received as landlord (payout overview)")
    public ResponseEntity<List<PaymentDto>> getLandlordPayments() {
        List<PaymentDto> response = paymentService.getPaymentsByLandlord(getCurrentUserId());
        return ResponseEntity.ok(response);
    }

    @PutMapping("/{id}/processing")
    @PreAuthorize("hasRole('TENANT')")
    @Operation(summary = "Mark payment as PROCESSING (provider redirect initiated)")
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Payment marked processing"),
            @ApiResponse(responseCode = "409", description = "Invalid state transition",
                    content = @Content(schema = @Schema(implementation = ApiErrorResponse.class)))
    })
    public ResponseEntity<PaymentDto> markProcessing(
            @PathVariable Long id,
            @RequestParam String providerReference) {
        PaymentDto response = paymentService.markProcessing(id, providerReference);
        return ResponseEntity.ok(response);
    }

    @PutMapping("/{id}/completed")
    @PreAuthorize("isAuthenticated()")
    @Operation(summary = "Mark payment as COMPLETED (webhook confirmation)")
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Payment completed"),
            @ApiResponse(responseCode = "409", description = "Invalid state transition",
                    content = @Content(schema = @Schema(implementation = ApiErrorResponse.class)))
    })
    public ResponseEntity<PaymentDto> markCompleted(
            @PathVariable Long id,
            @RequestParam String transactionId) {
        PaymentDto response = paymentService.markCompleted(id, transactionId);
        return ResponseEntity.ok(response);
    }

    @PutMapping("/{id}/failed")
    @PreAuthorize("isAuthenticated()")
    @Operation(summary = "Mark payment as FAILED (webhook failure)")
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Payment marked failed"),
            @ApiResponse(responseCode = "409", description = "Invalid state transition",
                    content = @Content(schema = @Schema(implementation = ApiErrorResponse.class)))
    })
    public ResponseEntity<PaymentDto> markFailed(
            @PathVariable Long id,
            @RequestParam String failureReason) {
        PaymentDto response = paymentService.markFailed(id, failureReason);
        return ResponseEntity.ok(response);
    }

    @PutMapping("/{id}/refund")
    @PreAuthorize("hasRole('LANDLORD') or hasRole('ADMIN')")
    @Operation(summary = "Refund a completed payment")
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Payment refunded"),
            @ApiResponse(responseCode = "403", description = "Not authorized",
                    content = @Content(schema = @Schema(implementation = ApiErrorResponse.class))),
            @ApiResponse(responseCode = "409", description = "Payment not in COMPLETED state",
                    content = @Content(schema = @Schema(implementation = ApiErrorResponse.class)))
    })
    public ResponseEntity<PaymentDto> refundPayment(@PathVariable Long id) {
        PaymentDto response = paymentService.refundPayment(id, getCurrentUserId());
        return ResponseEntity.ok(response);
    }
}
