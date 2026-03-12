package com.sichrplace.backend.dto;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.sichrplace.backend.model.BookingApplication;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class BookingApplicationDto {

    private static final ObjectMapper MAPPER = new ObjectMapper();

    private Long id;
    private Long apartmentId;
    private String apartmentTitle;
    private String apartmentCity;
    private Long tenantId;
    private String tenantName;
    private LocalDate preferredMoveInDate;
    private LocalDate preferredMoveOutDate;
    private String reason;
    private String habits;
    private String occupation;
    private BigDecimal monthlyIncome;
    private BigDecimal netMonthlyIncome;
    private String payer;
    private List<String> documentUrls;
    private String status;
    private String screeningStatus;
    private Integer screeningScore;
    private BigDecimal affordabilityRatio;
    private LocalDateTime reviewedAt;
    private String rejectionReason;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

    public static BookingApplicationDto fromEntity(BookingApplication app) {
        String tenantName = app.getTenant().getFirstName()
                + " " + app.getTenant().getLastName();

        List<String> docs;
        try {
            docs = MAPPER.readValue(
                    app.getDocumentUrls() != null ? app.getDocumentUrls() : "[]",
                    new TypeReference<>() {});
        } catch (Exception e) {
            docs = List.of();
        }

        return BookingApplicationDto.builder()
                .id(app.getId())
                .apartmentId(app.getApartment().getId())
                .apartmentTitle(app.getApartment().getTitle())
                .apartmentCity(app.getApartment().getCity())
                .tenantId(app.getTenant().getId())
                .tenantName(tenantName)
                .preferredMoveInDate(app.getPreferredMoveInDate())
                .preferredMoveOutDate(app.getPreferredMoveOutDate())
                .reason(app.getReason())
                .habits(app.getHabits())
                .occupation(app.getOccupation())
                .monthlyIncome(app.getMonthlyIncome())
                .netMonthlyIncome(app.getNetMonthlyIncome())
                .payer(app.getPayer())
                .documentUrls(docs)
                .status(app.getStatus().name())
                .screeningStatus(app.getScreeningStatus() != null ? app.getScreeningStatus().name() : null)
                .screeningScore(app.getScreeningScore())
                .affordabilityRatio(app.getAffordabilityRatio())
                .reviewedAt(app.getReviewedAt())
                .rejectionReason(app.getRejectionReason())
                .createdAt(app.getCreatedAt())
                .updatedAt(app.getUpdatedAt())
                .build();
    }
}
