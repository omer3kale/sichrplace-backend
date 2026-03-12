package com.sichrplace.backend.repository;

import com.sichrplace.backend.model.Review;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ReviewRepository extends JpaRepository<Review, Long> {

    List<Review> findAllByApartmentIdAndIsPublishedTrueOrderByCreatedAtDesc(Long apartmentId);

    List<Review> findAllByReviewerIdOrderByCreatedAtDesc(Long reviewerId);

    List<Review> findAllByIsPublishedFalseOrderByCreatedAtDesc();

    boolean existsByApartmentIdAndReviewerId(Long apartmentId, Long reviewerId);

    boolean existsByBookingId(Long bookingId);

    long countByIsPublishedFalse();

    @Query("SELECT AVG(r.rating) FROM Review r WHERE r.apartment.id = :apartmentId AND r.isPublished = true")
    Double findAverageRatingByApartmentId(@Param("apartmentId") Long apartmentId);

    @Query("SELECT AVG(r.cleanliness) FROM Review r WHERE r.apartment.id = :apartmentId AND r.isPublished = true AND r.cleanliness IS NOT NULL")
    Double findAverageCleanlinessRatingByApartmentId(@Param("apartmentId") Long apartmentId);

    @Query("SELECT AVG(r.accuracy) FROM Review r WHERE r.apartment.id = :apartmentId AND r.isPublished = true AND r.accuracy IS NOT NULL")
    Double findAverageAccuracyRatingByApartmentId(@Param("apartmentId") Long apartmentId);

    @Query("SELECT AVG(r.communication) FROM Review r WHERE r.apartment.id = :apartmentId AND r.isPublished = true AND r.communication IS NOT NULL")
    Double findAverageCommunicationRatingByApartmentId(@Param("apartmentId") Long apartmentId);

    @Query("SELECT AVG(r.location) FROM Review r WHERE r.apartment.id = :apartmentId AND r.isPublished = true AND r.location IS NOT NULL")
    Double findAverageLocationRatingByApartmentId(@Param("apartmentId") Long apartmentId);

    @Query("SELECT AVG(r.valueForMoney) FROM Review r WHERE r.apartment.id = :apartmentId AND r.isPublished = true AND r.valueForMoney IS NOT NULL")
    Double findAverageValueForMoneyRatingByApartmentId(@Param("apartmentId") Long apartmentId);

    @Query("SELECT COUNT(r) FROM Review r WHERE r.apartment.id = :apartmentId AND r.isPublished = true AND r.rating = :rating")
    long countByApartmentIdAndRating(@Param("apartmentId") Long apartmentId, @Param("rating") int rating);
}
