package com.sichrplace.backend.repository;

import com.sichrplace.backend.model.BookingApplication;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface BookingApplicationRepository extends JpaRepository<BookingApplication, Long> {

    List<BookingApplication> findByTenantId(Long tenantId);

    Page<BookingApplication> findByTenantIdAndStatus(
            Long tenantId,
            BookingApplication.BookingApplicationStatus status,
            Pageable pageable);

    List<BookingApplication> findByApartmentId(Long apartmentId);

    @Query("SELECT COUNT(ba) FROM BookingApplication ba WHERE ba.apartment.owner.id = :landlordId")
    long countByLandlordId(@Param("landlordId") Long landlordId);

    @Query("SELECT COUNT(ba) FROM BookingApplication ba WHERE ba.apartment.owner.id = :landlordId AND ba.status = :status")
    long countByLandlordIdAndStatus(@Param("landlordId") Long landlordId,
                                    @Param("status") BookingApplication.BookingApplicationStatus status);

    long countByTenantId(Long tenantId);

    long countByTenantIdAndStatus(Long tenantId, BookingApplication.BookingApplicationStatus status);

    boolean existsByTenantIdAndApartmentIdAndStatusIn(
            Long tenantId, Long apartmentId,
            java.util.Collection<BookingApplication.BookingApplicationStatus> statuses);
}
