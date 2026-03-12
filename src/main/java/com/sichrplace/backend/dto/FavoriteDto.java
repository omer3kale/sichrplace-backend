package com.sichrplace.backend.dto;

import com.sichrplace.backend.model.Favorite;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class FavoriteDto {
    private Long id;
    private Long userId;
    private Long apartmentId;
    private String apartmentTitle;
    private String apartmentCity;
    private BigDecimal apartmentTotalRent;
    private String apartmentThumbnailUrl;
    private LocalDateTime createdAt;

    public static FavoriteDto fromEntity(Favorite fav) {
        return FavoriteDto.builder()
                .id(fav.getId())
                .userId(fav.getUser().getId())
                .apartmentId(fav.getApartment().getId())
                .apartmentTitle(fav.getApartment().getTitle())
                .apartmentCity(fav.getApartment().getCity())
                .apartmentTotalRent(fav.getApartment().getTotalRent())
                .createdAt(fav.getCreatedAt())
                .build();
    }
}
