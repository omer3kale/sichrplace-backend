package com.sichrplace.backend.repository;

import com.sichrplace.backend.model.BookingRequest;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface BookingRequestRepository extends JpaRepository<BookingRequest, Long> {

    List<BookingRequest> findByTenantId(@org.springframework.lang.NonNull Long tenantId);

    Page<BookingRequest> findByTenantIdAndStatus(
            @org.springframework.lang.NonNull Long tenantId,
            BookingRequest.BookingRequestStatus status,
            Pageable pageable);

    List<BookingRequest> findByApartmentId(@org.springframework.lang.NonNull Long apartmentId);

    @Query("SELECT COUNT(br) FROM BookingRequest br WHERE br.apartment.owner.id = :landlordId")
    long countByLandlordId(@Param("landlordId") @org.springframework.lang.NonNull Long landlordId);

    @Query("SELECT COUNT(br) FROM BookingRequest br WHERE br.apartment.owner.id = :landlordId AND br.status = :status")
    long countByLandlordIdAndStatus(@Param("landlordId") @org.springframework.lang.NonNull Long landlordId,
                                    @Param("status") BookingRequest.BookingRequestStatus status);

    long countByTenantId(@org.springframework.lang.NonNull Long tenantId);

    long countByTenantIdAndStatus(@org.springframework.lang.NonNull Long tenantId, BookingRequest.BookingRequestStatus status);

    boolean existsByTenantIdAndApartmentIdAndStatusIn(
            @org.springframework.lang.NonNull Long tenantId, @org.springframework.lang.NonNull Long apartmentId,
            java.util.Collection<BookingRequest.BookingRequestStatus> statuses);
}
