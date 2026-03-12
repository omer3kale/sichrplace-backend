package com.sichrplace.backend.dto;

import jakarta.validation.constraints.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class CreateBookingApplicationRequest {

    @NotNull(message = "Apartment ID is required")
    private Long apartmentId;

    @NotNull(message = "Preferred move-in date is required")
    @FutureOrPresent(message = "Move-in date must be today or in the future")
    private LocalDate preferredMoveInDate;

    private LocalDate preferredMoveOutDate;

    @Size(max = 1000, message = "Reason must not exceed 1000 characters")
    private String reason;

    @Size(max = 1000, message = "Habits description must not exceed 1000 characters")
    private String habits;

    @Size(max = 200, message = "Occupation must not exceed 200 characters")
    private String occupation;

    @DecimalMin(value = "0.00", message = "Monthly income must be non-negative")
    private BigDecimal monthlyIncome;

    @DecimalMin(value = "0.00", message = "Net monthly income must be non-negative")
    private BigDecimal netMonthlyIncome;

    @Size(max = 200, message = "Payer must not exceed 200 characters")
    private String payer;

    private List<String> documentUrls;
}
