package com.sichrplace.backend.dto;

import jakarta.validation.constraints.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class CreateReviewRequest {

    private Long apartmentId;

    private Long bookingId;

    @NotNull(message = "Rating is required")
    @Min(value = 1, message = "Rating must be at least 1")
    @Max(value = 5, message = "Rating must not exceed 5")
    private Integer rating;

    @Size(max = 200, message = "Title must not exceed 200 characters")
    private String title;

    @NotBlank(message = "Content is required")
    @Size(min = 10, max = 2000, message = "Content must be between 10 and 2000 characters")
    private String content;

    @Min(value = 1, message = "Cleanliness rating must be at least 1")
    @Max(value = 5, message = "Cleanliness rating must not exceed 5")
    private Integer cleanliness;

    @Min(value = 1, message = "Accuracy rating must be at least 1")
    @Max(value = 5, message = "Accuracy rating must not exceed 5")
    private Integer accuracy;

    @Min(value = 1, message = "Communication rating must be at least 1")
    @Max(value = 5, message = "Communication rating must not exceed 5")
    private Integer communication;

    @Min(value = 1, message = "Location rating must be at least 1")
    @Max(value = 5, message = "Location rating must not exceed 5")
    private Integer location;

    @Min(value = 1, message = "Value for money rating must be at least 1")
    @Max(value = 5, message = "Value for money rating must not exceed 5")
    private Integer valueForMoney;
}
