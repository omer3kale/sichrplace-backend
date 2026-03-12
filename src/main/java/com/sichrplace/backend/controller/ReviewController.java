package com.sichrplace.backend.controller;

import com.sichrplace.backend.dto.CreateReviewRequest;
import com.sichrplace.backend.dto.ModerateReviewRequest;
import com.sichrplace.backend.dto.ReviewDto;
import com.sichrplace.backend.dto.ReviewStatsDto;
import com.sichrplace.backend.service.ReviewService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/reviews")
@RequiredArgsConstructor
@Tag(name = "Reviews", description = "Apartment reviews and ratings")
public class ReviewController {

    private final ReviewService reviewService;

    private Long getCurrentUserId() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        return (Long) auth.getPrincipal();
    }

    // ── Public Endpoints ──

    @GetMapping("/apartment/{apartmentId}")
    @Operation(summary = "Get published reviews for an apartment")
    public ResponseEntity<List<ReviewDto>> getApartmentReviews(@PathVariable Long apartmentId) {
        return ResponseEntity.ok(reviewService.getPublishedReviewsForApartment(apartmentId));
    }

    @GetMapping("/apartment/{apartmentId}/stats")
    @Operation(summary = "Get review statistics for an apartment")
    public ResponseEntity<ReviewStatsDto> getReviewStats(@PathVariable Long apartmentId) {
        return ResponseEntity.ok(reviewService.getReviewStats(apartmentId));
    }

    // ── Authenticated Endpoints ──

    @PostMapping("/apartment/{apartmentId}")
    @PreAuthorize("isAuthenticated()")
    @SecurityRequirement(name = "bearerAuth")
    @Operation(summary = "Submit a review for an apartment")
    public ResponseEntity<ReviewDto> createReview(
            @PathVariable Long apartmentId,
            @Valid @RequestBody CreateReviewRequest request) {
        ReviewDto dto = reviewService.createReview(getCurrentUserId(), apartmentId, request);
        return ResponseEntity.status(HttpStatus.CREATED).body(dto);
    }

    @DeleteMapping("/{reviewId}")
    @PreAuthorize("isAuthenticated()")
    @SecurityRequirement(name = "bearerAuth")
    @Operation(summary = "Delete your review")
    public ResponseEntity<Void> deleteReview(@PathVariable Long reviewId) {
        reviewService.deleteReview(getCurrentUserId(), reviewId);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/my")
    @PreAuthorize("isAuthenticated()")
    @SecurityRequirement(name = "bearerAuth")
    @Operation(summary = "Get reviews submitted by current user")
    public ResponseEntity<List<ReviewDto>> getMyReviews() {
        return ResponseEntity.ok(reviewService.getReviewsByReviewer(getCurrentUserId()));
    }

    // ── Admin Moderation ──

    @GetMapping("/unpublished")
    @PreAuthorize("hasRole('ADMIN')")
    @SecurityRequirement(name = "bearerAuth")
    @Operation(summary = "Get unpublished reviews (admin)")
    public ResponseEntity<List<ReviewDto>> getUnpublishedReviews() {
        return ResponseEntity.ok(reviewService.getUnpublishedReviews());
    }

    @PutMapping("/{reviewId}/moderate")
    @PreAuthorize("hasRole('ADMIN')")
    @SecurityRequirement(name = "bearerAuth")
    @Operation(summary = "Toggle review published status (admin)")
    public ResponseEntity<ReviewDto> moderateReview(
            @PathVariable Long reviewId,
            @Valid @RequestBody ModerateReviewRequest request) {
        return ResponseEntity.ok(reviewService.moderateReview(reviewId, request));
    }
}
