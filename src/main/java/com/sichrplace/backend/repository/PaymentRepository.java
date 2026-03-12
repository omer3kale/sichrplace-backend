package com.sichrplace.backend.repository;

import com.sichrplace.backend.model.Payment;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface PaymentRepository extends JpaRepository<Payment, Long> {

    List<Payment> findByBookingId(Long bookingId);

    List<Payment> findByPayerId(Long payerId);

    List<Payment> findByPayerIdAndStatus(Long payerId, Payment.PaymentStatus status);

    @Query("SELECT p FROM Payment p WHERE p.booking.apartment.owner.id = :landlordId")
    List<Payment> findByLandlordId(@Param("landlordId") Long landlordId);

    @Query("SELECT p FROM Payment p WHERE p.booking.apartment.owner.id = :landlordId AND p.status = :status")
    List<Payment> findByLandlordIdAndStatus(@Param("landlordId") Long landlordId,
                                            @Param("status") Payment.PaymentStatus status);

    long countByPayerId(Long payerId);

    long countByPayerIdAndStatus(Long payerId, Payment.PaymentStatus status);

    boolean existsByBookingIdAndPaymentTypeAndStatus(
            Long bookingId, Payment.PaymentType paymentType, Payment.PaymentStatus status);
}
