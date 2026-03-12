package com.sichrplace.backend.dto;

import com.sichrplace.backend.model.Review;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ReviewDto {
    private Long id;
    private Long apartmentId;
    private String apartmentTitle;
    private Long reviewerId;
    private String reviewerName;
    private Long bookingId;
    private Integer rating;
    private String title;
    private String content;
    private Integer cleanliness;
    private Integer accuracy;
    private Integer communication;
    private Integer location;
    private Integer valueForMoney;
    private Boolean isPublished;
    private Boolean isVerifiedTenant;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

    public static ReviewDto fromEntity(Review review) {
        String reviewerName = review.getReviewer().getFirstName() + " " + review.getReviewer().getLastName();
        return ReviewDto.builder()
                .id(review.getId())
                .apartmentId(review.getApartment().getId())
                .apartmentTitle(review.getApartment().getTitle())
                .reviewerId(review.getReviewer().getId())
                .reviewerName(reviewerName)
                .bookingId(review.getBooking() != null ? review.getBooking().getId() : null)
                .rating(review.getRating())
                .title(review.getTitle())
                .content(review.getContent())
                .cleanliness(review.getCleanliness())
                .accuracy(review.getAccuracy())
                .communication(review.getCommunication())
                .location(review.getLocation())
                .valueForMoney(review.getValueForMoney())
                .isPublished(review.getIsPublished())
                .isVerifiedTenant(review.getIsVerifiedTenant())
                .createdAt(review.getCreatedAt())
                .updatedAt(review.getUpdatedAt())
                .build();
    }
}
