package com.sichrplace.backend.service;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.sichrplace.backend.dto.BookingApplicationDto;
import com.sichrplace.backend.dto.CreateBookingApplicationRequest;
import com.sichrplace.backend.model.Apartment;
import com.sichrplace.backend.model.BookingApplication;
import com.sichrplace.backend.model.User;
import com.sichrplace.backend.repository.ApartmentRepository;
import com.sichrplace.backend.repository.BookingApplicationRepository;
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
import java.util.stream.Collectors;

@Slf4j
@Service
@RequiredArgsConstructor
@Transactional
public class BookingApplicationServiceImpl implements BookingApplicationService {

    private static final ObjectMapper MAPPER = new ObjectMapper();

    private final BookingApplicationRepository bookingApplicationRepository;
    private final ApartmentRepository apartmentRepository;
    private final UserRepository userRepository;

    @Override
    public BookingApplicationDto createApplication(Long tenantId, CreateBookingApplicationRequest request) {
        User tenant = userRepository.findById(tenantId)
                .orElseThrow(() -> new IllegalArgumentException("Tenant not found"));

        Apartment apartment = apartmentRepository.findById(request.getApartmentId())
                .orElseThrow(() -> new IllegalArgumentException("Apartment not found"));

        if (apartment.getOwner().getId().equals(tenantId)) {
            throw new IllegalArgumentException("Cannot apply for your own apartment");
        }

        if (apartment.getStatus() != Apartment.ApartmentStatus.AVAILABLE) {
            throw new IllegalStateException("Apartment is not available for applications (current: "
                    + apartment.getStatus() + ")");
        }

        if (bookingApplicationRepository.existsByTenantIdAndApartmentIdAndStatusIn(
                tenantId, apartment.getId(),
                List.of(BookingApplication.BookingApplicationStatus.SUBMITTED,
                         BookingApplication.BookingApplicationStatus.UNDER_REVIEW))) {
            throw new IllegalStateException("You already have an active application for this apartment");
        }

        // Serialize document URLs to JSON
        String documentUrlsJson;
        try {
            documentUrlsJson = request.getDocumentUrls() != null
                    ? MAPPER.writeValueAsString(request.getDocumentUrls())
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

        BookingApplication application = BookingApplication.builder()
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
                .status(BookingApplication.BookingApplicationStatus.SUBMITTED)
                .affordabilityRatio(affordabilityRatio)
                .build();

        application = bookingApplicationRepository.save(application);

        log.info("Booking application created id={}, tenantId={}, apartmentId={}",
                application.getId(), tenantId, request.getApartmentId());
        return BookingApplicationDto.fromEntity(application);
    }

    @Override
    @Transactional(readOnly = true)
    public BookingApplicationDto getApplicationById(Long id, Long userId) {
        BookingApplication app = bookingApplicationRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Booking application not found"));

        boolean isTenant = app.getTenant().getId().equals(userId);
        boolean isOwner = app.getApartment().getOwner().getId().equals(userId);
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new IllegalArgumentException("User not found"));
        boolean isAdmin = user.getRole() == User.UserRole.ADMIN;

        if (!isTenant && !isOwner && !isAdmin) {
            throw new SecurityException("Not authorized to view this application");
        }

        return BookingApplicationDto.fromEntity(app);
    }

    @Override
    @Transactional(readOnly = true)
    public List<BookingApplicationDto> getApplicationsByTenant(Long tenantId) {
        log.debug("Fetching all booking applications for tenantId={}", tenantId);
        return bookingApplicationRepository.findByTenantId(tenantId)
                .stream()
                .map(BookingApplicationDto::fromEntity)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public Page<BookingApplicationDto> getApplicationsByTenantPaged(
            Long tenantId,
            BookingApplication.BookingApplicationStatus status,
            Pageable pageable) {
        log.debug("Fetching paged booking applications for tenantId={}, status={}", tenantId, status);
        return bookingApplicationRepository
                .findByTenantIdAndStatus(tenantId, status, pageable)
                .map(BookingApplicationDto::fromEntity);
    }

    @Override
    @Transactional(readOnly = true)
    public List<BookingApplicationDto> getApplicationsByApartment(Long apartmentId, Long userId) {
        Apartment apartment = apartmentRepository.findById(apartmentId)
                .orElseThrow(() -> new IllegalArgumentException("Apartment not found"));

        User user = userRepository.findById(userId)
                .orElseThrow(() -> new IllegalArgumentException("User not found"));
        boolean isAdmin = user.getRole() == User.UserRole.ADMIN;

        if (!isAdmin && !apartment.getOwner().getId().equals(userId)) {
            throw new SecurityException("Not authorized to view applications for this apartment");
        }

        return bookingApplicationRepository.findByApartmentId(apartmentId)
                .stream()
                .map(BookingApplicationDto::fromEntity)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public List<BookingApplicationDto> getApplicationsByOwner(Long ownerId) {
        return apartmentRepository.findByOwnerId(ownerId).stream()
                .flatMap(apt -> bookingApplicationRepository.findByApartmentId(apt.getId()).stream())
                .map(BookingApplicationDto::fromEntity)
                .collect(Collectors.toList());
    }

    @Override
    public BookingApplicationDto approveApplication(Long id, Long ownerId) {
        BookingApplication app = bookingApplicationRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Booking application not found"));

        if (!app.getApartment().getOwner().getId().equals(ownerId)) {
            throw new SecurityException("Not authorized to approve this application");
        }

        if (app.getStatus() != BookingApplication.BookingApplicationStatus.SUBMITTED
                && app.getStatus() != BookingApplication.BookingApplicationStatus.UNDER_REVIEW) {
            throw new IllegalStateException("Only SUBMITTED or UNDER_REVIEW applications can be approved (current: "
                    + app.getStatus() + ")");
        }

        app.setStatus(BookingApplication.BookingApplicationStatus.APPROVED);
        app.setReviewedAt(LocalDateTime.now());
        app = bookingApplicationRepository.save(app);

        log.info("Booking application approved id={}, ownerId={}", id, ownerId);
        return BookingApplicationDto.fromEntity(app);
    }

    @Override
    public BookingApplicationDto rejectApplication(Long id, Long ownerId, String rejectionReason) {
        BookingApplication app = bookingApplicationRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Booking application not found"));

        if (!app.getApartment().getOwner().getId().equals(ownerId)) {
            throw new SecurityException("Not authorized to reject this application");
        }

        if (app.getStatus() != BookingApplication.BookingApplicationStatus.SUBMITTED
                && app.getStatus() != BookingApplication.BookingApplicationStatus.UNDER_REVIEW) {
            throw new IllegalStateException("Only SUBMITTED or UNDER_REVIEW applications can be rejected (current: "
                    + app.getStatus() + ")");
        }

        app.setStatus(BookingApplication.BookingApplicationStatus.REJECTED);
        app.setRejectionReason(rejectionReason);
        app.setReviewedAt(LocalDateTime.now());
        app = bookingApplicationRepository.save(app);

        log.info("Booking application rejected id={}, ownerId={}", id, ownerId);
        return BookingApplicationDto.fromEntity(app);
    }

    @Override
    public void withdrawApplication(Long id, Long tenantId) {
        BookingApplication app = bookingApplicationRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Booking application not found"));

        if (!app.getTenant().getId().equals(tenantId)) {
            throw new SecurityException("Not authorized to withdraw this application");
        }

        if (app.getStatus() != BookingApplication.BookingApplicationStatus.SUBMITTED
                && app.getStatus() != BookingApplication.BookingApplicationStatus.UNDER_REVIEW) {
            throw new IllegalStateException("Only SUBMITTED or UNDER_REVIEW applications can be withdrawn (current: "
                    + app.getStatus() + ")");
        }

        app.setStatus(BookingApplication.BookingApplicationStatus.WITHDRAWN);
        bookingApplicationRepository.save(app);

        log.info("Booking application withdrawn id={}, tenantId={}", id, tenantId);
    }
}
