package com.sichrplace.backend.dto;

import com.sichrplace.backend.model.Conversation;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ConversationDto {
    private Long id;
    private Long tenantId;
    private String tenantDisplayName;
    private Long landlordId;
    private String landlordDisplayName;
    private Long apartmentId;
    private String apartmentTitle;
    private String apartmentCity;
    private Boolean tenantUnread;
    private Boolean landlordUnread;
    private LocalDateTime lastMessageAt;
    private LocalDateTime createdAt;

    public static ConversationDto fromEntity(Conversation c) {
        ConversationDto.ConversationDtoBuilder builder = ConversationDto.builder()
                .id(c.getId())
                .tenantId(c.getTenant().getId())
                .tenantDisplayName(c.getTenant().getFirstName() + " " + c.getTenant().getLastName())
                .landlordId(c.getLandlord().getId())
                .landlordDisplayName(c.getLandlord().getFirstName() + " " + c.getLandlord().getLastName())
                .tenantUnread(c.getTenantUnread())
                .landlordUnread(c.getLandlordUnread())
                .lastMessageAt(c.getLastMessageAt())
                .createdAt(c.getCreatedAt());

        if (c.getApartment() != null) {
            builder.apartmentId(c.getApartment().getId())
                    .apartmentTitle(c.getApartment().getTitle())
                    .apartmentCity(c.getApartment().getCity());
        }

        return builder.build();
    }
}
