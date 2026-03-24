package com.sichrplace.backend.service;

import com.sichrplace.backend.dto.BookingRequestDto;
import com.sichrplace.backend.dto.CreateBookingRequestRequest;
import com.sichrplace.backend.model.BookingRequest;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

import java.util.List;

public interface BookingRequestService {

    /** Tenant submits a new booking request (status = SUBMITTED). */
    BookingRequestDto createRequest(Long tenantId, CreateBookingRequestRequest request);

    /** Retrieve a single request by ID (tenant, landlord, or admin). */
    BookingRequestDto getRequestById(Long id, Long userId);

    /** All booking requests for the given tenant. */
    List<BookingRequestDto> getRequestsByTenant(Long tenantId);

    /** Paginated, optionally filtered view of a tenant's booking requests. */
    Page<BookingRequestDto> getRequestsByTenantPaged(
            Long tenantId,
            BookingRequest.BookingRequestStatus status,
            Pageable pageable);

    /** All booking requests for a specific apartment (landlord/admin). */
    List<BookingRequestDto> getRequestsByApartment(Long apartmentId, Long userId);

    /** Returns all requests for every apartment owned by the given landlord. */
    List<BookingRequestDto> getRequestsByOwner(Long ownerId);

    /** Landlord approves a request. */
    BookingRequestDto approveRequest(Long id, Long ownerId);

    /** Landlord rejects a request with a reason. */
    BookingRequestDto rejectRequest(Long id, Long ownerId, String rejectionReason);

    /** Tenant withdraws their own request. */
    void withdrawRequest(Long id, Long tenantId);
}
