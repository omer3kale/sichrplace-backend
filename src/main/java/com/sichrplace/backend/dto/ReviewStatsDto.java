package com.sichrplace.backend.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ReviewStatsDto {
    private Long apartmentId;
    private Double averageRating;
    private Integer totalReviews;
    private Double averageCleanliness;
    private Double averageAccuracy;
    private Double averageCommunication;
    private Double averageLocation;
    private Double averageValueForMoney;
    private Integer fiveStarCount;
    private Integer fourStarCount;
    private Integer threeStarCount;
    private Integer twoStarCount;
    private Integer oneStarCount;
}
