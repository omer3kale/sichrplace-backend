package com.sichrplace.backend.service;

import com.sichrplace.backend.dto.BookingApplicationDto;
import com.sichrplace.backend.dto.CreateBookingApplicationRequest;
import com.sichrplace.backend.model.BookingApplication;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

import java.util.List;

public interface BookingApplicationService {

    /** Tenant submits a new booking application (status = SUBMITTED). */
    BookingApplicationDto createApplication(Long tenantId, CreateBookingApplicationRequest request);

    /** Retrieve a single application by ID (tenant, landlord, or admin). */
    BookingApplicationDto getApplicationById(Long id, Long userId);

    /** All booking applications for the given tenant. */
    List<BookingApplicationDto> getApplicationsByTenant(Long tenantId);

    /** Paginated, optionally filtered view of a tenant's booking applications. */
    Page<BookingApplicationDto> getApplicationsByTenantPaged(
            Long tenantId,
            BookingApplication.BookingApplicationStatus status,
            Pageable pageable);

    /** All booking applications for a specific apartment (landlord/admin). */
    List<BookingApplicationDto> getApplicationsByApartment(Long apartmentId, Long userId);

    /** Returns all applications for every apartment owned by the given landlord. */
    List<BookingApplicationDto> getApplicationsByOwner(Long ownerId);

    /** Landlord approves an application. */
    BookingApplicationDto approveApplication(Long id, Long ownerId);

    /** Landlord rejects an application with a reason. */
    BookingApplicationDto rejectApplication(Long id, Long ownerId, String rejectionReason);

    /** Tenant withdraws their own application. */
    void withdrawApplication(Long id, Long tenantId);
}
