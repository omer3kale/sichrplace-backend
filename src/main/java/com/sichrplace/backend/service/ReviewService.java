package com.sichrplace.backend.service;

import com.sichrplace.backend.dto.CreateReviewRequest;
import com.sichrplace.backend.dto.ModerateReviewRequest;
import com.sichrplace.backend.dto.ReviewDto;
import com.sichrplace.backend.dto.ReviewStatsDto;

import java.util.List;

public interface ReviewService {

    ReviewDto createReview(Long reviewerId, Long apartmentId, CreateReviewRequest request);

    void deleteReview(Long userId, Long reviewId);

    List<ReviewDto> getPublishedReviewsForApartment(Long apartmentId);

    List<ReviewDto> getReviewsByReviewer(Long reviewerId);

    ReviewStatsDto getReviewStats(Long apartmentId);

    List<ReviewDto> getUnpublishedReviews();

    ReviewDto moderateReview(Long reviewId, ModerateReviewRequest request);
}
