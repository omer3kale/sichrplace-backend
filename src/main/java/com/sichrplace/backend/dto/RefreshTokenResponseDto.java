package com.sichrplace.backend.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * Response body for POST /api/auth/refresh.
 * Only token data — no user profile fields repeated.
 * expiresIn is in seconds (consistent with UserAuthDto).
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class RefreshTokenResponseDto {
    private String accessToken;
    private String refreshToken;
    private Long expiresIn;
}
