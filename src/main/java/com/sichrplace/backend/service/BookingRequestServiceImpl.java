package com.sichrplace.backend.service;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.sichrplace.backend.dto.BookingRequestDto;
import com.sichrplace.backend.dto.CreateBookingRequestRequest;
import com.sichrplace.backend.model.Apartment;
import com.sichrplace.backend.model.BookingRequest;
import com.sichrplace.backend.model.User;
import com.sichrplace.backend.repository.ApartmentRepository;
import com.sichrplace.backend.repository.BookingRequestRepository;
import com.sichrplace.backend.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDateTime;
import java.util.List;
@Slf4j
@RequiredArgsConstructor
@Service
@Transactional
public class BookingRequestServiceImpl implements BookingRequestService {

        private final BookingRequestRepository bookingRequestRepository;
        private final ApartmentRepository apartmentRepository;
        private final UserRepository userRepository;

    @Override
        public BookingRequestDto createRequest(Long tenantId, CreateBookingRequestRequest request) {
        User tenant = userRepository.findById(tenantId)
                .orElseThrow(() -> new IllegalArgumentException("Tenant not found"));

        Apartment apartment = apartmentRepository.findById(request.getApartmentId())
                .orElseThrow(() -> new IllegalArgumentException("Apartment not found"));
                // Ensure tenant and apartment are found using Optional

        if (apartment.getOwner().getId().equals(tenantId)) {
            throw new IllegalArgumentException("Cannot apply for your own apartment");
        }

        if (apartment.getStatus() != Apartment.ApartmentStatus.AVAILABLE) {
            throw new IllegalStateException("Apartment is not available for booking requests (current: "
                    + apartment.getStatus() + ")");
        }

        if (bookingRequestRepository.existsByTenantIdAndApartmentIdAndStatusIn(
                tenantId, apartment.getId(),
                java.util.List.of(BookingRequest.BookingRequestStatus.SUBMITTED,
                                 BookingRequest.BookingRequestStatus.UNDER_REVIEW))) {
            throw new IllegalStateException("You already have an active booking request for this apartment");
        }

        // Serialize document URLs to JSON
                String documentUrlsJson;
                try {
                        ObjectMapper mapper = new ObjectMapper();
                        documentUrlsJson = request.getDocumentUrls() != null
                                        ? mapper.writeValueAsString(request.getDocumentUrls())
                                        : "[]";
                } catch (Exception e) {
                        documentUrlsJson = "[]";
                }

        // Compute affordability ratio if income and rent are available
        BigDecimal affordabilityRatio = null;
        if (request.getNetMonthlyIncome() != null
                && request.getNetMonthlyIncome().compareTo(BigDecimal.ZERO) > 0
                && apartment.getTotalRent() != null) {
            affordabilityRatio = apartment.getTotalRent()
                    .divide(request.getNetMonthlyIncome(), 4, RoundingMode.HALF_UP);
        }

        BookingRequest bookingRequest = BookingRequest.builder()
                .apartment(apartment)
                .tenant(tenant)
                .preferredMoveInDate(request.getPreferredMoveInDate())
                .preferredMoveOutDate(request.getPreferredMoveOutDate())
                .reason(request.getReason())
                .habits(request.getHabits())
                .occupation(request.getOccupation())
                .monthlyIncome(request.getMonthlyIncome())
                .netMonthlyIncome(request.getNetMonthlyIncome())
                .payer(request.getPayer())
                .documentUrls(documentUrlsJson)
                .status(BookingRequest.BookingRequestStatus.SUBMITTED)
                .affordabilityRatio(affordabilityRatio)
                .student(tenant.getIsStudent())
                .build();

        bookingRequest = bookingRequestRepository.save(bookingRequest);

        log.info("Booking request created id={}, tenantId={}, apartmentId={}",
                bookingRequest.getId(), tenantId, request.getApartmentId());
        return BookingRequestDto.fromEntity(bookingRequest);
    }

        @Override
        @Transactional(readOnly = true)
        public BookingRequestDto getRequestById(Long id, Long userId) {
                BookingRequest app = bookingRequestRepository.findById(id)
                                .orElseThrow(() -> new IllegalArgumentException("Booking request not found"));
                        // Ensure app is found using Optional

                boolean isTenant = app.getTenant().getId().equals(userId);
                boolean isOwner = app.getApartment().getOwner().getId().equals(userId);
                User user = userRepository.findById(userId)
                                .orElseThrow(() -> new IllegalArgumentException("User not found"));
                boolean isAdmin = user.getRole() == User.UserRole.ADMIN;

                if (!isTenant && !isOwner && !isAdmin) {
                        throw new SecurityException("Not authorized to view this booking request");
                }

                return BookingRequestDto.fromEntity(app);
    }

        @Override
        @Transactional(readOnly = true)
        public List<BookingRequestDto> getRequestsByTenant(Long tenantId) {
                log.debug("Fetching all booking requests for tenantId={}", tenantId);
                return bookingRequestRepository.findByTenantId(tenantId)
                                .stream()
                                .map(BookingRequestDto::fromEntity)
                                .collect(java.util.stream.Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public Page<BookingRequestDto> getRequestsByTenantPaged(
            Long tenantId,
            BookingRequest.BookingRequestStatus status,
            Pageable pageable) {
        log.debug("Fetching paged booking requests for tenantId={}, status={}", tenantId, status);
        return bookingRequestRepository
                .findByTenantIdAndStatus(tenantId, status, pageable)
                .map(BookingRequestDto::fromEntity);
    }

    @Override
    @Transactional(readOnly = true)
        public List<BookingRequestDto> getRequestsByApartment(Long apartmentId, Long userId) {
        Apartment apartment = apartmentRepository.findById(apartmentId)
                .orElseThrow(() -> new IllegalArgumentException("Apartment not found"));

        User user = userRepository.findById(userId)
                .orElseThrow(() -> new IllegalArgumentException("User not found"));
                // Ensure user is found using Optional
        boolean isAdmin = user.getRole() == User.UserRole.ADMIN;

        if (!isAdmin && !apartment.getOwner().getId().equals(userId)) {
            throw new SecurityException("Not authorized to view booking requests for this apartment");
        }

        return bookingRequestRepository.findByApartmentId(apartmentId)
                .stream()
                .map(BookingRequestDto::fromEntity)
                .collect(java.util.stream.Collectors.toList());
    }

        @Override
        @Transactional(readOnly = true)
        public List<BookingRequestDto> getRequestsByOwner(Long ownerId) {
                return apartmentRepository.findByOwnerId(ownerId).stream()
                                .flatMap(apt -> bookingRequestRepository.findByApartmentId(apt.getId()).stream())
                                .map(BookingRequestDto::fromEntity)
                                .collect(java.util.stream.Collectors.toList());
    }

        @Override
        public BookingRequestDto approveRequest(Long id, Long ownerId) {
                BookingRequest app = bookingRequestRepository.findById(id)
                                .orElseThrow(() -> new IllegalArgumentException("Booking request not found"));
                        // Ensure app is found using Optional

                if (!app.getApartment().getOwner().getId().equals(ownerId)) {
                        throw new SecurityException("Not authorized to approve this booking request");
                }

                if (app.getStatus() != BookingRequest.BookingRequestStatus.SUBMITTED
                                && app.getStatus() != BookingRequest.BookingRequestStatus.UNDER_REVIEW) {
                        throw new IllegalStateException("Only SUBMITTED or UNDER_REVIEW requests can be approved (current: "
                                        + app.getStatus() + ")");
                }

                app.setStatus(BookingRequest.BookingRequestStatus.APPROVED);
                app.setReviewedAt(LocalDateTime.now());
                app = bookingRequestRepository.save(app);

                log.info("Booking request approved id={}, ownerId={}", id, ownerId);
                return BookingRequestDto.fromEntity(app);
    }

        @Override
        public BookingRequestDto rejectRequest(Long id, Long ownerId, String rejectionReason) {
                BookingRequest app = bookingRequestRepository.findById(id)
                                .orElseThrow(() -> new IllegalArgumentException("Booking request not found"));
                        // Ensure app is found using Optional

                if (!app.getApartment().getOwner().getId().equals(ownerId)) {
                        throw new SecurityException("Not authorized to reject this booking request");
                }

                if (app.getStatus() != BookingRequest.BookingRequestStatus.SUBMITTED
                                && app.getStatus() != BookingRequest.BookingRequestStatus.UNDER_REVIEW) {
                        throw new IllegalStateException("Only SUBMITTED or UNDER_REVIEW requests can be rejected (current: "
                                        + app.getStatus() + ")");
                }

                app.setStatus(BookingRequest.BookingRequestStatus.REJECTED);
                app.setRejectionReason(rejectionReason);
                app.setReviewedAt(LocalDateTime.now());
                app = bookingRequestRepository.save(app);

                log.info("Booking request rejected id={}, ownerId={}", id, ownerId);
                return BookingRequestDto.fromEntity(app);
    }

        @Override
        public void withdrawRequest(Long id, Long tenantId) {
                BookingRequest app = bookingRequestRepository.findById(id)
                                .orElseThrow(() -> new IllegalArgumentException("Booking request not found"));
                        // Ensure app is found using Optional

                if (!app.getTenant().getId().equals(tenantId)) {
                        throw new SecurityException("Not authorized to withdraw this booking request");
                }

                if (app.getStatus() != BookingRequest.BookingRequestStatus.SUBMITTED
                                && app.getStatus() != BookingRequest.BookingRequestStatus.UNDER_REVIEW) {
                        throw new IllegalStateException("Only SUBMITTED or UNDER_REVIEW requests can be withdrawn (current: "
                                        + app.getStatus() + ")");
                }

                app.setStatus(BookingRequest.BookingRequestStatus.WITHDRAWN);
                bookingRequestRepository.save(app);

                log.info("Booking request withdrawn id={}, tenantId={}", id, tenantId);
    }
}
