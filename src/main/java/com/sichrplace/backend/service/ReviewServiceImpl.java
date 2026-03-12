package com.sichrplace.backend.service;

import com.sichrplace.backend.dto.CreateReviewRequest;
import com.sichrplace.backend.dto.ModerateReviewRequest;
import com.sichrplace.backend.dto.ReviewDto;
import com.sichrplace.backend.dto.ReviewStatsDto;
import com.sichrplace.backend.model.Apartment;
import com.sichrplace.backend.model.BookingApplication;
import com.sichrplace.backend.model.Notification;
import com.sichrplace.backend.model.Review;
import com.sichrplace.backend.model.User;
import com.sichrplace.backend.repository.ApartmentRepository;
import com.sichrplace.backend.repository.BookingApplicationRepository;
import com.sichrplace.backend.repository.ReviewRepository;
import com.sichrplace.backend.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Slf4j
@Service
@RequiredArgsConstructor
public class ReviewServiceImpl implements ReviewService {

    private final ReviewRepository reviewRepository;
    private final ApartmentRepository apartmentRepository;
    private final UserRepository userRepository;
    private final BookingApplicationRepository bookingApplicationRepository;
    private final NotificationService notificationService;

    @Override
    @Transactional
    public ReviewDto createReview(Long reviewerId, Long apartmentId, CreateReviewRequest request) {
        User reviewer = userRepository.findById(reviewerId)
                .orElseThrow(() -> new IllegalArgumentException("User not found"));
        Apartment apartment = apartmentRepository.findById(apartmentId)
                .orElseThrow(() -> new IllegalArgumentException("Apartment not found"));

        if (apartment.getOwner().getId().equals(reviewerId)) {
            throw new IllegalStateException("Cannot review your own apartment");
        }

        if (reviewRepository.existsByApartmentIdAndReviewerId(apartmentId, reviewerId)) {
            throw new IllegalStateException("You have already reviewed this apartment");
        }

        Review review = Review.builder()
                .apartment(apartment)
                .reviewer(reviewer)
                .rating(request.getRating())
                .title(request.getTitle())
                .content(request.getContent())
                .cleanliness(request.getCleanliness())
                .accuracy(request.getAccuracy())
                .communication(request.getCommunication())
                .location(request.getLocation())
                .valueForMoney(request.getValueForMoney())
                .isPublished(true)
                .isVerifiedTenant(false)
                .build();

        // Link booking and mark as verified tenant if a valid booking exists
        if (request.getBookingId() != null) {
            BookingApplication booking = bookingApplicationRepository.findById(request.getBookingId())
                    .orElseThrow(() -> new IllegalArgumentException("Booking not found"));

            if (!booking.getTenant().getId().equals(reviewerId)) {
                throw new IllegalArgumentException("Booking does not belong to this reviewer");
            }
            if (!booking.getApartment().getId().equals(apartmentId)) {
                throw new IllegalArgumentException("Booking does not belong to this apartment");
            }
            if (reviewRepository.existsByBookingId(request.getBookingId())) {
                throw new IllegalStateException("A review already exists for this booking");
            }

            review.setBooking(booking);
            review.setIsVerifiedTenant(true);
        }

        Review saved = reviewRepository.save(review);
        log.info("User {} created review for apartment {}", reviewerId, apartmentId);

        notificationService.createNotification(
                apartment.getOwner().getId(),
                Notification.NotificationType.SYSTEM_ANNOUNCEMENT,
                "New Review",
                "A new review for \"" + apartment.getTitle() + "\" has been posted.",
                "/apartments/" + apartmentId
        );

        return ReviewDto.fromEntity(saved);
    }

    @Override
    @Transactional
    public void deleteReview(Long userId, Long reviewId) {
        Review review = reviewRepository.findById(reviewId)
                .orElseThrow(() -> new IllegalArgumentException("Review not found"));

        if (!review.getReviewer().getId().equals(userId)) {
            throw new SecurityException("Not authorized to delete this review");
        }

        reviewRepository.delete(review);
        log.info("User {} deleted review {}", userId, reviewId);
    }

    @Override
    @Transactional(readOnly = true)
    public List<ReviewDto> getPublishedReviewsForApartment(Long apartmentId) {
        return reviewRepository.findAllByApartmentIdAndIsPublishedTrueOrderByCreatedAtDesc(apartmentId)
                .stream().map(ReviewDto::fromEntity).collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public List<ReviewDto> getReviewsByReviewer(Long reviewerId) {
        return reviewRepository.findAllByReviewerIdOrderByCreatedAtDesc(reviewerId)
                .stream().map(ReviewDto::fromEntity).collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public ReviewStatsDto getReviewStats(Long apartmentId) {
        List<Review> published = reviewRepository
                .findAllByApartmentIdAndIsPublishedTrueOrderByCreatedAtDesc(apartmentId);

        if (published.isEmpty()) {
            return ReviewStatsDto.builder()
                    .apartmentId(apartmentId)
                    .averageRating(0.0)
                    .totalReviews(0)
                    .fiveStarCount(0).fourStarCount(0).threeStarCount(0)
                    .twoStarCount(0).oneStarCount(0)
                    .averageCleanliness(0.0).averageAccuracy(0.0)
                    .averageCommunication(0.0).averageLocation(0.0)
                    .averageValueForMoney(0.0)
                    .build();
        }

        Double avgRating = reviewRepository.findAverageRatingByApartmentId(apartmentId);
        Double avgCleanliness = reviewRepository.findAverageCleanlinessRatingByApartmentId(apartmentId);
        Double avgAccuracy = reviewRepository.findAverageAccuracyRatingByApartmentId(apartmentId);
        Double avgCommunication = reviewRepository.findAverageCommunicationRatingByApartmentId(apartmentId);
        Double avgLocation = reviewRepository.findAverageLocationRatingByApartmentId(apartmentId);
        Double avgValueForMoney = reviewRepository.findAverageValueForMoneyRatingByApartmentId(apartmentId);

        return ReviewStatsDto.builder()
                .apartmentId(apartmentId)
                .averageRating(avgRating != null ? avgRating : 0.0)
                .totalReviews(published.size())
                .fiveStarCount((int) reviewRepository.countByApartmentIdAndRating(apartmentId, 5))
                .fourStarCount((int) reviewRepository.countByApartmentIdAndRating(apartmentId, 4))
                .threeStarCount((int) reviewRepository.countByApartmentIdAndRating(apartmentId, 3))
                .twoStarCount((int) reviewRepository.countByApartmentIdAndRating(apartmentId, 2))
                .oneStarCount((int) reviewRepository.countByApartmentIdAndRating(apartmentId, 1))
                .averageCleanliness(avgCleanliness != null ? avgCleanliness : 0.0)
                .averageAccuracy(avgAccuracy != null ? avgAccuracy : 0.0)
                .averageCommunication(avgCommunication != null ? avgCommunication : 0.0)
                .averageLocation(avgLocation != null ? avgLocation : 0.0)
                .averageValueForMoney(avgValueForMoney != null ? avgValueForMoney : 0.0)
                .build();
    }

    @Override
    @Transactional(readOnly = true)
    public List<ReviewDto> getUnpublishedReviews() {
        return reviewRepository.findAllByIsPublishedFalseOrderByCreatedAtDesc()
                .stream().map(ReviewDto::fromEntity).collect(Collectors.toList());
    }

    @Override
    @Transactional
    public ReviewDto moderateReview(Long reviewId, ModerateReviewRequest request) {
        Review review = reviewRepository.findById(reviewId)
                .orElseThrow(() -> new IllegalArgumentException("Review not found"));

        review.setIsPublished(request.getIsPublished());
        Review saved = reviewRepository.save(review);
        log.info("Review {} → isPublished={}", reviewId, request.getIsPublished());

        String notifTitle = request.getIsPublished() ? "Review Published" : "Review Unpublished";
        String notifMessage = request.getIsPublished()
                ? "Your review has been published and is now visible."
                : "Your review has been unpublished by a moderator.";

        notificationService.createNotification(
                review.getReviewer().getId(),
                Notification.NotificationType.REVIEW_MODERATED,
                notifTitle, notifMessage,
                "/my-reviews"
        );

        return ReviewDto.fromEntity(saved);
    }
}
