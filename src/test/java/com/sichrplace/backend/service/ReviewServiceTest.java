package com.sichrplace.backend.service;

import com.sichrplace.backend.dto.CreateReviewRequest;
import com.sichrplace.backend.dto.ModerateReviewRequest;
import com.sichrplace.backend.dto.ReviewDto;
import com.sichrplace.backend.dto.ReviewStatsDto;
import com.sichrplace.backend.model.*;
import com.sichrplace.backend.repository.ApartmentRepository;
import com.sichrplace.backend.repository.BookingApplicationRepository;
import com.sichrplace.backend.repository.ReviewRepository;
import com.sichrplace.backend.repository.UserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Nested;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
@DisplayName("ReviewService — Create, Delete, List, Stats, Moderate")
class ReviewServiceTest {

    @Mock private ReviewRepository reviewRepository;
    @Mock private ApartmentRepository apartmentRepository;
    @Mock private UserRepository userRepository;
    @Mock private BookingApplicationRepository bookingApplicationRepository;
    @Mock private NotificationService notificationService;

    @InjectMocks private ReviewServiceImpl reviewService;

    private User landlord;
    private User tenant;
    private Apartment apartment;
    private BookingApplication booking;

    @BeforeEach
    void setUp() {
        landlord = User.builder()
                .id(1L).email("landlord@example.com").passwordHash("hashed")
                .firstName("Land").lastName("Lord")
                .role(User.UserRole.LANDLORD).isActive(true).build();

        tenant = User.builder()
                .id(2L).email("tenant@example.com").passwordHash("hashed")
                .firstName("Ten").lastName("Ant")
                .role(User.UserRole.TENANT).isActive(true).build();

        apartment = Apartment.builder()
                .id(10L).title("Ponttor Flat").city("Aachen")
                .totalRent(new BigDecimal("620.00")).owner(landlord).build();

        booking = BookingApplication.builder()
                .id(100L).apartment(apartment).tenant(tenant)
                .status(BookingApplication.BookingApplicationStatus.APPROVED).build();
    }

    // ── Helpers ──────────────────────────────────────────────────

    private CreateReviewRequest validRequest() {
        return CreateReviewRequest.builder()
                .rating(5).title("Great place").content("Really loved staying here.")
                .cleanliness(5).accuracy(4).communication(5).location(4).valueForMoney(4)
                .build();
    }

    private Review publishedReview(Long id, Integer rating) {
        return Review.builder()
                .id(id).apartment(apartment).reviewer(tenant)
                .rating(rating).title("Review " + id)
                .content("Content " + id)
                .isPublished(true).isVerifiedTenant(false)
                .createdAt(LocalDateTime.now()).updatedAt(LocalDateTime.now())
                .build();
    }

    // ── Create ───────────────────────────────────────────────────

    @Nested
    @DisplayName("createReview")
    class Create {

        @Test
        @DisplayName("creates review successfully without booking")
        void createReview_success() {
            when(userRepository.findById(2L)).thenReturn(Optional.of(tenant));
            when(apartmentRepository.findById(10L)).thenReturn(Optional.of(apartment));
            when(reviewRepository.existsByApartmentIdAndReviewerId(10L, 2L)).thenReturn(false);
            when(reviewRepository.save(any(Review.class))).thenAnswer(inv -> {
                Review r = inv.getArgument(0);
                r.setId(1L);
                r.setCreatedAt(LocalDateTime.now());
                r.setUpdatedAt(LocalDateTime.now());
                return r;
            });

            ReviewDto dto = reviewService.createReview(2L, 10L, validRequest());

            assertNotNull(dto);
            assertEquals(5, dto.getRating());
            assertTrue(dto.getIsPublished());
            assertFalse(dto.getIsVerifiedTenant());
            verify(reviewRepository).save(any(Review.class));
            verify(notificationService).createNotification(
                    eq(1L), eq(Notification.NotificationType.SYSTEM_ANNOUNCEMENT),
                    anyString(), anyString(), anyString());
        }

        @Test
        @DisplayName("creates verified review with booking")
        void createReview_withBooking() {
            CreateReviewRequest req = validRequest();
            req.setBookingId(100L);

            when(userRepository.findById(2L)).thenReturn(Optional.of(tenant));
            when(apartmentRepository.findById(10L)).thenReturn(Optional.of(apartment));
            when(reviewRepository.existsByApartmentIdAndReviewerId(10L, 2L)).thenReturn(false);
            when(bookingApplicationRepository.findById(100L)).thenReturn(Optional.of(booking));
            when(reviewRepository.existsByBookingId(100L)).thenReturn(false);
            when(reviewRepository.save(any(Review.class))).thenAnswer(inv -> {
                Review r = inv.getArgument(0);
                r.setId(2L);
                r.setCreatedAt(LocalDateTime.now());
                r.setUpdatedAt(LocalDateTime.now());
                return r;
            });

            ReviewDto dto = reviewService.createReview(2L, 10L, req);

            assertTrue(dto.getIsVerifiedTenant());
            assertEquals(100L, dto.getBookingId());
        }

        @Test
        @DisplayName("rejects landlord reviewing own apartment")
        void createReview_selfReview_throws() {
            when(userRepository.findById(1L)).thenReturn(Optional.of(landlord));
            when(apartmentRepository.findById(10L)).thenReturn(Optional.of(apartment));

            assertThrows(IllegalStateException.class,
                    () -> reviewService.createReview(1L, 10L, validRequest()));
            verify(reviewRepository, never()).save(any());
        }

        @Test
        @DisplayName("rejects duplicate review for same apartment")
        void createReview_duplicate_throws() {
            when(userRepository.findById(2L)).thenReturn(Optional.of(tenant));
            when(apartmentRepository.findById(10L)).thenReturn(Optional.of(apartment));
            when(reviewRepository.existsByApartmentIdAndReviewerId(10L, 2L)).thenReturn(true);

            assertThrows(IllegalStateException.class,
                    () -> reviewService.createReview(2L, 10L, validRequest()));
            verify(reviewRepository, never()).save(any());
        }

        @Test
        @DisplayName("throws when user not found")
        void createReview_userNotFound() {
            when(userRepository.findById(999L)).thenReturn(Optional.empty());

            assertThrows(IllegalArgumentException.class,
                    () -> reviewService.createReview(999L, 10L, validRequest()));
        }
    }

    // ── Delete ───────────────────────────────────────────────────

    @Nested
    @DisplayName("deleteReview")
    class Delete {

        @Test
        @DisplayName("owner deletes own review")
        void deleteReview_success() {
            Review review = publishedReview(1L, 5);
            when(reviewRepository.findById(1L)).thenReturn(Optional.of(review));

            reviewService.deleteReview(2L, 1L);

            verify(reviewRepository).delete(review);
        }

        @Test
        @DisplayName("non-owner cannot delete review")
        void deleteReview_notOwner_throws() {
            Review review = publishedReview(1L, 5);
            when(reviewRepository.findById(1L)).thenReturn(Optional.of(review));

            assertThrows(SecurityException.class,
                    () -> reviewService.deleteReview(999L, 1L));
            verify(reviewRepository, never()).delete(any());
        }
    }

    // ── List ─────────────────────────────────────────────────────

    @Nested
    @DisplayName("listing")
    class Listing {

        @Test
        @DisplayName("returns published reviews for apartment")
        void getPublishedReviews() {
            List<Review> reviews = List.of(publishedReview(1L, 5), publishedReview(2L, 4));
            when(reviewRepository.findAllByApartmentIdAndIsPublishedTrueOrderByCreatedAtDesc(10L))
                    .thenReturn(reviews);

            List<ReviewDto> result = reviewService.getPublishedReviewsForApartment(10L);

            assertEquals(2, result.size());
        }

        @Test
        @DisplayName("returns reviews by reviewer")
        void getReviewsByReviewer() {
            when(reviewRepository.findAllByReviewerIdOrderByCreatedAtDesc(2L))
                    .thenReturn(List.of(publishedReview(1L, 5)));

            List<ReviewDto> result = reviewService.getReviewsByReviewer(2L);

            assertEquals(1, result.size());
        }

        @Test
        @DisplayName("returns empty stats for apartment with no reviews")
        void getReviewStats_empty() {
            when(reviewRepository.findAllByApartmentIdAndIsPublishedTrueOrderByCreatedAtDesc(10L))
                    .thenReturn(List.of());

            ReviewStatsDto stats = reviewService.getReviewStats(10L);

            assertEquals(0, stats.getTotalReviews());
            assertEquals(0.0, stats.getAverageRating());
        }
    }

    // ── Moderate ─────────────────────────────────────────────────

    @Nested
    @DisplayName("moderateReview")
    class Moderate {

        @Test
        @DisplayName("toggles isPublished to false")
        void moderate_unpublish() {
            Review review = publishedReview(1L, 5);
            when(reviewRepository.findById(1L)).thenReturn(Optional.of(review));
            when(reviewRepository.save(any(Review.class))).thenAnswer(inv -> inv.getArgument(0));

            ReviewDto dto = reviewService.moderateReview(1L, new ModerateReviewRequest(false));

            assertFalse(dto.getIsPublished());
            verify(notificationService).createNotification(
                    eq(2L), eq(Notification.NotificationType.REVIEW_MODERATED),
                    eq("Review Unpublished"), anyString(), eq("/my-reviews"));
        }

        @Test
        @DisplayName("toggles isPublished to true")
        void moderate_publish() {
            Review review = publishedReview(1L, 5);
            review.setIsPublished(false);
            when(reviewRepository.findById(1L)).thenReturn(Optional.of(review));
            when(reviewRepository.save(any(Review.class))).thenAnswer(inv -> inv.getArgument(0));

            ReviewDto dto = reviewService.moderateReview(1L, new ModerateReviewRequest(true));

            assertTrue(dto.getIsPublished());
            verify(notificationService).createNotification(
                    eq(2L), eq(Notification.NotificationType.REVIEW_MODERATED),
                    eq("Review Published"), anyString(), eq("/my-reviews"));
        }

        @Test
        @DisplayName("throws for non-existent review")
        void moderate_notFound() {
            when(reviewRepository.findById(999L)).thenReturn(Optional.empty());

            assertThrows(IllegalArgumentException.class,
                    () -> reviewService.moderateReview(999L, new ModerateReviewRequest(true)));
        }
    }
}
