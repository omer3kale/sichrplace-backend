package com.sichrplace.backend.dto;

import com.sichrplace.backend.model.ViewingRequest;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ViewingRequestDto {
    private Long id;
    private Long apartmentId;
    private String apartmentTitle;
    /** City of the apartment – read-only field for tenant dashboard display. */
    private String apartmentCity;
    /** Street address of the apartment – read-only field for tenant dashboard display. */
    private String apartmentAddress;
    private Long tenantId;
    private String tenantName;
    /**
     * Canonical viewing date/time field used by tenant dashboard TSX components (do not rename).
     * Maps to MSSQL column {@code proposed_date_time}.
     */
    private LocalDateTime proposedDateTime;
    private String message;
    private String status;
    private LocalDateTime respondedAt;
    private LocalDateTime confirmedDateTime;
    private String declineReason;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

    public static ViewingRequestDto fromEntity(ViewingRequest request) {
        String tenantName = request.getTenant().getFirstName() + " " + request.getTenant().getLastName();
        return ViewingRequestDto.builder()
                .id(request.getId())
                .apartmentId(request.getApartment().getId())
                .apartmentTitle(request.getApartment().getTitle())
                .apartmentCity(request.getApartment().getCity())
                .apartmentAddress(request.getApartment().getStreetName() + " " + request.getApartment().getHouseNumber())
                .tenantId(request.getTenant().getId())
                .tenantName(tenantName)
                .proposedDateTime(request.getProposedDateTime())
                .message(request.getMessage())
                .status(request.getStatus().name())
                .respondedAt(request.getRespondedAt())
                .confirmedDateTime(request.getConfirmedDateTime())
                .declineReason(request.getDeclineReason())
                .createdAt(request.getCreatedAt())
                .updatedAt(request.getUpdatedAt())
                .build();
    }
}
