package com.sichrplace.backend.dto;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class CreateConversationRequest {

    @NotNull(message = "Landlord ID is required")
    private Long landlordId;

    @NotNull(message = "Apartment ID is required")
    private Long apartmentId;

    @Size(max = 2000, message = "Initial message must not exceed 2000 characters")
    private String initialMessage;
}
