package com.sichrplace.backend.controller;

import com.sichrplace.backend.dto.ApiErrorResponse;
import com.sichrplace.backend.dto.BookingRequestDto;
import com.sichrplace.backend.dto.CreateBookingRequestRequest;
import com.sichrplace.backend.dto.DeclineRequest;
import com.sichrplace.backend.model.BookingRequest;
import com.sichrplace.backend.service.BookingRequestService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/booking-requests")
@RequiredArgsConstructor
@Tag(name = "Booking Requests", description = "Tenant booking request operations")
@SecurityRequirement(name = "bearerAuth")
public class BookingRequestController {

        private final BookingRequestService bookingRequestService;

    private Long getCurrentUserId() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        return (Long) auth.getPrincipal();
    }

    @PostMapping
    @PreAuthorize("hasRole('TENANT')")
    @Operation(summary = "Submit a new booking application")
    @ApiResponses({
            @ApiResponse(responseCode = "201", description = "Application submitted"),
            @ApiResponse(responseCode = "400", description = "Validation error",
                    content = @Content(schema = @Schema(implementation = ApiErrorResponse.class))),
            @ApiResponse(responseCode = "401", description = "Not authenticated",
                    content = @Content(schema = @Schema(implementation = ApiErrorResponse.class)))
    })
    public ResponseEntity<BookingRequestDto> createRequest(
            @Valid @RequestBody CreateBookingRequestRequest request) {
        BookingRequestDto response =
                bookingRequestService.createRequest(getCurrentUserId(), request);
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @GetMapping("/{id}")
    @PreAuthorize("isAuthenticated()")
    @Operation(summary = "Get a booking application by ID")
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Application details"),
            @ApiResponse(responseCode = "403", description = "Not authorized",
                    content = @Content(schema = @Schema(implementation = ApiErrorResponse.class))),
            @ApiResponse(responseCode = "404", description = "Not found",
                    content = @Content(schema = @Schema(implementation = ApiErrorResponse.class)))
    })
        public ResponseEntity<BookingRequestDto> getRequestById(@PathVariable Long id) {
                BookingRequestDto response =
                                bookingRequestService.getRequestById(id, getCurrentUserId());
                return ResponseEntity.ok(response);
    }

    @GetMapping("/my")
    @PreAuthorize("hasRole('TENANT')")
    @Operation(summary = "Get all booking applications for the current tenant")
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "List of booking applications"),
            @ApiResponse(responseCode = "401", description = "Not authenticated",
                    content = @Content(schema = @Schema(implementation = ApiErrorResponse.class)))
    })
        public ResponseEntity<List<BookingRequestDto>> getMyRequests() {
                List<BookingRequestDto> response =
                                bookingRequestService.getRequestsByTenant(getCurrentUserId());
                return ResponseEntity.ok(response);
    }

    @GetMapping("/my/paged")
    @PreAuthorize("hasRole('TENANT')")
    @Operation(summary = "Get booking applications for the current tenant (paged)")
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Paged booking applications"),
            @ApiResponse(responseCode = "401", description = "Not authenticated",
                    content = @Content(schema = @Schema(implementation = ApiErrorResponse.class)))
    })
    public ResponseEntity<Page<BookingRequestDto>> getMyRequestsPaged(
            @RequestParam(defaultValue = "SUBMITTED") String status,
            Pageable pageable) {
        BookingRequest.BookingRequestStatus statusEnum =
                BookingRequest.BookingRequestStatus.valueOf(status.toUpperCase());
        Page<BookingRequestDto> response =
                bookingRequestService.getRequestsByTenantPaged(
                        getCurrentUserId(), statusEnum, pageable);
        return ResponseEntity.ok(response);
    }

    @GetMapping("/apartment/{apartmentId}")
    @PreAuthorize("hasRole('LANDLORD') or hasRole('ADMIN')")
    @Operation(summary = "Get booking applications for a specific apartment")
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "List of applications"),
            @ApiResponse(responseCode = "403", description = "Not the apartment owner",
                    content = @Content(schema = @Schema(implementation = ApiErrorResponse.class)))
    })
    public ResponseEntity<List<BookingRequestDto>> getRequestsByApartment(
            @PathVariable Long apartmentId) {
        List<BookingRequestDto> response =
                bookingRequestService.getRequestsByApartment(apartmentId, getCurrentUserId());
        return ResponseEntity.ok(response);
    }

    @GetMapping("/owner")
    @PreAuthorize("hasRole('LANDLORD') or hasRole('ADMIN')")
    @Operation(summary = "Get all booking applications for the current landlord's apartments")
    @ApiResponse(responseCode = "200", description = "List of applications across all owned apartments")
        public ResponseEntity<List<BookingRequestDto>> getRequestsByOwner() {
                return ResponseEntity.ok(bookingRequestService.getRequestsByOwner(getCurrentUserId()));
    }

    @PutMapping("/{id}/approve")
    @PreAuthorize("hasRole('LANDLORD') or hasRole('ADMIN')")
    @Operation(summary = "Approve a booking application")
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Application approved"),
            @ApiResponse(responseCode = "403", description = "Not the apartment owner",
                    content = @Content(schema = @Schema(implementation = ApiErrorResponse.class))),
            @ApiResponse(responseCode = "409", description = "Invalid state transition",
                    content = @Content(schema = @Schema(implementation = ApiErrorResponse.class)))
    })
        public ResponseEntity<BookingRequestDto> approveRequest(@PathVariable Long id) {
                BookingRequestDto response =
                                bookingRequestService.approveRequest(id, getCurrentUserId());
                return ResponseEntity.ok(response);
    }

    @PutMapping("/{id}/reject")
    @PreAuthorize("hasRole('LANDLORD') or hasRole('ADMIN')")
    @Operation(summary = "Reject a booking application")
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Application rejected"),
            @ApiResponse(responseCode = "403", description = "Not the apartment owner",
                    content = @Content(schema = @Schema(implementation = ApiErrorResponse.class))),
            @ApiResponse(responseCode = "409", description = "Invalid state transition",
                    content = @Content(schema = @Schema(implementation = ApiErrorResponse.class)))
    })
    public ResponseEntity<BookingRequestDto> rejectRequest(
            @PathVariable Long id,
            @Valid @RequestBody DeclineRequest request) {
        BookingRequestDto response =
                bookingRequestService.rejectRequest(id, getCurrentUserId(), request.getReason());
        return ResponseEntity.ok(response);
    }

    @PutMapping("/{id}/withdraw")
    @PreAuthorize("hasRole('TENANT')")
    @Operation(summary = "Withdraw a booking application")
    @ApiResponses({
            @ApiResponse(responseCode = "204", description = "Application withdrawn"),
            @ApiResponse(responseCode = "403", description = "Not the applicant",
                    content = @Content(schema = @Schema(implementation = ApiErrorResponse.class))),
            @ApiResponse(responseCode = "409", description = "Invalid state transition",
                    content = @Content(schema = @Schema(implementation = ApiErrorResponse.class)))
    })
        public ResponseEntity<Void> withdrawRequest(@PathVariable Long id) {
                bookingRequestService.withdrawRequest(id, getCurrentUserId());
                return ResponseEntity.noContent().build();
    }
}
