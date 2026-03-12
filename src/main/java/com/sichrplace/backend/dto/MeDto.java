package com.sichrplace.backend.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * Response body for GET /api/auth/me.
 * Contains only public-profile fields needed by the frontend AuthUser type.
 * No tokens, no password hash, no internal audit fields.
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class MeDto {
    private Long id;
    private String email;
    private String firstName;
    private String lastName;
    private String role;
    private boolean emailVerified;
}
